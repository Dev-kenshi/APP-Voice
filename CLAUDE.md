# Vozilha • guia de desenvolvimento
P2: preservar os dois projetos gratuitos existentes. Testar PostgreSQL apenas em contêiner descartável até haver projeto Vozilha dedicado.

O Vozilha ensina a aprender com autonomia. O aluno escolhe um objetivo, pratica, explica de memória e tenta aplicar a ideia em outro contexto. Trabalhe em português brasileiro. Preserve a página institucional em pixel art, a raposa Nilo e a interface clara do app. Prefira escolhas por toque, exemplos preenchidos e texto opcional.

## Retomar o desenvolvimento

Confira a main e a prévia `work/p2-verificacao`. Leia docs/game/P2.md. Confira EXECUTION-STATE.md e TESTING.md para o estado de 17/12.

1. Leia [EXECUTION-STATE.md](EXECUTION-STATE.md), [pendências](docs/quality/KNOWN-ISSUES.md) e [jornadas](docs/product/USER-JOURNEYS.md). Confira `git status --short --branch`, `git log -5 --oneline` e diferenças locais. Preserve alterações já feitas.
2. Use uma branch derivada da revisão mais recente verificada. Confira mudanças posteriores na main. Não force atualização nem faça publicação em produção sem pedido do responsável. Um push na main dispara o fluxo de publicação.
3. Rode a verificação local. Corrija primeiro regressões reproduzíveis. Evite recomeçar o projeto ou repetir auditorias concluídas.

## Instalação e testes

Na raiz, com Python 3.12 e Node.js 22 ou 24 no PATH, em Linux ou macOS

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt
python scripts/check.py
```

No Windows use `py -3.12 -m venv .venv` e substitua `python` nas duas últimas linhas por `.venv\Scripts\python.exe`.

O verificador usa uma cópia temporária, compila a versão estática, confere a sintaxe JS, executa lab, trilhas, continuity, concurrency, quality, a API de voz simulada e verificar.py. A execução direta de verificar.py regrava tests/js.json e tests/Validacoes.xlsx. Na preparação passaram os 136 critérios de quality e os 110 de verificar.py. Há sobreposição com a matriz. TestClient emitiu um aviso de depreciação.

Para ver o app localmente

```sh
python app.py --pages
python -m http.server 8081 --bind 127.0.0.1 --directory _site
```

Abra [Hoje](http://127.0.0.1:8081/#hoje), [Trilhas](http://127.0.0.1:8081/#areas) e [Importar](http://127.0.0.1:8081/#importar). Para testes visuais isolados, consulte [o fluxo do Chrome](.github/workflows/pages.yml) e [tests/atlas.cjs](tests/atlas.cjs). O verificador local não inclui Chrome, provedores reais ou hardware.

## Primeira tarefa sugerida • evitar perda de progresso

Em duas abas no mesmo perfil de teste, abra o mesmo treino. Responda em A e tente salvar em B antes de atualizar. Repita com respostas quase simultâneas. A correção de 16/12 usa Web Locks e passou em testes locais. Priorize a verificação no Chrome descrita em [OFFLINE-SYNC.md](docs/engineering/OFFLINE-SYNC.md). A janela de concorrência ainda existe sem Web Locks.

- Registre um teste reproduzível antes da correção. Confira save, lastSaved e o evento storage em apps/web/app.js. Preserve a gravação de importações e fontes.
- A segunda aba deve manter a tentativa recuperável, explicar o conflito e oferecer proteção da cópia antes de recarregar. Evite sobrescrita silenciosa e duplicação no histórico.
- Reteste a busca “inglês para reuniões”, a sessão de 15 minutos, a retomada na questão 2, a recarga do resultado após a questão 6 e a data de revisão de um erro.
- Valide transferência cifrada com dois perfis isolados e senha fictícia. Mantenha VOZ-235 em aberto até demonstrar sincronização automática entre dois aparelhos. A cópia manual cobre um cenário diferente.

Em seguida, amplie a prática de inglês para reuniões com casos inéditos, correção por toque e revisão após sete dias. Confira dependências de índices fixos antes de mudar o número de aulas. Não remapeie progresso antigo. [Roadmap](docs/product/PRODUCT-ROADMAP.md).

## Mapa do código

- apps/web é a fonte do frontend. atlas.js roteia, trilhas.js controla aulas e sessões, farol.js reúne importação e laboratório. Em mudanças de cache, confira sw.js e as substituições em app.py.
- Mantenha engine.js alinhado com services/learning-engine/engine.js e campaign.js com apps/game/campaign.js. Não edite apenas _site ou Vozilha.html. A compilação --pages não regenera o HTML autônomo.
- app.py gera o site estático e também expõe a aplicação web por `python -m uvicorn app:app --host 127.0.0.1 --port 8000`. O servidor com cofre e SQLite usa `services.api.server:app`. A versão estática não fornece essa API.
- hardware contém projeto, firmware e simulação. [Engenharia](hardware/Engenharia.md) registra limites. Preserve o consentimento para gravação. Use dados sintéticos, sem credenciais, áudios pessoais, cobranças ou testes em produção.

## Entrega

Atualize EXECUTION-STATE.md com mudanças, testes, limitações e próxima ação. Atualize apenas controles com evidência em [VALIDATIONS-300.csv](docs/quality/VALIDATIONS-300.csv). A base registra 282 aprovações, 1 parcial e 17 sem execução. A cobertura mede o protocolo. Registre testes de pessoas e dispositivos separadamente das simulações. Revise o diff e inclua somente arquivos intencionais no commit.
