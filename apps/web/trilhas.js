// Vozilha • trilhas de prática local. IDs são estáveis, acrescente novos temas ao final.
const cursosVozilha=[
 {
  "title": "Inglês no trabalho",
  "group": "Idiomas",
  "summary": "Reuniões, prazos e pedidos em inglês",
  "lang": "en-US",
  "lessons": [
   [
    "Antes ou até?",
    "Before indica anterioridade. By marca o limite e inclui aquele momento. “By Friday” significa até sexta, inclusive.",
    "O relatório pode chegar na própria sexta. Complete “Send it ___ Friday.”",
    "by",
    "before",
    "after",
    "Before excluiria a sexta. O prazo admite envio na sexta, por isso usamos by.",
    "A revisão precisa acabar antes da reunião. Complete “Finish it ___ the meeting.”",
    "before",
    "Before exige que a revisão já esteja pronta quando a reunião começar."
   ],
   [
    "Pedidos educados",
    "“Could you” seguido do verbo em sua forma básica apresenta um pedido cortês. Exemplo • Could you open the file?",
    "Peça que alguém envie a nota fiscal.",
    "Could you send the invoice?",
    "Could you sends the invoice?",
    "You sending the invoice?",
    "Depois de could, send não recebe s. A pergunta começa com o auxiliar.",
    "Complete com “verificar” em inglês. Could you ___ the report?",
    "check~verify",
    "Use o verbo sem to depois de could you."
   ],
   [
    "Explicar mudanças",
    "Use from para o valor inicial, to para o final e by para a diferença. Sales rose from 10 to 15, ou seja, subiram 5.",
    "As vendas foram de 20 a 28. Complete “Sales rose by ___ units.”",
    "8",
    "20",
    "28",
    "By pede a diferença entre os níveis. Faça 28 menos 20.",
    "O estoque caiu de 90 para 65. Complete “Stock fell ___ 65 units.”",
    "to",
    "To vem antes do valor final. By 25 indicaria o tamanho da queda."
   ]
  ],
  "challenge": [
   "Um cliente precisa receber o arquivo até terça e você quer pedir uma revisão antes da reunião. Escreva as duas frases em inglês.",
   "Use by com a data limite.",
   "Use before para a reunião.",
   "Could you review the file before the meeting? I need to send it by Tuesday."
  ]
 },
 {
  "title": "Matemática do dia a dia",
  "group": "Exatas",
  "summary": "Porcentagem, frações e proporções",
  "lang": "pt-BR",
  "lessons": [
   [
    "Calcular uma parte",
    "Por cento significa em cada cem. Divida a taxa por 100 e multiplique pela base. 15% de 200 são 0,15 × 200 = 30.",
    "Quanto é 25% de 80?",
    "20",
    "25",
    "60",
    "Um quarto de 80 vale 20. O restante seria 60.",
    "Um ingresso custa 120 e tem 10% de desconto. Qual é o preço final em reais?",
    "108",
    "A economia é 12. Retire esse valor dos 120 iniciais."
   ],
   [
    "Comparar frações",
    "Coloque as partes no mesmo denominador. Dois terços equivalem a oito doze avos, já três quartos são nove doze avos.",
    "Qual fração é maior?",
    "3/4",
    "2/3",
    "São iguais",
    "Nove partes de doze superam oito partes do mesmo tamanho.",
    "Você já leu 3/5 de um livro de 150 páginas. Quantas faltam?",
    "60",
    "Cada quinto tem 30 páginas e faltam dois quintos."
   ],
   [
    "Usar proporções",
    "Ao manter o preço por unidade, calcule primeiro quanto custa uma unidade. Três cadernos por 18 dão 6 por caderno.",
    "Se 4 caixas iguais custam 36, quanto custam 7?",
    "63",
    "49",
    "72",
    "Cada caixa custa 9. Multiplique 9 por 7.",
    "Cinco litros cobrem 40 metros quadrados. Quantos litros cobrem 72 nas mesmas condições?",
    "9",
    "Cada litro cobre 8 metros quadrados. Divida 72 por 8."
   ]
  ],
  "challenge": [
   "Três itens custam 60 no total. Quanto custam cinco com 20% de desconto? Explique como chegou ao valor.",
   "Encontre o preço unitário.",
   "Calcule o preço de cinco antes de descontar.",
   "60 ÷ 3 = 20 por item. Cinco custariam 100. O desconto de 20 deixa 80."
  ]
 },
 {
  "title": "Contabilidade do zero",
  "group": "Negócios",
  "summary": "Balanço, lucro bruto e fluxo de caixa",
  "lang": "pt-BR",
  "lessons": [
   [
    "Equação patrimonial",
    "Ativo é o conjunto de recursos controlados. Passivo reúne obrigações. A diferença é o patrimônio líquido. Se há 90 em ativos e 30 em dívidas, sobram 60.",
    "Uma empresa tem 150 de ativo e 60 de passivo. Qual é o patrimônio líquido?",
    "90",
    "210",
    "60",
    "O valor residual é 150 menos 60. Somar obrigações aos ativos contaria parte dos recursos duas vezes.",
    "Os ativos somam 480 e o patrimônio líquido é 175. Qual o passivo?",
    "305",
    "Reorganize a equação. Passivo = ativo menos patrimônio líquido."
   ],
   [
    "Apurar lucro bruto",
    "Subtraia da receita líquida o custo apenas das mercadorias vendidas. Estoque ainda não vendido continua no ativo.",
    "Uma loja vende 3 de 5 peças, cada uma por 40, com custo de 15 por peça. Sem deduções, qual o lucro bruto?",
    "75",
    "45",
    "120",
    "Receita de 120 menos 45 de custo. O custo das duas peças restantes fica no estoque.",
    "Receita líquida de 600 e custo da mercadoria vendida de 390. Qual o lucro bruto?",
    "210",
    "O custo consumido reduz a receita em 390."
   ],
   [
    "Distinguir caixa e resultado",
    "O recebimento pode vir depois da venda. Uma venda de 80 a prazo gera receita agora, mas nenhum dinheiro entra hoje.",
    "Venda de 100 a prazo e pagamento de 60 de custo hoje. Qual a variação do caixa hoje?",
    "-60",
    "40",
    "100",
    "O recebimento de hoje foi zero e o pagamento foi 60. O lucro de 40 é outra medida.",
    "Uma venda de 150 gerou entrada de 50. O custo pago foi 90. Quanto variou o caixa?",
    "-40",
    "Considere apenas 50 recebidos menos 90 pagos. O restante fica a receber."
   ]
  ],
  "challenge": [
   "Venda de 240, com 80 recebidos hoje e custo de 140 pago hoje. Explique ao dono da loja por que a venda deu lucro e o saldo caiu.",
   "Mostre lucro e caixa separadamente.",
   "Identifique o valor ainda a receber.",
   "Lucro bruto de 100. O caixa diminuiu 60 e ainda há 160 a receber."
  ]
 },
 {
  "title": "Excel e análise de dados",
  "group": "Tecnologia",
  "summary": "Planilhas, indicadores e decisões",
  "lang": "pt-BR",
  "lessons": [
   [
    "Referência absoluta",
    "Ao copiar uma fórmula, a referência relativa muda. Os dois sinais de dólar fixam coluna e linha, como em $B$2.",
    "A alíquota em F1 deve ficar fixa em todas as cópias. Qual referência usar?",
    "$F$1",
    "F1",
    "F$1",
    "F$1 fixa apenas a linha. $F$1 preserva as duas coordenadas.",
    "Copie =A2*$F$1 uma linha para baixo. Qual a nova fórmula? Escreva sem espaços.",
    "=A3*$F$1",
    "A2 muda para A3. O endereço da alíquota permanece igual."
   ],
   [
    "Somar ou contar",
    "Em português, SOMA adiciona os valores de um intervalo. CONT.NÚM conta células numéricas. A1:A3 inclui três linhas.",
    "A1, A2 e A3 valem 4, 7 e 9. Qual o resultado de =SOMA(A1:A3)?",
    "20",
    "3",
    "11",
    "Os dois pontos incluem as duas extremidades e as células entre elas.",
    "Há os números 4, 0 e 9 e uma célula vazia. Qual o resultado de CONT.NÚM nesse intervalo?",
    "3",
    "Zero também é número. Uma célula vazia não é contada."
   ],
   [
    "Construir o indicador",
    "A taxa global usa totais. Um lote com 1 erro em 10 e outro com 1 em 90 somam 2 erros em 100, ou 2%.",
    "A equipe A fez 9 de 10 e a B fez 51 de 90. Qual a taxa global?",
    "60%",
    "73,3%",
    "90%",
    "Some 9 e 51 e divida pelo total de 100. As equipes têm volumes diferentes.",
    "Uma filial acertou 18 de 20 e outra 42 de 60. Qual a taxa global em %, sem o símbolo?",
    "75",
    "60 acertos em 80 tentativas dão 0,75."
   ]
  ],
  "challenge": [
   "O setor A teve 15 acertos em 20 e o B teve 40 em 80. Escreva como calcular a taxa geral em uma planilha.",
   "Some os acertos dos setores.",
   "Divida pelo total de tentativas.",
   "Com acertos na coluna A e tentativas na B, use =SOMA(A2:A3)/SOMA(B2:B3). O resultado é 55%."
  ]
 },
 {
  "title": "Programação em Python",
  "group": "Tecnologia",
  "summary": "Variáveis, decisões e repetição",
  "lang": "pt-BR",
  "lessons": [
   [
    "Atualizar valores",
    "Em Python, = atribui o valor calculado à direita. Se x começa em 3 e fazemos x = x + 2, o novo x será 5.",
    "x começa em 4. Depois de x = x * 3, quanto vale x?",
    "12",
    "7",
    "4",
    "O asterisco multiplica. Primeiro avalie 4 vezes 3, depois guarde o resultado.",
    "x recebe 9. Executamos x = x - 4 e em seguida x = x * 2. Qual o valor final?",
    "10",
    "O segundo cálculo já usa o valor atualizado, 5."
   ],
   [
    "Comparar condições",
    "O operador >= inclui o limite. Já > exige valor estritamente maior. Uma comparação produz True ou False.",
    "Qual condição aceita 18 e rejeita 17 para idade inteira?",
    "idade >= 18",
    "idade > 18",
    "idade == 17",
    "O operador >= inclui 18. O sinal > só aceitaria a partir de 19.",
    "Qual o resultado de 12 > 12 em Python?",
    "False",
    "A comparação estrita de dois valores iguais é falsa."
   ],
   [
    "Ler uma sequência",
    "range(2, 5) percorre 2, 3 e 4. O limite final fica fora. sum soma os valores de uma sequência.",
    "Qual o resultado de sum(range(1, 4))?",
    "6",
    "10",
    "4",
    "Somamos apenas 1, 2 e 3.",
    "Quantos valores são percorridos em range(3, 9)?",
    "6",
    "Os números são 3, 4, 5, 6, 7 e 8. O 9 ficou fora."
   ]
  ],
  "challenge": [
   "Crie uma expressão em Python que some os inteiros de 3 a 7 e compare o total com 25, incluindo o limite.",
   "Inclua o número 7 na soma.",
   "Use uma comparação que aceite igualdade.",
   "sum(range(3, 8)) >= 25 resulta em True. A soma é 25."
  ]
 },
 {
  "title": "Ciências e astronomia",
  "group": "Ciências",
  "summary": "Movimento, fases da Lua e experimentos",
  "lang": "pt-BR",
  "lessons": [
   [
    "Rapidez média",
    "Para encontrar rapidez média, divida distância total pelo tempo total, incluindo as paradas. Uma viagem de 120 km em 3 horas dá 40 km/h.",
    "Uma pessoa percorre 100 m em 20 s e descansa 5 s. Qual a média em m/s no período todo?",
    "4",
    "5",
    "20",
    "O tempo total foi 25 s. Excluir a parada levaria a 5 m/s.",
    "Uma viagem de 180 km durou 2 horas em movimento e 1 hora de pausa. Qual a rapidez média em km/h?",
    "60",
    "Divida 180 por 3 horas, incluindo a pausa."
   ],
   [
    "Por que a Lua muda?",
    "O Sol ilumina aproximadamente metade da Lua. Conforme ela orbita a Terra, muda a fração iluminada que conseguimos ver. Uma bola ao lado de uma lanterna ajuda a visualizar.",
    "O que explica as fases mais comuns da Lua?",
    "A posição relativa entre Sol, Terra e Lua",
    "A sombra da Terra todos os meses",
    "A Lua acendendo e apagando",
    "A sombra da Terra é relevante em um eclipse lunar. As fases decorrem da geometria de iluminação.",
    "Na fase cheia, vemos quase todo o disco iluminado. Como se chama a fase em que a face iluminada fica quase toda voltada para longe de nós? Responda com uma palavra.",
    "nova",
    "Na Lua nova, o lado voltado para a Terra fica quase todo sem luz solar direta."
   ],
   [
    "Comparação justa",
    "Para estudar um efeito, mude uma variável por vez e mantenha as demais condições comparáveis. Repita as observações.",
    "Quer comparar a iluminação de duas lâmpadas. Qual desenho é mais útil?",
    "Mesma distância e mesmo medidor",
    "Distâncias diferentes e medidores diferentes",
    "Comparar só a embalagem",
    "Variar distância e medidor junto com a lâmpada torna difícil isolar a causa.",
    "A única diferença planejada entre duas observações é a distância da fonte de luz. Qual é a variável manipulada?",
    "distância",
    "O que varia por escolha do investigador é a distância."
   ]
  ],
  "challenge": [
   "Como verificar se mudar a posição de uma bola altera a parte iluminada que você vê?",
   "Separe a iluminação real do que o observador enxerga.",
   "Mantenha a mesma fonte de luz e compare duas posições.",
   "Fixe a luz e o observador. Mova a bola sem fazer sombra. O lado iluminado aponta para a luz, mas a parte visível muda."
  ]
 },
 {
  "title": "Negócios e logística",
  "group": "Negócios",
  "summary": "Margem, ponto de equilíbrio e entregas",
  "lang": "pt-BR",
  "lessons": [
   [
    "Margem de contribuição",
    "Preço menos custos e despesas variáveis por unidade dá a contribuição à cobertura dos fixos. Um produto de 20 com gasto variável de 12 contribui com 8.",
    "Preço de 50 e gasto variável de 32. Quanto sobra por venda antes dos fixos?",
    "18",
    "32",
    "82",
    "Subtraia os 32 que acompanham essa venda.",
    "Uma venda de 80 tem custo variável de 45 e comissão de 5. Qual a contribuição em reais?",
    "30",
    "Tanto custo quanto comissão variam com a venda."
   ],
   [
    "Ponto de equilíbrio",
    "Divida o custo fixo pela contribuição de cada unidade. Se o resultado for fracionário, arredonde para cima ao vender peças inteiras.",
    "Custos fixos de 90 e contribuição de 10. Quantas vendas cobrem os fixos?",
    "9",
    "10",
    "90",
    "Nove vendas geram exatamente 90 de contribuição.",
    "Seu custo fixo é 101 e a contribuição é 10 por peça. Qual o menor número de peças para não ter prejuízo?",
    "11",
    "Dez peças dão apenas 100. A décima primeira cobre o que faltou."
   ],
   [
    "Medir entregas",
    "OTIF conta pedidos entregues dentro do prazo e completos ao mesmo tempo. Divida os pedidos com as duas condições pelo total.",
    "Das 10 entregas, 9 foram pontuais e apenas 8 dessas vieram completas. Qual o OTIF?",
    "80%",
    "90%",
    "100%",
    "Oito satisfazem as duas condições. Ser pontual sozinho não basta.",
    "De 40 pedidos, 36 chegaram completos e no prazo. Em percentual, sem o símbolo, qual o OTIF?",
    "90",
    "36 dividido por 40 equivale a 0,90."
   ]
  ],
  "challenge": [
   "Uma loja vende por 36, gasta 21 por unidade e tem 160 de custos fixos. Quantas vendas cobrem os custos?",
   "Calcule a contribuição unitária.",
   "Confira se o arredondamento cobre os custos.",
   "A contribuição é 15. Dez vendas geram 150 e onze geram 165. São necessárias 11."
  ]
 },
 {
  "title": "História e sociedade",
  "group": "Humanas",
  "summary": "Fontes, cronologia e interpretação",
  "lang": "pt-BR",
  "lessons": [
   [
    "Ler uma fonte",
    "Uma fonte primária é um registro original relevante à pergunta. Um diário pode relatar a experiência de quem escreveu, sem representar toda a população.",
    "Para estudar o cotidiano de uma viajante em 1910, qual é o registro direto?",
    "O diário dela em 1910",
    "Uma resenha atual",
    "Um resumo escolar posterior",
    "O diário registra seu ponto de vista. Uma leitura crítica ainda deve procurar omissões.",
    "Uma carta original escrita por um participante do evento é fonte primária ou secundária para a experiência dele?",
    "primária",
    "A ligação com a experiência original é direta."
   ],
   [
    "Séculos",
    "No calendário da era comum, o século 1 vai do ano 1 ao 100. O século 19 começa em 1801 e termina em 1900.",
    "Em qual século ocorreu o ano de 1901?",
    "20",
    "19",
    "21",
    "O ano 1900 fechou o século 19 e o seguinte abriu o século 20.",
    "Em que século fica 1800? Use algarismos.",
    "18",
    "O último ano do século 18 é 1800."
   ],
   [
    "Separar observação de hipótese",
    "Uma data ou uma contagem registrada pode ser conferida. Uma explicação causal exige evidências adicionais e análise de outras causas.",
    "Qual frase descreve uma observação sem atribuir causa?",
    "O arquivo contém 12 cartas",
    "A crise causou todas as viagens",
    "O medo explica a partida",
    "Contar documentos não revela sozinho por que as pessoas agiram.",
    "“Choveu e, por isso, todos desistiram” é uma observação simples ou hipótese causal? Escreva observação ou hipótese.",
    "hipótese",
    "A causa proposta precisa ser investigada."
   ]
  ],
  "challenge": [
   "Um diário de 1899 atribui a saída de uma família à seca. O que esse documento permite afirmar? O que exigiria outra fonte?",
   "Identifique a época e o tipo de registro.",
   "Diferencie o relato da família de uma conclusão geral.",
   "É um registro primário do século 19. A família atribuiu sua saída à seca. Para generalizar, eu compararia outros relatos e registros do período."
  ]
 },
 {
  "title": "Arte e design",
  "group": "Criação",
  "summary": "Cor, composição e contraste",
  "lang": "pt-BR",
  "lessons": [
   [
    "Misturar luz",
    "No modelo RGB, cada pixel combina luz vermelha, verde e azul. Se os três canais estão no máximo, vemos branco.",
    "Em RGB, vermelho e verde no máximo com azul zerado formam qual cor?",
    "Amarelo",
    "Azul",
    "Preto",
    "A mistura é de luz. Somar verde e vermelho produz amarelo.",
    "Qual canal falta elevar ao máximo para que RGB(255,255,0) vire branco?",
    "azul~B",
    "O terceiro canal controla a luz azul."
   ],
   [
    "Guiar o olhar",
    "Hierarquia visual organiza o que se percebe primeiro. Tamanho, posição e contraste separam título, conteúdo e detalhes.",
    "Um anúncio tem seis elementos iguais. Como destacar a data principal?",
    "Aumentar a data e agrupar os detalhes",
    "Aumentar tudo igualmente",
    "Usar a mesma ênfase em tudo",
    "A diferença relativa direciona o olhar. Aumentar tudo mantém a competição.",
    "O cartaz deve ser lido na ordem título, data, local. Que elemento deve receber maior destaque?",
    "título",
    "O primeiro nível dá contexto ao restante."
   ],
   [
    "Espaço negativo",
    "O espaço sem informação também comunica. Aproximar itens relacionados e afastar grupos distintos sugere organização.",
    "Qual legenda tende a ser associada à fotografia certa?",
    "A que fica próxima da foto",
    "A que fica entre duas fotos à mesma distância",
    "A que está no outro lado da página",
    "A proximidade reduz a ambiguidade visual.",
    "Para separar dois grupos, o espaço entre eles deve ser maior ou menor que o espaço entre elementos do mesmo grupo?",
    "maior",
    "Um intervalo maior delimita os grupos."
   ]
  ],
  "challenge": [
   "Descreva um cartaz de evento com título, data, local e duas fotos de artistas.",
   "Deixe clara a ordem de leitura.",
   "Explique como agrupar legendas e separar seções.",
   "Título maior, data em segundo plano e local logo abaixo. Cada legenda fica perto da sua foto, com mais espaço entre os dois grupos."
  ]
 },
 {
  "title": "Engenharia e desenho técnico",
  "group": "Tecnologia",
  "summary": "Escala, unidades e área",
  "lang": "pt-BR",
  "lessons": [
   [
    "Trocar unidades",
    "Um metro equivale a 100 centímetros. Um centímetro equivale a 10 milímetros. Escolha a unidade antes de comparar medidas.",
    "Quanto mede 3,2 cm em mm?",
    "32",
    "320",
    "0,32",
    "Multiplicar por dez converte centímetros em milímetros.",
    "Um desenho indica 1,25 m. Qual o comprimento em centímetros?",
    "125",
    "Multiplique 1,25 por 100."
   ],
   [
    "Interpretar uma escala",
    "Em escala 1 a 20, cada centímetro no desenho representa 20 centímetros reais. Mantenha as unidades iguais.",
    "No desenho 1 a 50, uma linha mede 3 cm. Qual o comprimento real em cm?",
    "150",
    "53",
    "0,06",
    "A medida real é cinquenta vezes o desenho.",
    "Em escala 1 a 100, uma parede real de 4 metros ocupa quantos centímetros no papel?",
    "4",
    "Converta os 4 m para 400 cm e divida por 100."
   ],
   [
    "Área e perímetro",
    "No retângulo, a área é base vezes altura. O perímetro soma os quatro lados. Um retângulo de 2 por 3 tem área 6 e perímetro 10.",
    "Qual a área de uma placa de 4 cm por 7 cm em centímetros quadrados?",
    "28",
    "22",
    "11",
    "Para cobrir a superfície, multiplique os comprimentos.",
    "Uma moldura contorna esse retângulo de 4 por 7 cm. Qual o comprimento do contorno em cm?",
    "22",
    "São dois lados de 4 e dois de 7."
   ]
  ],
  "challenge": [
   "Uma sala retangular mede 3 por 5 metros. Descreva a planta na escala 1 a 100 e calcule a área real.",
   "Converta metros em centímetros.",
   "Diferencie área de perímetro.",
   "300 e 500 cm viram 3 e 5 cm no papel. A área real é 15 metros quadrados."
  ]
 },
 {
  "title": "Direito e cidadania",
  "group": "Humanas",
  "summary": "Leitura crítica de regras e documentos fictícios",
  "lang": "pt-BR",
  "lessons": [
   [
    "Localizar o destinatário",
    "Para interpretar um regulamento, identifique primeiro a quem ele se aplica. Vamos usar apenas regras inventadas de um clube.",
    "“Visitantes devem retirar crachá.” Quem recebeu essa obrigação?",
    "Visitantes",
    "Diretores",
    "Fornecedores de crachás",
    "O texto nomeia o grupo ao qual dirige a exigência.",
    "“Monitores devem registrar a entrada dos alunos.” Quem faz o registro?",
    "monitores~os monitores",
    "Quem pratica a ação é o sujeito monitores."
   ],
   [
    "Distinguir permissão e obrigação",
    "Em nossa regra fictícia, pode indica escolha e deve indica obrigação. Não amplie o alcance de uma regra sem ler suas condições.",
    "“O associado pode reservar a sala.” O que está expresso?",
    "Permissão",
    "Obrigação",
    "Proibição",
    "A reserva é uma opção.",
    "“O associado deve apresentar o cartão.” A regra expressa permissão ou obrigação?",
    "obrigação",
    "Deve indica a ação exigida neste exemplo."
   ],
   [
    "Verificar exceções",
    "Leia a frase inteira. Uma exceção restringe o conjunto de situações abrangidas pela regra principal.",
    "“Todos usam crachá, exceto os árbitros.” Quem está explicitamente dispensado?",
    "Árbitros",
    "Jogadores",
    "Torcedores",
    "A expressão exceto indica a exceção.",
    "“A sala fecha às 18h, exceto às sextas, quando fecha às 20h.” A que horas fecha na sexta? Use só o número.",
    "20",
    "A condição específica substitui o horário geral nesse dia."
   ]
  ],
  "challenge": [
   "Interprete a regra fictícia “Visitantes devem usar crachá, exceto no sábado”. Um visitante de domingo precisa dele? E no sábado?",
   "Identifique o destinatário e a obrigação.",
   "Aplique a exceção ao dia correto.",
   "No domingo o visitante deve usar o crachá. No sábado a regra o dispensa."
  ]
 },
 {
  "title": "Saúde e movimento",
  "group": "Ciências",
  "summary": "Leitura de tabelas e estudos com dados fictícios",
  "lang": "pt-BR",
  "lessons": [
   [
    "Ler uma tabela",
    "Uma tabela de atividades pode trazer minutos por sessão ou por semana. Antes de somar, confira qual é a unidade usada.",
    "Três registros de 15 minutos correspondem a qual duração total?",
    "45 minutos",
    "15 minutos",
    "60 minutos",
    "Some as três durações registradas.",
    "Uma planilha registra 20, 15 e 25 minutos de caminhada. Qual a média em minutos?",
    "20",
    "O total de 60 minutos é dividido por três registros."
   ],
   [
    "Identificar um viés",
    "Uma amostra escolhida em um único ambiente pode deixar de fora grupos importantes. Uma pesquisa em um clube descreve seus respondentes.",
    "Entrevistaram apenas nadadores. Qual afirmação é mais defensável?",
    "Os dados descrevem o grupo ouvido",
    "Toda a cidade se comporta assim",
    "Toda atividade tem o mesmo resultado",
    "Uma amostra de conveniência limita a generalização.",
    "Uma pesquisa com 20 membros de um clube permite afirmar o hábito de toda a cidade? Responda sim ou não.",
    "não",
    "A seleção não cobre a diversidade da cidade."
   ],
   [
    "Mudança absoluta e relativa",
    "Uma participação que vai de 20% a 30% sobe 10 pontos percentuais. Em relação aos 20% iniciais o aumento é de 50%.",
    "A participação em uma atividade passou de 40% para 50%. Quantos pontos percentuais aumentou?",
    "10",
    "25",
    "50",
    "Pontos percentuais resultam da subtração direta das taxas.",
    "De 40% para 50%, qual o aumento relativo em %, sem o símbolo?",
    "25",
    "A diferença 10 dividida pelo valor inicial 40 é 0,25."
   ]
  ],
  "challenge": [
   "Um clube ouviu 50 participantes. A adesão subiu de 20% a 30%. Como comunicar isso sem exagerar?",
   "Calcule pontos percentuais e mudança relativa.",
   "Restrinja a conclusão ao grupo estudado.",
   "Entre os participantes, a taxa aumentou 10 pontos percentuais, ou 50% em relação ao valor inicial. Não é uma estimativa para a cidade."
  ]
 },
 {
  "title": "Música e palco",
  "group": "Criação",
  "summary": "Pulso, compassos e estrutura de uma canção",
  "lang": "pt-BR",
  "lessons": [
   [
    "Encontrar o pulso",
    "BPM conta batidas por minuto. A 60 BPM há uma batida por segundo. A 120 BPM há duas.",
    "A 120 BPM, quantas batidas há em 10 segundos?",
    "20",
    "10",
    "120",
    "São duas batidas por segundo durante dez segundos.",
    "A 90 BPM, quantas batidas há em 20 segundos?",
    "30",
    "Vinte segundos são um terço de um minuto."
   ],
   [
    "Contar compassos",
    "Em um compasso de quatro tempos, conte 1, 2, 3, 4 e recomece no próximo. O tempo é a unidade de contagem.",
    "Quantos tempos têm três compassos completos de quatro tempos?",
    "12",
    "7",
    "16",
    "Cada grupo contém quatro tempos.",
    "Um trecho de 24 tempos está em compasso de três tempos. Quantos compassos completos ele tem?",
    "8",
    "Divida 24 em grupos de três."
   ],
   [
    "Reconhecer uma forma",
    "Letras iguais indicam seções que voltam. Em A B A, a seção inicial reaparece no final. A letra não indica uma nota musical aqui.",
    "Na sequência A B A C, qual seção se repete?",
    "A",
    "B",
    "C",
    "A ocupa a primeira e a terceira posições.",
    "Na forma A B B A, quantas seções diferentes há?",
    "2",
    "Há quatro ocorrências, mas só dois tipos, A e B."
   ]
  ],
  "challenge": [
   "Uma música tem quatro compassos de quatro tempos em cada seção. Em A B A, quanto dura o trecho a 120 BPM?",
   "Conte todos os tempos, inclusive a repetição.",
   "Converta batidas por minuto em segundos.",
   "São 3 × 4 × 4 = 48 tempos. A 120 BPM são duas batidas por segundo, logo 24 segundos."
  ]
 },
 {
  "title": "Aprender a aprender",
  "group": "Autonomia",
  "summary": "Memória, fontes e transferência",
  "lang": "pt-BR",
  "lessons": [
   [
    "Recuperar sem olhar",
    "Feche o material e tente explicar a ideia antes de conferir. A diferença entre o que você lembrou e a fonte mostra exatamente o que revisar.",
    "Você acabou de ler um capítulo. Como descobrir o que consegue recordar?",
    "Escrever as ideias com o livro fechado",
    "Reler o texto imediatamente",
    "Copiar o parágrafo em destaque",
    "Produzir uma resposta sem consultar permite detectar lacunas que a familiaridade esconde.",
    "Para testar a recordação, o material deve ficar aberto ou fechado na primeira tentativa?",
    "fechado",
    "Confira a fonte depois da tentativa."
   ],
   [
    "Examinar fontes",
    "Procure a origem de uma afirmação, a data e o método usado. Várias páginas que repetem o mesmo levantamento dependem da mesma evidência.",
    "Três sites citam a mesma pesquisa. Quantos estudos independentes isso representa?",
    "1",
    "3",
    "4",
    "O número de publicações que repetem o dado não multiplica os estudos.",
    "Dois jornais citam o levantamento A. Outro cita o levantamento B, independente. Quantos levantamentos distintos foram usados?",
    "2",
    "Conte as origens A e B, sem duplicar A."
   ],
   [
    "Testar transferência",
    "Transfira o princípio a um caso que muda os números ou o contexto. Registre se precisou de pistas e explique por que a solução funciona.",
    "Qual resultado traz evidência mais forte de autonomia?",
    "Resolver um caso novo uma semana depois",
    "Repetir o exemplo olhando a resposta",
    "Terminar um vídeo",
    "O novo caso exige que você reconheça quando aplicar a ideia sem imitar o modelo.",
    "Uma pessoa repetiu o mesmo exemplo com a resposta aberta. Já demonstrou transferência independente? Sim ou não.",
    "não",
    "Teste com um caso diferente e sem apoio."
   ]
  ],
  "challenge": [
   "Planeje uma prova de que você sabe aplicar uma ideia nova no trabalho.",
   "Preveja uma tentativa sem consulta e uma fonte para conferir.",
   "Mude o contexto e teste em outro dia.",
   "Hoje resolvo de memória e confiro a regra na fonte. Em uma semana vou criar um caso com dados diferentes, resolver sem ajuda e anotar onde errei."
  ]
 },
 {
  "title": "Natureza e produção",
  "group": "Ciências",
  "summary": "Água, amostras e interpretação ambiental",
  "lang": "pt-BR",
  "lessons": [
   [
    "Medir chuva",
    "Um milímetro de chuva uniforme sobre um metro quadrado corresponde a um litro de água. Desconsidere perdas nos exemplos.",
    "Cinco milímetros sobre 4 metros quadrados correspondem a quantos litros?",
    "20",
    "9",
    "1,25",
    "Multiplique a altura em milímetros pela área em metros quadrados.",
    "Oito milímetros sobre 12 metros quadrados correspondem a quantos litros?",
    "96",
    "Oito litros por metro quadrado vezes doze metros quadrados."
   ],
   [
    "Amostragem",
    "Faça observações em diferentes partes de uma área para reduzir o risco de medir uma condição muito localizada.",
    "Para observar a vegetação de um parque, qual plano cobre mais ambientes?",
    "Distribuir amostras entre diferentes setores",
    "Usar uma única árvore",
    "Observar só o portão",
    "Uma cobertura espacial maior ajuda a representar as diferenças entre setores.",
    "Há 5 setores e você examina 3 pontos em cada. Qual o total de pontos?",
    "15",
    "São cinco grupos de três."
   ],
   [
    "Comparar períodos",
    "A diferença entre totais só é comparável quando o período também é comparável. Para períodos diferentes, calcule uma taxa por dia.",
    "Um reservatório recebeu 30 litros em 3 dias. Qual a média diária?",
    "10",
    "30",
    "90",
    "Divida volume pelo número de dias.",
    "Outro recebeu 42 litros em 6 dias. Qual a média diária em litros?",
    "7",
    "Quarenta e dois dividido por seis é sete."
   ]
  ],
  "challenge": [
   "Duas áreas de 5 e 10 metros quadrados receberam 4 mm de chuva cada. Compare os volumes sem perdas.",
   "Use a mesma altura nos dois cálculos.",
   "Explique por que os volumes diferem.",
   "Na primeira são 20 litros e na segunda 40. A altura é igual, mas a superfície da segunda é o dobro."
  ]
 },
 {
  "title": "Vida prática",
  "group": "Autonomia",
  "summary": "Receitas, tempo e comparação de preços",
  "lang": "pt-BR",
  "lessons": [
   [
    "Ajustar porções",
    "Se o número de porções dobra, a quantidade de cada ingrediente também dobra na mesma proporção. Para outras mudanças, use porções novas divididas pelas antigas.",
    "Uma receita usa 200 g para 4 porções. Quantos gramas usa para 6?",
    "300",
    "400",
    "250",
    "Cada porção usa 50 g. Seis porções usam 300 g.",
    "Uma receita usa 600 ml para 8 pessoas. Quantos ml para 2?",
    "150",
    "Duas pessoas são um quarto de oito. Divida o volume por quatro."
   ],
   [
    "Planejar de trás para a frente",
    "Comece no horário final e subtraia cada etapa necessária. Para terminar às 10h após 20 minutos de atividade, comece às 9h40.",
    "Uma tarefa dura 35 minutos e termina às 14h. Quando começa?",
    "13h25",
    "13h35",
    "14h35",
    "Subtraia 35 de 60 minutos e recue uma hora.",
    "A aula inicia às 9h. Antes dela há 15 minutos de preparação e 30 de deslocamento. Quando começar? Use HH:MM.",
    "08:15~8:15~8h15",
    "São 45 minutos antes das nove."
   ],
   [
    "Preço por unidade",
    "Compare embalagens na mesma unidade. Dividir preço por quantidade revela quanto custa cada item.",
    "Um pacote de 6 itens custa 18. Qual o preço por item?",
    "3",
    "6",
    "12",
    "O preço se distribui entre seis itens.",
    "Quatro unidades custam 16 e oito custam 24. Quantos reais por item você economiza na segunda opção?",
    "1",
    "O primeiro custa 4 e o segundo custa 3 por unidade."
   ]
  ],
  "challenge": [
   "Uma receita para 4 usa 300 g. Você quer servir 6 pessoas às 12h e leva 45 minutos no preparo. Como se organiza?",
   "Converta a quantidade de ingrediente.",
   "Reserve tempo suficiente antes de servir.",
   "Preciso de 450 g e começo às 11h15 se os 45 minutos já incluem todo o preparo."
  ]
 },
 {
  "title": "Carreira e pesquisa",
  "group": "Autonomia",
  "summary": "Entrevistas, hipóteses e síntese",
  "lang": "pt-BR",
  "lessons": [
   [
    "Mostrar resultados",
    "Ao contar uma experiência, situe o problema, explique sua ação e mostre o resultado observado. Evite números que não consiga demonstrar.",
    "Qual frase mostra uma ação e um resultado mensurável?",
    "Reorganizei a fila e o prazo caiu de 5 para 3 dias",
    "Sou muito dedicado",
    "A equipe tinha desafios",
    "Reorganizar a fila identifica a intervenção e o indicador. Ainda vale explicar como o prazo foi medido.",
    "De 5 para 3 dias, qual foi a redução absoluta em dias?",
    "2",
    "Cinco dias menos três dias resultam em dois dias."
   ],
   [
    "Criar uma hipótese",
    "Uma afirmação investigável permite imaginar uma observação que a contradiga. Defina o indicador e o período antes da coleta.",
    "Qual hipótese permite teste claro?",
    "A mediana do prazo cairá em 30 dias",
    "Tudo vai melhorar para sempre",
    "O projeto será incrível",
    "Há um indicador e uma janela de observação.",
    "Uma hipótese prevê 10 entregas. A observação registrou 7. A meta foi atingida? Sim ou não.",
    "não",
    "A produção ficou três abaixo do previsto."
   ],
   [
    "Resumir com precisão",
    "Conserve a informação principal, a população e o período. Não amplie um resultado local para todas as pessoas.",
    "Em abril, 7 de 10 alunos de uma turma concluíram a tarefa. Qual resumo respeita os dados?",
    "Naquela turma, 70% concluíram em abril",
    "Todo aluno concluiu",
    "O país alcançou 70%",
    "O enunciado mantém o recorte temporal e a turma.",
    "Se 18 de 30 participantes concluíram, qual o percentual sem o símbolo?",
    "60",
    "18 dividido por 30 resulta em 0,60."
   ]
  ],
  "challenge": [
   "Uma equipe reduziu o prazo de 10 para 7 dias em maio depois de mudar o processo. Como contar isso em uma entrevista?",
   "Cite uma ação concreta e um indicador.",
   "Diga o período e reconheça os limites da atribuição.",
   "Em maio, ajudei a revisar o processo. O prazo observado caiu de 10 para 7 dias, redução de 30%. Para isolar o efeito, eu verificaria outras mudanças no período."
  ]
 },
 {
  "title": "Espanhol básico",
  "group": "Idiomas",
  "summary": "Apresentação, localização e compras",
  "lang": "es-ES",
  "lessons": [
   [
    "Apresentar-se",
    "“Me llamo” apresenta o próprio nome. “¿Cómo te llamas?” pergunta o nome de outra pessoa.",
    "Como dizer “Eu me chamo Ana”?",
    "Me llamo Ana",
    "Te llamas Ana",
    "Me llamas Ana",
    "Me liga a ação à própria pessoa que está falando.",
    "Complete a apresentação. Me ___ Diego.",
    "llamo",
    "A primeira pessoa do presente é llamo."
   ],
   [
    "Localizar objetos",
    "Para indicar localização de objetos, use está no singular e están no plural. El libro está aquí.",
    "Como completar “Los libros ___ aquí”?",
    "están",
    "está",
    "soy",
    "Los libros é plural, então o verbo precisa acompanhar.",
    "Complete no singular. La mesa ___ aquí.",
    "está",
    "A mesa está no singular."
   ],
   [
    "Perguntar o preço",
    "“¿Cuánto cuesta?” pergunta o preço de uma unidade. Com vários itens, diga “¿Cuánto cuestan?”.",
    "Complete “¿Cuánto ___ los zapatos?”",
    "cuestan",
    "cuesta",
    "cuesto",
    "Los zapatos é plural.",
    "Complete “¿Cuánto ___ el libro?”",
    "cuesta",
    "El libro é singular e pede cuesta."
   ]
  ],
  "challenge": [
   "Apresente-se em espanhol, diga que os livros estão aqui e pergunte o preço deles.",
   "Use a primeira pessoa para se apresentar.",
   "Confira a concordância no plural.",
   "Me llamo Ana. Los libros están aquí. ¿Cuánto cuestan?"
  ]
 },
 {
  "title": "Comunicação e escrita",
  "group": "Idiomas",
  "summary": "Clareza, prazos e instruções",
  "lang": "pt-BR",
  "lessons": [
   [
    "Indicar o responsável",
    "Uma instrução operacional fica mais clara quando identifica quem faz o quê e até quando. Exemplo • Ana envia a pauta até terça.",
    "Qual mensagem informa responsável, ação e prazo?",
    "Leo envia a ata até sexta",
    "Enviar quando possível",
    "A ata será enviada",
    "“Leo envia a ata até sexta” responde às três perguntas sem exigir que o leitor adivinhe.",
    "Na frase “Rita revisa o relatório até as 15h”, quem é responsável?",
    "Rita",
    "O sujeito da ação é Rita."
   ],
   [
    "Eliminar ambiguidade",
    "Um pronome pode se referir a duas pessoas. Repita o nome quando a precisão for importante.",
    "“Ana avisou Bia que seu relatório estava pronto.” O que ficou incerto?",
    "De quem era o relatório",
    "Quem avisou",
    "Quem recebeu o aviso",
    "Seu pode se referir a Ana ou Bia. Escreva o nome da dona do relatório.",
    "“O relatório de Bia está pronto.” Quem é a dona do relatório?",
    "Bia",
    "A expressão de Bia identifica a pessoa."
   ],
   [
    "Especificar prazos",
    "Palavras como depois e logo dependem de interpretação. Um dia e horário definidos permitem verificar a entrega.",
    "Qual prazo é mais preciso?",
    "Terça às 14h",
    "Logo",
    "Na próxima oportunidade",
    "Dia e horário identificam quando checar o resultado.",
    "“Entregue até quinta às 16h.” Em qual dia é o limite?",
    "quinta~quinta-feira",
    "Até define o limite. O dia indicado é quinta."
   ]
  ],
  "challenge": [
   "Reescreva “Preciso disso logo” para pedir a entrega de um relatório.",
   "Nomeie a pessoa responsável e a ação.",
   "Identifique a entrega e o limite de tempo.",
   "Ana, envie o relatório de vendas de abril até quinta às 16h, por favor."
  ]
 }
]
// All in-app navigation goes through the same hash router.
const aprenderCSS=document.createElement('style')
aprenderCSS.textContent=`
.school{max-width:1040px;margin:auto}.school h2{font-size:clamp(1.75rem,3.6vw,2.7rem);margin-bottom:12px;line-height:1.12}.school h3{margin:0 0 10px}.school p{line-height:1.6}.school .row{gap:10px}
.school .intro{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 16px;flex-wrap:wrap}
.school .flag{font-size:.75rem;font-weight:800;letter-spacing:.095em;text-transform:uppercase;color:var(--accent)}
.school .feature{display:grid;grid-template-columns:1fr .95fr;align-items:center;gap:24px;border:1px solid var(--line);border-radius:24px;padding:clamp(16px,3vw,28px);background:var(--panel);margin:4px 0 24px}
.school .feature h2{margin:12px 0}.school .feature p{margin-bottom:16px}.school .feature .atlasScene{border-radius:18px}.school .feature svg{min-height:180px}
.school .topics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:14px;margin-bottom:24px}
.school .topic{display:flex;flex-direction:column;align-items:stretch;text-align:left;text-decoration:none;background:var(--panel);padding:18px;border:1px solid var(--line);border-radius:18px;color:var(--ink);transition:border-color .15s,transform .15s;font-weight:400}
.school .topic:hover{transform:translateY(-2px);border-color:var(--accent)}.school .topic .subject{font-size:1.18rem;line-height:1.22;font-weight:780;margin:14px 0 8px}
.school .topic .hint{font-size:.94rem;color:var(--dim);margin-bottom:18px;flex:1}.school .topic .more{font-size:.92rem;color:var(--accent);font-weight:720;display:flex;justify-content:space-between}
.school .stamp{border-radius:12px;display:inline-grid;place-items:center;min-width:44px;padding:0 6px;height:44px;background:var(--stamp);color:#142738;font-weight:850;letter-spacing:-.04em;font-size:1.14rem}
.school .subline{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.8rem;font-weight:690;color:var(--dim)}
.school .lanes{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 16px}.school .lanes button{font-size:.9rem;border-radius:24px;padding:8px 14px}
.school .skill{background:var(--panel);border-radius:16px;padding:18px;margin:10px 0;border:1px solid var(--line);display:flex;align-items:center;gap:16px}
.school .skill .middle{flex:1}.school .skill strong{display:block;font-size:1.1rem}.school .skill p{margin:4px 0 0;font-size:.94rem}
.school .learn{max-width:710px;margin:auto}.school .learn>section{padding:clamp(16px,4vw,30px);border-radius:22px;background:var(--panel);border:1px solid var(--line);margin-bottom:16px}
.school .learn .prompt{font-size:clamp(1.3rem,3vw,1.75rem);line-height:1.3;font-weight:740;color:var(--ink);letter-spacing:-.025em}
.school .learn .example{border-left:4px solid var(--accent);padding:12px 18px;background:var(--soft);border-radius:0 16px 16px 0;margin:16px 0}
.school .learn .answer{display:flex;align-items:center;text-align:left;width:100%;gap:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);margin:10px 0;padding:14px;line-height:1.5}
.school .learn .answer:hover{border-color:var(--accent)}.school .learn .answer b{flex:0 0 30px;text-align:center;background:var(--soft);border-radius:8px;padding:4px}
.school .learn .feedback{margin:16px 0 0;padding:16px;background:var(--soft);border-radius:16px}.school .feedback p{margin:8px 0}
.school .feedback:empty{display:none}.school .feedback h3{color:var(--accent)}.school .feedback .bad{color:var(--danger)}.school .steps{display:flex;gap:5px;margin:8px 0 20px}
.school .steps span{flex:1;height:7px;border-radius:20px;background:var(--soft)}.school .steps span.on{background:var(--accent)}
.school .recap{color:var(--accent);font-size:.93rem;font-weight:680}.school .learn label{display:block}.school .learn input[type=checkbox]{width:20px;height:20px;vertical-align:middle}
.school .catalogSearch{margin-bottom:10px;background:var(--panel);border-radius:12px}.school .mini{font-size:.86rem;color:var(--dim);margin:6px 0}
.school .topline{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 18px;flex-wrap:wrap}
.school .topline a,.school .simple{padding:12px 0;min-height:48px;display:inline-block;font-size:.95rem}.school .choice{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.school .choice>a{border-radius:14px;padding:14px;display:flex;flex-direction:column;text-decoration:none;justify-content:space-between;background:var(--panel);border:1px solid var(--line)}
.school .choice span{color:var(--dim);font-weight:450;font-size:.95rem;margin-top:6px}
.school .tip{font-weight:500;font-size:1rem;padding:12px 0;color:var(--dim)}.school .learn details{padding:8px 14px;margin:14px 0}
@media(max-width:730px){.school .feature{grid-template-columns:1fr;gap:12px}.school .feature .atlasScene{grid-row:1}.school .feature svg{min-height:0;max-height:21svh}.school .topic{padding:16px}.school .skill{display:grid;grid-template-columns:auto 1fr;gap:10px}.school .skill button{grid-column:1/-1}.school .intro{gap:6px}.school .choice{grid-template-columns:1fr}.school .topline{margin-bottom:8px}.school .lanes button{font-size:.84rem;padding:8px 10px;margin:0}.school .feature h2{margin:7px 0}.school .learn .answer{padding:10px;gap:8px}}
`
document.head.append(aprenderCSS)
const schoolBadges=['Aa','%','R$','fx','Py','☾','↗','XIX','RGB','cm','§','Σ','♫','?','mm','½','CV','Ñ','Ab']
const schoolTones=['#9ce6d3','#ffda93','#aed5fc','#a2dfbc','#c8baff','#f7bfab']
const schoolTopics=cursosVozilha
const schoolNorm=str=>clean(str).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/−/g,'-').replace(/\s+/g,' ').trim()
function schoolMatch(text,key){
 const q=schoolNorm(text)
 if(!q)return false
 if(['está','están'].includes(key))return clean(text)===clean(key)
 return key.split('~').some(x=>{
  const k=schoolNorm(x)
  if(q===k)return true
  const format=/^-?\d+(?:[.,]\d+)?%?$/
  return format.test(k)&&format.test(q)&&k.endsWith('%')===q.endsWith('%')&&Number(k.replace('%','').replace(',','.'))===Number(q.replace('%','').replace(',','.'))
 })
}
const schoolObj=x=>x&&typeof x==='object'&&!Array.isArray(x)
function schoolData(){
 const s=atlasState()
 if(!schoolObj(s.classes))s.classes={}
 if(!Number.isInteger(s.current)||!schoolTopics[s.current])s.current=13
 return s
}
function schoolRecord(i){
 const s=schoolData()
 if(!schoolObj(s.classes[i]))s.classes[i]={}
 const x=s.classes[i]
 if(!Array.isArray(x.done)||x.done.length!==3)x.done=[0,0,0]
 if(!Array.isArray(x.scores))x.scores=[0,0,0]
 return x
}
function schoolShow(html){if(typeof stopFox==='function')stopFox();show('<div class="school">'+html+'</div>')}
function schoolCount(i){return schoolRecord(i).done.filter(Boolean).length}
function schoolStamp(i){return '<span aria-hidden="true" class="stamp" style="--stamp:'+schoolTones[i%schoolTones.length]+'">'+schoolBadges[i]+'</span>'}
function schoolStart(i){schoolData().current=i;save();schoolGoto('trilha-'+i)}
function schoolGoto(path){
 if(location.hash==='#'+path)atlasRoute()
 else location.hash=path
}
function schoolCard(i){
 const c=schoolTopics[i],n=schoolCount(i),s=schoolRecord(i)
 return '<a href="#trilha-'+i+'" class="topic"><div class="subline">'+schoolStamp(i)+'<span>'+e(c.group)+'</span></div><span class="subject">'+e(c.title)+'</span><span class="hint">'+e(c.summary)+'</span><span class="more"><span>'+(s.project?'Projeto salvo':n?n+' de 3 aulas':'3 aulas · 9 exercícios')+'</span><span aria-hidden="true">→</span></span></a>'
}
// Índice local. Assuntos relacionados não são anunciados como cursos prontos.
const pathAliases=['english reuniao reunioes prazos apresentar resultados ambev trabalhar conversacao falar','desconto descontos percentual porcentagens matematica','contabil contabeis contabilidade iniciante','planilhas formulas excel','programar programacao codigo programador python','fisica ciencia astronomia','empresa empresas negocio empresarial logistica','historia sociedade','desenho cores design','engenharia escala','leis juridico','saude exercicio','musica ritmo','autodidata estudar aprender memoria','natureza ambiente','cozinha receita','curriculo carreira entrevista','espanhol espanhol basico spanish','comunicacao escrita redacao']
const pathIndex=schoolTopics.map((x,i)=>new Set(schoolNorm([x.title,x.group,x.summary,...x.lessons.map(l=>l[0]),pathAliases[i]].join(' ')).split(/[^a-z0-9]+/)))
function nearWord(a,b){
 if(a===b)return true
 if(a.length<5||Math.abs(a.length-b.length)>1)return false
 let k=0
 while(k<a.length&&a[k]===b[k])k++
 if(a.length!==b.length)return a.length>b.length?a.slice(k+1)===b.slice(k):b.slice(k+1)===a.slice(k)
 return a.slice(k+1)===b.slice(k+1)||(a[k]===b[k+1]&&a[k+1]===b[k]&&a.slice(k+2)===b.slice(k+2))
}
function pathFind(raw,group=''){
 const q=schoolNorm(raw).replace(/[^a-z0-9 ]/g,' ').trim()
 const related=/\b(power bi|quantica|avancad[oa]|intermediario)\b/.test(q)
 const words=q.split(/ +/).filter(w=>w&&!/^(a|o|em|da|de|do|no|na|como|funciona|quero|aprender|para|participar|meu|minha|um|uma|os|as|e|com|perder|medo|melhorar|entender|iniciantes?|zero|basico|avancad[oa]|intermediario|quantica)$/.test(w))
 if(/\bpower bi\b/.test(q))words.splice(0,words.length,'excel')
 if(q&&!words.length)words.push(q)
 const rows=[]
 pathIndex.forEach((set,i)=>{
  if(group&&group!==schoolTopics[i].group)return
  const points=words.map(w=>set.has(w)?3:[...set].some(t=>nearWord(w,t))?2:0)
  if(!words.length||points.every(Boolean))rows.push([i,points.reduce((a,b)=>a+b,0)])
 })
 return {hits:rows.sort((a,b)=>b[1]-a[1]).map(x=>x[0]),related}
}
const sprintSize=m=>m===1?1:m<=5?3:m<=15?6:9
function sprintPlan(i,m){
 const r=schoolRecord(i),due=pick(state.cards).filter(c=>schoolUnit(c)&&c.course===i)
 const target=r.run?.j??r.done.findIndex(x=>!x),start=target<0?r.scores.indexOf(Math.min(...r.scores)):target
 const offset=(r.turn||0)%6
 const fresh=Array.from({length:6},(_,k)=>(start*2+k+offset)%6)
 const order=[...new Set([...due.map(x=>x.unit*2+x.part),...fresh])]
 const extra=[0,1,2].map(k=>6+(k+offset)%3)
 const guided=m>=15&&!r.done.every(Boolean)
 const lead=r.done.every(Boolean)?due.length:guided?Math.max(2,due.length):order.length
 const ids=[...order.slice(0,lead),...extra,...order.slice(lead)]
 return {ids:ids.slice(0,sprintSize(m)),reason:due.length?'Sua revisão desta trilha está pronta.':r.done.every(Boolean)?'Você terminou as aulas. Aplique a ideia sem pistas.':m>=15?'Comece pelos fundamentos e aplique a ideia em casos novos.':'Treino ligado à aula atual, com exemplos que se alternam.'}
}
function validSprint(x,finished=false){
 return x&&Array.isArray(x.ids)&&x.ids.length>0&&x.ids.length<=9&&x.ids.every(k=>Number.isInteger(k)&&k>=0&&k<9)&&Number.isInteger(x.pos)&&x.pos>=0&&(finished?x.pos===x.ids.length:x.pos<x.ids.length)&&Array.isArray(x.misses)&&x.misses.every(k=>Number.isInteger(k)&&k>=0&&k<x.pos)&&Number.isSafeInteger(x.seed)&&x.seed>0&&Number.isInteger(x.minutes)&&x.minutes>=1&&x.minutes<=60
}
function startSprint(minutes){
 if(!Number.isInteger(minutes)||minutes<1||minutes>60)return note('Escolha de 1 a 60 minutos inteiros.')
 const i=schoolData().current,r=schoolRecord(i)
 if(validSprint(r.session)&&!confirm('Trocar o treino em andamento? Suas respostas anteriores ficam no histórico.'))return
 r.session={...sprintPlan(i,minutes),minutes,seed:(r.turn||0)+1,pos:0,misses:[]}
 save();schoolGoto('minuto')
}
function sprintView(finished=false){
 const i=schoolData().current,r=schoolRecord(i)
 if(finished&&!validSprint(r.result,true))return schoolHome()
 if(!finished&&!validSprint(r.session))r.session={...sprintPlan(i,1),minutes:1,seed:(r.turn||0)+1,pos:0,misses:[]}
 const x=finished?r.result:r.session,cases=schoolCases(i,x.seed)
 const pack=x.ids.map(k=>k<6?schoolCardData(i,Math.floor(k/2),k%2):cases[k-6])
 pack.sprint=x
 if(!finished)save()
 schoolRound(pack,x.pos,x.misses.map(k=>pack[k]))
}
function sessionPanel(i){
 const r=schoolRecord(i)
 const week=new Set(state.logs.filter(l=>l.date>=touchDate(-6)&&l.date<=today()).map(l=>l.date)).size
 return '<section class="panel"><div class="flag">Seu ritmo · '+week+' de 7 dias com atividade</div><h3>Quanto tempo você tem?</h3>'+
 (validSprint(r.result,true)?a('Rever último resultado','resultado-treino',''):'')+
 (validSprint(r.session)?'<p>Escolher outro tempo substitui o treino atual.</p>':'')+
 '<div class="quickRow">'+[1,5,15,30].map(m=>btn(m+' min','startSprint('+m+')')).join('')+'</div><details><summary>Outro tempo</summary>'+field('duration','Minutos disponíveis · 1 a 60',10,'number')+btn('Preparar treino','startSprint(Number(v(&quot;duration&quot;)))')+'</details><p class="mini">Duração estimada. Use o tempo restante para explicar a solução em voz alta.</p></section>'
}

