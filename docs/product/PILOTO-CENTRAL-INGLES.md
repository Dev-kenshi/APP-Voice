# Vozilha: piloto da Central de Estudos e do Inglês no Trabalho

**Protocolo v1, ainda não executado.** Teste moderado com 10 adultos, no preview fixado ao mesmo commit, usando celulares físicos. São dois objetivos: encontrar fricções nos oito modelos da Central; observar se o participante aplica o padrão de atualização financeira em um caso novo após sete dias. Não mede eficácia causal, fluência ou nível CEFR. Não testar com crianças nem com documentos reais.

## Preparação e recrutamento

- Planeje 5 pessoas em Chrome/Android e 5 em Safari/iOS, de preferência aparelhos variados. Reserve pelo menos uma vaga em cada grupo para alguém que já use TalkBack ou VoiceOver no dia a dia; preserve suas configurações. Autorrelato de inglês básico (não fazer certificação), maior de 18 anos e disponibilidade no D0 e D7. Registre as lacunas se não conseguir essa composição; simulação não substitui participantes/aparelhos.
- Antes de enviar convites, confirme: URL e SHA do preview, acesso sem login pessoal, material fictício, caminho de retorno no mesmo navegador e armazenamento local persistente. Confira o relógio e a janela real de desbloqueio do D7 no preview; não adiante o relógio nem use overrides na coleta humana. Testes internos são anotados à parte e não contam.
- Explique a participação e peça aceite antes de testar; não inclua quem não consentir. Restrinja a agenda/contatos à pessoa que recruta; sem colocar nomes, e-mail, telefone, identificadores do aparelho, áudio, vídeo, diagnósticos, texto livre do participante ou capturas identificáveis na planilha/repo. Use IDs aleatórios (por exemplo, K4M2), categoria Android/iOS, navegador e versão principal, modo tátil ou leitor, tempos, códigos de evento e notas categóricas. Armazene em local privado, não faça commit de respostas. Apague a agenda após fechar D7/recontatos e apague registros individuais em até 30 dias após o relatório; retenha apenas agregado não identificável. Atenda desistência usando o ID até a agregação. Se a hospedagem registrar acessos, informe isso no consentimento e confirme a retenção real antes de recrutar.
- Leitura do moderador: “Estamos testando o produto, não você. São cerca de 30 minutos agora e 10 a 15 minutos daqui a sete dias. A participação é voluntária e você pode parar. Anotaremos resultados e dificuldades com um código, sem guardar sua fala ou gravar sua tela. Use só os exemplos fictícios. Você aceita participar?” Registre somente aceite sim/não e dia em registro privado; não grave a resposta.

**Convite (rascunho; não enviado):** Oi! Estou testando duas atividades do Vozilha no celular: montar um plano de estudos e entender um relatório simples em inglês. Procuro pessoas com 18 anos ou mais, inclusive quem usa TalkBack ou VoiceOver. São cerca de 30 min no primeiro encontro e mais 10 a 15 min sete dias depois. Não precisa falar inglês bem nem enviar documentos. Se topar participar, me avisa e combinamos os horários.

## D0: ordem e tarefas da Central

Alterne a ordem dos módulos Central e Inglês entre vagas para reduzir fadiga. Faça duas tarefas da Central por pessoa. Leia só os cenários, sem citar abas, botões ou títulos exatos. Reinicie cada tarefa na entrada da Central, mantendo o mesmo navegador. Distribua pela matriz, em que as últimas vagas de cada plataforma podem ser destinadas a quem utiliza leitor. Um teste com leitor segue o mesmo roteiro e critérios; não toque pelo participante.

