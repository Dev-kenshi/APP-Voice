"""Banco da Arena. Cada etapa tem variantes e a primeira opção é a chave."""

from secrets import SystemRandom

_INGLES = (
    (
        ("“Send it by noon.” Qual é o prazo limite?", "Meio-dia", "Meia-noite", "Depois do almoço",
         "“By” indica o limite. Você pode enviar antes ou ao meio-dia."),
        ("“The call starts at noon.” Quando começa a ligação?", "Ao meio-dia", "À meia-noite", "Ao amanhecer",
         "“Noon” significa meio-dia. Para meia-noite, use “midnight”."),
        ("“We’re meeting on Thursday.” Em que dia será a reunião?", "Quinta-feira", "Terça-feira", "Sexta-feira",
         "Thursday é quinta. Cuidado com Tuesday, que significa terça."),
    ),
    (
        ("A pauta ainda não chegou. Como pedir que a enviem?", "Could you send the agenda?", "Should I send the agenda?", "Did you read the agenda?",
         "“Could you” introduz um pedido. “Should I” pede orientação sobre uma ação sua."),
        ("Você quer se oferecer para escrever a ata. O que diria?", "Shall I take the minutes?", "Could you take the minutes?", "Did you get the minutes?",
         "“Shall I” oferece ajuda. Em uma reunião, “take the minutes” é registrar a ata."),
        ("Você perdeu uma frase na ligação. Como pedir que a repitam?", "Could you say that again?", "Could you call back tomorrow?", "Can I say that again?",
         "“Could you” dirige o pedido à outra pessoa. “Again” pede repetição."),
    ),
    (
        ("“Move the call from 2 pm to 4 pm.” Qual é o novo horário?", "16h", "14h", "4h",
         "“From” marca a origem e “to” indica o novo horário. 4 pm corresponde a 16h."),
        ("“Let’s bring the meeting forward an hour.” Era às 11h. Quando será?", "10h", "12h", "11h",
         "“Bring forward” significa antecipar. Subtraia uma hora das 11h."),
        ("“Push the demo back two hours.” A demonstração era às 9h. Quando será?", "11h", "7h", "9h",
         "“Push back” significa adiar. Some duas horas às 9h."),
    ),
    (
        ("“I’ll draft the plan. Can you review it by Friday?” O que pediram a você?", "Revisar até sexta", "Redigir até sexta", "Revisar depois de sexta",
         "Quem fala assume o rascunho com “I’ll draft”. O pedido começa em “Can you”."),
        ("“Please send me the slides before I call Jo.” Quem deve fazer o quê primeiro?", "Você envia os slides", "Jo envia os slides", "Quem fala liga para Jo",
         "“Send me” pede que você envie. “Before” coloca o envio antes da ligação."),
        ("“Once I confirm the price, please email the client.” Quando você deve escrever?", "Após a confirmação do preço", "Antes da confirmação do preço", "Assim que o cliente escrever",
         "Aqui “once” significa “assim que”. A confirmação libera o envio."),
    ),
    (
        ("Uma oficina mudou de terça para quinta. Peça a Rui que confirme até segunda.", "Rui, please confirm by Monday. We now meet on Thursday.", "Rui, please confirm by Thursday. We now meet on Monday.", "Rui, please confirm by Monday. We still meet on Tuesday.",
         "Separe o prazo da resposta (“by Monday”) do novo dia da oficina (“on Thursday”)."),
        ("O trem sai às 15h. Peça à equipe que chegue à estação até as 14h.", "Please arrive by 2 pm. The train leaves at 3 pm.", "Please arrive by 3 pm. The train leaves at 2 pm.", "Please arrive after 2 pm. The train leaves at 3 pm.",
         "“By 2 pm” permite chegar antes das 14h. “At 3 pm” fixa a partida às 15h."),
        ("A feira foi adiada de sexta para sábado. Peça o mapa antes da abertura.", "The fair is now on Saturday. Please send the map before we open.", "The fair is now on Saturday. Please send the map after we open.", "The fair is now on Friday. Please send the map before we open.",
         "“Now on Saturday” comunica a mudança e “before” coloca o envio antes da abertura."),
    ),
)

