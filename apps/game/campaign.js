const islands=[
['Idiomas','Cais das vozes','Diga em inglês “antes da reunião”.','before the meeting','Escreva “amanhã” em inglês.','tomorrow','Um cliente mudou o prazo. Traduza “até amanhã” usando by.','by tomorrow','Use before para anterioridade e by para prazo limite.','https://dictionary.cambridge.org/'],
['Matemática','Ponte das marés','Quanto é 20% de 80?','16','Um desconto de 10% em 50 deixa qual preço?','45','Uma ponte custa 150. Depois de dois aumentos de 10%, qual o custo? Use vírgula.','181,5','Multiplique o valor atual por 1,1 a cada aumento.','https://pt.khanacademy.org/math'],
['Ciências','Baía da luz','Unidade SI de tempo, por extenso.','segundo','Metros por segundo medem a grandeza escalar chamada rapidez ou velocidade média escalar. Qual o símbolo da unidade?','m/s','Percorra 90 m em 10 s e descanse 5 s. Qual a rapidez média em m/s no período total?','6','Divida distância total por tempo total, inclusive pausas.','https://phet.colorado.edu/pt_BR/'],
['Tecnologia','Oficina de Nilo','Em Python, qual função conta elementos de uma lista?','len','Qual o resultado de len([8,8,1])?','3','Uma lista de clientes é [2,2,4,4,9]. Qual o resultado de len(set(clientes))?','3','set elimina duplicatas. len conta elementos.','https://docs.python.org/pt-br/3/tutorial/'],
['História','Arquivo de coral','Como se chama a fonte produzida na época do fato, por uma testemunha? Responda primária ou secundária.','primária','Qual século contém o ano 1822? Use algarismos arábicos.','19','Uma carta de 1901 registra a viagem do autor. Em que século foi escrita?','20','O século começa no ano terminado em 01. Compare autoria e contexto.','https://www.gov.br/arquivonacional/pt-br'],
['Finanças','Porto do balanço','Ativo 120 e passivo 80. Quanto sobra de patrimônio líquido?','40','Venda de 300 com custo de 180. Qual o lucro bruto?','120','A guilda vende 15 kits por 20 cada. Custo variável de 12 por kit e despesa fixa de 70. Qual o resultado antes dos tributos?','50','Receita menos custos e despesas. Cuidado com o custo por unidade.','https://www.cpc.org.br/'],
['Artes','Ateliê do vento','No RGB, qual a letra do verde?','G','Vermelho e verde em luz aditiva, ambos no máximo sem azul, formam qual cor em português?','amarelo','No letreiro RGB (255,255,0), qual canal deve subir para obter branco? Responda com uma letra.','B','Luz aditiva combina vermelho, verde e azul.','https://developer.mozilla.org/pt-BR/docs/Web/CSS/color_value'],
['Comunicação','Torre de sinais','Qual das duas expressões define prazo mensurável, logo ou sexta às 14h?','sexta às 14h','Uma entrega feita por Ana até sexta. Quem é responsável?','Ana','“Bruno envia a ata na terça.” Preserve a pessoa e troque objeto e dia por relatório e sexta. Reescreva a frase com artigo.','Bruno envia o relatório na sexta','Use responsável, ação, objeto e prazo.','https://www.plainlanguage.gov/'],
['Negócios','Mercado flutuante','Custo de aquisição de cliente, sigla em inglês.','CAC','Com 200 em aquisição e 10 clientes novos, qual o CAC?','20','Gastamos 360 e atraímos 90 interessados. Só 12 pagaram. Qual o CAC?','30','Divida custos de aquisição por clientes conquistados, não por interessados.','https://sebrae.com.br/'],
['Filosofia','Jardim das perguntas','Como se chama uma afirmação usada para sustentar uma conclusão?','premissa','Todo A é B. X é A. Logo X é qual letra?','B','Todo músico do porto lê partituras. Lia lê partituras. Isso garante que Lia é música do porto? Responda sim ou não.','não','Uma condição necessária pode não ser suficiente.','https://plato.stanford.edu/'],
['Autonomia','Farol livre','Estudar novamente após um intervalo é prática espaçada ou massiva?','espaçada','Fechar o livro e lembrar uma definição é recuperação ou releitura?','recuperação','Para testar retenção após sete dias, qual vem primeiro, tentar ou consultar?','tentar','Faça uma tentativa independente antes de pedir ajuda.','https://www.learningscientists.org/']]
if(typeof module!=='undefined')module.exports=islands
function islandCard(i,s,id){
 const x=islands[i]
 return {id,topic:x[0],q:x[2+2*s],a:x[3+s*2]}
}
const islandAlternatives=new Map([['ilha-7-2',['Bruno envia o relatório na sexta-feira']]])
function islandAnswerMatches(card,text){
 const answer=clean(text)
 if(answer===clean(card.a))return true
 const match=/^ilha-(\d+)-([0-2])$/.exec(card.id)
 const alternatives=islandAlternatives.get(card.id)
 if(!match||!alternatives)return false
 const island=islands[Number(match[1])],index=2+2*Number(match[2])
 return card.q===island?.[index]&&card.a===island[index+1]&&alternatives.some(x=>clean(x)===answer)
}
