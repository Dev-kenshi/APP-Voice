# Agendamento de revisão

Em apps/web/engine.js, schedule agenda erros em dez minutos. Acertos partem de uma progressão exponencial ajustada por confiança, tempo, erros e conhecimento prévio, entre um e 60 dias. pick prioriza erros entre cartões vencidos. A regra é heurística, sem calibração clínica ou implementação integral de FSRS.