_CONTAS = (
    (
        ("Qual item é um ativo da loja?", "Dinheiro no caixa", "Aluguel a pagar", "Empréstimo a pagar",
         "O caixa é um recurso da loja. Os dois valores a pagar são obrigações."),
        ("Qual item é um passivo da padaria?", "Dívida com o moinho", "Farinha em estoque", "Saldo positivo no banco",
         "A dívida representa uma obrigação de pagar. Farinha e saldo disponível são ativos."),
        ("Qual item é um direito da oficina?", "Valor a receber de cliente", "Salário a pagar", "Conta de luz a pagar",
         "A oficina pode cobrar o cliente. Os outros itens são obrigações da oficina."),
    ),
    (
        ("Ativos de R$ 900 e passivos de R$ 350. Qual é o patrimônio líquido?", "R$ 550", "R$ 1.250", "R$ 350",
         "Subtraia as obrigações dos ativos. Sobram 900 − 350 = 550."),
        ("Uma loja tem R$ 700 em caixa, R$ 200 em estoque e R$ 400 em dívidas. Qual é seu patrimônio líquido?", "R$ 500", "R$ 900", "R$ 300",
         "Some os dois ativos e desconte as dívidas. 700 + 200 − 400 = 500."),
        ("Ativo total de R$ 800 e patrimônio líquido de R$ 620. Qual é o passivo?", "R$ 180", "R$ 1.420", "R$ 620",
         "Ativo = passivo + patrimônio líquido. A diferença de 800 − 620 é 180."),
    ),
    (
        ("A loja compra estoque à vista por R$ 120. Como muda o ativo total?", "Fica igual", "Aumenta R$ 120", "Diminui R$ 120",
         "O caixa diminui 120 e o estoque cresce 120. Ambos são ativos."),
        ("A gráfica recebe R$ 200 de uma venda já registrada a prazo. O que muda?", "Caixa sobe e contas a receber caem", "Caixa e contas a receber sobem", "Caixa cai e estoque sobe",
         "O dinheiro substitui o direito a receber. Registrar outra venda duplicaria a receita."),
        ("A escola compra um computador a prazo por R$ 800, sem juros. O que sobe na compra?", "Ativo e passivo", "Caixa e lucro", "Passivo e lucro",
         "O equipamento entra no ativo. A dívida com o fornecedor entra no passivo."),
    ),
    (
        ("Uma loja paga R$ 100 de uma dívida já registrada, sem juros. O que ocorre?", "Ativo e passivo caem", "Só o ativo cai", "Ativo e passivo sobem",
         "Saem 100 do caixa e 100 da dívida. O patrimônio líquido se mantém."),
        ("Um banco deposita R$ 600 de empréstimo na conta da empresa. Qual é o efeito imediato, sem taxas?", "Caixa e dívida sobem", "Caixa e lucro sobem", "Caixa sobe e dívida cai",
         "O dinheiro recebido tem contrapartida em uma obrigação de devolver o principal."),
        ("Uma sócia integraliza R$ 300 em dinheiro ao constituir a empresa. O que cresce?", "Caixa e patrimônio líquido", "Caixa e receita de vendas", "Caixa e dívida bancária",
         "A contribuição da sócia entra no caixa e compõe o capital próprio da empresa."),
    ),
    (
        ("Um estúdio tem R$ 500 em caixa e deve R$ 200. Compra uma câmera à vista por R$ 150. Qual é o patrimônio líquido após a compra, sem outros itens?", "R$ 300", "R$ 150", "R$ 350",
         "Restam 350 em caixa e há 150 em equipamento. Desconte a dívida de 200 do total de 500."),
        ("Uma horta tem só R$ 400 em caixa e nenhuma dívida. Compra ferramentas a prazo por R$ 120, sem juros. Qual é o novo patrimônio líquido?", "R$ 400", "R$ 520", "R$ 280",
         "Ativos de 400 + 120 e dívida de 120 deixam o patrimônio líquido em 400."),
        ("Um ateliê tem R$ 700 em caixa e deve R$ 300. Quita R$ 100 da dívida sem juros. Qual é o patrimônio líquido agora, sem outros itens?", "R$ 400", "R$ 300", "R$ 600",
         "Restam 600 em caixa e 200 de dívida. A diferença continua em 400."),
    ),
)

