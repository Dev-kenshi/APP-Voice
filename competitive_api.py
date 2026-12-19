"""Stateless scoring for the adult Workplace English pilot."""
import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request, Response

router = APIRouter(prefix="/api/v1/work-english")
ROOT = Path(__file__).resolve().parent
CRITERIA = ("number", "explanation", "next_step")
MAX_BODY = 1024
INVALID = "Envie a missão e uma alternativa válida por critério."


@lru_cache(maxsize=1)
def _content():
    public = json.loads((ROOT / "apps/web/work-english-content.json").read_text(encoding="utf-8"))
    keys = json.loads((ROOT / "work_english_keys.json").read_text(encoding="utf-8"))
    # Explicit projection prevents accidentally returning author-only fields.
    missions = {}
    for item in public["missions"]:
        mission_id = item["id"]
        questions = [
            {
                "key": q["key"],
                "label": q["label"],
                "options": [{"id": opt["id"], "label": opt["label"]} for opt in q["options"]],
            }
            for q in item["questions"]
        ]
        allowed = {q["key"]: {opt["id"] for opt in q["options"]} for q in questions}
        if mission_id in missions or len(questions) != len(CRITERIA) or set(allowed) != set(CRITERIA):
            raise ValueError("Invalid workplace English mission configuration")
        if any(keys[mission_id][key]["correct"] not in allowed[key] for key in CRITERIA):
            raise ValueError("Invalid workplace English answer configuration")
        missions[mission_id] = {
            "id": mission_id, "title": item["title"], "brief": item["brief"],
            "phase": item["phase"], "questions": questions,
        }
    return missions, keys


@router.get("/missions")
def list_missions():
    missions, _ = _content()
    return {"missions": list(missions.values())}


@router.post("/attempts", responses={200: {"description": "Criterion-by-criterion feedback"}})
async def score_attempt(request: Request, response: Response):
    # Parse the bounded stream ourselves so framework validation errors do not echo input.
    media_type = request.headers.get("content-type", "").partition(";")[0].strip().lower()
    if media_type != "application/json":
        raise HTTPException(status_code=415, detail="Use application/json.")
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > MAX_BODY:
            raise HTTPException(status_code=413, detail="Envio muito grande.")
        body.extend(chunk)
    try:
        payload = json.loads(body)
    except (ValueError, RecursionError):
        raise HTTPException(status_code=422, detail=INVALID) from None

    if not isinstance(payload, dict) or set(payload) != {"mission_id", "answers"}:
        raise HTTPException(status_code=422, detail=INVALID)
    mission_id, answers = payload["mission_id"], payload["answers"]
    if (not isinstance(mission_id, str) or not 1 <= len(mission_id) <= 64
            or not isinstance(answers, dict) or set(answers) != set(CRITERIA)
            or any(not isinstance(value, str) or not 1 <= len(value) <= 64 for value in answers.values())):
        raise HTTPException(status_code=422, detail=INVALID)
    missions, keys = _content()
    if mission_id not in missions:
        raise HTTPException(status_code=404, detail="Missão não encontrada.")
    if any(answers[q["key"]] not in {opt["id"] for opt in q["options"]}
           for q in missions[mission_id]["questions"]):
        raise HTTPException(status_code=422, detail=INVALID)
    criteria = []
    for key in CRITERIA:
        rule = keys[mission_id][key]
        correct = answers[key] == rule["correct"]
        criteria.append({"key": key, "correct": correct,
                         "feedback": rule["success"] if correct else rule["retry"]})

    response.headers["Cache-Control"] = "no-store"
    return {"correct_count": sum(c["correct"] for c in criteria),
            "total": len(criteria), "criteria": criteria}
