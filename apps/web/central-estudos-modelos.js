// Modelos de estudo do Vozilha. Exemplos e exercícios autorais; as fontes são referências conceituais, não questões oficiais nem cobertura integral.
window.VozCentralModelos = [
  {
    "id": "fac-competencia",
    "mode": "faculdade",
    "title": "Competência ou caixa?",
    "subject": "Contabilidade introdutória",
    "goal": "Distinguir o mês do reconhecimento do mês do recebimento ou pagamento.",
    "minutes": 8,
    "overview": "O caixa mostra quando o dinheiro se move. O regime de competência mostra quando os efeitos econômicos são reconhecidos. Essa diferença explica por que resultado e caixa podem andar em sentidos diferentes.",
    "points": [
      "Para um serviço simples já prestado, a receita pode ser reconhecida antes de o dinheiro entrar.",
      "Um gasto com serviço já consumido pode ser reconhecido mesmo antes do pagamento.",
      "Quando um cliente paga um valor já reconhecido a receber, a cobrança muda o caixa, sem repetir a receita."
    ],
    "example": "Uma gráfica conclui em março um serviço de R$ 1.200 e recebe em abril. Supondo que o serviço foi todo prestado em março, reconhece R$ 1.200 de receita em março e, em abril, aumenta o caixa e baixa o valor a receber.",
    "exercise": "Uma consultoria conclui em maio um serviço de R$ 2.400, recebido em junho. Em maio consome R$ 900 em serviços de terceiros, pagos em julho. Sem outras operações, qual é o resultado de maio e quais são os respectivos movimentos de caixa nesses três meses?",
    "answer": "Resultado de maio: R$ 1.500 (R$ 2.400 de receita menos R$ 900 de despesa). Caixa dessas operações: R$ 0 em maio, entrada de R$ 2.400 em junho e saída de R$ 900 em julho. Nenhum pagamento ou recebimento muda o mês em que o serviço foi prestado ou consumido.",
    "checklist": [
      "Marque quando cada serviço foi prestado ou consumido.",
      "Separe resultado e caixa numa linha do tempo.",
      "Explique por que a cobrança não gera receita duas vezes."
    ],
    "source": {
      "label": "CPC 00 (R2) · Estrutura Conceitual",
      "url": "https://www.cpc.org.br/CPC/Documentos-Emitidos/Pronunciamentos/Pronunciamento?Id=80"
    }
  },
  {
    "id": "fac-estoques",
    "mode": "faculdade",
    "title": "O que entra no custo do estoque?",
    "subject": "Contabilidade de estoques",
    "goal": "Calcular o custo de aquisição por unidade e justificar o que entra na conta.",
    "minutes": 10,
    "overview": "O estoque não custa necessariamente só o que está na nota. Alguns gastos necessários para trazer a mercadoria até sua condição e localização atuais também contam. Aqui tratamos apenas do custo de aquisição de mercadorias idênticas, não da mensuração completa do estoque.",
    "points": [
      "Some o frete de entrada diretamente atribuível à compra.",
      "Desconte os abatimentos comerciais; não inclua tributos recuperáveis.",
      "Não inclua o frete de entrega ao cliente como custo de aquisição do estoque."
    ],
    "example": "20 unidades por R$ 500 no total, com R$ 50 de frete de entrada e R$ 30 de desconto comercial: custo total de R$ 520 (500 + 50 − 30), ou R$ 26 por unidade.",
    "exercise": "Uma loja compra 40 unidades idênticas por R$ 1.000 antes de um desconto comercial de R$ 80. Paga R$ 120 de frete de entrada e depois R$ 60 para entregar mercadorias vendidas aos clientes. Não há tributos neste exemplo. Qual é o custo total de aquisição do lote e por unidade?",
    "answer": "R$ 1.040 no lote e R$ 26 por unidade: (1.000 − 80 + 120) ÷ 40. Os R$ 60 são da entrega ao cliente e não trazem o lote à condição e localização necessárias para sua aquisição.",
    "checklist": [
      "Identifique os gastos de aquisição e os de venda.",
      "Calcule a soma líquida antes de dividir.",
      "Confira se o custo unitário multiplicado pela quantidade devolve o total."
    ],
    "source": {
      "label": "CPC · Sumário do Pronunciamento Técnico CPC 16 (Estoques)",
      "url": "https://www.cpc.org.br/Arquivos/Documentos/244_CPC_16_Sumario.pdf"
    }
  },
  {
    "id": "esc-fracoes",
    "mode": "escola",
    "title": "Frações que valem a mesma coisa",
    "subject": "Matemática · Ensino fundamental",
    "goal": "Reconhecer frações equivalentes e comparar pedaços de um mesmo todo.",
    "minutes": 7,
    "overview": "Cortar cada pedaço de uma barra em pedaços menores não aumenta a quantidade já pintada. Esse é o segredo para entender por que frações escritas de formas diferentes podem ter o mesmo valor.",
    "points": [
      "O denominador conta em quantas partes iguais dividimos o todo.",
      "O numerador conta quantas dessas partes estamos usando.",
      "Multiplicar numerador e denominador pelo mesmo número positivo muda o tamanho dos pedaços, mas não a quantidade representada."
    ],
    "example": "Pinte metade de uma faixa com dois pedaços iguais. Corte cada pedaço ao meio. Agora você tem quatro pedaços no total, dois pintados: 1/2 = 2/4.",
    "exercise": "Duas barras têm o mesmo tamanho. Em uma, a parte pintada é 3/4. Na outra, é 5/8. Qual tem mais área pintada? Mostre a comparação usando oitavos.",
    "answer": "A primeira. Corte cada quarto em dois: 3/4 = 6/8. Como 6/8 é maior que 5/8, a diferença é 1/8 de barra.",
    "checklist": [
      "Desenhe dois todos do mesmo tamanho.",
      "Transforme quartos em oitavos.",
      "Explique por que não basta comparar os numeradores."
    ],
    "source": {
      "label": "MEC · BNCC, Matemática no Ensino Fundamental",
      "url": "https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf"
    }
  },
  {
    "id": "esc-ciclo-agua",
    "mode": "escola",
    "title": "Para onde vai a água da poça?",
    "subject": "Ciências · Ensino fundamental",
    "goal": "Identificar evaporação, condensação e precipitação em situações do dia a dia.",
    "minutes": 8,
    "overview": "Uma poça pode sumir sem que a água deixe de existir: parte dela passa para o ar como vapor. Entender essa mudança ajuda a explicar a formação de nuvens e a chuva.",
    "points": [
      "Evaporação: água líquida passa a vapor, inclusive sem ferver.",
      "Condensação: vapor passa a líquido; o resfriamento do ar úmido pode formar gotículas.",
      "Precipitação: a água cai das nuvens, por exemplo como chuva. Depois pode escorrer para rios ou infiltrar-se no solo."
    ],
    "example": "Num copo com gelo, aparecem gotas por fora. Elas vêm da umidade do ar: perto da superfície fria, parte do vapor se condensa em gotículas. Não precisam ter atravessado o vidro.",
    "exercise": "Depois de uma chuva, parte da água de uma poça evapora. Mais acima, o ar úmido esfria e surgem gotículas que, ao crescer, caem. Dê o nome das três etapas, na ordem, e diga de onde vieram as gotículas.",
    "answer": "Evaporação, condensação e precipitação. As gotículas se formaram quando vapor de água presente no ar resfriou o suficiente para se condensar.",
    "checklist": [
      "Use setas para ligar as etapas.",
      "Diga o estado da água antes e depois de cada mudança.",
      "Explique por que a poça não precisa ferver para diminuir."
    ],
    "source": {
      "label": "MEC · BNCC, Ciências no Ensino Fundamental (EF05CI02)",
      "url": "https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf#page=343"
    }
  },
  {
    "id": "con-principios",
    "mode": "concurso",
    "title": "Quando a publicidade vira promoção pessoal",
    "subject": "Direito administrativo · Prática autoral",
    "goal": "Distinguir a divulgação institucional legítima da promoção pessoal de agentes públicos.",
    "minutes": 9,
    "overview": "O caput do artigo 37 reúne cinco princípios da administração pública brasileira. O parágrafo 1º ajuda a aplicar esses princípios a uma situação comum de prova: uma campanha institucional que promove a imagem de quem governa.",
    "points": [
      "O caput reúne legalidade, impessoalidade, moralidade, publicidade e eficiência (LIMPE).",
      "Publicidade institucional pode ter caráter educativo, informativo ou de orientação social.",
      "O § 1º veda nomes, símbolos ou imagens que caracterizem promoção pessoal de autoridades ou servidores na publicidade oficial."
    ],
    "example": "Um cartaz público informa novos horários de atendimento. Se a campanha acrescentar uma foto da autoridade com o slogan “Só ela fez acontecer”, o problema não é informar horários: é usar a divulgação institucional para promoção pessoal.",
    "exercise": "Uma prefeitura divulga mutirões de vacinação em anúncios oficiais propositalmente centrados no nome e no retrato do prefeito, com a frase “Um presente do prefeito para você”. O serviço é real. O caráter informativo basta para tornar a campanha compatível com o art. 37, § 1º? Justifique.",
    "answer": "Não. O serviço ser real e a campanha informar sobre ele não autorizam o uso da publicidade oficial para promoção pessoal. O enunciado caracteriza essa promoção pelo destaque intencional ao nome, ao retrato e à frase; a restrição do § 1º continua aplicável.",
    "checklist": [
      "Separe a informação de utilidade pública da promoção pessoal.",
      "Identifique a regra específica do § 1º.",
      "Justifique em uma frase sem dizer que toda publicidade oficial é proibida."
    ],
    "source": {
      "label": "Planalto · Constituição Federal, art. 37, caput e § 1º",
      "url": "https://www.planalto.gov.br/ccivil_03/constituicao/constituicaocompilado.htm"
    }
  },
  {
    "id": "con-anular-revogar",
    "mode": "concurso",
    "title": "Anular ou revogar um ato?",
    "subject": "Direito administrativo · Prática autoral",
    "goal": "Diferenciar vício de legalidade de mudança de conveniência ou oportunidade.",
    "minutes": 10,
    "overview": "No processo administrativo federal, a primeira pergunta é: o ato é ilegal ou apenas deixou de fazer sentido para a administração? A resposta separa anulação e revogação. Os casos de treino são simplificados: não exigem avaliar prazos ou convalidação.",
    "points": [
      "Segundo o art. 53, a Administração deve anular seus próprios atos quando houver vício de legalidade.",
      "A Administração pode revogar ato válido por conveniência ou oportunidade, respeitados os direitos adquiridos.",
      "Ato inconveniente não é automaticamente ilegal. Vício de legalidade não vira questão de conveniência só porque o ato é útil."
    ],
    "example": "Um órgão federal edita um ato com vício de legalidade insanável e o detecta de imediato. A medida a considerar é anulação. Se o ato é válido e deixou de ser útil por mudança de prioridade administrativa, pode haver revogação.",
    "exercise": "Um órgão federal reavalia duas decisões próprias. A primeira tem vício insanável, descoberto imediatamente, sem impedimento à anulação. A segunda é válida, mas perdeu a conveniência; é revogável, sem direitos adquiridos afetados. Indique a medida de cada caso e diga qual é obrigatória nos fatos dados.",
    "answer": "Primeira: deve anular, porque há vício de legalidade insanável e não há impedimento no caso. Segunda: pode revogar, por conveniência ou oportunidade; é faculdade da Administração, não ordem automática.",
    "checklist": [
      "Classifique o primeiro ato quanto à legalidade.",
      "Classifique o segundo quanto ao mérito administrativo.",
      "Diferencie, por escrito, o “deve” do “pode”."
    ],
    "source": {
      "label": "Planalto · Lei nº 9.784/1999, art. 53",
      "url": "https://www.planalto.gov.br/ccivil_03/leis/l9784.htm"
    }
  },
  {
    "id": "enem-percentuais",
    "mode": "enem",
    "title": "Desconto em cima de desconto",
    "subject": "Matemática e suas Tecnologias · Prática autoral",
    "goal": "Resolver percentuais sucessivos sem somar taxas aplicadas a bases diferentes.",
    "minutes": 9,
    "overview": "Em problemas de descontos sucessivos, o preço muda depois de cada etapa. Por isso, o segundo desconto pode até ter a mesma taxa, mas incide sobre outro valor.",
    "points": [
      "Um desconto de 20% equivale a multiplicar o preço por 0,80.",
      "Se o segundo desconto incide no preço da primeira etapa, multiplique pelo segundo fator.",
      "Para converter a diferença em desconto total, compare o preço final com o inicial."
    ],
    "example": "Um produto de R$ 100 recebe 20% de desconto e depois 10% sobre o preço reduzido. Preço final: 100 × 0,80 × 0,90 = R$ 72. A queda total é 28%, não 30%.",
    "exercise": "Uma mochila de R$ 240 tem desconto de 25%. No caixa, um cupom reduz mais 20% sobre o preço já com desconto. Qual é o preço final e qual taxa única produziria a mesma redução?",
    "answer": "R$ 144, equivalentes a um desconto único de 40%. Após o primeiro desconto: 240 × 0,75 = 180. Após o cupom: 180 × 0,80 = 144. O preço final é 60% do original, logo a redução é 40%.",
    "checklist": [
      "Identifique o preço sobre o qual incide cada desconto.",
      "Escreva o fator de cada etapa.",
      "Compare o preço final com o preço inicial para obter a redução."
    ],
    "source": {
      "label": "Inep · Matriz de Referência do Enem (Matemática)",
      "url": "https://download.inep.gov.br/enem/outros_documentos/enem_matriz_referencia.pdf#page=21"
    }
  },
  {
    "id": "enem-energia",
    "mode": "enem",
    "title": "Potência não é consumo",
    "subject": "Ciências da Natureza · Prática autoral",
    "goal": "Comparar consumo de energia elétrica combinando potência e tempo de uso.",
    "minutes": 10,
    "overview": "Um aparelho mais potente não é sempre o que mais consome: o tempo ligado também importa. Compare a energia dos aparelhos no mesmo período, usando quilowatts e horas.",
    "points": [
      "Divida a potência em watts por 1.000 para obter quilowatts.",
      "No modelo de potência constante, energia (kWh) = potência (kW) × tempo (h).",
      "Converta minutos em frações de hora e compare consumos no mesmo período."
    ],
    "example": "Uma lâmpada de 20 W ligada 5 horas por dia usa 0,020 × 5 = 0,10 kWh por dia. Em 30 dias iguais, usa 3 kWh.",
    "exercise": "Um aquecedor de 1.200 W funciona 15 minutos por dia. Um ventilador de 80 W funciona 5 horas por dia. Supondo potência constante, qual consome mais energia em 30 dias, e quanto a mais?",
    "answer": "O ventilador consome 3 kWh a mais. Aquecedor: 1,2 × (15 ÷ 60) × 30 = 9 kWh. Ventilador: 0,08 × 5 × 30 = 12 kWh. A potência menor foi compensada pelo tempo de uso maior.",
    "checklist": [
      "Converta W em kW.",
      "Converta minutos em horas antes de multiplicar.",
      "Compare kWh no mesmo intervalo de tempo."
    ],
    "source": {
      "label": "Inep · Matriz de Referência do Enem (Ciências da Natureza)",
      "url": "https://download.inep.gov.br/enem/outros_documentos/enem_matriz_referencia.pdf"
    }
  }
];
