# Vozilha • auditoria funcional de 13 de dezembro de 2026

## Alcance do produto

| Pedido | Entrega verificável | Limite |
|---|---|---|
| Site oficial e app | Capa ilustrada independente, identidade da raposa, app claro e tema escuro | O tema anterior sem preferência explícita passa a claro |
| Aprender de forma autônoma | 19 trilhas, 57 aulas, projetos, exercícios sem pistas, histórico de até 90 tentativas por trilha a partir desta versão e revisita em sete dias | A opção livre depende do material do aluno. O histórico mede acertos, não efeito causal nem transferência para toda a vida |
| Introduções | 76 MP4 gerados no Pages, com áudio AAC, título, tom e explicações por assunto, cenário compartilhado. O player da Vercel usa esses arquivos. Exemplo de Python em filmes/4-1.mp4 | A versão avulsa, modo offline e tema livre usam síntese do aparelho, que pode faltar. Uma sessão já iniciada pode abrir diretamente na prática |
| Perfil e jogos | 32 respostas em quatro dimensões, oito jogos de cinco rodadas e 24 problemas comentados | As primeiras 16 respostas existentes continuam válidas. Não há diagnóstico psicológico, normas de idade, classificação intelectual ou QI |
| Assistente e lembretes | Nilo local, integração opcional OpenRouter, calendário e aviso com app aberto | Acesso ao provedor e limites externos. Sem garantia de gratuidade permanente ou entrega de push fechado |
| Importações | OCR, ditado, Whisper, conversa exportada, envio pelo menu Compartilhar para o app instalado quando disponível | Sem acesso à conta WhatsApp, webhook da Meta ou coleta automática. Sem serviço Astra 6.3. O resultado precisa de revisão |
| Infraestrutura | app.py serve a versão pública, serviços locais em services/api, banco e administração em instalação própria | Contas, pagamentos, painel e sincronização da instalação local não são serviços de produção na Vercel |
| Produto físico | Firmware, BOM, placas, desenho, modelos para impressão, manual e protocolos em hardware | Nenhuma unidade montada ou certificada nesta entrega. Simulação não verifica autonomia, aquecimento, áudio ou encaixe real |
| Negócio | Pesquisa, pitch, modelo financeiro e piloto nas pastas research, business, finance e marketing | Projeções e hipóteses, sem cobrança ou receita comprovada |

## Voz e ensaios

O workflow usa Piper pt_BR-faber-medium e FFmpeg, com eSpeak NG de reserva. A etapa falha se faltar uma faixa ou se um terço do áudio não tiver sinal suficiente. O resultado deve ainda ser ouvido em alto-falante e fone. Para reproduzir, abra #aula-4-0 em um perfil limpo, pressione reproduzir, pause, avance, silencie e reative. Verifique se a fala para ao entrar na prática. Nenhum arquivo pessoal é usado na renderização.

Execute python app.py --pages, node tests/trilhas.cjs, node tests/lab.cjs, python tests/verificar.py e python -m unittest discover -s tests -p voz_api.py. O workflow executa tests/atlas.cjs no Chrome com dados sintéticos. O teste de compartilhamento usa o mesmo POST de um app instalado. A disponibilidade do menu Compartilhar varia por aparelho e requer teste Android com WhatsApp. A caixa em memória expira em um minuto ou ao encerrar o worker. O texto só é incorporado ao acervo por escolha do aluno.

## API opcional de áudio

GET /api/v1/capabilities informa disponibilidade. POST /api/v1/transcriptions?language=pt recebe áudio bruto de até 4.000.000 bytes e Authorization Bearer com código do piloto. Os idiomas são pt, en, es, fr, de e it. Os formatos aceitos são WAV, WebM, MP3, MP4, M4A e OGG conforme o MIME. Resposta JSON com o campo text. Erros 400, 401, 413, 415, 429, 502 e 503. A documentação interativa fica em /docs na instalação FastAPI.

Desativada por padrão. Para piloto privado, o operador configura OPENAI_API_KEY e VOZ_IMPORT_TOKEN aleatório de pelo menos 32 caracteres no servidor, com limites de gastos e de requisições definidos no provedor. Nunca incorporar as credenciais ao site. A chave do provedor não entra na interface. O código do piloto é temporário e compartilhado somente com participantes autorizados. O áudio segue para a OpenAI após consentimento e pode gerar cobrança. A aplicação não grava o corpo no banco. A retenção pelo provedor deve ser revisada antes do uso.

## Próximas decisões

1. Substituir o código compartilhado por autenticação individual, limite de minutos por usuário, rotação e revogação. Usar um identificador de operação para evitar cobranças duplicadas.
2. Para gravações maiores, processar uma fila com cancelamento e descarte automático. Oferecer exclusão e exportação por usuário.
3. Para integração empresarial com WhatsApp, validar a assinatura dos eventos, vincular explicitamente o número ao perfil, deduplicar mensagens e guardar somente o material autorizado.
4. Para estudar validade, pré-registrar construtos e amostra, revisar acessibilidade e vieses, estimar precisão, testar em amostra independente e construir normas adequadas com especialistas. Até lá, exibir apenas acertos e correções.

Referências técnicas e metodológicas

- https://huggingface.co/rhasspy/piper-voices/blob/main/pt/pt_BR/faber/medium/MODEL_CARD
- https://developers.openai.com/api/docs/guides/speech-to-text
- https://www.testingstandards.net/
- https://doi.org/10.1016/j.intell.2014.01.004
