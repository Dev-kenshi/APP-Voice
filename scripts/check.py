"""Check the current working tree in a disposable copy, including local edits."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def main():
    node = shutil.which("node")
    if not node:
        sys.exit("Instale Node.js 22 ou superior e repita.")
    with tempfile.TemporaryDirectory(prefix="vozilha-") as work:
        cwd = Path(work) / "repo"
        shutil.copytree(ROOT, cwd, symlinks=True, ignore=shutil.ignore_patterns(
            ".git", ".venv", "node_modules", "__pycache__", "_site", "evidence",
            ".env", ".env.*", "*.db*", "*.sqlite*", "*.key", "*.wav", "*.webm"))
        shutil.copyfile(ROOT / "infrastructure/.env.example", cwd / "infrastructure/.env.example")
        env = {k: v for k, v in os.environ.items()
               if not k.startswith(("VOZ_", "OPENAI_"))}
        env.update(VOZ_HOME=str(Path(work) / "profile"), PYTHONUTF8="1")

        def run(*args, capture=False):
            result = subprocess.run(args, cwd=cwd, env=env, check=True,
                                    stdout=subprocess.PIPE if capture else None)
            return result.stdout

        run(sys.executable, "app.py", "--pages")
        for file in [*cwd.glob("_site/*.js"), *cwd.glob("tests/*.cjs")]:
            run(node, "--check", str(file))
        for suite in ("lab", "trilhas", "continuity", "concurrency", "pilot", "material", "pedagogy", "vault_client"):
            run(node, f"tests/{suite}.cjs")
        rows = json.loads(run(node, "tests/quality.cjs", capture=True))
        if not rows:
            sys.exit("Nenhuma verificação de qualidade retornada.")
        failed = [row[1] for row in rows if row[2] is not True]
        if failed:
            sys.exit("Falhas de qualidade\n" + "\n".join(failed))
        print(f"Qualidade local: {len(rows)} verificações aprovadas", flush=True)
        run(sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "voz_api.py")
        run(sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "test_work_english.py")
        run(sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "test_study_hub.py")
        run(node, "tests/central_estudos_core.cjs")
        run(node, "tests/central_estudos_modelos.cjs")
        run(node, "tests/study_handoff.cjs")
        run(sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "test_pilot_review.py")
        run(sys.executable, "-m", "unittest", "discover", "-s", "tests", "-p", "vault_sync.py")
        run(sys.executable, "hardware/tests/testes.py")
        run(sys.executable, "tests/security_local.py", "--strict")
        run(sys.executable, "tests/verificar.py")
        print("Verificação local concluída. Chrome e dispositivos reais são etapas separadas.")


if __name__ == "__main__":
    main()
