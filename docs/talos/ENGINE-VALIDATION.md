# Validação — Ilha do Conhecimento

Escopo: protótipo Three.js, seu código fonte e próximas etapas de integração. Não somar com a matriz GAME do produto. Os casos executados são verificações específicas, não 100 testes automatizados. Verificações agrupadas em poucos scripts, sem simular pessoas ou hardware. Talos não foi executado.

✅ Aprovada com evidência: **42** | ❌ Reprovada: **0** | 🟡 Pendente: **41** | 🟠 Avaliação humana: **13** | ⚪ Não aplicável: **4**

Evidência: npm test (5 testes unitários, alguns com múltiplas asserções), npm run build, smoke.mjs (Chromium headless, SwiftShader, microfone sintético) e verify.cjs (Chromium/loopback, toque emulado, GPU desabilitada e perda de contexto). Verificações de código marcadas como inspeção. Não houve acesso ao Chrome pessoal, aparelho físico, execução Talos/preview Supabase, piloto ou certificação WCAG/LGPD. Tempos locais não são promessa de desempenho mobile.


## Reexecução no PR #12 — edição cinema

- Baseline testada: [80997e3](https://github.com/Dev-kenshi/APP-Voice/commit/80997e38a6803f06f6eb31b4058d02d688144dde), em 18/12/2026 (Brasília).
- `node --test experiments/ilha-conhecimento/*.test.js`: 9 passaram. `python scripts/check.py`: concluído sem falhas; verificações do repositório não entram como casos adicionais nesta matriz.
- `integration.smoke.cjs` contra FastAPI em loopback: passou em Chromium headless com viewport de 390 px, toque emulado e SwiftShader. Exercitou opt-in, carregamento de vídeo a pedido, seek, HTTP 206, foco, distinção “até/na sexta-feira”, XP legado e idempotente, D1 com relógio sintético, modo sem 3D, bloqueio por configuração Kids e ausência de solicitações externas durante o fluxo.
- Resultado da reexecução não certifica Chrome pessoal, celular físico, voz com avaliação de pronúncia, LGPD ou eficácia pedagógica. O microfone da demo mede nível localmente e não avalia o inglês. Não foi testado Talos.

## Compatibilidade (15)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| CO-01 | ✅ Aprovada com evidência | Chromium Linux headless criou contexto WebGL2 (SwiftShader). |
| CO-02 | ✅ Aprovada com evidência | WebGL desabilitado: fluxo HTML concluiu a missão. |
| CO-03 | ✅ Aprovada com evidência | Sem overflow horizontal em 320 e 390 CSS px. |
| CO-04 | ✅ Aprovada com evidência | Sem overflow em paisagem 780×390. |
| CO-05 | ✅ Aprovada com evidência | Sem overflow desktop 1280×800. |
| CO-06 | ✅ Aprovada com evidência | Arquivo file:// abriu o modo HTML e permitiu concluir. |
| CO-07 | 🟡 Pendente | Safari em iPhone real, WebGL2 e suspensão/retomada. |
| CO-08 | ✅ Aprovada com evidência | Negação de microfone simulada: texto e XP funcionaram. |
| CO-09 | 🟡 Pendente | Chrome em Android real de entrada. |
| CO-10 | ✅ Aprovada com evidência | Perda de contexto WebGL simulada mantém conclusão no HTML. |
| CO-11 | 🟡 Pendente | Firefox real: cena opcional e fallback. |
| CO-12 | 🟡 Pendente | Edge Windows com GPU integrada. |
| CO-13 | 🟡 Pendente | Safari desktop com GPU real. |
| CO-14 | ⚪ Não aplicável | APK/IPA; o protótipo é HTML, não um app nativo. |
| CO-15 | 🟡 Pendente | Talos WebGPU exportado e instalado; beta sem convite autorizado. |

## Desempenho (15)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| DE-01 | ✅ Aprovada com evidência | Peso bruto da distribuição HTML: 525193 bytes. |
| DE-02 | ✅ Aprovada com evidência | Peso gzip do mesmo build: 137763 bytes; meta <500000. |
| DE-03 | ✅ Aprovada com evidência | Instrumentação local até canvas: 178, 145, 105 e 107 ms com SwiftShader; sem meta de dispositivo. |
| DE-04 | 🟡 Pendente | Tempo p75 até jogar em 4G no Android de entrada. |
| DE-05 | 🟡 Pendente | Tempo p75 de abertura fria em iPhone. |
| DE-06 | 🟡 Pendente | Tempo até primeira interação em rede de alta latência. |
| DE-07 | 🟡 Pendente | p95 frame time em exploração de dez minutos. |
| DE-08 | 🟡 Pendente | Heap após cinco entradas/saídas da cena. |
| DE-09 | 🟡 Pendente | Uso de CPU com aba visível por quinze minutos. |
| DE-10 | 🟡 Pendente | Uso de GPU e temperatura em teste físico. |
| DE-11 | 🟡 Pendente | Bateria versus fluxo HTML de mesma duração. |
| DE-12 | 🟡 Pendente | Ligação 3G intermitente e falha parcial de carregamento. |
| DE-13 | 🟡 Pendente | Reabertura em cache quente no aparelho-alvo. |
| DE-14 | 🟡 Pendente | Consumo em segundo plano e retomada após suspensão. |
| DE-15 | 🟡 Pendente | Melhor desempenho com assets glTF e qualidade adaptativa, em release futuro. |

## Integração (15)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| IN-01 | ✅ Aprovada com evidência | Componente roda por HTTP em loopback, sem backend da produção. |
| IN-02 | ✅ Aprovada com evidência | Cena emite evento de proximidade; UI HTML abre missão. |
| IN-03 | ✅ Aprovada com evidência | XP persiste após recarregar mesma origem. |
| IN-04 | ✅ Aprovada com evidência | GitHub registrou Vercel success no [commit experimental](https://github.com/Dev-kenshi/APP-Voice/commit/80997e38a6803f06f6eb31b4058d02d688144dde); foi uma prévia, não aceite de rota na origem hospedada nem deploy de produção. |
| IN-05 | 🟡 Pendente | Autenticação no Supabase de teste e restauração por segunda sessão. |
| IN-06 | ✅ Aprovada com evidência | Armazenamento bloqueado: feedback informa que não foi salvo. |
| IN-07 | ✅ Aprovada com evidência | Chromium local recuperou 25 XP legado, completou a nova missão até 50 XP e verificou que o blob do perfil principal permaneceu byte a byte igual. Sem migração no servidor. |
| IN-08 | 🟡 Pendente | Solicitação local convertida para sequência oficial de tentativas do backend. |
| IN-09 | 🟡 Pendente | Rollback de flag sem perder XP no servidor. |
| IN-10 | 🟡 Pendente | Multiplayer hospedado com duas contas sintéticas. |
| IN-11 | 🟡 Pendente | Reconexão após perda de rede em dois aparelhos. |
| IN-12 | 🟡 Pendente | Manutenção de teclado na navegação Vozilha → Ilha → Vozilha. |
| IN-13 | 🟡 Pendente | Talos MCP local com acesso autorizado; não utilizado. |
| IN-14 | 🟡 Pendente | Export Talos Vercel isolado com WASM e headers revisados. |
| IN-15 | ⚪ Não aplicável | Conexão ao gravador físico; não faz parte da demo. |

## Jogabilidade (15)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| JG-01 | ✅ Aprovada com evidência | Avança pelo mapa por teclado até atingir zona do NPC. |
| JG-02 | ✅ Aprovada com evidência | Personagem não ultrapassa os limites da área jogável (unitário). |
| JG-03 | ✅ Aprovada com evidência | Movimento diagonal normalizado (unitário). |
| JG-04 | ✅ Aprovada com evidência | Pressão por toque emulado no direcional alcançou NPC via evento real do navegador. |
| JG-05 | ✅ Aprovada com evidência | Ativar Conversar com Lua após aproximação abre a conversa. |
| JG-06 | ✅ Aprovada com evidência | Resposta errada permite tentar de novo sem conceder XP. |
| JG-07 | ✅ Aprovada com evidência | Resposta válida concede exatamente 25 XP. |
| JG-08 | ✅ Aprovada com evidência | Repetição da missão não bonifica duas vezes na mesma origem. |
| JG-09 | 🟠 Avaliação humana | Entender como alcançar o círculo sem instrução prévia. |
| JG-10 | 🟠 Avaliação humana | Voltar espontaneamente sem reforço artificial. |
| JG-11 | 🟡 Pendente | Navegar com gamepad, ainda não implementado. |
| JG-12 | 🟡 Pendente | Câmera e avatar após rotação do aparelho durante movimento. |
| JG-13 | 🟠 Avaliação humana | Clareza dos sinais visuais da raposa em ambiente claro. |
| JG-14 | 🟠 Avaliação humana | Dificuldade percebida e utilidade das pistas. |
| JG-15 | ⚪ Não aplicável | Economia e cooperativo de temporada não estão na demo. |

## Aprendizagem (10)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| AP-01 | ✅ Aprovada com evidência | Aceita construções equivalentes e contrações no inglês da missão. |
| AP-02 | ✅ Aprovada com evidência | Rejeita nome errado, frase incompleta e negação. |
| AP-03 | ✅ Aprovada com evidência | Oferece nova tentativa com feedback quando erra. |
| AP-04 | ✅ Aprovada com evidência | Apresenta medidor local de fala usando entrada sintética, sem inferir pronúncia. |
| AP-05 | ✅ Aprovada com evidência | 3D e HTML usam regra/progresso compartilhados na mesma origem. |
| AP-06 | 🟠 Avaliação humana | Compreender por que a frase serve para se apresentar. |
| AP-07 | 🟠 Avaliação humana | Explicar de memória no dia seguinte. |
| AP-08 | 🟠 Avaliação humana | Transferir para contexto novo no D7. |
| AP-09 | 🟠 Avaliação humana | Comparar ganho de aprendizagem 3D × HTML com contrabalanço. |
| AP-10 | 🟠 Avaliação humana | Rubrica de pronúncia por avaliador humano, se virar objetivo. |

## Acessibilidade (10)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| AC-01 | ✅ Aprovada com evidência | Ao abrir a missão, foco vai para o campo de resposta. |
| AC-02 | ✅ Aprovada com evidência | Canvas possui nome acessível e atalho HTML para a missão (inspeção). |
| AC-03 | ✅ Aprovada com evidência | Campo de resposta possui rótulo associado (inspeção). |
| AC-04 | ✅ Aprovada com evidência | Feedback da missão exposto em região status/aria-live. |
| AC-05 | 🟡 Pendente | Contraste WCAG para todos os controles e estados de foco. |
| AC-06 | 🟠 Avaliação humana | VoiceOver real em iOS, leitura e ordem de foco. |
| AC-07 | 🟠 Avaliação humana | TalkBack real em Android, saída de cena e missão. |
| AC-08 | 🟡 Pendente | Zoom 200% e textos longos na versão localizada. |
| AC-09 | 🟡 Pendente | Preferência por movimento reduzido e ausência de distração visual. |
| AC-10 | 🟠 Avaliação humana | Validação por participante com baixa visão ou baixa destreza. |

## Segurança e privacidade (10)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| PR-01 | ✅ Aprovada com evidência | Sem requisições externas nos fluxos observados. |
| PR-02 | ✅ Aprovada com evidência | Mic começa por ação explícita e o medidor desaparece ao desligar (stream falso). |
| PR-03 | ✅ Aprovada com evidência | Código usa WebAudio para nível local, sem API de upload/gravação (inspeção). |
| PR-04 | ✅ Aprovada com evidência | Progresso persistido contém só ID e XP após conclusão (unitário + inspeção). |
| PR-05 | 🟡 Pendente | Verificar 30 s de encerramento real e devicechange; timeout presente no código. |
| PR-06 | 🟡 Pendente | Verificar encerramento real após travar tela/suspender o app em iOS/Android. |
| PR-07 | 🟡 Pendente | Homologar autenticação, RLS, exclusão e retenção na futura integração. |
| PR-08 | ⚪ Não aplicável | Teste de pagamento, sem cobrança implementada. |
| PR-09 | 🟠 Avaliação humana | Revisão jurídica e pedagógica antes de uso com menores. |
| PR-10 | 🟡 Pendente | Revisão de CSP e isolamento em domínio de preview. |

## Manutenção e escala (10)

| ID | Resultado | Evidência ou o que falta |
|---|---|---|
| MN-01 | ✅ Aprovada com evidência | Build e cinco testes unitários reproduzidos localmente. |
| MN-02 | ✅ Aprovada com evidência | Nenhuma exceção pageerror nos quatro layouts e no fluxo principal observado. |
| MN-03 | ✅ Aprovada com evidência | Three.js fixado e arquivo de lock registrado na fonte. |
| MN-04 | ✅ Aprovada com evidência | Leitura de progresso inválido/corrompido não derruba aplicação (unitário). |
| MN-05 | 🟡 Pendente | Atualizar engine e repetir regressões antes de mudar lock. |
| MN-06 | 🟡 Pendente | Verificar sizing de CDN com população de teste. |
| MN-07 | 🟡 Pendente | Pico de salas, fluxo real de Realtime e quotas de upstream. |
| MN-08 | 🟡 Pendente | Alertas de erros, consentimento e custo na arquitetura integrada. |
| MN-09 | 🟡 Pendente | Remover módulo 3D e migrar assets/estado mantendo progresso remoto. |
| MN-10 | 🟡 Pendente | Auditar licença de todos os assets no pipeline de conteúdo futuro. |