| Código (modelo esperado) | Cenário para ler |
| --- | --- |
| C1 `fac-competencia` | “Você quer revisar em que mês registrar um serviço quando o cliente só paga no mês seguinte.” |
| C2 `fac-estoques` | “Você precisa estudar quais valores entram no custo por unidade de uma mercadoria comprada.” |
| C3 `esc-fracoes` | “Você quer descobrir por que dois pedaços de quatro podem valer o mesmo que um pedaço de dois.” |
| C4 `esc-ciclo-agua` | “Você quer estudar o que acontece com a água de uma poça depois que a chuva passa.” |
| C5 `con-principios` | “Você estuda para uma prova e quer saber quando um anúncio da prefeitura passa a promover a autoridade.” |
| C6 `con-anular-revogar` | “Você estuda para uma prova e quer distinguir um ato ilegal de um ato válido que deixou de ser conveniente.” |
| C7 `enem-percentuais` | “Você está treinando para o Enem e quer praticar o efeito de aplicar um cupom a um preço que já tem desconto.” |
| C8 `enem-energia` | “Você está treinando para o Enem e quer comparar a eletricidade usada por dois aparelhos que ficam ligados por tempos diferentes.” |

| Vaga Android | Tarefas em ordem | Vaga iOS | Tarefas em ordem |
| --- | --- | --- | --- |
| A1 | C1, C5 | I1 | C8, C4 |
| A2 | C6, C2 | I2 | C3, C7 |
| A3 | C3, C7 | I3 | C6, C2 |
| A4 | C8, C4 | I4 | C1, C5 |
| A5 (TalkBack) | C2, C8 | I5 (VoiceOver) | C7, C1 |

Depois de cada cenário: “Encontre um material para começar. Tente a atividade antes de conferir a explicação. Use esse material para deixar um plano salvo com 12 minutos e confirme que consegue encontrá-lo ao voltar para a página.” Não exija acertar a matéria. Verifique seleção correta, descoberta da atividade e explicação, ajuste, salvamento e reabertura após recarregar. Na segunda tarefa, acrescente: “Descubra quem publicou a referência e volte ao seu plano”; aceite identificar a instituição pelo rótulo e voltar ao plano, sem link obrigatório. Não inclua o download como gate; caso oferecido, registre separado.

Limite: 6 min por tarefa (tempo de busca e conclusão; pause apenas por interrupção fora do produto e anote). Frase neutra “O que você tentaria agora?” é permitida uma vez, sem dar direção. Dica concreta encerra o resultado sem ajuda; depois pode ajudar para diagnosticar. Classifique `sem_ajuda`, `com_ajuda`, `nao_concluiu`, `nao_exposto`; registre primeiro obstáculo. Para leitores, anote se título, foco, rótulos, atividade, abrir/recolher resposta e confirmação de salvamento são utilizáveis sem visão e se há perda de foco ou leitura fora de ordem.

## D0: Inglês no Trabalho

Leia: “Você precisa entender dados fictícios e escolher como atualizaria alguém do trabalho em inglês. Use o apoio que aparece na tela, sem tradutor, IA ou explicações do moderador.” Use o mesmo formato e suporte no D7; tecnologia assistiva não é ajuda.
1. Faça primeiro `closing-baseline`: despesas R$32.400 para orçamento de R$30.000; dois comprovantes pendentes, sem atribuir a diferença a viagens; conferir lista/comprovantes e atualizar Ana até segunda, 16h. Registre os **três critérios na primeira submissão, antes de qualquer revisão**, não a melhor nota. Não cole respostas aqui na interface.
2. Faça `closing-practice`: frete R$54.800 para orçamento de R$50.000; duplicidade possível, não confirmada; conferir números e atualizar Paula até sexta, 15h. Permita experimentar o feedback e tentar de novo; registre primeira tentativa, se o feedback foi percebido e se concluiu. Explique o padrão **diferença e direção, fato vs. hipótese, ação e prazo**, sem revelar o caso D7. Marque o horário de D7 a partir da conclusão do treino.

## D7: transferência, sem repetir o treino antes

Faça após 168 h e até 192 h da conclusão da prática; fora disso, anote como tardio, não como D7 no prazo. Peça para voltar pelo mesmo navegador e fazer `closing-transfer` antes de rever o treino. Sem dicas de conteúdo; glossário, leitor de tela e texto continuam disponíveis. Não envie o enunciado antes da sessão. Pergunte no fim se viu o caso antes ou recebeu ajuda externa; sinalize como exposição prévia e retire da análise estrita sem esconder a perda do denominador. Se a etapa não abrir, registre a falha, sem mudar relógio; a avaliação do produto não passa só porque é possível aplicar uma ficha em separado.