// Order follows the stable course IDs. Each case joins multiple skills.
const fieldCases=[
 ['Na reunião, as vendas passaram de 52 para 60. Peça uma revisão antes da próxima reunião.','Sales rose by eight. Could you review the figures before our next meeting?','Sales rose to eight. Could you review the figures by Friday?','By eight mede o aumento. Before exclui o início da reunião. Como pediria o envio até sexta?'],
 ['Um curso de R$ 180 tem desconto de 25%. Você paga em três parcelas iguais sem juros. Quanto sai cada uma?','R$ 45','R$ 15','Sobra ¾ do preço, ou R$ 135. R$ 15 é o desconto por parcela.'],
 ['Venda a prazo de R$ 800 com custo de R$ 500 já pago no mês anterior. Qual o efeito hoje?','Lucro bruto de R$ 300 e nenhum recebimento','Entrada de R$ 300 no caixa','A receita e o custo entram no resultado. O cliente ainda não pagou.'],
 ['A coluna B guarda entregas. F1 contém a meta fixa positiva. Qual fórmula copiar para baixo para calcular a fração atingida?','=B2/$F$1','=B2/F1','Só B2 deve mudar de linha. Formate o resultado como porcentagem.'],
 ['Em Python, n começa em 3. Para cada x em [1, 4, 6], faça n = n + x apenas se x > n. Como termina?','7','13','Ignore 1. Some 4 para obter 7. Como 6 é menor que 7, o total fica em 7.'],
 ['Dois carrinhos percorrem 12 m em 4 s e 6 s. Só o primeiro recebeu rodas novas. A pista também mudou.','O primeiro foi mais rápido, mas a causa é incerta','As rodas novas explicam toda a diferença','Compare 3 m/s e 2 m/s. Para isolar as rodas, mantenha a mesma pista.'],
 ['Uma entrega rende R$ 32 e custa R$ 20 em gastos variáveis. Com R$ 600 fixos, 48 entregas bastam?','Faltam duas','Sobram duas','Cada entrega cobre R$ 12. O equilíbrio exige 50 entregas.'],
 ['Um diário de 1897 relata uma greve. Qual conclusão respeita a evidência?','Há um relato do século XIX','Toda a cidade apoiou a greve','O autor testemunha uma perspectiva. Procure registros de outros grupos.'],
 ['Cartaz em tela com data escondida entre cinco títulos do mesmo tamanho. O que testar?','Isolar a data e reforçar o contraste','Aumentar tudo igualmente','O espaço vazio e o contraste guiam o olhar. Peça que alguém localize a data.'],
 ['Em escala 1 para 100, um quarto mede 4 por 3 cm. Quanto rodapé cobre todo o perímetro, sem descontar portas?','14 m','12 m','Na realidade são 4 por 3 m. Some quatro lados. A área seria 12 m².'],
 ['Regra fictícia da biblioteca. Visitantes podem entrar aos sábados, exceto em feriados. Um sábado é feriado.','A permissão geral não se aplica','A entrada é obrigatória','Identifique o destinatário, a permissão e a exceção antes de concluir.'],
 ['Entre voluntários de uma academia, a média semanal passou de 40 a 50 minutos. O que publicar?','O grupo aumentou a média em 25%','A cidade inteira aumentou em 10%','Divida 10 por 40. A seleção de voluntários limita a generalização.'],
 ['Em 4/4, a semínima vale um pulso a 120 BPM. Quanto duram oito compassos completos?','16 segundos','32 segundos','São 32 pulsos a dois por segundo. Marque quatro batidas e confira.'],
 ['Você releu um capítulo e reconheceu o exemplo. Como verificar se aprendeu a regra?','Fechar o texto e resolver outra situação','Destacar as frases conhecidas','Explique a regra sem olhar e aplique-a a dados diferentes. Depois confira.'],
 ['Choveu 30 mm em três dias e 42 mm em seis dias. Qual período teve maior média diária?','O primeiro','O segundo','Compare períodos na mesma unidade. As médias são 10 e 7 mm por dia.'],
 ['Uma receita para quatro leva 200 g de arroz. Há pacotes de 250 g a R$ 4 e 500 g a R$ 7. Para oito pessoas, qual escolha custa menos?','Um de 500 g','Dois de 250 g','Você precisa de 400 g. Dois pacotes pequenos custam R$ 8 para os mesmos 500 g.'],
 ['Após uma mudança, o prazo médio caiu de oito para seis dias. Como registrar o resultado sem presumir a causa?','O prazo médio caiu 25% no período','Minha ação garantiu ganho de 2%','Dois dias sobre oito equivalem a 25%. Outras mudanças podem ter contribuído.'],
 ['Na feira, localize duas mochilas e pergunte o preço delas em espanhol.','¿Dónde están las mochilas? ¿Cuánto cuestan?','¿Dónde está las mochilas? ¿Cuánto cuesta?','Ambos os verbos concordam com o plural mochilas. Como diria no singular?'],
 ['Lia pediu a Bia que ela enviasse a ata logo. Bia fará o envio hoje. Como evitar dúvida?','Bia enviará a ata hoje até as 16h.','Ela encaminhará a ata em breve.','Nomeie a pessoa, a entrega e o prazo. Confirme se o horário é viável.']
]
function assessPath(i=schoolData().current,j=0,hits=[]){
 const c=schoolTopics[i],t=c.lessons[j],r=schoolRecord(i)
 if(!t){
  r.probe=hits
  save()
  return pathReport(i)
 }
 schoolShow('<div class="learn">'+btn('← Hoje','schoolGoto(&quot;hoje&quot;)')+'<p>'+e(c.title)+' · '+(j+1)+' de 3</p><h2>Por onde começar?</h2><p>Escolha sem consultar. A sondagem não altera seu XP nem suas aulas.</p><section><h3>'+e(t[2])+'</h3>'+
 studioShuffle([3,4,5]).concat(6).map(k=>'<button type="button" class="answer" id="probe'+k+'">'+(k===6?'Não sei ainda':e(t[k]))+'</button>').join('')+'</section></div>')
 for(const k of [3,4,5,6])el('probe'+k).onclick=()=>assessPath(i,j+1,[...hits,Number(k===3)])
}
function probeOK(h){return Array.isArray(h)&&h.length===3&&h.every(k=>k===1||k===0)}
function pathReport(i){
 const r=schoolRecord(i),c=schoolTopics[i],gap=r.probe.indexOf(0)
 schoolShow('<div class="learn">'+btn('← Hoje','schoolGoto(&quot;hoje&quot;)')+'<h2>'+r.probe.reduce((x,y)=>x+y)+' de 3 · '+e(c.title)+'</h2>'+
 (gap<0?btn('Aplicar em um caso novo','fieldTrial('+i+')','primary'):a('Revisar '+e(c.lessons[gap][0]),'aula-'+i+'-'+gap,'primary'))+
 c.lessons.map((t,j)=>panel((r.probe[j]?'Acertou':'Revisar')+' · '+e(t[0]),'<p>'+e(t[2])+'</p><strong>'+e(t[3])+'</strong><p>'+e(t[6])+'</p>')).join('')+a('Ver trilha','trilha-'+i)+'</div>')
}
function fieldTrial(i,choice){
 const r=schoolRecord(i),[q,right,other,why]=fieldCases[i]
 let body=''
 if(choice===undefined){
  body=studioShuffle([1,2]).map(k=>btn(e(k===1?right:other),'fieldTrial('+i+','+k+')','answer')).join('')
 }else{
  const ok=choice===1
  r.returnOn=touchDate(ok?7:1)
  log('Caso prático',ok,q)
  body='<div class="example"><strong>'+(ok?'Acertou':'Confira a solução')+' · '+e(right)+'</strong><p>'+e(why)+'</p></div><p>Ensine a ideia com suas palavras e invente outro exemplo. O que faltou?</p>'+
   btn('Preciso da regra','schoolGoto(&quot;aula-'+i+'-'+weakLesson(i)+'&quot;)')+btn('Quero outro exemplo','schoolTransfer('+i+')')+a('Consigo aplicar','projeto-'+i)+
   '<p>Volte em '+r.returnOn.split('-').reverse().join('/')+' para resolver outros casos sem pistas.</p>'
 }
 schoolShow('<div class="learn">'+btn('← Voltar à trilha','schoolGoto(&quot;trilha-'+i+'&quot;)')+'<h2>Caso prático · '+e(schoolTopics[i].title)+'</h2><section><p>'+e(q)+'</p>'+body+'</section></div>')
}
function weakLesson(i){
 const r=schoolRecord(i),gap=probeOK(r.probe)?r.probe.indexOf(0):-1
 if(gap>=0&&!r.done[gap])return gap
 const k=r.done.findIndex(x=>!x)
 return k<0?r.scores.indexOf(Math.min(...r.scores)):k
}
function pathMap(i){
 const r=schoolRecord(i),n=schoolCount(i)*2
 const solo=r.scores.reduce((x,y,j)=>x+(r.done[j]?y:0),0)
 return '<section class="panel"><h3>Mapa de prática</h3><p>Pré-requisitos sugeridos para o projeto. Você pode estudar em qualquer ordem.</p><ol>'+
 schoolTopics[i].lessons.map((t,j)=>'<li>'+a(e(t[0])+(r.done[j]?' ✓':probeOK(r.probe)&&!r.probe[j]?' · revisar':''),'aula-'+i+'-'+j)+'</li>').join('')+
 '</ol><p>Autonomia experimental · '+(n?Math.round(100*solo/n)+'% ('+solo+' de '+n+' respostas sem ajuda nas últimas aulas concluídas).':'conclua uma aula para começar.')+' A sondagem e a autoavaliação não entram no cálculo.</p>'+
 btn('Resolver caso prático','fieldTrial('+i+')','primary')+
 (Number.isInteger(r.recall)?'<p>Última revisão de aplicação · '+r.recall+'/3 acertos, incluindo autoavaliações.</p>':'')+'</section>'
}
function pathEntry(i){
 const r=schoolRecord(i),ready=r.returnOn&&r.returnOn<=today()
 return '<div class="row">'+(ready?a('Revisão de aplicação disponível','reaplicar','primary'):'')+
 (probeOK(r.probe)?btn('Ver meu diagnóstico','pathReport('+i+')'):'')+btn(probeOK(r.probe)?'Refazer diagnóstico':'Diagnóstico rápido · 3 toques','assessPath('+i+')')+'</div>'
}

