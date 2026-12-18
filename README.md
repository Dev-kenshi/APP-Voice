# Vozilha • APP-Voice
**Fase P2** • [Guia de infraestrutura e resultados](docs/game/P2.md). O modo local continua disponível sem Supabase.

**Desenvolvimento** • [Comece pelo guia do Claude](CLAUDE.md) e consulte o [estado da execução](EXECUTION-STATE.md). Com as dependências de desenvolvimento instaladas, rode `python scripts/check.py`.

Aprenda um conceito, explique de memória e use o que aprendeu em um caso novo. O piloto combina uma campanha de 11 ilhas, um caderno com revisões e um projeto opcional de gravador de lapela.

**Comece pelo celular ou computador que já tem.** Baixe o projeto, extraia o ZIP e abra [Vozilha.html](Vozilha.html) no navegador. No GitHub use o botão de download do arquivo, pois a visualização do código não executa o jogo. Clique em Jogar agora. A primeira pergunta pede “antes da reunião” em inglês. Responda “before the meeting” e tente as duas seguintes sem ajuda. Em Aprender, defina sua meta, indique o pré-requisito e gere uma trilha. Em Tutor, cole um trecho autorizado e gere uma lacuna.

## Executar a versão com servidor

Use Python 3.11 ou 3.12. Na pasta extraída, em Linux ou macOS, execute

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn services.api.server:app --host 127.0.0.1 --port 8000
```

No Windows use `py -3.12 -m venv .venv` e chame `.venv\Scripts\python.exe` em vez de `python` nos dois últimos comandos. Acesse [aplicativo](http://127.0.0.1:8000/), [contrato OpenAPI](http://127.0.0.1:8000/openapi.json) ou [documentação](http://127.0.0.1:8000/docs). Os endpoints exigem o cabeçalho X-Voz com valor 1. O jogo não exige login. Para usar o cofre, escolha Conta, faça o cadastro, guarde o código de recuperação e entre. Salve o perfil no cofre antes de fechar. O modo visitante e o cofre são perfis separados. O jogo standalone e o servidor têm armazenamentos de navegador distintos.

## Onde encontrar os entregáveis

- [Guia de operação, voz, API e instalação móvel](documentation/Operacao.md)
- [Limites do piloto, privacidade e plano de verificação](documentation/Limites.md)
- [Método de aprendizagem e referências](research/Metodo.md) e [matriz de 46 soluções](research/Mercado.xlsx)
- [Guia de montagem](hardware/Manual-Vozilha.pdf), [correções e engenharia](hardware/Engenharia.md), [materiais](hardware/bom/Materiais.xlsx) e [desenho](hardware/electronics/Desenho.pdf)
- [Cenários financeiros](finance/Financeiro.xlsx), [plano comercial](business/Plano.md), [piloto](marketing/Piloto.md) e [apresentação](business/Pitch.pptx)
- [Identidade visual](design/Identidade.md) e [verificações](tests/Validacoes.xlsx)

## Reproduzir

Instale também Node.js 20 ou posterior e openpyxl. Rode os testes a partir da raiz, sem um servidor de produção.

```sh
python -m pip install openpyxl
node tests/browser.js
python hardware/tests/testes.py
python hardware/tests/simular.py
python tests/verificar.py
```

A suíte usa um banco temporário, DOM simulado, áudio sintético, relatórios de CAD e planilhas com valores recalculados. Os relatórios de hardware não substituem ensaio de bancada. Para regenerar a página portátil depois de editar apps/web, execute `python infrastructure/empacotar.py`. Mantenha engine.js e campaign.js em sincronia com as cópias de origem. Para refazer planilhas, rode finance/modelo.py e research/matriz.py e recalcule os três XLSX usando LibreOffice antes de executar a suíte.

**Estado** • protótipo para avaliação local com adultos. Sem pagamentos reais, publicação web desta versão, garantia de resultados ou homologação. Os arquivos do PCB são para revisão de engenharia. Não monte um lote com base apenas no DRC.
