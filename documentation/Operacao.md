# Guia do piloto

## Fazer uma sessão

1. Em Jogar, escolha uma ilha. A campanha termina com 33 acertos diferentes. O desafio final usa outro contexto e não fornece a solução na tela de erro. As respostas são comparadas com um gabarito curto. Sinônimos e grafias alternativas podem falhar. Avise o facilitador quando isso acontecer.
2. Em Aprender, indique meta, pré-requisito, contexto e minutos disponíveis. Faça o diagnóstico por autoavaliação. Confira o que produziu usando uma fonte independente. Registre o teste na prova de autonomia. O diário não certifica que o teste foi feito.
3. Em Gravar, confirme consentimento, grave até dois minutos ou abra um WAV. Reproduza e baixe antes de sair. A opção Ditar usa o serviço de reconhecimento do navegador e pode processar dados externamente. Para manter tudo no aparelho, digite. O exemplo da reunião funciona sem tradutor. Outros pares dependem da API Translator e de modelos disponíveis no navegador. A pronúncia aproximada é um apoio e não uma nota de proficiência.
4. Em Revisar, responda sem consultar a fonte. Em Diário, acompanhe tentativas, lacunas e próximas revisões. Para uma dupla, use o mesmo aparelho no fim do mapa. Não compartilhe uma conta com dados confidenciais.

## Móvel e implantação

A versão mobile é a aplicação web progressiva em apps/web. apps/mobile contém cópias do manifesto e do worker. O conteúdo institucional está em #home, com entrada de demonstração em #play. A página portátil não instala o worker. Para teste offline carregue a raiz via localhost ou HTTPS, aguarde a instalação do worker, recarregue e teste em modo avião. Atualize a versão do cache em sw.js a cada release. O cache inclui apenas recursos estáticos. Processamento de IA e contas requerem o servidor.

Para uma futura publicação autorizada, use uma instância de homologação isolada, TLS, proxy com limites de tamanho e tempo, cookies seguros, armazenamento persistente protegido e backups cifrados. Aponte a raiz e /api para a mesma origem, sem servir a pasta do repositório. Para o frontend estático apenas, use apps/web na raiz do domínio e desabilite recursos do servidor. Verifique CORS, HTTPS, microfone, CSP, escopo do worker, restauração e logs. Não publique o servidor experimental diretamente. Não houve deploy nesta entrega.

## Módulos opcionais

- Whisper • instale faster-whisper no ambiente do servidor. Obtenha um modelo CTranslate2 compatível em fonte confiável e defina VOZ_ASR para a pasta local. O servidor exige arquivos já presentes, executa em CPU int8 e recusa dados maiores que 20 MB. Faça login antes da transcrição. No computador, a alternativa services/audio/analisar.py trabalha por lote com nomes AAAAMMDD-*.wav, baixa o modelo na primeira execução e solicita revisão por trecho. Importe somente cartoes.json. Guarde originais em pasta protegida.
- Ollama • instale o serviço e um modelo local compatível, confirme com ollama list e defina VOZ_MODEL com o identificador instalado. O servidor usa 127.0.0.1 na porta 11434. Nenhum peso acompanha o projeto. Sem essas dependências, use a busca local por termos. O programa de análise de lote e o servidor são fluxos separados.
- Exemplo de configuração de shell antes de iniciar a API

```sh
export VOZ_HOME="$HOME/.vozilha"
export VOZ_ASR="/caminho/do/modelo"
export VOZ_MODEL="nome-local-instalado"
```

## Contrato da API

Faça requisições JSON com X-Voz igual a 1 e cookie de sessão da mesma origem. Os caminhos abaixo ficam sob /api. Exemplo em Python com servidor de teste ativo

```python
import httpx
with httpx.Client(base_url="http://127.0.0.1:8000", headers={"X-Voz":"1"}) as client:
    result=client.post("/api/checkout",json={"plan":2})
    assert result.json()["charged"] == 0
```

| Método e caminho | Entrada | Efeito |
|---|---|---|
| POST register | user, password, adult=true | Código de recuperação exibido uma vez |
| POST login | user, password | Perfil e cookie por 8 h |
| POST recover | user, password nova, code | Rotação de código e fim das sessões |
| POST save | profile em JSON | Substituição do perfil no cofre |
| POST logout / delete | {} | Sair ou remover a conta |
| POST checkout | plan inteiro de 0 a 4 | ID sintético sem transação |
| POST contact / revoke | kind wait ou support e text, ou id para excluir | Protocolo local |
| GET admin | cookie do operador | Totais e solicitações |
| POST asr | corpo binário | text |
| POST tutor | question, context, mode | answer |

Erros usuais incluem 401 por falta de sessão, 403 por origem, cabeçalho ou permissão, 413 por tamanho, 429 por frequência e 503 por modelo indisponível. Consulte apps/admin para habilitar um operador. Nunca versionar VOZ_HOME.