function schoolHome(){
 const s=schoolData(),i=s.current,c=schoolTopics[i],r=schoolRecord(i)
 const due=pick(state.cards).length,last=r.done.findIndex(x=>!x),j=last<0?3:last
 const pending=r.run&&[0,1,2].includes(r.run.j)
 const now=pending?r.run.j:j===3?3:weakLesson(i)
 const finished=now===3&&r.project
 const roadmap=finished?'Teste em outro contexto':now===3?'Desafio final':c.lessons[now][0]
 const action=now===3?'Aplicar o que aprendi':pending?'Continuar de onde parei':'Começar aula'
 const choices=[i===0?13:0,i===2?1:2,i===3?4:3]
 const scene=atlasArt(s.bridge,s.reviewed,['book','workshop'].includes(s.look)?s.look:'atlas')
 schoolShow('<div class="topline"><label class="flag" for="atlasTrack">Minha trilha</label><select style="width:auto;max-width:100%;margin:0" id="atlasTrack">'+schoolTopics.map((x,k)=>'<option '+(i===k?'selected':'')+'>'+e(x.title)+'</option>').join('')+'</select></div>'+
 '<section class="feature"><div><div class="flag">'+e(c.title)+' · '+(finished?'Trilha concluída':now===3?'Projeto':'Aula '+(now+1)+' de 3')+'</div><h2>'+e(validSprint(r.session)?'Retomar meu treino':roadmap)+'</h2><p>'+(validSprint(r.session)?'Treino em andamento · questão '+(r.session.pos+1)+' de '+r.session.ids.length:finished?'Faça três questões sem alternativas e veja o que ainda merece revisão.':now===3?'Resolva um caso novo e compare com a solução comentada.':'Leia o exemplo e resolva dois exercícios por toque. Você recebe uma explicação a cada tentativa.')+'</p>'+(validSprint(r.session)?a('Continuar de onde parei','minuto','primary'):finished?btn('Testar o que aprendi','schoolTransfer('+i+')','primary'):a(action+' →',now===3?'projeto-'+i:'aula-'+i+'-'+now,'primary'))+'<div class="row">'+a('Ver trilha','trilha-'+i)+a('Trocar assunto','areas')+'</div></div>'+scene+'</section>'+pathEntry(i)+sessionPanel(i)+
 '<div class="choice"><a href="#deck">Revisar ('+due+')<span>'+(schoolErrors().length?schoolErrors().length+(schoolErrors().length===1?' questão':' questões')+' para corrigir agora.':due?'Retome cartões que já venceram.':'Seus exercícios geram revisões automaticamente.')+'</span></a><a href="#oficina">Praticar por conta própria<span>Teste, pares, escuta e correção de erros.</span></a></div><br>'+
 '<details><summary>Explorar e configurar</summary>'+touchLinks()+a('Perfil e jogos','laboratorio')+a('Importar material','importar')+'<div class="intro"><h3>Explore outras trilhas</h3><a href="#areas">Ver todas →</a></div><div class="topics">'+choices.map(schoolCard).join('')+'</div><div class="row">'+a('Jogar nas ilhas','mundo')+a('Só tenho 1 minuto','minuto')+a('Meus projetos','acervo')+'</div></details>')
 el('atlasTrack').onchange=ev=>{s.current=ev.target.selectedIndex;save();atlasRoute()}
}
let schoolSearch='',schoolGroup=''
function schoolCatalog(){
 const groups=['',...new Set(schoolTopics.map(x=>x.group))]
 schoolShow('<div class="flag">Trilhas guiadas</div><h2>O que você quer aprender?</h2><p>Escolha uma trilha para estudar agora. Cada uma termina com um desafio em uma situação nova.</p>'+
 '<label for="topicText">Buscar assunto</label><input class="catalogSearch" id="topicText" type="search" dir="auto" placeholder="Ex. inglês, Excel ou porcentagem" value="'+e(schoolSearch)+'">'+
 '<div class="lanes" id="schoolGroups"></div><p class="mini"><a href="#texto">Treinar com meu próprio texto →</a></p><div id="schoolCount" class="mini" role="status"></div><div class="topics" id="domainCards"></div>'+
 '<section class="panel"><h3>Criar uma trilha personalizada sobre este assunto</h3><p>Traga uma explicação ou anotação. O Vozilha monta exercícios de memória a partir do texto. Você pode começar só com uma pergunta.</p>'+field('topicLanguage','Idioma de estudo',atlasState().lang||'pt-BR')+btn('Começar com meu tema','schoolCustom()','')+' '+a('Usar meu texto','texto')+'</section><div class="row">'+a('Mundo e desafios','mundo')+a('Criar plano de estudo','study')+'</div>')
 function render(){
  el('schoolGroups').innerHTML=groups.map((g,j)=>'<button class="'+(schoolGroup===g?'':'soft')+'" aria-pressed="'+(schoolGroup===g)+'" data-group="'+j+'">'+e(g||'Todas')+'</button>').join('')
  const q=schoolNorm(schoolSearch)
  const {hits,related}=pathFind(q,schoolGroup)
 el('schoolCount').textContent=hits.length&&related?'Tema exato indisponível. Veja um fundamento relacionado ou crie sua prática abaixo.':hits.length?(hits.length===1?'1 trilha pronta':hits.length+' trilhas prontas'):'Ainda não há uma aula pronta para essa busca. Experimente outro termo ou crie uma prática abaixo.'
  el('domainCards').innerHTML=hits.map(schoolCard).join('')
 }
 el('schoolGroups').onclick=ev=>{const b=ev.target.closest('[data-group]');if(!b)return;schoolGroup=groups[+b.dataset.group];render();el('schoolGroups').querySelector('[aria-pressed=true]').focus()}
 el('topicText').oninput=()=>{schoolSearch=v('topicText');schoolGroup='';render()};render()
}
function schoolCustom(){
 if(!v('topicText'))return schoolGoto('texto')
 atlasBegin(-1)
}
function schoolOutline(i){
 const s=schoolData(),r=schoolRecord(i),c=schoolTopics[i]
 s.current=i;save()
 schoolShow('<div class="topline"><a href="#areas">← Todas as trilhas</a><span class="flag">'+schoolCount(i)+' de 3 aulas</span></div><h2>'+e(c.title)+'</h2><p>'+e(c.summary)+'. Faça as aulas na ordem que preferir. Volte aos erros antes do desafio final.</p><progress max="3" value="'+schoolCount(i)+'" aria-label="Aulas concluídas"></progress>'+
 farolFilm(i)+c.lessons.map((t,j)=>'<section class="skill"><span class="stamp" style="--stamp:'+schoolTones[i%6]+'">'+(r.done[j]?'✓':'0'+(j+1))+'</span><div class="middle"><strong>'+e(t[0])+'</strong><p>'+(r.done[j]?'Concluída · '+Number(r.scores[j]||0)+'/2 sem ajuda':'Exemplo e duas questões por toque')+'</p><a href="#convite-'+i+'-'+j+'">Desafiar um amigo</a></div>'+btn(r.runs?.[j]?'Continuar':r.done[j]?'Refazer':'Começar','schoolGoto(&quot;aula-'+i+'-'+j+'&quot;)','')+'</section>').join('')+
 pathMap(i)+'<section class="panel"><div class="flag">Desafio final</div><h3>Aplicar sem consultar</h3><p>'+e(c.challenge[0])+'</p>'+a(r.project?'Revisitar projeto':'Iniciar desafio','projeto-'+i,'')+'</section>'+
 '<div class="row">'+btn('Treinar as 6 perguntas','schoolPractice('+i+')')+btn('Resolver 3 casos sem opções','schoolTransfer('+i+')','')+a('Revisões','deck')+(i===2?a('Jogar no Mercado','missao'):i===5?a('Experimento da Lua','lua'):'')+'</div>')
}
function schoolCardData(i,j,k){
 const c=schoolTopics[i],t=c.lessons[j]
 return {id:'curso-'+i+'-'+j+'-'+k,q:t[k===0?2:7],a:t[k===0?3:8].split('~')[0],topic:c.title,lang:c.lang,course:i,unit:j,part:k}
}
function schoolDeckCard(i,j,k){
 const data=schoolCardData(i,j,k)
 let card=state.cards.find(x=>x.id===data.id)
 if(!card){card=data;state.cards.push(card)}
 return card
}
function schoolPractice(i){
 const pack=[]
 for(let j=0;j<3;j++)for(let k=0;k<2;k++)pack.push(schoolDeckCard(i,j,k))
 save();schoolRound(studioShuffle(pack))
}
function schoolRun(i,j){
 const r=schoolRecord(i);if(!schoolObj(r.runs))r.runs={}
 if(!schoolObj(r.runs[j]))r.runs[j]={page:0,answers:[null,null],draft:'',support:[false,false],tries:[0,0]}
 r.run=r.runs[j];r.run.j=j
 return r.run
}
function schoolLesson(i,j){
 const c=schoolTopics[i],t=c.lessons[j],s=schoolData(),r=schoolRecord(i),x=schoolRun(i,j)
 s.current=i;save()
 const choices=touchChoices(i,j)
 const page=x.page,part=page-1,title=['Entenda a ideia','Escolha uma resposta','Pense e responda','Confira seu resultado'][page]
 const header='<div class="topline"><a href="#trilha-'+i+'">← Salvar e sair</a><span class="flag">'+e(c.title)+'</span></div><div class="steps" aria-hidden="true">'+[0,1,2].map(k=>'<span class="'+(page>=k?'on':'')+'"></span>').join('')+'</div>'
 let body='<div class="flag">Aula '+(j+1)+' de 3 · '+title+'</div><h2>'+e(t[0])+'</h2>'
 if(page===0){
  body+=farolFilm(i,j)+'<section><p class="prompt">'+e(t[1])+'</p><div class="example"><strong>Antes de responder</strong><p style="margin:8px 0 0">Explique a regra em voz alta ou mentalmente. O próximo exercício vai trocar o exemplo.</p></div>'+btn('Praticar agora →','schoolNext('+i+','+j+',0)','primary')+'</section>'
 }else if(page<=2){
  const answered=x.answers[part]!==null
  if(!x.options)x.options=studioShuffle([3,4,5])
  body+='<section><p class="mini">Exercício '+page+' de 2</p><p class="prompt" id="schoolQuestion" dir="auto">'+e(t[part?7:2])+'</p>'
  if(!answered){
   body+=part?touchButtons(choices,'touchAnswer')+'<form id="schoolForm">'+field('shortReply','Ou digite sua resposta (opcional)',x.draft)+'<button class="primary">Conferir resposta</button></form>':x.options.map((n,z)=>'<button class="answer" data-answer="'+n+'"><b>'+String.fromCharCode(65+z)+'</b><span dir="auto">'+e(t[n])+'</span></button>').join('')
   body+='<div class="row">'+btn('Quero uma pista','schoolHint('+i+','+j+')')+btn('Não sei ainda','schoolCheck('+i+','+j+',null)')+'</div><div id="schoolHint" class="tip" role="status"></div>'
  }
  body+='<div id="schoolFeedback" class="feedback" role="status" tabindex="-1"></div></section>'
 }else{
  const score=x.answers.filter(a=>a?.solo).length
  body+='<section><h3>'+score+' de 2 sem ajuda</h3><p>'+e(score===2?'Agora aplique sem olhar o exemplo.':'Os cartões desta aula ficaram no acervo. Refaça as questões com dificuldade em dez minutos.')+'</p>'+x.answers.map((ans,k)=>'<details><summary>'+e(t[k?7:2])+'</summary><p>'+e(t[k?9:6])+'</p></details>').join('')+a(j===2?'Ir ao desafio final':'Próxima aula →',j===2?'projeto-'+i:'aula-'+i+'-'+(j+1),'primary')+' '+a('Ver trilha','trilha-'+i)+'</section>'
 }
 schoolShow('<div class="learn">'+header+body+'</div>');save()
 if(page===1&&!x.answers[0])el('view').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>schoolCheck(i,j,t[+b.dataset.answer]))
 if(page===2&&!x.answers[1]){
  touchBind(choices,'touchAnswer',ans=>schoolCheck(i,j,ans))
  el('shortReply').oninput=ev=>{x.draft=ev.target.value.slice(0,500);save()}
  el('schoolForm').onsubmit=ev=>{ev.preventDefault();schoolCheck(i,j,v('shortReply'))}
 }
 if((page===1||page===2)&&x.answers[part]){
  const ans=x.answers[part]
  el('schoolFeedback').innerHTML='<h3 class="'+(ans.ok?'':'bad')+'">'+(ans.ok?'Acertou!':'Vamos entender')+'</h3><p>'+e(ans.input?'Sua resposta • '+ans.input:'Você pediu a resolução.')+'</p><p><b>Resposta • '+e(t[part?8:3].split('~')[0])+'</b></p><p>'+e(t[part?9:6])+'</p>'+(!ans.ok?btn('Tentar novamente','schoolRetry('+i+','+j+')')+' ':'')+btn(page===1?'Avançar →':'Ver resultado','schoolNext('+i+','+j+','+page+')','')
  el('schoolFeedback').focus()
 }
}
function schoolHint(i,j){
 const x=schoolRun(i,j)
 x.support[x.page-1]=true;save()
 el('schoolHint').textContent=cursosVozilha[i].lessons[j][1]
}
function schoolRetry(i,j){
 const x=schoolRun(i,j);x.support[x.page-1]=true;x.answers[x.page-1]=null;schoolLesson(i,j)
}
function schoolCheck(i,j,input){
 const x=schoolRun(i,j),k=x.page-1
 if(![0,1].includes(k)||x.answers[k])return
 if(input!==null&&!input.trim())return note('Digite uma resposta ou escolha “Não sei ainda”.')
 const t=schoolTopics[i].lessons[j],ok=input!==null&&schoolMatch(input,t[k?8:3])
 const solo=ok&&!x.support[k]&&!x.tries[k]
 x.answers[k]={ok,solo,input:input?.slice(0,500)||''};x.tries[k]++
 const card=schoolDeckCard(i,j,k)
 if(x.tries[k]===1){
  Object.assign(card,schedule(card,solo,10,3))
 }
 log(solo?'Trilha independente':ok?'Trilha assistida':'Trilha • revisar',ok,card.q)
 schoolLesson(i,j)
}
function schoolNext(i,j,page){
 const r=schoolRecord(i),x=schoolRun(i,j)
 if(x.page!==page||(page&& !x.answers[page-1]))return
 x.page++
 if(x.page===3){
  if(!r.done[j])state.xp+=10
  r.done[j]=1;r.scores[j]=x.answers.filter(a=>a.solo).length
  if(!Array.isArray(r.history))r.history=[]
  r.history.push({lesson:j,date:today(),score:r.scores[j]})
  r.history=r.history.slice(-90);save()
  schoolLesson(i,j);delete r.runs[j];r.run=Object.values(r.runs).at(-1);save();return
 }
 schoolLesson(i,j)
}
function schoolProject(i){
 const c=schoolTopics[i],s=schoolRecord(i),task=c.challenge
 schoolShow('<div class="learn"><div class="topline"><a href="#trilha-'+i+'">← Voltar à trilha</a><span class="flag">Desafio final</span></div><h2>'+e(c.title)+'</h2><section><p class="prompt">'+e(task[0])+'</p>'+'<p>Resolva primeiro. Depois, marque como fez para conferir a solução.</p><div class="quickRow">'+btn('Expliquei em voz alta','touchOral('+i+',0)')+btn('Resolvi na agenda','touchOral('+i+',1)')+'</div>'+area('schoolProof','Ou escreva aqui (opcional)',s.draft||'')+btn('Comparar com a solução','schoolCompare('+i+')','primary')+'<div id="proofReview"></div></section>'+(s.project?'<details><summary>Minha entrega anterior</summary><p>'+e(s.project)+'</p></details>':'')+'</div>')
 el('schoolProof').maxLength=4000
 el('schoolProof').oninput=ev=>{s.draft=ev.target.value.slice(0,4000);save()}
}
function schoolCompare(i){
 const t=schoolTopics[i].challenge
 if(v('schoolProof').length<3)return note('Registre uma tentativa primeiro.')
 el('proofReview').innerHTML='<div class="example"><b>Uma solução possível</b><p>'+e(t[3])+'</p></div><h3>Autoavaliação</h3><p>Marque o que conseguiu demonstrar. Você também pode guardar uma tentativa incompleta.</p>'+[1,2].map(k=>'<label class="tick"><input type="checkbox" id="criteria'+k+'"> '+e(t[k])+'</label>').join('')+btn('Salvar e rever em 7 dias','schoolFinish('+i+')','primary')
}
function schoolFinish(i){
 const s=schoolRecord(i),c=schoolTopics[i],proof=v('schoolProof').slice(0,4000)
 if(!proof)return note('Registre sua tentativa.')
 const score=Number(el('criteria1').checked)+Number(el('criteria2').checked)
 s.project=proof;s.draft='';s.projectScore=score
 state.projects.push({date:today(),vals:[c.title,c.challenge[0],proof,'Autoavaliação • '+score+'/2']})
 const id='projeto-'+i
 const card={id,q:'Aplique em um novo exemplo • '+c.title+'. Mude o contexto e explique sua decisão.',a:proof+" • Exemplo de solução anterior • "+c.challenge[3],topic:c.title,open:true,due:Date.now()+7*day}
 const at=state.cards.findIndex(y=>y.id===id)
 if(at===-1)state.cards.push(card);else state.cards[at]=card
 save()
 schoolShow('<div class="learn"><h2>Projeto guardado</h2>'+panel('Próxima revisão • '+new Date(card.due).toLocaleDateString('pt-BR'),'<p>Autoavaliação de '+score+' em 2 critérios. Na próxima vez, você resolve um caso diferente antes de rever a resposta.</p>'+a('Ver meu acervo','acervo','')+' '+btn('Resolver 3 casos','schoolTransfer('+i+')')+' '+a('Outra trilha','areas'))+'</div>')
}

