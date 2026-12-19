# Homologação isolada: Central de Estudos + Inglês no Trabalho

**Estado:** roteiro local e de prévia, não autorização de publicação. Flag não é autenticação; URL não divulgada e `noindex` também não. Não usar conta, banco, chaves, uploads, fotos ou relatórios reais. A landing de produção, o menu e o GitHub Pages ficam fora do piloto.

| Superfície | URL | Ativação |
|---|---|---|
| Seletor de pilotos | `/pilotos.html` | Uma ou ambas as experiências ativas; lista apenas as habilitadas |
| Lembrete manual de estudo | `/study-handoff.html` | `VOZ_STUDY_HUB=1`; usa só o trecho fictício colado pela pessoa |
| Central de Estudos | `/?entrada=central-estudos` → `/central-estudos.html` | `VOZ_STUDY_HUB=1` |
| Inglês no Trabalho | `/?entrada=trabalho` → `/work-english.html` | `VOZ_WORK_ENGLISH=1` |

A ativação padrão é desligada. Com `VERCEL_ENV=production`, mesmo que as duas flags tenham valor `1`, as rotas dos pilotos devem permanecer desligadas. Essa proteção é da aplicação para o ambiente Vercel identificado como produção, não uma barreira de acesso para outras implantações. Fora do piloto, os dois endereços com query devem retornar a landing normal sem redirecionar; as páginas, scripts, modelos OCR e APIs diretas do piloto devem ficar indisponíveis.

## Repetir localmente

No checkout de revisão, instale `requirements.txt` em um ambiente Python próprio. Não use `vercel env pull` nem carregue `.env` da produção. Inicie a aplicação de homologação (`app:app`, não o servidor administrativo), só em loopback e com o ambiente limpo:

```sh
TEST_HOME="$(mktemp -d)"
env -i PATH="$PATH" HOME="$TEST_HOME" VOZ_STUDY_HUB=1 VOZ_WORK_ENGLISH=1 \
  python -m uvicorn app:app --host 127.0.0.1 --port 8380
```

No mesmo computador, abra `http://127.0.0.1:8380/pilotos.html` em perfil de navegador separado e não sincronizado. Primeira passagem com JavaScript habilitado e cache limpo; segunda com o perfil já usado pela landing e seu service worker. Verifique que não há tráfego de terceiros, que os recursos da aplicação vêm só da própria origem e que os dados de foto não entram em requisições. DevTools → Network (Preserve log) permite conferir as duas jornadas, mas não compartilhe HAR com cookies, credenciais ou conteúdo de participantes.

Para a passagem com OCR, rode `python scripts/prepare-study-ocr.py` antes de subir o servidor e acrescente `VOZ_STUDY_OCR=1`. A preparação baixa pacotes fixados do registro npm e confere os hashes; se já tiver os arquivos fixados, use `--tarballs <diretório>`. Os recursos vão para `apps/web/_study-ocr/`; não há CDN em execução. Sem a flag ou sem os arquivos, valide a entrada manual. Na prévia hospedada, confirme que os recursos estão no artefato do servidor, não no pacote público do GitHub Pages.

Teste as combinações sem flags, apenas Central, apenas Inglês e ambas, reiniciando o processo entre combinações. Repita com as três flags e `VERCEL_ENV=production` para exercitar o bloqueio. O teste local com essa variável não prova configuração nem proteção na Vercel. Resultado esperado (GET direto, sem seguir redirecionamento):

| Ambiente e flags | Seletor | Central, lembrete e API da Central | Inglês e API |
|---|---:|---:|---:|
| Local ou Preview, nenhuma | 404 | 404 | 404 |
| Local ou Preview, só Central | 200 | 200 | 404 |
| Local ou Preview, só Inglês | 200 | 404 | 200 |
| Local ou Preview, ambas | 200 | 200 | 200 |
| Vercel Production, mesmo com todas as flags | 404 | 404 | 404 |

No Preview autenticado, use para as APIs os GETs `/api/v1/study-hub/capabilities` e `/api/v1/work-english/missions`. Valide que o endpoint de enviar tentativas não existe com Inglês desligado. Com OCR habilitado e arquivos instalados, os downloads de `/_study-ocr/` respondem só aos nomes permitidos; sem OCR (inclusive na produção), devem retornar 404. As entradas de campanha só respondem 307 quando a experiência correspondente está habilitada.

Contratos automatizados:

```sh
python -m unittest discover -s tests -p 'test_study_hub.py'
python -m unittest discover -s tests -p 'test_work_english.py'
node --test tests/study_handoff.cjs
VERCEL=1 VOZ_ARENA=1 python tests/test_public_routes.py
```

