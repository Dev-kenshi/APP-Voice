"""Referências independentes para as cinco etapas da Arena e do treino."""
import re
from itertools import product


def check_learning(bank, local):
    def items(topic):
        for stage in bank._BANK[topic]:
            for prompt, key, other, last, _ in stage:
                yield prompt, key, [key, other, last]
        for card in local[topic]:
            yield card["prompt"], card["options"][card["answer"]], card["options"]

    contas = list(items("contas"))
    # Os valores vêm exclusivamente dos enunciados, na ordem em que aparecem.
    def values(i):
        return map(int, re.findall(r"R\$ (\d+)", contas[i][0]))

    def money(n):
        return f"R$ {n}"

    assets, debts = values(3)
    cash, stock, liability = values(4)
    total, equity = values(5)
    studio, loan, camera = values(12)
    garden, tools = values(13)
    shop, owed, payment = values(14)
    cafe, payable = values(16)
    bookstore, books = values(19)
    expected = [
        "Dinheiro no caixa", "Dívida com o moinho", "Valor a receber de cliente",
        money(assets-debts), money(cash+stock-liability), money(total-equity),
        "Fica igual", "Caixa sobe e contas a receber caem", "Ativo e passivo",
        "Ativo e passivo caem", "Caixa e dívida sobem", "Caixa e patrimônio líquido",
        money(studio-camera+camera-loan), money(garden+tools-tools),
        money(shop-payment-(owed-payment)), "Cafeteira da empresa", money(cafe-payable),
        "Estoque e dívida", "Caixa e dívida", money(bookstore-books+books),
    ]

    def agrees(cards, answers):
        return len(cards) == len(answers) and all(
            key == answer and options.count(answer) == 1
            for (_, key, options), answer in zip(cards, answers)
        )

    # Cada tripla representa a, b, c. Para a -> b, c é um fato independente.
    states = list(product((False, True), repeat=3))
    implication = [(a,b,c) for a,b,c in states if not a or b]
    chain = [(a,b,c) for a,b,c in implication if not b or c]
    positive = [(b,c) for a,b,c in implication if a]
    negative = [(a,c) for a,b,c in implication if not b]
    converse = {a for a,b,c in implication if b}
    disjoint = [(b,c) for a,b,c in implication if a and not (b and c)]
    # Testa se cada relato admite ao menos um modelo das duas implicações.
    def possible(a, b, c):
        return any(x == a and (b is None or y == b) and z == c for x,y,z in chain)

    models = (
        [(a,b) for a,b,_ in states[::2] if a and b] == [(True,True)]
        and [(a,b) for a,b,_ in states[::2] if not (a or b)] == [(False,False)]
        and [n for n in (0,1,2) if n == 1] == [1]
        and set(positive) == {(True,False),(True,True)}
        and set(negative) == {(False,False),(False,True)}
        and converse == {False,True}
        and set(disjoint) == {(True,False)}
        and {(a,b) for a,b,c in chain if not c} == {(False,False)}
        and not possible(True,None,False)
        and possible(False,True,True) and possible(False,False,True)
        and possible(True,True,True)
    )
    conclusions = [
        "Bia tem ambos", "Ana não tem nenhum", "Só uma maçã", "Tem estrela",
        "O botão não foi pressionado", "Ele não é raro", "Faltam dados",
        "Não dá para concluir", "Não é possível saber", "Nenhum A é C",
        "Não é verde", "Não houve aula", "Expresso que não passou no leitor",
        "Trilha longa sem rádio", "Finalista sem gravação", "Lia tem ambos",
        "Na escola", "Faltam dados", "Não houve show", "Doce premiado sem etiqueta",
    ]
    return agrees(contas, expected), models and agrees(list(items("logica")), conclusions)