// Route resolution validates the lesson and course before reading any saved state.
function schoolRoute(){atlasRoute()}
function schoolPages(h){
 const routes={reaplicar:()=>schoolTransfer(schoolData().current),'resultado-treino':()=>sprintView(true),laboratorio:farolLab,'perfil-estudo':farolProfile,jogos:farolGamesView,raciocinio:()=>farolQuiz(),importar:foxImport,nilo:niloScreen,lembretes:niloSettings,texto:schoolText,agenda:touchAgenda,manual:touchManual}
 const match=/^(trilha|aula|projeto)-(\d{1,2})(?:-([012]))?$/.exec(h)
 if(match){
  const [,type,idx,unit]=match,i=Number(idx)
  if(schoolTopics[i]&&(type==='aula')===(unit!==undefined)){
   routes[h]=()=>type==='trilha'?schoolOutline(i):type==='aula'?schoolLesson(i,Number(unit)):schoolProject(i)
  }else routes[h]=schoolCatalog
 }else if(/^(trilha|aula|projeto)-/.test(h))routes[h]=schoolCatalog
 return routes
}
function schoolSuggest(what){
 const words=schoolNorm(what).split(/[^\p{L}\d]+/u).filter(w=>w.length>3)
 const scores=schoolTopics.map(c=>{
  const terms=schoolNorm(c.title+' '+c.summary).split(/[^\p{L}\d]+/u)
  return words.filter(w=>terms.includes(w)).length
 })
 const top=scores.indexOf(Math.max(...scores))
 return scores[top]?a('Praticar • '+e(schoolTopics[top].title),'trilha-'+top,''):a('Treinar com minhas anotações','texto','')
}
function schoolText(){
 const s=schoolData()
 schoolShow('<div class="learn"><div class="topline"><a href="#areas">← Trilhas</a><span class="flag">Com seu material</span></div><h2>Transforme um texto em treino</h2><p>Use uma anotação sua ou um trecho autorizado. O Vozilha esconde palavras para você reconstruir as frases de memória. Confira os fatos na fonte.</p>'+
 '<section>'+field('labTopic','Assunto',schoolSearch||s.goal||'Minhas anotações')+area('labNotes','Cole o texto aqui · até 8.000 caracteres')+
 '<div class="row">'+btn('Criar exercícios','schoolGenerate()','')+btn('Testar um exemplo','schoolExample()')+'</div><div id="schoolPreview" hidden><h3>Escolha o que treinar</h3><p>Edite as perguntas e respostas antes de começar. Somente os cartões escolhidos serão guardados neste navegador.</p><div id="schoolPairs"></div>'+
 field('labLang','Idioma para ouvir a resposta',s.lang||'pt-BR')+btn('Começar treino','schoolTextStart()','primary')+'</div></section>'+a('Digitar perguntas e respostas','treino')+'</div>')
 el('labNotes').maxLength=8000
 el('labNotes').oninput=()=>{el('schoolPreview').hidden=true}
}
function schoolExample(){
 el('labTopic').value='Geografia'
 el('labNotes').value='O Equador divide a Terra em dois hemisférios. A latitude mede a distância angular até o Equador. A longitude usa como referência o meridiano de Greenwich.'
 schoolGenerate()
}
function schoolGaps(text){
 const pairs=[],used=new Set()
 const ignore=new Set('sobre porque sendo entre também como sempre assim quando onde quem para pelo pela pelos pelas esse essa isso aquela aquele estas estes outra outro muito pode cada mais menos todas todos antes depois então muito nessa neste durante from your with that which this have will para pero sobre entre como'.split(' '))
 const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'word'}):null
 for(const line of text.slice(0,8000).split(/(?:[!?。！？؛؟\n]+|\.(?=\s|$))/u)){
  const sentence=line.trim()
  if(!sentence||sentence.length>650)continue
  const tokens=splitter?[...splitter.segment(sentence)].filter(t=>t.isWordLike).map(t=>t.segment):sentence.match(/[\p{L}\p{M}\d]+/gu)||[]
  const names=tokens.filter(t=>!ignore.has(clean(t))&&t.length>=2&&!used.has(clean(t)))
  if(tokens.length<3||!names.length)continue
  const term=names.sort((a,b)=>b.length-a.length)[0]
  const question=sentence.replaceAll(term,'____')
  if(!question.replaceAll('____','').trim())continue
  used.add(clean(term));pairs.push([question,term])
  if(pairs.length===12)break
 }
 return pairs
}
function schoolGenerate(){
 const pairs=schoolGaps(v('labNotes'))
 if(!pairs.length)return note('Escreva frases com pelo menos três palavras ou digite as perguntas no treino manual.')
 el('schoolPairs').innerHTML=pairs.map(([q,ans],i)=>'<div class="example"><label><input type="checkbox" id="usePair'+i+'" checked> Incluir questão '+(i+1)+'</label>'+area('statement'+i,'Frase com lacuna',q)+field('solution'+i,'Resposta',ans)+'</div>').join('')
 el('schoolPreview').hidden=false
 el('schoolPairs').dataset.size=String(pairs.length)
 el('usePair0').focus()
}
function schoolTextStart(){
 const topic=v('labTopic').slice(0,120),lang=v('labLang').slice(0,28),set=[]
 for(let j=0;j<Number(el('schoolPairs').dataset.size);j++){
  if(!el('usePair'+j).checked)continue
  const q=v('statement'+j),ans=v('solution'+j)
  if(!q||!ans||q.length>700||ans.length>700)return note('Cada questão precisa de pergunta e resposta com até 700 caracteres.')
  if(!set.some(x=>x.q===q&&x.a===ans))set.push({q,a:ans,topic,lang})
 }
 if(!topic||!set.length)return note('Informe o assunto e marque pelo menos uma questão.')
 const cards=set.map(c=>{
  const found=state.cards.find(x=>!x.open&&x.topic===topic&&x.q===c.q&&x.a===c.a)
  if(found)return found
  state.cards.push(c);return c
 })
 save();schoolRound(cards)
}
function schoolUnit(card){
 const c=schoolTopics[card.course]
 return c&&Number.isInteger(card.course)&&[0,1,2].includes(card.unit)&&[0,1].includes(card.part)&&card.id==='curso-'+card.course+'-'+card.unit+'-'+card.part?c.lessons[card.unit]:null
}
function schoolGrade(card,text){
 const lesson=schoolUnit(card)
 if(typeof card.solution==='string'&&Number.isInteger(card.variant))return schoolMatch(text,card.solution)
 return lesson?schoolMatch(text,lesson[card.part?8:3]):islandAnswerMatches(card,text)
}
function schoolErrors(){
 return state.cards.filter(x=>x.errors&&!x.streak&&!x.open)
}
function schoolRound(pack,pos=0,wrong=[],reviewing=false){
 if(pos>=pack.length){
  const n=pack.length
  if(Number.isInteger(pack.recall)){
   const r=schoolRecord(pack.recall)
   r.returnOn=touchDate(wrong.length?1:7)
   r.recall=n-wrong.length
   save()
  }
  const reflection=pack.sprint?panel('Explique em voz alta','<p>Sem olhar, explique a ideia de “'+e(pack[0].topic)+'” a alguém que nunca a estudou. Dê um exemplo e depois confira o que faltou.</p>'+a('Aplicar no projeto','projeto-'+schoolData().current)+a('Marcar nova tentativa','autonomia')):''
  schoolShow('<div class="learn"><div class="flag">Rodada concluída</div><h2>'+ (n-wrong.length)+' de '+n+' acertos</h2>'+
   (wrong.length?panel('O que revisar',wrong.map(c=>'<p>'+e(c.q)+'<br><b>'+e(c.a)+'</b></p>').join('')+'<button class="primary" id="retryErrors">Refazer só os erros</button>'):panel('Aplique em outro contexto','<p>Crie um exemplo diferente e tente resolvê-lo sem olhar as respostas.</p>'+a('Provar autonomia','autonomia','')))+
   reflection+'<div class="row">'+(reviewing&&pick(state.cards).length?btn('Continuar revisão','review()',''):'')+a('Minha próxima aula','hoje')+a('Ver trilhas','areas')+'</div></div>')
  if(wrong.length)el('retryErrors').onclick=()=>schoolRound(studioShuffle(wrong))
  return
 }
 const item=pack[pos],c=pack.sprint&&schoolUnit(item)?schoolDeckCard(item.course,item.unit,item.part):item,t=schoolUnit(c),start=Date.now(),multiple=t&&c.part===0
 const choices=t&&!multiple?touchChoices(c.course,c.unit):null
 const shortcut=choices?touchButtons(choices,'roundTap'):'<p>Responda mentalmente ou no papel.</p><button type="button" class="primary" id="roundReveal">Conferir de memória</button>'
 const prompt=multiple?studioShuffle([3,4,5]).map((n,z)=>'<button class="answer" data-option="'+n+'"><b>'+String.fromCharCode(65+z)+'</b><span>'+e(t[n])+'</span></button>').join(''):shortcut+'<form id="roundForm">'+field('roundAnswer','Ou digite (opcional)')+'<button class="primary">Conferir</button></form>'
 schoolShow('<div class="learn"><div class="topline"><a href="#'+(pack.sprint?'hoje':'areas')+'">← Sair da rodada</a><span class="flag">'+(pos+1)+' de '+pack.length+'</span></div><progress aria-label="Progresso" max="'+pack.length+'" value="'+pos+'"></progress><h2>'+e(c.topic)+'</h2>'+(pack.sprint?'<p class="mini">Nilo · '+pack.sprint.minutes+' min · '+e(pack.sprint.reason)+'</p>':'')+'<section><p dir="auto" class="prompt">'+e(c.q)+'</p><div id="roundAction">'+prompt+'<button class="soft" id="roundSkip">Não sei ainda</button></div><div class="feedback" id="roundFeedback" role="status" tabindex="-1"></div></section></div>')
 let checked=false
 function check(text,self=false){
  if(checked)return
  if(text!==null&&!text.trim())return note('Escreva sua resposta ou escolha “Não sei ainda”.')
  checked=true
  const ok=text!==null&&schoolGrade(c,text)
  if(Number.isInteger(c.variant)&&!state.cards.includes(c)){
   const old=state.cards.findIndex(x=>x.variant===c.variant&&x.q===c.q)
   if(old<0)state.cards.push(c);else{const orig=state.cards[old];Object.assign(c,orig);state.cards[old]=c}
  }
  if(pack.sprint&&schoolUnit(c)){
   const stored=schoolDeckCard(c.course,c.unit,c.part)
   Object.assign(c,stored)
   state.cards[state.cards.indexOf(stored)]=c
  }
  Object.assign(c,schedule(c,ok,(Date.now()-start)/1000,3))
  if(!ok)wrong.push(c)
  if(pack.sprint){
   const r=schoolRecord(schoolData().current),x=pack.sprint
   x.pos=pos+1
   if(!ok)x.misses.push(pos)
   if(x.pos===pack.length){
    r.turn=x.seed;r.result=x;delete r.session
    globalThis.history?.replaceState?.(null,'','#resultado-treino')
   }
  }
  log(self?'Autoavaliação':reviewing?'Revisão':'Treino',ok,c.q)
  el('roundAction').hidden=true
  const box=el('roundFeedback')
  box.innerHTML='<h3 class="'+(ok?'':'bad')+'">'+(ok?'Acertou!':'Vamos revisar')+'</h3>'+(self?'<p>Autoavaliação registrada</p>':text?'<p>Sua resposta • '+e(text)+'</p>':'')+'<p>Resposta • <b>'+e(c.a)+'</b></p><p>'+e(t?t[c.part?9:6]:c.why|| (c.q.includes('____')?c.q.replaceAll('____',()=>c.a):'Compare com a resposta do seu cartão.'))+'</p><button id="roundNext">'+(pos===pack.length-1?'Ver resultado':'Próxima questão')+'</button> <button class="soft" id="roundHear">Ouvir resposta</button>'
  el('roundNext').onclick=()=>schoolRound(pack,pos+1,wrong,reviewing)
  el('roundHear').onclick=()=>speak(c.a,c.lang||'pt-BR')
  box.focus()
 }
 el('roundSkip').onclick=()=>check(null)
 if(multiple)el('view').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>check(t[+b.dataset.option]))
 else{
  if(choices)touchBind(choices,'roundTap',check)
  else el('roundReveal').onclick=()=>{
   el('roundAction').innerHTML='<div class="example"><strong>'+e(c.a)+'</strong><p>Compare com o que pensou. Esta etapa é uma autoavaliação.</p></div><div class="quickRow"><button id="gotIt">Lembrei</button><button class="soft" id="missedIt">Preciso rever</button></div>'
   el('gotIt').onclick=()=>check(c.a,true)
   el('missedIt').onclick=()=>check(null,true)
  }
  el('roundForm').onsubmit=ev=>{ev.preventDefault();check(v('roundAnswer'))}
 }
}
function schoolExtras(h){
 if(['perfil','mundo','acervo'].includes(h))el('view').insertAdjacentHTML('afterbegin','<div class="school"><div class="quickRow">'+a('Perfil e jogos','laboratorio','')+a('Importar material','importar')+'</div></div>')
 if(['audio','fontes','texto','livre','oficina'].includes(h))el('view').insertAdjacentHTML('afterbegin',a('Importar foto, voz ou WhatsApp','importar','primary'))
 if(h==='livre'){el('view').insertAdjacentHTML('afterbegin','<div class="school">'+farolFilm(-1)+'</div>');farolPlay(-1)}
 if(h.startsWith('trilha-')||h.startsWith('aula-')){const parts=h.split('-');if(schoolTopics[+parts[1]]&&el('voyage')?.tagName==='VIDEO')farolPlay(+parts[1],parts[2]===undefined?undefined:+parts[2])}

 if(h==='hoje')el('view').insertAdjacentHTML('beforeend',niloSummary())
 if(['perfil','tutor','acervo','agenda','autonomia','deck'].includes(h))el('view').insertAdjacentHTML('afterbegin','<div class="school"><div class="quickRow">'+a('Assistente Nilo','nilo','')+a('Meta e lembretes','lembretes')+'</div></div>')

 if(h==='diary'&&touchHistory())el('view').insertAdjacentHTML('afterbegin',panel('Minha agenda recente',touchHistory()))
 if(['perfil','acervo','diary','study'].includes(h))el('view').insertAdjacentHTML('afterbegin',touchLinks())
 if(h==='study')el('view').insertAdjacentHTML('afterbegin',panel('Plano sem digitar','<p>Escolha a aula, o tempo de estudo e a data da revisão.</p>'+a('Planejar por opções','agenda','')))
 if(h==='tutor')el('view').insertAdjacentHTML('afterbegin',panel('Relembrar uma aula','<div class="school"><div class="quickRow">'+schoolTopics[schoolData().current].lessons.map((t,j)=>btn(e(t[0]),'touchTutor('+j+')')).join('')+'</div></div>'))
 
 const s=schoolData(),i=s.current,div=el('view')
 const block=b=>div.insertAdjacentHTML('afterbegin','<div class="school">'+b+'</div>')
 if(['study','treino','oficina'].includes(h)){
  block(panel(e(schoolTopics[i].title),'<div class="row">'+btn('Treinar 6 questões','schoolPractice('+i+')','')+a('Trocar trilha','areas')+a('Usar um texto','texto')+'</div>'))
 }
 if(h==='livre')block(panel('Treinar sobre '+e(s.goal||'seu tema'),'<p>Transforme um trecho em perguntas ou aprenda a investigar uma ideia passo a passo.</p>'+a('Usar minhas anotações','texto','')+' '+a('Aprender a pesquisar','trilha-13')))
 if(h==='deck'){
  const misses=schoolErrors().length
  block(panel('Prática rápida', (misses?btn('Refazer erros ('+misses+')','schoolRound(schoolErrors())',''):'<p>Sem erros pendentes. Você pode treinar antes da revisão.</p>')+' '+btn('Treinar '+e(schoolTopics[i].title),'schoolPractice('+i+')')+' '+a('Trocar trilha','areas')))
 }
 if(h==='desenvolvimento')block(panel('Trilhas guiadas','<p>Aulas curtas, correção explicada, treino dos erros, projetos e revisão local. Temas fora do catálogo usam as suas anotações.</p>'+a('Abrir trilhas','areas','')))
 if(h==='perfil'){
  const completed=schoolTopics.reduce((n,_,j)=>n+schoolCount(j),0)
  const score=schoolTopics.reduce((n,_,j)=>n+schoolRecord(j).scores.reduce((a,b)=>a+Number(b),0),0)
  block(panel('Seu progresso','<p>'+completed+' aulas concluídas · '+score+' de '+(2*completed)+' questões sem ajuda na última tentativa das aulas concluídas.</p>'+a('Continuar aprendendo','hoje','')+' '+a('Rever dificuldades','deck')))
 }
}
function schoolInit(){
 atlasToday=schoolHome
 atlasAreas=schoolCatalog
 const projectReview=review
 review=()=>{
  const queue=pick(state.cards)
  if(!queue.length)return atlasRoute()
  if(queue[0].open){
   projectReview()
   el('view').insertAdjacentHTML('beforeend',btn('Já resolvi de memória ou no papel', "if(!v('projectAnswer'))el('projectAnswer').value='Tentativa fora do app';atlasCompare()",''))
   return
  }
  schoolRound(queue.filter(c=>!c.open).slice(0,12),0,[],true)
 }
}

