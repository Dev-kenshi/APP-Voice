// Sem faixa de idade liberada neste aparelho, a página volta à pergunta inicial.
if (typeof location !== 'undefined' && typeof localStorage !== 'undefined') {
  let x = null;
  try { x = JSON.parse(localStorage.getItem('vozilha-idade')) } catch {}
  if (localStorage.getItem('vozilha-kids') || !['teen', 'adulto'].includes(x?.faixa)) location.replace('./#hoje');
}
// Exercícios locais independentes das perguntas de partidas entre jogadores.
(() => {
  const card = (prompt, options, answer, explanation) => ({prompt, options, answer, explanation});
  window.VozPratica = {
    ingles: [
      card("“The meeting ends at 5 pm.” Quando termina a reunião?",
        ["Às 5h", "Às 17h", "Às 15h"], 1, "5 pm corresponde a cinco da tarde. Some 12 para obter 17h."),
      card("Como pedir que falem mais devagar?",
        ["Could you speak more slowly?", "Could you speak louder?", "Could you speak faster?"], 0,
        "“More slowly” reduz a velocidade. “Louder” aumenta o volume."),
      card("“We moved the call from Monday to Wednesday.” Em que dia será a ligação?",
        ["Segunda", "Sexta", "Quarta"], 2, "“From” indica a data anterior. “To” aponta para quarta, Wednesday."),
      card("“I’ll check the figures. Could you send the report by noon?” O que cabe a você?",
        ["Conferir os números", "Enviar o relatório até meio-dia", "Enviar o relatório após meio-dia"], 1,
        "“I’ll” anuncia a tarefa de quem fala. O pedido a você inclui o prazo “by noon”."),
      card("O ensaio passou para sexta. Peça o roteiro até quinta.",
        ["Please send the script by Thursday. We rehearse on Friday.", "Please send the script by Friday. We rehearse on Thursday.", "Please send the script after Thursday. We rehearse on Friday."], 0,
        "“By Thursday” fixa o limite de entrega. “On Friday” marca o dia do ensaio.")
    ],
    contas: [
      card("Qual é um ativo do café?", ["Aluguel a pagar", "Salários a pagar", "Cafeteira da empresa"], 2,
        "A cafeteira é um recurso usado na operação. Os pagamentos pendentes são obrigações."),
      card("Ativos de R$ 600 e passivos de R$ 250. Qual é o patrimônio líquido?",
        ["R$ 350", "R$ 850", "R$ 250"], 0, "Subtraia o passivo do ativo. 600 − 250 = 350."),
      card("O café compra grãos a prazo para o estoque. O que cresce no momento da compra?",
        ["Caixa e lucro", "Estoque e dívida", "Estoque e caixa"], 1,
        "Os grãos entram no ativo e surge uma obrigação com o fornecedor. O caixa ainda não mudou."),
      card("O café paga R$ 90 ao fornecedor para quitar uma dívida registrada, sem juros. O que diminui?",
        ["Só a dívida", "Só o caixa", "Caixa e dívida"], 2,
        "O pagamento reduz tanto o dinheiro disponível quanto a obrigação em 90."),
      card("Uma livraria tem apenas R$ 300 em caixa e nenhuma dívida. Compra livros à vista por R$ 80 para revenda. Qual é o patrimônio líquido?",
        ["R$ 220", "R$ 300", "R$ 380"], 1, "Some 220 de caixa e 80 de estoque. Sem dívidas, os 300 pertencem ao patrimônio líquido.")
    ],
    logica: [
      card("Para participar, é preciso inscrição E ingresso. Quem atende à regra?",
        ["Lia tem ambos", "Beto só se inscreveu", "Léo só tem ingresso"], 0,
        "O conectivo “e” exige as duas condições juntas."),
      card("Todo ônibus azul para na escola. O ônibus de Lia é azul. Onde ele certamente para?",
        ["No museu", "Na escola", "Na praça"], 1, "A regra inclui todos os ônibus azuis, entre eles o de Lia."),
      card("Todo trem rápido para no centro. Um trem parou no centro. Ele é rápido?",
        ["Sim, com certeza", "Com certeza não", "Faltam dados"], 2,
        "Também pode haver trens lentos que param no centro. A regra só garante um sentido."),
      card("Se há show, o palco abre. Se o palco abre, há iluminação. Não houve iluminação. O que se conclui?",
        ["Houve show", "Não houve show", "O palco abriu"], 1,
        "Sem iluminação, o palco não abriu. Se houvesse show, teria aberto."),
      card("Todo doce premiado vai à vitrine. Tudo na vitrine tem etiqueta. Qual caso viola as regras?",
        ["Doce premiado sem etiqueta", "Doce sem prêmio com etiqueta", "Doce premiado na vitrine com etiqueta"], 0,
        "O prêmio leva à vitrine, que exige etiqueta. Outros doces também podem ter etiqueta.")
    ]
  };
})();