_LOGICA = (
    (
        ("Para entrar, é preciso ter crachá E convite. Quem atende à regra?", "Bia tem ambos", "Leo tem só crachá", "Ivo tem só convite",
         "“E” exige que as duas condições sejam verdadeiras ao mesmo tempo."),
        ("Para jogar, basta ter ficha OU passe, inclusive ambos. Quem fica de fora?", "Ana não tem nenhum", "Lia tem só passe", "Caio tem ambos",
         "O “ou” inclusivo só falha quando as duas condições são falsas."),
        ("Cada caixa contém exatamente uma fruta. Qual caixa segue a regra?", "Só uma maçã", "Uma pera e uma uva", "Uma caixa vazia",
         "“Exatamente uma” exclui tanto zero quanto duas frutas."),
    ),
    (
        ("Todo cartão azul tem estrela. Este cartão é azul. O que é certo?", "Tem estrela", "Tem só uma estrela", "Não tem estrela",
         "A regra garante a presença de estrela, sem limitar a quantidade."),
        ("Se o botão é pressionado, a luz acende. A luz não acendeu. O que se conclui pela regra?", "O botão não foi pressionado", "O botão foi pressionado", "A luz está quebrada",
         "Pressionar obrigaria a luz a acender. A ausência desse efeito exclui a causa pela regra dada."),
        ("Nenhum livro raro sai da sala. Este livro saiu. O que isso garante?", "Ele não é raro", "Ele é raro", "Ele é novo",
         "Se fosse raro, o livro teria ficado na sala. A idade não foi informada."),
    ),
    (
        ("Todo robô da equipe tem rodas. Um objeto tem rodas. Ele é robô da equipe?", "Faltam dados", "Com certeza", "É impossível",
         "A regra descreve os robôs. Outros objetos, como carrinhos, também podem ter rodas."),
        ("Se chove, o pátio fica molhado. O pátio está molhado. Choveu?", "Não dá para concluir", "Certamente sim", "Certamente não",
         "O pátio também poderia ter sido lavado. O efeito sozinho não identifica a causa."),
        ("Todo ingresso VIP dá acesso ao palco. Bia tem acesso ao palco. Seu ingresso é VIP?", "Não é possível saber", "Sim, obrigatoriamente", "Não, nunca",
         "A regra permite que outros ingressos também deem acesso. Faltou dizer “somente VIP”."),
    ),
    (
        ("Existe um A. Todo A é B. Nenhum B é C. Qual conclusão vale?", "Nenhum A é C", "Todo A é C", "Nenhum A é B",
         "Um A teria de ser B. Isso impede que ele também seja C."),
        ("Toda peça verde é redonda. Toda peça redonda é leve. Uma peça é pesada e não é leve. O que é certo?", "Não é verde", "É verde", "É redonda",
         "Ser verde implicaria ser redonda e, portanto, leve. A peça pesada quebra essa possibilidade."),
        ("Se há aula, o portão abre. Se o portão abre, toca um sino. O sino não tocou. O que é certo?", "Não houve aula", "Houve aula", "O portão abriu",
         "Sem sino, o portão não abriu. Com o portão fechado, a aula fica excluída pelas regras."),
    ),
    (
        ("Todo pacote expresso recebe selo. Todo pacote com selo passa no leitor. Qual registro viola as regras?", "Expresso que não passou no leitor", "Comum com selo que passou no leitor", "Comum sem selo que passou no leitor",
         "Um expresso precisa de selo e, por isso, passa no leitor. As regras permitem que outros também passem."),
        ("Toda trilha longa exige guia. Com guia, o grupo leva rádio. Qual relato contradiz as regras?", "Trilha longa sem rádio", "Trilha curta com guia e rádio", "Trilha curta com rádio e sem guia",
         "Trilha longa implica guia, e guia implica rádio. Em uma trilha curta ainda é possível levar rádio."),
        ("Toda música finalista vai ao ar. Tudo que vai ao ar é gravado. Qual caso exige corrigir o catálogo?", "Finalista sem gravação", "Não finalista gravada", "Finalista gravada e transmitida",
         "Sem gravação, a música não pode ter ido ao ar. Logo, não pode ser finalista."),
    ),
)

_BANK = {"ingles": _INGLES, "contas": _CONTAS, "logica": _LOGICA}


def deck(topic):
    """Sorteie uma vez por partida e compartilhe a mesma ordem entre jogadores."""
    rng = SystemRandom()
    cards = []
    for stage in _BANK[topic]:
        prompt, key, other, last, explanation = rng.choice(stage)
        options = [key, other, last]
        rng.shuffle(options)
        cards.append(dict(prompt=prompt, options=options, answer=options.index(key),
                          explanation=explanation))
    return cards
