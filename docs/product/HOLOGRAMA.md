# Entrada experimental · Holograma

Use `/?entrada=holograma` no link de campanha ou o botão na home. O laboratório não toca áudio, não coleta data, sensor ou cadastro automaticamente e não carrega bibliotecas externas. O restante do Vozilha mantém a porta etária. O XP do holograma é demonstrativo e separado; não altera o progresso do aplicativo.

A cena usa coordenadas XYZ, perspectiva e projeção em Canvas, sem WebGL. O filtro de inclinação usa coeficiente 1−exp(−Δt/115ms) e limites de ângulo. Renderiza quando há mudanças, limita densidade a 1,6×, respeita movimento reduzido e oferece controles HTML e modo simples. O sensor precisa de contexto seguro, interação e permissão quando exigida; sem sinais válidos em 2,6 s há aviso e o arraste continua disponível.

**Teste local:** `python -m uvicorn app:app --host 127.0.0.1 --port 8441`, depois `node tests/holograma.cjs` (requer Playwright Core e Chromium, opcionalmente via CHROMIUM_PATH). Não comprova sensores físicos nem leitor de tela. Próximo: Safari/iPhone e Chrome/Android reais; sem aparelho não aprovar campanha.

**Validação de produto:** comparar chegada holográfica com amostra HTML, mesmo conteúdo e mesmo CTA. Usar proporção de quem responde e conclui; reportar numerador/denominador e intervalo de confiança de proporção, abandono e duração p75 por dispositivo. Medir transferência D7 com desafio novo, incluindo desistências. Não usar só retenção de vídeo; não alegar causalidade em piloto pequeno ou não randomizado. Hipóteses de engenharia, não promessas: primeira ação ≤3 s p75 em rede móvel e p95 de frame ≤33 ms enquanto interage em dispositivo de entrada.