// A second pass asks for answers without choices and changes the context.
function schoolCases(i,n){
 const a=n%6+3,b=n%5+2,x=a*b,y=2*a+b,person=['Jo','Bia','Nina','Gil','Ana'][n%5]
 const cases=[
 [
 [n%2?'O prazo inclui a segunda-feira. Complete “Reply ____ Monday.”':'A sala deve estar pronta antes da reunião. Complete “Prepare the room ____ the meeting.”',n%2?'by':'before',n%2?'By inclui o limite mencionado.':'Before exclui o início da reunião.'],
 ['Troque “Call the supplier” por um pedido. Complete “Could you ____ the supplier?”','call','O verbo depois de could you fica na forma básica.'],
 ['A produção passou de '+a+' para '+x+'. Complete “Output rose by ____ units.”',x-a,'By indica a diferença entre '+x+' e '+a+'.']
 ],[
 ['O preço de '+(a*10)+' subiu 20%. Qual é o novo valor?',12*a,'Some o preço original ao aumento de '+(2*a)+'.'],
 ['Metade de um lote de '+(6*b)+' peças foi vendida. Quantas peças venderam?',3*b,'Divida o lote em duas partes iguais.'],
 [a+' ingressos de mesmo preço custam '+x+'. Quanto custam '+(a+2)+'?',b*(a+2),'Cada ingresso custa '+b+'. Multiplique pela nova quantidade.']
 ],[
 ['O patrimônio líquido é '+(x*10)+' e as obrigações são '+(a*10)+'. Quanto vale o ativo?',(x+a)*10,'Some as obrigações ao patrimônio líquido.'],
 ['A loja vendeu '+a+' itens por 30 cada. O custo unitário foi '+b+'. Qual é o lucro bruto sem deduções?',(30-b)*a,'Cada unidade vendida gera '+(30-b)+' de lucro bruto.'],
 ['Recebi '+x+' de uma venda antiga e paguei '+(x+a)+' ao fornecedor. Quanto variou o caixa?',-a,'Considere os fluxos de hoje. Entraram '+x+' e saíram '+(x+a)+'.']
 ],[
 ['Copie =B'+a+'*$D$2 duas linhas para baixo. Qual a fórmula sem espaços?','=B'+(a+2)+'*$D$2','A linha de B aumenta duas posições. Os cifrões mantêm D2.'],
 ['Uma coluna tem os valores '+a+', 0 e '+b+'. Qual o resultado da SOMA?',a+b,'Somar inclui o zero sem alterar o total.'],
 ['De 100 pedidos, o grupo A entregou '+(a*5)+' corretamente e o grupo B entregou '+(b*6)+'. Qual a taxa global de acertos em %, sem símbolo?',a*5+b*6,'Some os acertos e divida pelos 100 pedidos.']
 ],[
 ['x = '+a+' e depois x = x * '+b+' + 1. Quanto vale x?',x+1,'Multiplique antes da adição. O produto é '+x+'.'],
 ['Em Python, '+x+' >= '+x+' resulta em True ou False?','True','A comparação aceita igualdade.'],
 ['Qual é o último inteiro visitado por range('+a+', '+(a+b)+')?',a+b-1,'O limite superior fica de fora.']
 ],[
 ['Uma bicicleta percorre '+x+' km em '+b+' horas incluindo paradas. Qual a rapidez média em km/h?',a,'A distância total deve ser dividida pelo tempo total.'],
 ['Vemos quase todo o disco lunar iluminado. A fase é cheia ou nova?','cheia','A face visível coincide em grande parte com a face iluminada.'],
 ['Alguém troca a lâmpada e também a distância. Quantas variáveis foram alteradas?',2,'Mudaram o equipamento e a posição. Para separar os efeitos, teste uma mudança por vez.']
 ],[
 ['Preço de '+(x+a+b)+', custo variável de '+x+' e comissão de '+b+'. Qual a contribuição por venda?',a,'Desconte tanto a comissão quanto o custo variável.'],
 ['Com custo fixo de '+(x+1)+' e contribuição de '+a+', quantas vendas inteiras são necessárias para cobri-lo?',b+1,b+' vendas cobrem '+x+'. Falta uma unidade monetária.'],
 ['De 50 pedidos, '+x+' chegaram no prazo e completos. Qual o OTIF em %, sem símbolo?',2*x,'Divida '+x+' por 50 e multiplique por cem.']
 ],[
 ['Para investigar uma viagem, o bilhete original daquela viagem é fonte primária ou secundária?','primária','O bilhete foi produzido na própria época para aquele trajeto.'],
 ['Em que século ocorreu o ano de '+(1500+10*x)+'? Use algarismos.',Math.ceil((1500+10*x)/100),'Divida o ano por cem e arredonde para cima quando houver resto.'],
 ['“A coleção tem '+x+' documentos.” Observação ou hipótese causal?','observação','A afirmação conta registros sem propor uma causa.']
 ],[
 ['Qual canal deve subir de zero para 255 em RGB(0,255,255) para obter branco?','vermelho~R','O primeiro valor representa o vermelho.'],
 ['Em um aviso urgente, o horário é a informação essencial. Destaque o horário ou o rodapé?','horário~o horário','A hierarquia visual deve refletir a necessidade do leitor.'],
 ['Para mostrar que um preço pertence a uma foto, coloque-o perto ou longe dela?','perto','A proximidade sinaliza que os elementos formam um grupo.']
 ],[
 ['Uma mesa mede '+a+' metros. Quantos milímetros são?',a*1000,'Um metro reúne mil milímetros.'],
 ['Em escala 1 a 20, o desenho tem '+b+' cm. Quantos centímetros há no objeto real?',20*b,'Cada centímetro do desenho representa vinte centímetros do objeto.'],
 ['Uma placa é um quadrado de lado '+a+' cm. Qual a área em cm²?',a*a,'Multiplique o lado por ele mesmo.']
 ],[
 ['Regra fictícia “Alunos devem guardar a chave”. Quem tem essa tarefa?','alunos~os alunos','A instrução é dirigida aos alunos.'],
 ['“O aluno pode entregar antes.” Isso indica permissão ou obrigação?','permissão','Pode deixa a escolha ao aluno.'],
 ['“Todos assinam, exceto convidados.” Um convidado precisa assinar? Sim ou não.','não','A exceção retira o convidado da regra geral.']
 ],[
 ['Uma tabela registra '+a+' sessões de '+b+' minutos cada. Quantos minutos ao todo?',x,'Multiplique o número de sessões pela duração de cada uma.'],
 ['Uma enquete ouviu só uma equipe. Posso generalizar para toda a população? Sim ou não.','não','A equipe pode ter características diferentes dos demais grupos.'],
 ['Em uma pesquisa fictícia, a participação passou de '+a+'% a '+(a+b)+'%. Quantos pontos percentuais subiu?',b,'Subtraia as duas taxas para medir a diferença em pontos percentuais.']
 ],[
 ['A 120 BPM, quantos segundos duram '+(2*x)+' batidas?',x,'O pulso é de duas batidas por segundo.'],
 ['Quantos tempos há em '+a+' compassos de três tempos?',3*a,'Multiplique o número de compassos por três.'],
 ['Em A B C B, qual é a seção que se repete?','B','B aparece em segundo e quarto lugar.']
 ],[
 ['Para medir o que você lembra, tente explicar antes ou depois de reabrir as anotações?','antes','A tentativa inicial expõe o que você consegue recuperar sozinho.'],
 [a+' reportagens citam o mesmo estudo. Há ainda '+b+' experimentos independentes entre si e desse estudo. Quantas origens distintas existem?',b+1,'As reportagens compartilham uma única origem. Some os experimentos independentes.'],
 ['Para testar transferência, prefira um exemplo idêntico ou novo?','novo~um novo~um exemplo novo','O novo caso exige decidir como aplicar o princípio.']
 ],[
 ['Uma chuva de '+a+' mm cai sobre '+b+' m². Sem perdas, quantos litros são?',x,'Um milímetro sobre um metro quadrado equivale a um litro.'],
 ['Há '+b+' pontos em cada um de '+(a+1)+' setores. Quantas observações ao visitar cada ponto uma vez?',x+b,'Some um grupo de '+b+' para cada setor.'],
 ['Foram coletados '+x+' litros em '+a+' dias. Qual a média em litros por dia?',b,'Divida o volume acumulado pelo número de dias.']
 ],[
 ['Uma receita usa '+(10*a)+' g para duas porções. Quantos gramas para seis porções?',30*a,'O número de porções triplicou.'],
 ['Uma atividade começa às 11h e dura '+(b*5)+' minutos. Qual a hora final em HH:MM?','11:'+b*5+'~11h'+b*5,'Some a duração ao horário de início.'],
 ['Uma embalagem de '+a+' peças custa '+x+'. Quanto custa cada peça?',b,'Divida o preço pelo total de unidades.']
 ],[
 ['Um processo caiu de '+y+' para '+a+' minutos. Qual a redução em minutos?',a+b,'A redução absoluta é a diferença entre os dois prazos.'],
 ['A meta era finalizar pelo menos '+x+' tarefas e foram concluídas '+(x+1)+'. A meta foi atingida? Sim ou não.','sim','O resultado supera em uma tarefa a quantidade mínima.'],
 ['De 50 inscritos, '+(a+b)+' concluíram a oficina. Qual o percentual sem símbolo?',2*(a+b),'Divida os concluintes por 50 e multiplique por cem.']
 ],[
 ['Complete em espanhol a apresentação em primeira pessoa. “Me ____ '+person+'.”','llamo','Use llamo para apresentar seu próprio nome.'],
 ['Complete com o verbo estar. “Las mesas ____ aquí.”','están','As mesas estão no plural. A sílaba final recebe o acento.'],
 ['Complete “¿Cuánto ____ las entradas?”','cuestan','Entradas é plural.']
 ],[
 ['“'+person+' envia a lista até amanhã.” Quem é responsável?',person,'Procure quem realiza a ação de enviar.'],
 ['“O desenho de '+person+' está na pasta.” De quem é o desenho?',person,'A frase nomeia a pessoa diretamente.'],
 ['“Envie a planilha até as '+(a+8)+'h de sexta.” Qual a hora do limite? Use só o número.',a+8,'A expressão até as delimita o horário final.']
 ]]
 return cases[i].map(([q,key,why],unit)=>({q,a:String(key).split('~')[0],solution:String(key),why,unit,variant:i,topic:schoolTopics[i].title,lang:schoolTopics[i].lang}))
}
function schoolTransfer(i){
 const s=schoolRecord(i)
 s.round=(s.round||0)+1;schoolData().current=i;save()
 const batch=studioShuffle(schoolCases(i,s.round))
 if(s.returnOn&&s.returnOn<=today())batch.recall=i
 schoolRound(batch)
}

