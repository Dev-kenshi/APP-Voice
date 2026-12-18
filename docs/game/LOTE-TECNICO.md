# GAME • lote técnico após o PR #11

Base: a268bad (PR #11). Este lote não muda políticas de banco, credenciais nem o deploy de produção.

## Testes reproduzíveis

- `python tests/game_matrix.py`: roda evidências locais e verifica os 200 registros. Os recibos de CI anteriores são referenciados, não reexecutados localmente.
- `node tests/arena_batch.cjs`: JavaScript real da Arena com DOM, API, cofre, WebAudio e relógios simulados conforme cada caso. Não prova renderização, locução, capacidades do leitor de tela nem o Supabase remoto.
- `node tests/arena_keyboard.cjs`: Chromium headless local, duas abas independentes e servidor dedicado `uvicorn arena_cloud_app:app --app-dir tests --port 8378`. Confere foco, Tab e início do áudio, sem medição acústica nem leitor de tela. Use `CHROME` para indicar outro executável Chromium.
- `python tests/arena_local_load.py`: 20 salas sintéticas em ASGI/SQLite local, sem conta ou produção. Resultado desta execução: 2.000 consultas em 300 s, P95 de 134,9 ms (limite de 300 ms). Não é latência de produção.
- `python scripts/check.py` e `python -m unittest discover -s tests -p 'test_*.py'`: verificações gerais, sem somar casos sobrepostos à matriz.
- 186: com Realtime ausente, intervalo do placar final em aba ativa passa de 1,2 s a 2,5 s (50 → 24 consultas/minuto no teste); 15 s com Realtime, 3,5 s em aba oculta sem Realtime, 1,2 s durante o jogo em aba ativa. Avisos Realtime e reconexões mantêm o caminho anterior. A alteração em `arena_live.cjs` ajusta a janela do teste de reserva para a nova frequência.
- Reexecutado em Chromium também o teste de sala e reserva HTTP com Realtime simulado: partida completa e retomada após queda do canal.
- 195: logs da sessão sintética local, não logs da Vercel.
- 200: payload do cofre simulado com sessão da Arena ativa, sem token da sala.

## O que continua aberto

- Dispositivo/leitor de tela: validar ampliação, anúncio da rodada e teclado virtual separadamente. Um mock não substitui Chrome pessoal, VoiceOver ou NVDA.
- Funcionalidades inexistentes ou não verificadas: liga/temporadas (090–095), comunidades (101–112), bloqueio/recurso/denúncias (121–128), compra e estorno (131–143), recomendações adaptativas (171–178). Não marcar como aprovadas por ausência da funcionalidade.
- Dois jogadores no preview real, com contas de teste diferentes: entrar por convite, completar cinco rodadas, verificar placar em ambos, interromper rede, retomar e testar revanche. A execução local não valida o Supabase hospedado.
- Para observação em campo, recrutar 8–12 adultos para um piloto exploratório com consentimento; guardar apenas identificadores anônimos, versão, dispositivo, tempo, tentativa, ajuda e nota. Observar a primeira ação sem instrução, erro e tentativa de recuperar, compreensão do placar e retorno espontâneo. Medir recordação no dia seguinte e retorno em sete dias. Os 36 julgamentos subjetivos e os 18 estudos não passam por simulação de perfis; pilotos não estabelecem validade científica ou eficácia.