Com `playwright-core` e Chrome/Chromium disponíveis, execute `node tests/central_estudos.cjs`, `node tests/work_english.cjs` e `node tests/central_modelos_browser.cjs`. As portas fixas são **8380**, **8379** e **8384**, respectivamente (suba o mesmo comando local em cada porta); use `CHROMIUM_EXECUTABLE` se necessário. Chromium com viewport móvel conta como automação, não como dispositivo físico. Para a saída estática, gere em diretório descartável: `ROOT="$PWD"; OUT="$(mktemp -d)"; (cd "$OUT" && python "$ROOT/app.py" --pages)`. Confirme que não há página, JS/CSS ou modelo dos pilotos em `"$OUT/_site"`; confira também que a landing não ganhou links para o seletor ou para as duas entradas.

## Antes de usar uma prévia hospedada

1. Registre SHA, branch e PR autorizados, URL do **deploy do commit** (não só alias que muda), versão do navegador e data. Não use domínio de produção, deploy promovido, GitHub Pages ou o primeiro deploy de um novo projeto Vercel (a [Vercel o classifica como produção](https://vercel.com/docs/deployments/environments#preview-environment-pre-production)).
2. O responsável pelo projeto verifica **Deployment Protection → Vercel Authentication → Standard Protection** e escopo/efeitos antes de mudar configuração do projeto existente. Use variáveis escopadas a **Preview e à branch de homologação** conforme [documentação](https://vercel.com/docs/environment-variables); não configure as flags em Production. Não reutilize integrações, chaves de API ou banco de produção. Não usar exceções públicas, links de compartilhamento que dispensem autenticação ou bypass para distribuir o piloto.
3. Em sessão sem cookies e sem autenticação, verifique que o HTML e os recursos diretos (páginas, JS/CSS, arquivos OCR e APIs) ficam atrás da [proteção do deploy](https://vercel.com/docs/deployment-protection). Confirme em outra sessão já autorizada, com o mesmo deploy, que o conteúdo abre e a matriz da aplicação bate. Uma prévia “Ready” ou uma tela de login não confirma a jornada. **Se a autenticação, o isolamento ou a configuração do deployment não puder ser verificada, o piloto permanece local.**
4. Confira `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow` nas páginas do piloto, restrições de câmera/microfone/geolocalização e CSP; não divulgue URLs nem conceda acessos nesta preparação. Use dados sintéticos em toda homologação técnica.

## Pronto para revisão humana?

- **Central:** em Safari/iPhone e Chrome/Android físicos, revise foco/nomes acessíveis, teclado e VoiceOver/TalkBack, rotação e fonte ampliada; testar do planejamento ao salvamento e exportação. Use foto sintética em português e confirme progresso, texto editável, preenchimento só após ação explícita, cancelamento/erro e entrada manual. Confira que foto, nome de arquivo, Blob e OCR não confirmado não reaparecem após recarga. Compare exportações e veja se a seleção de imagem não causa upload; o primeiro OCR pode baixar somente recursos próprios. Se a origem ficar indisponível, verifique mensagem e caminho manual, sem prometer OCR totalmente offline no primeiro uso.
- **Lembrete manual:** cole um e-mail fictício, confirme a data explicitamente e confira a prévia antes de copiar/baixar. Teste recarga e descarte; nada deve ser enviado, sincronizado ou persistido pela página.
- **Inglês:** verificar missão inicial, treino, feedback e transferência com relatório sintético. Testar conexão interrompida na carga e no envio, nova tentativa e recarga sem cruzar perfis. Confirmar no dispositivo o comportamento com zoom/leitor de tela e se respostas/feedback não dependem de cor, som ou gesto. Mudar o relógio só em testes técnicos; isso não comprova retenção D7.
- Em qualquer falha que exponha dados, rompa isolamento, perca trabalho ou bloqueie uma jornada/tecnologia assistiva, pause o piloto. Registre `SHA | ambiente | dispositivo/SO/navegador | caso | esperado | observado | evidência sanitizada`. Para amostragem, métricas, D0/D7 e critérios de decisão, siga [o protocolo de piloto](PILOTO-CENTRAL-INGLES.md). Não marque dispositivo, consentimento, retenção ou aprendizado como verificados por testes automatizados.

## Encerrar ou reverter

Desligue as flags **no escopo da branch Preview** e gere nova prévia (alterar variáveis não altera deployments anteriores). Confirme 404 direto e landing 200 sem redirecionamento. Proteja e retire os deployments de teste anteriores conforme a autorização do responsável: desativar a branch/alias não é prova de que a URL fixa antiga parou de abrir. Revogue apenas os acessos de teste concedidos para o piloto; não altere acessos legítimos de produção. Peça aos revisores para salvar apenas evidências permitidas e limpar dados do site no perfil do piloto conforme o protocolo; revogar o deploy não apaga localStorage ou arquivos exportados. Preserve o registro sanitizado de resultado e dos bloqueios. Não promova, não faça merge e não altere a produção como parte desse processo.