// Keep only recognised learning data during encrypted profile transfer.
function schoolSnapshot(atlas){
 const safe={classes:{},current:13}
 if(!schoolObj(atlas))return safe
 if(Number.isInteger(atlas.current)&&schoolTopics[atlas.current])safe.current=atlas.current
 if(!schoolObj(atlas.classes))return safe
 schoolTopics.forEach((_,i)=>{
  const prev=atlas.classes[i]
  if(!schoolObj(prev))return
  const rec=safe.classes[i]={runs:{},done:[0,0,0],scores:[0,0,0]}
  if([0,1,2,3].includes(prev.recall))rec.recall=prev.recall
  if(probeOK(prev.probe))rec.probe=prev.probe
  if(typeof prev.returnOn==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(prev.returnOn))rec.returnOn=prev.returnOn
  if(validSprint(prev.session))rec.session=prev.session
  if(validSprint(prev.result,true))rec.result=prev.result
  if(Number.isSafeInteger(prev.turn)&&prev.turn>=0)rec.turn=prev.turn
  if(Array.isArray(prev.history))rec.history=prev.history.filter(h=>h&&[0,1,2].includes(h.score)&&[0,1,2].includes(h.lesson)&&/^\d{4}-\d{2}-\d{2}$/.test(h.date)).slice(-90).map(({date,lesson,score})=>({date,lesson,score}))
  for(const key of ['draft','project'])if(typeof prev[key]==='string')rec[key]=prev[key].slice(0,4000)
  if(Number.isSafeInteger(prev.round)&&prev.round>=0)rec.round=prev.round
  if([0,1,2].includes(prev.projectScore))rec.projectScore=prev.projectScore
  for(let j=0;j<3;j++){
   rec.done[j]=Number(prev.done?.[j]===1)
   const score=prev.scores?.[j]
   if([1,2].includes(score)&&rec.done[j])rec.scores[j]=score
   const run=prev.runs?.[j]
   if(!schoolObj(run)||![0,1,2].includes(run.page))continue
   const answers=[0,1].map(k=>{
    const t=run.answers?.[k]
    return schoolObj(t)&&typeof t.input==='string'?{input:t.input.slice(0,500),ok:t.ok===true,solo:t.solo===true}:null
   })
   if(run.page===2&&!answers[0])continue
   rec.runs[j]={j,page:run.page,answers,draft:typeof run.draft==='string'?run.draft.slice(0,500):'',
    tries:[0,1].map(k=>Number(run.tries?.[k]>0)),support:[0,1].map(k=>!!run.support?.[k])}
  }
  rec.run=rec.runs[prev.run?.j]||Object.values(rec.runs).at(-1)
 })
 return safe
}

