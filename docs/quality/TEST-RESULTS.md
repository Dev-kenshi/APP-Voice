# Resultados de 13/12/2026

Os 15 grupos pedidos somam 280. Foram mantidos e complementados por 20 jornadas integradas. O CSV combina inspeções, asserções agrupadas por suíte, medidas locais e jornadas em Chrome com dados sintéticos. Não são 300 ensaios independentes com usuários. A presença de uma regra CSS só confirma a declaração.

|Grupo|Aprovado|Parcial|Não executado|
|---|---:|---:|---:|
|Experiência e usabilidade|25|0|0|
|Responsividade|25|0|0|
|Design visual|20|0|0|
|Acessibilidade|16|0|4|
|Busca inteligente|20|0|0|
|Personalização|20|0|0|
|Aprendizagem e pedagogia|25|0|0|
|Inteligência artificial|16|0|4|
|Voz e transcrição|13|1|1|
|Importação de conteúdo|14|0|1|
|Gamificação|15|0|0|
|Sincronização e persistência|14|0|1|
|Performance|10|0|5|
|Monetização|14|0|1|
|Privacidade e controles defensivos|15|0|0|
|Jornadas integradas|20|0|0|
|Total|282|1|17|

0 reprovados e 0 não aplicáveis. A cobertura de execução é 283/300. A taxa de aprovação integral é 282/300. A porcentagem de linhas de código exercitadas não foi medida.

## Reprodução a partir da raiz

```sh
python app.py --pages
node tests/lab.cjs
node tests/trilhas.cjs
node tests/continuity.cjs
node tests/quality.cjs
python -m unittest discover -s tests -p voz_api.py
python tests/verificar.py
for f in _site/*.js tests/*.cjs; do node --check "$f" || exit 1; done
```

A suíte anterior teve 110 verificações sem falha. A API passou com provedor simulado e aviso de depreciação do TestClient. A nova suíte cobre 20 pesquisas, 19 treinos e 95 planos, incluindo troca de aba simulada. Os resultados se sobrepõem. Para Chrome consultar .github/workflows/pages.yml e [artefatos da execução](https://github.com/Dev-kenshi/APP-Voice/actions/runs/49170290570). O arquivo media.json contém OCR correto e uma substituição na frase em inglês.

## Desempenho local

- Orçamento de app.js até 30000 bytes — 26238 bytes
- Orçamento de farol.js até 220000 bytes — 211786 bytes
- Orçamento de trilhas.js até 130000 bytes — 119145 bytes
- Orçamento de index.html até 2000 bytes — 1127 bytes
- Orçamento de clip.jpg até 55000 bytes — 50024 bytes
- Orçamento de sw.js até 4000 bytes — 2126 bytes
- Orçamento de atlas.js até 65000 bytes — 57003 bytes
- Busca ingles • média de 100 consultas abaixo de 20 ms em Node — 0.136 ms
- Busca Como apresentar resultados em inglês • média de 100 consultas abaixo de 20 ms em Node — 0.254 ms
- Busca xyzzy • média de 100 consultas abaixo de 20 ms em Node — 0.058 ms

Os tempos medem seleção em memória no Node, sem rede, desenho ou teclado. Não sustentam promessa de velocidade em celulares.