**Caso exato D7 (referência do moderador, não entregar antecipadamente):**

> Practice file: Weekly customer payment report, Salvador (fictional). The target was R$80,000. The branch received R$73,200. The bank confirmed that one R$2,000 payment will arrive next week. The report gives no reason for the rest of the gap. Rui needs a short update by 11 a.m. on Thursday. Finance can check the open items in the payment list.
> Apoio: target = meta; payment = pagamento; received = recebido; open items = itens pendentes.

| Critério | Gabarito (cada linha vale 1; erro ou em branco = 0) |
| --- | --- |
| Valor e direção | R$6.800 abaixo da meta (a). |
| Evidência | R$2.000 chegam na próxima semana; o restante da diferença ainda precisa de verificação (c). |
| Ação e prazo | Verificar os pagamentos restantes e atualizar Rui até quinta-feira às 11h (b). |

Compare somente a primeira submissão. No D0 e D7 o produto mede **reconhecimento** com alternativas e glossário. Não trate esse score como habilidade de escrever, falar ou praticar sem apoio. Registre se participantes com leitor encontram perguntas e opções, anunciam seleção e conseguem acessar resultado/feedback em todas as fases. Perguntas finais, sem indução: “Em que momento você ficou sem saber o que fazer?”; “O que você entendeu que precisava verificar antes de atualizar a equipe?”

## Apuração e decisão

- Publique contagens com denominador: recrutados, consentidos, D0 iniciados, expostos à Central, prática concluída, D7 no prazo, D7 com primeira resposta válida e pares D0+D7 sem ajuda de conteúdo. Meta de amostra = 10; se as vagas não forem preenchidas, mostre também a meta faltante, sem usar faltas para melhorar porcentagens.
- Central: acerto de localização e conclusão sem ajuda por modelo `x/atribuídos` (informe também `x/iniciados`), conclusão das duas tarefas por pessoa `x/10`, tempo mediano e intervalo entre concluídas sem ajuda, com n; principais obstáculos por tarefa e plataforma. Mostre resultados do leitor por plataforma sem divulgar identificação.
- Inglês: devolva acertos por critério e mediana 0–3 de D0 e D7 no grupo pareado; mostre `melhorou/igual/piorou` com denominador dos pares, teto D0=3, `3/3 D7 em x/10` e `x/D7 válidos`. Não atribua melhora ao uso do app: não há controle, os casos diferem e há seleção/atrição. Contatos e feedback de moderador não medem retorno espontâneo ou retenção comercial.
- **Passar para um piloto maior, não lançamento:** 5 Android + 5 iOS; cada modelo observado em ≥2 adultos; ≥8/10 concluem as duas tarefas da Central sem ajuda; pelo menos um usuário real de TalkBack e um de VoiceOver por plataforma correspondente concluem Central e fluxo de Inglês; ≥8/10 pares D0+D7 válidos no prazo e ≥6/10 têm 3/3 no D7 na primeira tentativa, sem exposição prévia. Trate todos os cortes como metas de decisão fixadas antes da coleta, não como testes estatísticos.
- **Não ampliar** se houver bloqueio de leitor, perda de plano/progresso, abertura precoce ou bloqueio indevido no D7, feedback enganoso, exposição de dados, gate não satisfeito ou amostra incompleta. Suspenda imediatamente em caso de exposição de dados. Corrija e reteste no aparelho/tecnologia afetado(s); se alterar tarefas, casos, rubrica ou fluxo, abra nova rodada versionada, sem misturar os resultados. Sem usuários reais, status é “não executado”, ainda que o CI esteja verde.

### Como registrar

A planilha-modelo é propositalmente vazia (uma linha por evento); trabalhe numa cópia privada. Eventos: `entrada`, `central_fim`, `ingles_primeira_resposta`, `pratica_fim`, `d7_ausente`, `bloqueio`. Use 0/1 em critérios de inglês e em flags; deixe célula vazia se não aplicável. Incremente evento para falha e resultado separados quando necessário. Não salve frases, nomes dos participantes ou URL com token. Faça o relatório em agregado com SHA do build, n e exceções.