// Single-page practice changes the current view without changing the fragment.
// Clicking that tab again should open its first screen.
document.addEventListener?.('click',ev=>{
 if(ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||ev.button!==0)return
 const a=ev.target.closest?.('a[href^="#"]')
 if(a&&a.hash===location.hash&&location.hash!=='#audio'&&location.hash!=='#home'){
  ev.preventDefault()
  atlasRoute()
 }
})

const touchWrong=[
 [['by','after'],['checking','checked'],['by','from']],
 [[12,132],[90,50],[8,12]],
 [[655,175],[390,990],[60,40]],
 [['=A2*$F$1','=A3*$F$2'],[2,4],[60,80]],
 [[14,5],['True'],[5,7]],
 [[90,180],['cheia','crescente'],['tempo','intensidade']],
 [[35,40],[10,12],[10,36]],
 [['secundária'],[17,19],['observação']],
 [['vermelho','verde'],['data','local'],['menor']],
 [[12.5,1250],[40,400],[28,11]],
 [['alunos','visitantes'],['permissão'],[18,22]],
 [[60,15],['sim'],[5,20]],
 [[20,45],[6,12],[3,4]],
 [['aberto'],[1,3],['sim']],
 [[20,48],[8,12],[6,36]],
 [[75,300],['08:30','08:45'],[3,4]],
 [[3,8],['sim'],[40,18]],
 [['llamas','llama'],['están','soy'],['cuestan','cuesto']],
 [['Leo','Ana'],['Ana','Rita'],['sexta','terça']]
]
function touchChoices(i,j){
 const right=schoolTopics[i].lessons[j][8].split('~')[0]
 return studioShuffle([right,...touchWrong[i][j].map(String)])
}
function touchButtons(options,prefix){
 return '<div class="touchOptions">'+options.map((x,k)=>'<button type="button" class="answer" id="'+prefix+k+'"><b>'+String.fromCharCode(65+k)+'</b><span>'+e(x)+'</span></button>').join('')+'</div>'
}
function touchBind(options,prefix,fn){
 options.forEach((x,k)=>{el(prefix+k).onclick=()=>fn(x)})
}
aprenderCSS.textContent+=`
.school .tick{display:flex!important;align-items:center;gap:14px;background:var(--panel);border:1px solid var(--line);border-radius:14px;min-height:58px;padding:13px 15px;margin:8px 0;cursor:pointer;font-weight:650;color:var(--ink)}
.school .tick:has(:checked){background:var(--soft);border-color:var(--accent);color:var(--accent)}
.school .tick input,.school input[type=checkbox]{width:22px!important;height:22px!important;flex:none;margin:0;accent-color:var(--accent)}
.school .tick:focus-within{outline:3px solid var(--focus)}
.school .touchOptions{display:grid;gap:8px;margin:14px 0}
.school .touchOptions .answer{margin:0;min-height:58px;border-radius:14px}
.school .answer:focus-visible,.school .answer:hover{background:var(--soft);border-color:var(--accent)}
.school .learn details{background:var(--panel);border:1px solid var(--line);border-radius:14px}
.school .learn summary{font-weight:700;cursor:pointer}
.school .agendaHead{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:16px}
.school .agendaHead a{padding:12px 0}
.school .quickRow{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.school .quickRow>*{flex:1 1 135px}
.school .flag{color:var(--accent)}
.school .learn .tick small{color:var(--dim)}
.school .learn .tick span{display:block}
.school .learn .tick strong{display:block}
`
function touchOral(i,mode){
 const box=el('schoolProof')
 if(!v('schoolProof'))box.value=mode===0?'Expliquei minha solução em voz alta.':'Resolvi o desafio na minha agenda.'
 schoolCompare(i)
}
const touchSteps=['Estudei o exemplo','Tentei responder antes de consultar','Conferi o que errei','Apliquei a ideia em outro caso','Marquei uma revisão']
const touchTools=['Agenda de papel','Obsidian','Calendário digital']
function touchPlan(i){
 const s=schoolData()
 if(!schoolObj(s.plans))s.plans={}
 const key=today()+'-'+i
 if(!schoolObj(s.plans[key]))s.plans[key]={mins:10,checks:[],tools:[],lesson:Math.max(0,schoolRecord(i).done.findIndex(x=>!x)),interval:1}
 return s.plans[key]
}
function touchDate(days){
 const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+days)
 return d.toLocaleDateString('sv-SE')
}
function touchTick(title,id,checked,fn,type='checkbox',group=id){
 return '<label class="tick"><input type="'+type+'" name="'+group+'" id="'+id+'" '+(checked?'checked':'')+' onchange="'+fn+'"><span>'+title+'</span></label>'
}
function touchSet(i,field,k,value){
 const r=touchPlan(i)
 if(['checks','tools'].includes(field))r[field][k]=value
 else r[field]=k
 save();touchRefresh(i)
}
function touchMarkdown(i){
 const p=touchPlan(i),c=schoolTopics[i],t=c.lessons[p.lesson]
 return ['# '+c.title+' · '+today(),'','## '+t[0],p.mins+' minutos','',...touchSteps.map((x,k)=>'- ['+(p.checks[k]?'x':' ')+'] '+x),'','## Questão para lembrar',t[7],'','## Meu exemplo','- ','','## O que preciso corrigir','- ','','## Próxima revisão','- [ ] '+touchDate(p.interval)+' · Resolver de memória e conferir na trilha','',...touchTools.filter((_,k)=>p.tools[k]).map(x=>'- '+x),'','#vozilha #estudo'].join('\n')
}
function touchDownload(i){
 labDownload('Vozilha-'+today()+'-'+i+'.md',new Blob([touchMarkdown(i)],{type:'text/markdown;charset=utf-8'}))
}
function touchCalendar(i){
 const p=touchPlan(i),c=schoolTopics[i],date=touchDate(p.interval).replaceAll('-','')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vozilha//Agenda//PT','BEGIN:VEVENT','UID:vozilha-'+i+'-'+p.lesson+'-'+date+'@vozilha.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART;VALUE=DATE:'+date,'SUMMARY:Revisar '+c.title,'DESCRIPTION:Aula '+(p.lesson+1)+' - Resolver de memoria e comparar no Vozilha.','END:VEVENT','END:VCALENDAR','']
 return lines.join('\r\n')
}
function touchRefresh(i){
 const p=touchPlan(i)
 el('touchTotal').textContent=p.checks.filter(Boolean).length+' de 5 passos · Revisão em '+touchDate(p.interval).split('-').reverse().join('/')
 el('touchProgress').value=p.checks.filter(Boolean).length
 el('touchNext').href='#aula-'+i+'-'+p.lesson
 el('touchQuestion').textContent=schoolTopics[i].lessons[p.lesson][7]
}
function touchAgenda(){
 const i=schoolData().current,c=schoolTopics[i],p=touchPlan(i)
 const pickOne=(field,k,title)=>touchTick(e(title),field+k,p[field]===k,'touchSet('+i+',&quot;'+field+'&quot;,'+k+',true)','radio',field)
 const multi=(field,items)=>items.map((t,k)=>touchTick(e(t),field+k,p[field][k],'touchSet('+i+',&quot;'+field+'&quot;,'+k+',this.checked)')).join('')
 schoolShow('<div class="learn"><div class="agendaHead"><a href="#hoje">← Hoje</a><a href="#manual">Como usar</a></div><div class="flag">'+new Date().toLocaleDateString('pt-BR')+'</div><h2>Minha agenda</h2>'+sel('touchCourse','Trilha',schoolTopics.map(c=>c.title),i)+sel('touchLesson','Aula',c.lessons.map(t=>t[0]),p.lesson)+
 '<section><h3>Quanto tempo tenho?</h3><div class="quickRow">'+[5,10,20].map(m=>pickOne('mins',m,m+' min')).join('')+'</div><div class="example"><b>Teste de memória</b><p id="touchQuestion"></p></div><a id="touchNext" class="btn primary">Abrir aula →</a></section>'+
 '<section><h3>Meu dia de estudo</h3><div id="touchTotal" role="status"></div><progress id="touchProgress" max="5" aria-label="Passos de estudo"></progress>'+multi('checks',touchSteps)+'<p class="mini">Marcação pessoal por dia e trilha. Os resultados das aulas são registrados à parte.</p></section>'+
 '<section><h3>Onde vou anotar?</h3>'+multi('tools',touchTools)+'<h3>Quando vou rever?</h3><div class="quickRow">'+[1,3,7].map(n=>pickOne('interval',n,n===1?'Amanhã':'Em '+n+' dias')).join('')+'</div><p>Na agenda de papel, copie a pergunta e a data acima. Para usar no celular, baixe uma nota ou um evento e importe no aplicativo que preferir.</p><div class="quickRow">'+btn('Nota para Obsidian (.md)','touchDownload('+i+')','')+btn('Calendário (.ics)',"labDownload('Revisao.ics',new Blob([touchCalendar("+i+")],{type:'text/calendar'}))")+'</div><p class="mini">Só os arquivos que você escolher serão baixados. Não há sincronização automática.</p></section>'+a('Histórico de estudo','diary')+'</div>')
 el('touchCourse').onchange=ev=>{schoolData().current=ev.target.selectedIndex;save();touchAgenda()}
 el('touchLesson').onchange=ev=>touchSet(i,'lesson',ev.target.selectedIndex,true)
 touchRefresh(i)
}
const manualItems=[
 ['Como usar o laboratório','Responda ao perfil de estudo, pratique os jogos e resolva 24 problemas. Use os resultados para escolher tarefas de treino. O desafio não fornece uma medida validada de QI.','laboratorio','Abrir laboratório'],
 ['Como importar materiais','Em Capturar, escolha Importar. Use imagens impressas nítidas, áudio de até cinco minutos ou uma conversa em TXT. Revise o texto, remova dados pessoais e selecione Criar exercícios.','importar','Importar'],

 ['Como conversar com o Nilo','Escolha uma aula e toque em um pedido pronto. Para conversar com IA, selecione Conectar OpenRouter e autorize o acesso. Não envie dados pessoais. Revise as respostas. O auxílio local funciona sem conta.','nilo','Conversar'],
 ['Como ativar lembretes','Em Meu ritmo, escolha a meta e o horário local. Os avisos exigem permissão e o app aberto. Para receber com ele fechado, importe o evento diário no calendário.','lembretes','Definir meu ritmo'],
 ['Como começar em cinco minutos','Abra Hoje e escolha uma trilha. Leia a ideia por um minuto. Use dois para resolver as questões, um para comparar a explicação e um para marcar a revisão. Se estiver em dúvida, comece por Aprender a aprender.','hoje','Escolher aula'],
 ['Como estudar sem digitar','Toque em uma resposta. Se errar, leia o motivo e tente novamente. Na segunda questão, pense antes de abrir as alternativas. A opção de digitar continua disponível. Em uma rodada livre, responda mentalmente, revele a solução e marque se lembrou.','areas','Ver trilhas'],
 ['Como aprender por conta própria','Escolha uma pergunta que consiga testar. Faça uma previsão, consulte uma fonte confiável e tente um exemplo diferente. No desafio final, resolva no papel ou em voz alta. Compare com a solução e marque só os critérios que demonstrou.','trilha-13','Aprender a aprender'],
 ['Como usar a agenda de papel','Reserve uma página por semana. Escreva a data, uma pergunta e a próxima revisão. Dobre a folha para esconder a solução. Exemplo de inglês • “Qual palavra inclui a sexta no prazo?” No verso, escreva “by”. Amanhã, tente lembrar e crie outra frase.','agenda','Planejar meu dia'],
 ['Como usar o Obsidian','Em Minha agenda, escolha a aula e marque os passos feitos. Baixe a nota .md e mova o arquivo para uma pasta do seu cofre no Obsidian. Abra a nota, registre um exemplo em uma linha e, se quiser, ligue o tema a outra nota com [[nome da nota]]. O arquivo é uma cópia daquele momento.','agenda','Preparar minha nota'],
 ['Como usar o calendário digital','Escolha amanhã, três ou sete dias. Baixe o evento .ics e importe no seu calendário. Confira a data e configure o alerta desejado no calendário. O evento é de dia inteiro. A revisão dentro do Vozilha continua com os intervalos das suas respostas.','agenda','Escolher data'],
 ['Como treinar outro assunto','Em Trilhas, abra o treino com texto próprio. Cole um trecho autorizado, crie exercícios e desmarque as lacunas pouco úteis. Confira os fatos antes de estudar. Para experimentar sem escrever, use Testar um exemplo.','texto','Criar treino'],
 ['Como revisar e proteger meus dados','Em Acervo, abra Revisar e refaça suas dificuldades. Em Perfil, use Transferir perfil para criar uma cópia protegida antes de apagar dados ou trocar de aparelho. Guarde a senha. O áudio não acompanha a cópia. Grave apenas com autorização.','deck','Abrir revisões']
]
function touchManual(){
 schoolShow('<div class="learn"><div class="agendaHead"><a href="#hoje">← Hoje</a><a href="#agenda">Minha agenda</a></div><div class="flag">Guia do aluno</div><h2>Como usar o Vozilha</h2><p>Escolha um tema, tente de memória e use a ideia em uma situação nova.</p>'+manualItems.map(([title,body,path,action],k)=>'<details '+(k===0?'open':'')+'><summary>'+e(title)+'</summary><p>'+e(body)+'</p>'+a(action,path)+'<br><br></details>').join('')+'</div>')
}
function touchLinks(){
 return '<div class="school"><div class="quickRow">'+a('Minha agenda','agenda')+a('Como usar','manual')+'</div></div>'
}
function touchTutor(j){
 const t=schoolTopics[schoolData().current].lessons[j]
 el('reply').textContent=t[0]+'\n\n'+t[1]+'\n\nTente de memória • '+t[7]
 el('reply').scrollIntoView?.({block:'center'})
}
function touchHistory(){
 const plans=schoolData().plans||{}
 return Object.keys(plans).filter(k=>/^\d{4}-\d{2}-\d{2}-\d{1,2}$/.test(k)&&schoolTopics[+k.slice(11)]&&Array.isArray(plans[k]?.checks)).sort().reverse().slice(0,20).map(k=>{
  const r=plans[k],date=new Date(k.slice(0,10)+'T12:00:00'),i=+k.slice(11)
  const title=date.toLocaleDateString('pt-BR')+' · '+schoolTopics[i].title
  date.setDate(date.getDate()+Number(r.interval))
  return '<details><summary>'+e(title)+'</summary><p>'+e(schoolTopics[i].lessons[r.lesson]?.[0])+' · '+r.checks.filter(Boolean).length+'/5 passos</p><p>Revisão planejada para '+date.toLocaleDateString('pt-BR')+'</p>'+a('Retomar trilha','trilha-'+i)+'</details>'
 }).join('')
}
function touchMarket(){
 const phase=atlasState().step
 if(![0,2,4].includes(phase))return
 const form=el('marketForm')
 if(!form||!el('profit'))return
 const nums=phase===0?[[40,100,-60],[-60,40,60]]:phase===2?[[60,150,-40],[-40,60,40]]:[[100,80,160],[-60,100,60]]
 for(const [idx,id] of ['profit','cash'].entries()){
  const inp=el(id)
  inp.parentElement?.insertAdjacentHTML('afterend','<div class="school"><div class="quickRow">'+studioShuffle(nums[idx]).map(v=>btn(String(v),"touchFill('"+id+"',this)")).join('')+'</div></div>')
 }
}
function touchFill(id,button){
 const input=el(id)
 input.value=button.textContent
 input.dispatchEvent(new Event('input',{bubbles:true}))
 for(const b of button.parentElement.children){b.classList.toggle('soft',b!==button);b.setAttribute('aria-pressed',String(b===button))}
}

