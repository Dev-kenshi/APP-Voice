# Escopo, privacidade e validações pendentes

O piloto destina-se a adultos e a material sem informações confidenciais. A marcação de maioridade é declaratória. Visitantes usam armazenamento local simples. O cofre cifra os perfis e contatos com Fernet, com chave no mesmo diretório protegido pelo sistema operacional. Isto não é criptografia ponta a ponta. Nome de conta, métricas e dados baixados podem permanecer legíveis. Senhas são derivadas com scrypt. A retenção escolhida vale para tentativas, aplicada ao abrir o aplicativo e ao atualizar o perfil. No cofre é necessário salvar a alteração. Contatos vencidos são limpos no próximo contato ou consulta administrativa. O histórico não guarda o conteúdo sonoro. O cartão do Clip e exportações ficam fora da exclusão do aplicativo.

Use nomes fictícios, dados de planilhas sintéticos e autorização explícita dos presentes. Mantenha o LED visível e interrompa ao primeiro pedido. Um microfone de lapela não isola a voz. Não use em reuniões de clientes ou em ambientes sensíveis. Não conte com remoção forense em memória flash. Antes do uso comercial, exija revisão de segurança independente, tratamento de arquivos hostis, limites por usuário, segregação de chaves, recuperação de desastre e auditoria de exclusão. Não existe correção automática de pronúncia, detecção garantida de terceiros ou tratamento comprovado de toda língua.

## Mapa de revisão jurídica

Fontes de triagem em research/Referencias.md e Fontes-extra.md. Validar com profissionais locais antes de operar. O projeto não obteve certificados.

- Brasil • documentar finalidade, minimização, base legal e direitos dos titulares sob LGPD. Não tratar uma decisão sobre prova judicial como autorização geral para gravar, compartilhar ou treinar modelos. Avaliar voz biométrica separadamente. Rever proteção infantil e melhor interesse antes de admitir menores. Referências R11, R16, R18, E8 e E18.
- União Europeia • mapear controlador, operadores, transferências, risco e necessidade de avaliação de impacto. Rever regras nacionais de gravação e GDPR. EUA • avaliar leis estaduais e COPPA antes de qualquer oferta infantil. R13, R14 e R19.
- Produto físico • consultar organismo de certificação sobre enquadramento Anatel do conjunto com rádio, segurança do carregador e documentação da bateria. Verificar RED, CE, compatibilidade eletromagnética, materiais e logística de baterias, incluindo aplicabilidade do UN 38.3. R12, R15, R17, E9 e E19.

## Faltam evidências

A campanha, o tutor por regras e o checkout sintético têm cobertura parcial. O HTML não foi executado em celular real. Não há aplicativo nativo publicado, multiplayer online, ranking remoto, correção semântica robusta, currículo gerado automaticamente por especialistas ou sincronização BLE. A página inicial tem trechos em três idiomas. As demais telas são predominantemente em português. Não há provedor de cobrança real. As telas do pedido foram agrupadas por fluxo. A área comercial não tem CRM externo. Nenhum usuário foi entrevistado e nenhuma meta de aprendizagem ou lucro foi comprovada.

Próximo ensaio de usabilidade • quatro grupos de três voluntários adultos, iniciantes, intermediários, avançados e pessoas com baixa familiaridade digital. Medir tempo até primeira resposta, tentativas sem ajuda, erros de navegação, leitura por leitor de tela, ditado, revogação, exportação e uso offline. Critério proposto de pelo menos 9 em 12 chegando à primeira resposta em menos de 60 s sem ajuda. Registrar navegador, versão e dispositivo. Ainda não executado.

Os 110 registros em tests/Validacoes.xlsx cobrem verificações computacionais, inclusive inspeções estáticas e consultas a relatórios. Não contam como ensaios clínicos, testes humanos ou certificação elétrica. Repetir após alterações. Registrar separadamente falhas reais de fabricação.
