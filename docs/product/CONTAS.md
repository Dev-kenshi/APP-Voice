# Contas, idade e responsáveis

Sem as chaves abaixo, o onboarding funciona no aparelho e as telas de conta ficam desligadas. Não coloque chaves no Git nem em conversas.

## Variáveis na Vercel

| Variável | Valor |
|---|---|
| SUPABASE_URL | endereço do projeto, igual ao da Arena |
| SUPABASE_SECRET_KEY | chave secreta, só no servidor |
| SUPABASE_PUBLISHABLE_KEY | chave publicável |
| VOZ_SITE_URL | `https://app-voice.vercel.app` |
| VOZ_SOCIAL | provedores prontos, por exemplo `google,spotify`. Aceita google, apple, spotify e twitter (X) |

Atenção. As três primeiras também ligam as salas da Arena. Rode os dois arquivos SQL antes de definir as variáveis.

## Supabase

1. No SQL Editor, rode [arena.sql](../../infrastructure/supabase/arena.sql) e depois [contas.sql](../../infrastructure/supabase/contas.sql).
2. Em Authentication, mantenha a confirmação de e-mail ligada. Defina o endereço do site e libere o retorno `https://app-voice.vercel.app/api/v1/account/callback`.
3. Nos modelos de e-mail, use estes links.
   - Confirmação `{{ .SiteURL }}/api/v1/account/confirm?token_hash={{ .TokenHash }}&type=email`
   - Recuperação `{{ .SiteURL }}/api/v1/account/confirm?token_hash={{ .TokenHash }}&type=recovery`
4. Configure um SMTP próprio antes de abrir ao público. O envio padrão do Supabase é limitado e serve para testes. [CONFERIR limite atual]

## Login social

Crie cada aplicativo no portal do provedor e cole as credenciais no painel do Supabase, em Authentication, Providers. O retorno cadastrado no provedor é `https://SEU-PROJETO.supabase.co/auth/v1/callback`.

| Provedor | Portal | Observação |
|---|---|---|
| Google | console.cloud.google.com | cliente OAuth do tipo Web |
| Apple | developer.apple.com | exige programa pago de desenvolvedor [CONFERIR] |
| Spotify | developer.spotify.com | modo de desenvolvimento limita usuários [CONFERIR] |
| X | developer.x.com | liberar leitura de e-mail. Conferir se o projeto usa o provedor antigo `twitter` [CONFERIR] |

Instagram não foi implementado. A [API de exibição básica terminou em 4/12/2024](https://developers.facebook.com/blog/post/2024/09/04/update-on-instagram-basic-display-api) e a substituta atende contas profissionais. [CONFERIR]

## O que o servidor decide

[age_policy.py](../../services/age_policy.py) é a única fonte das permissões e `/api/v1/account/allow/{recurso}` responde 403 quando a conta não pode.

| Faixa | Acesso |
|---|---|
| 0 a 13 | não cria conta. A recusa vale por 24 horas no navegador, mesmo trocando a data |
| 4 a 13 | perfil criado pelo responsável, com apelido, avatar e PIN. Só estudo |
| 14 a 17 | nada na conta até a aprovação. Depois, estudo e salas com código. O responsável libera IA externa, perfil visível, chat global e mensagens |
| 18 ou mais | chat global, mensagens de desconhecidos e compras exigem idade aferida, ainda sem método definido |

Compras nunca são liberadas para menores. Anúncios personalizados não são liberados para ninguém.

## Progresso entre aparelhos

A pessoa liga a sincronização em cada aparelho, na tela Conta online. O servidor guarda uma cópia com número de versão e recusa gravações baseadas em versão antiga. Se os dois aparelhos mudaram, o app mostra os dois resumos e pede uma escolha. A versão trocada pode ser recuperada no mesmo aparelho. Não há junção automática dos dois progressos. O limite é de 2 MB e os áudios ficam de fora.

## Vozilha Kids

O responsável abre o perfil com o PIN. O servidor encerra a sessão dele naquele navegador e cria uma sessão Kids de 12 horas, que só acessa jogos, tempo e estrelas. Para sair, o mesmo responsável entra de novo. São seis ilhas em duas faixas, de 4 a 7 e de 8 a 13 anos, com narração do aparelho e limite diário de 5, 10 ou 15 minutos. As estrelas vêm dos acertos, nunca do tempo.

## Limites

- Quem limpa os dados do navegador sai da tela do Kids e volta à pergunta de idade. Para crianças pequenas, use também o controle do próprio aparelho.
- O tempo conta de 30 em 30 segundos, com a tela aberta e internet. O dia segue o horário de Brasília.
- As perguntas do Kids e as ideias do guia Bebê ainda não foram revisadas por educador ou pediatra.

- Chat global, mensagens, compras e perfil público ainda não existem no aplicativo. O bloqueio está pronto e cada recurso novo precisa consultar `allow` ou `Person.caps` no servidor.
- O estudo sem conta roda no aparelho. Nele, a faixa de idade vale só no navegador e pode ser apagada por quem limpa os dados.
- A IA externa usa chave do próprio usuário e liga direto ao provedor. O bloqueio dela para adolescentes fica na tela.
- As salas da Arena não exigem conta. Elas abrem por código, sem nome, texto livre ou busca de desconhecidos.
- A data é autodeclarada, e o vínculo registra a declaração do responsável. Nenhum dos dois comprova idade ou parentesco.
- Trocar a senha encerra as renovações de sessão. O acesso já emitido pode durar até vencer, em até uma hora, conforme a configuração do projeto. [CONFERIR]
- Login social, e-mails e políticas do banco só foram testados com um servidor simulado.

## Lei [CONFERIR com advogado]

LGPD art. 14 e ECA Digital, [Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15211.htm), em vigor desde 17/03/2026, com o Decreto 12.880/2026. Leitura parcial, sem os artigos 35 a 41 da lei e 33 a 50 do decreto.

| Tema | Situação |
|---|---|
| Autodeclaração não basta para conteúdo impróprio ou proibido (art. 9) | o app não oferece esse conteúdo. Contato aberto e compras ficam fechados |
| Dado de idade com finalidade única (art. 13) | o aparelho guarda só a faixa. O servidor usa a data apenas para permissões |
| Ferramentas do responsável (arts. 17 e 18) | aprovação, revogação e escolha de recursos. Limite diário e relatório de 7 dias. O limite do adolescente vale com a conta aberta |
| Caixas de recompensa (art. 20) | não existem |
| Perfilamento para anúncios (arts. 22 e 26) | não existe |
| Conta vinculada (art. 24) | vínculo com registro de data, versão dos termos e permissões |

Os textos de [termos e privacidade](../../apps/web/comecar.js) são rascunhos e dependem de revisão jurídica.

## Métricas

A visão `onboarding_resumo` mostra conclusão, tempo, abandono, ativação e faixa de idade por etapa. Os eventos não têm conta, endereço ou identificador.