// Nilo • one-tap guidance. Only the temporary PKCE challenge survives the redirect.
const niloResults=['Ainda não tentei. Vou resolver o caso sem consultar a aula.','Resolvi sem ajuda e conferi o resultado.','Usei uma pista e quero repetir sem ajuda.','Ainda não consegui. Vou rever o exemplo e tentar de novo.']
function niloProof(i,j){
 const c=schoolTopics[i],t=c.lessons[j],r=schoolRecord(i)
 return [c.title+' • '+t[0],'Resolver “'+t[7]+'” sem ajuda e explicar o motivo em outro exemplo.',r.done[j]?'Última tentativa da aula • '+r.scores[j]+' de 2 questões sem ajuda. Próximo passo • testar outro exemplo.':niloResults[0]]
}
function niloProofUI(){
 const i=schoolData().current,c=schoolTopics[i],j=touchPlan(i).lesson
 const [skill,criteria,first]=niloProof(i,j)
 return '<div class="school">'+sel('niloCourse','Trilha',schoolTopics.map(x=>x.title),i)+sel('niloLesson','Aula',c.lessons.map(t=>t[0]),j)+field('proofSkill','Habilidade',skill)+field('proofCriteria','Como saber que funcionou?',criteria)+'<strong>Como foi a tentativa?</strong>'+['Ainda vou tentar','Consegui sozinho','Usei uma pista','Preciso revisar'].map((x,k)=>touchTick(x,'niloResult'+k,first===niloResults[k],"el(&quot;proofToday&quot;).value=niloResults["+k+"]",'radio','niloResult')).join('')+area('proofToday','Registro sugerido · ajuste se quiser',first)+'</div>'
}
function niloBindProof(){
 const setLesson=(i,j)=>{
  const values=niloProof(i,j)
  ;['proofSkill','proofCriteria','proofToday'].forEach((id,k)=>el(id).value=values[k])
  niloResults.forEach((x,k)=>el('niloResult'+k).checked=x===values[2])
 }
 el('niloCourse').onchange=ev=>{
  const i=ev.target.selectedIndex
  el('niloLesson').innerHTML=schoolTopics[i].lessons.map(t=>'<option>'+e(t[0])+'</option>').join('')
  el('niloLesson').selectedIndex=0;setLesson(i,0)
 }
 el('niloLesson').onchange=ev=>setLesson(el('niloCourse').selectedIndex,ev.target.selectedIndex)
}
function niloStats(){
 const days=new Set(state.logs.filter(x=>!['Autoavaliação','Transferência'].includes(x.kind)).map(x=>x.date))
 const n=state.logs.filter(x=>x.date===today()&&!['Autoavaliação','Transferência'].includes(x.kind)).length
 let streak=0,offset=days.has(today())?0:1
 while(days.has(touchDate(-offset-streak)))streak++
 const due=pick(state.cards).length,proof=studioState().proofs.filter(x=>!x.result&&x.due<=Date.now()).length
 const goal=studioState().target
 const message=proof?'Você tem um desafio de autonomia para repetir.':due?'Há '+due+' cartões para rever.':n>=goal?'Meta de hoje cumprida. Amanhã, tente outro exemplo.':n?'Faltam '+(goal-n)+' tentativas para a meta de hoje.':'Vamos começar com uma questão de um minuto?'
 return {n,goal,streak,due,proof,message,path:proof?'autonomia':due?'deck':n>=goal?'agenda':'minuto'}
}
function niloSummary(){
 const x=niloStats()
 return '<section class="panel"><div class="flag">Nilo · '+x.streak+' dia'+(x.streak===1?'':'s')+' em sequência</div><p>'+e(x.message)+'</p><progress aria-label="Meta de tentativas" value="'+Math.min(x.n,x.goal)+'" max="'+x.goal+'"></progress><b>'+x.n+' de '+x.goal+' tentativas hoje</b><div class="quickRow">'+a('Próximo passo',x.path,'')+a('Perguntar ao Nilo','nilo')+a('Lembretes','lembretes')+'</div></section>'
}
let niloKey='',niloBusy=false,niloAbort,niloThread=[],niloNotice=''
let niloContext=''
function niloScreen(){
 const context=schoolData().current+'-'+touchPlan(schoolData().current).lesson
 if(context!==niloContext){niloAbort?.abort();niloThread=[];niloBusy=false;niloContext=context}

 const i=schoolData().current,c=schoolTopics[i],j=touchPlan(i).lesson
 schoolShow('<div class="learn"><div class="agendaHead"><a href="#hoje">← Hoje</a><a href="#lembretes">Lembretes</a></div><div class="flag">Assistente de estudo</div><h2>Converse com Nilo</h2><section>'+sel('niloSubject','Trilha',schoolTopics.map(x=>x.title),i)+sel('niloUnit','Aula',c.lessons.map(t=>t[0]),j)+'<div id="niloMessages" aria-live="polite" style="white-space:pre-wrap"></div><div class="quickRow">'+['Explicar de outro jeito','Dar uma pista','Simular uma conversa','Criar um desafio'].map((x,k)=>btn(x,'niloSend('+k+')')).join('')+'</div>'+area('niloAsk','Pergunta ou resposta opcional')+'<div class="quickRow">'+btn('Enviar pergunta','niloSend(4)','')+btn('Limpar conversa','niloClear()')+'</div>'+a('Treinar a aula','aula-'+i+'-'+j)+'</section><section><h3>'+ (niloKey?'IA em nuvem conectada':'Ajuda local ativa')+'</h3><p>'+e(niloNotice)+'</p><p>O modo local usa as aulas e exemplos do Vozilha. Para conversar com IA, autorize o OpenRouter. Só usamos a rota gratuita, sujeita a limites. O modelo pode variar e errar.</p><p>Ao enviar na nuvem, o OpenRouter e o provedor recebem a aula, a pergunta e até quatro mensagens recentes. Não inclua dados pessoais. Áudio, agenda e notas privadas não são anexados. A conexão dura até sair ou recarregar a página.</p>'+ (niloKey?btn('Desconectar nesta página','niloOff()'):btn('Conectar OpenRouter ↗','niloConnect()',''))+'<p class="mini">Você pode revogar a autorização na conta do OpenRouter.</p></section></div>')
 el('niloSubject').onchange=ev=>{schoolData().current=ev.target.selectedIndex;save();niloClear()}
 el('niloUnit').onchange=ev=>{touchPlan(i).lesson=ev.target.selectedIndex;save();niloClear()}
 niloPaint()
}
function niloPaint(){
 const box=el('niloMessages')
 if(!box)return
 box.innerHTML=niloThread.map(m=>'<div class="example"><strong>'+e(m.label)+'</strong><p>'+e(m.content)+'</p></div>').join('')+(niloBusy?'<p>Preparando uma resposta…</p>':'')
}
function niloClear(){niloAbort?.abort();niloThread=[];niloBusy=false;niloScreen()}
function niloOff(){niloKey='';niloNotice='Conexão encerrada nesta página.';niloClear()}
function niloBase64(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
async function niloConnect(){
 if(location.protocol!=='https:')return note('Abra o Vozilha publicado em HTTPS para conectar a IA.')
 try{
  const verifier=niloBase64(crypto.getRandomValues(new Uint8Array(40)))
  const challenge=niloBase64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
  sessionStorage.setItem('nilo-pkce',JSON.stringify({verifier,at:Date.now()}))
  location.assign('https://openrouter.ai/auth?'+new URLSearchParams({callback_url:location.origin+location.pathname,code_challenge:challenge,code_challenge_method:'S256',key_label:'Vozilha Nilo'}))
 }catch{note('Não foi possível iniciar a autorização. Confira o armazenamento da aba.')}
}
async function niloReturn(){
 const code=new URLSearchParams(location.search).get('code')
 if(!code)return
 history.replaceState(null,'',location.pathname+'#nilo')
 try{
  const flow=JSON.parse(sessionStorage.getItem('nilo-pkce'));sessionStorage.removeItem('nilo-pkce')
  if(!flow?.verifier||Date.now()-flow.at>900000)throw Error()
  niloNotice='Finalizando a conexão…';niloScreen()
  const res=await fetch('https://openrouter.ai/api/v1/auth/keys',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,code_verifier:flow.verifier,code_challenge_method:'S256'}),signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(!data.key||typeof data.key!=='string')throw Error()
  niloKey=data.key;niloNotice='Pronto. Escolha uma das perguntas acima.';niloThread=[]
 }catch{niloNotice='A autorização não foi concluída. Tente conectar de novo.'}
 if(location.hash==='#nilo')atlasRoute()
}
function niloLocal(t,k){
 return [t[1]+'\nExemplo • '+t[2]+'\n'+t[6],t[1]+'\nTente agora • '+t[7],'Nilo • Como você explicaria “'+t[0]+'” a um colega? Responda em voz alta. Depois, compare com a aula.','Sem consultar • '+t[7],'Posso mostrar a referência da aula. Para interpretar perguntas livres, conecte a IA.\n'+t[1]][k]
}
async function niloSend(k){
 if(niloBusy)return
 const i=schoolData().current,c=schoolTopics[i],t=c.lessons[touchPlan(i).lesson]
 const prompt=['Explique de outra forma com um exemplo diferente.','Dê uma pista sem revelar a resposta.','Inicie uma simulação sobre a aula. Faça uma pergunta por vez e aguarde minha resposta.','Crie um exercício novo. Aguarde minha tentativa antes de corrigir.',v('niloAsk')][k]
 if(!prompt)return note('Escolha um botão ou escreva uma pergunta.')
 if(prompt.length>900)return note('Use uma pergunta de até 900 caracteres.')
 if(k===4)el('niloAsk').value=''
 const session=niloThread,controller=new AbortController()
 niloAbort=controller
 const history=session.filter(m=>m.cloud).slice(-4).map(({role,content})=>({role,content}))
 session.push({role:'user',label:'Você',content:prompt,cloud:!!niloKey});niloBusy=true;niloPaint()
 let content=niloLocal(t,k),label='Nilo · material da aula',cloud=false
 if(niloKey){
  const timer=setTimeout(()=>controller.abort(),28000)
  try{
   const req={model:'openrouter/free',max_tokens:650,messages:[{role:'system',content:'Você é Nilo, tutor socrático. Responda em português brasileiro em até 110 palavras, salvo prática de idioma. Não peça dados pessoais. Não invente resultados. Conduza uma etapa por vez, corrija tentativas com gentileza e proponha um passo prático. Aula: '+c.title+' / '+t[0]+'. '+t[1]+' Exercício: '+t[7]},...history,{role:'user',content:prompt}]}
   const res=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+niloKey,'Content-Type':'application/json'},body:JSON.stringify(req),signal:controller.signal})
   if(!res.ok)throw Error()
   const data=await res.json(),answer=data.choices?.[0]?.message?.content
   if(typeof answer!=='string'||!answer.trim())throw Error()
   content=answer.slice(0,5000);label='Nilo · '+(data.model||'IA');cloud=true
  }catch{label='Nuvem indisponível ou cota atingida · ajuda local';session[session.length-1].cloud=false}finally{clearTimeout(timer)}
 }
 if(niloThread!==session)return
 session.push({role:'assistant',label,content,cloud});if(session.length>12)session.splice(0,2)
 niloBusy=false;niloPaint()
 el('niloMessages')?.lastElementChild?.scrollIntoView?.({block:'nearest'})
}
function niloReminder(){
 const s=schoolData()
 if(!schoolObj(s.reminder))s.reminder={hour:19,enabled:false}
 return s.reminder
}
function niloSettings(){
 const r=niloReminder(),hours=Array.from({length:24},(_,n)=>String(n).padStart(2,'0')+'h')
 schoolShow('<div class="learn"><div class="agendaHead"><a href="#hoje">← Hoje</a><a href="#nilo">Nilo</a></div><h2>Meu ritmo</h2>'+niloSummary()+'<section>'+sel('dailyGoal','Tentativas por dia',[3,5,10,20],[3,5,10,20].indexOf(studioState().target))+sel('dailyHour','Horário local',hours,r.hour)+'<p>Com o app aberto, receba um aviso diário se faltar treino ou revisão. O navegador pode suspender abas em segundo plano.</p>'+btn(r.enabled?'Desativar avisos':'Ativar notificações','niloToggle()','primary')+btn('Testar aviso','niloNotify(true)')+'<p id="niloStatus" role="status"></p></section><section><h3>Mesmo com o app fechado</h3><p>Importe o evento diário no calendário e confira o alerta. Se mudar de horário, exclua o evento anterior no calendário. Desativar aqui não apaga eventos importados.</p>'+btn('Baixar lembrete diário (.ics)','niloDaily()','primary')+'</section></div>')
 el('dailyGoal').onchange=()=>{studioState().target=Number(v('dailyGoal'));save();niloSettings()}
 el('dailyHour').onchange=ev=>{r.hour=ev.target.selectedIndex;save()}
}
function niloDaily(){
 const h=niloReminder().hour,d=touchDate(new Date().getHours()>=h?1:0).replaceAll('-','')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vozilha//Nilo//PT','BEGIN:VEVENT','UID:nilo-diario@vozilha.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART:'+d+'T'+String(h).padStart(2,'0')+'0000','DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Praticar no Vozilha','URL:https://app-voice.vercel.app/#hoje','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Hora da sua aula','END:VALARM','END:VEVENT','END:VCALENDAR','']
 labDownload('Nilo-diario.ics',new Blob([lines.join('\r\n')],{type:'text/calendar'}))
}
async function niloToggle(){
 const r=niloReminder()
 if(r.enabled){r.enabled=false;save();return niloSettings()}
 try{
  if(!window.Notification||!navigator.serviceWorker||await Notification.requestPermission()!=='granted')throw Error()
  r.enabled=true;save();niloSettings();await niloNotify(true)
 }catch{note('Avisos indisponíveis. Use o lembrete do calendário ou confira as permissões.')}
}
async function niloNotify(test=false){
 const r=niloReminder()
 if(!r.enabled){if(test)note('Ative as notificações primeiro.');return}
 if(!window.Notification||Notification.permission!=='granted'){r.enabled=false;save();if(test)note('Confira as permissões do navegador.');return}
 const x=niloStats(),now=new Date()
 if(!test&&(r.last===today()||now.getHours()!==r.hour||(!x.proof&&!x.due&&x.n>=x.goal)))return
 try{
  const reg=await navigator.serviceWorker.getRegistration()
  if(!reg?.active||!r.enabled)throw Error()
  await reg.showNotification('Vozilha • Nilo',{body:test?'Avisos ativados.':x.message,tag:'vozilha-diario',data:{route:x.path}})
  if(!test){r.last=today();save()}
 }catch{if(test)note('Aviso indisponível neste navegador. Experimente o calendário.')}
}
if(location.protocol==='https:'){
 window.addEventListener('load',()=>{niloReturn();niloNotify()})
 setInterval(()=>niloNotify(),60000)
}
