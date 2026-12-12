import json,os
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill
from pathlib import Path
os.chdir(Path(__file__).parent)
rows=json.load(open('consulta.json'))
d="""Iniciantes|Lições curtas com trilhas|Aplicar vocabulário em entregas|2201
Autodidatas|Cartões com agenda personalizável|Reduzir preparação manual|2202
Viajantes|Vídeos e vocabulário|Criar revisão com fala própria|2201
Adultos|Curso sequenciado|Avaliar tarefas do cargo|2110
Idiomas|Prática com comunidade|Troca privada entre colegas|2111
Profissionais|Feedback de pronúncia|Conectar som a projeto|2111
Conversação|Fala com tutor|Validar uso após uma semana|2110
Inglês oral|Avatares de conversação|Revisar erros em contexto|2110
Leitores|Importação e leitura graduada|Exigir produção independente|2201
Viajantes|Áudio e resposta oral|Adicionar evidência escrita|2200
Iniciantes|Imersão visual|Permitir explicação em português|2110
Estudantes|Baralhos compartilhados|Conferir fonte e autoria|2201
Universitários|Notas ligadas a cartões|Projetos em dupla|2211
STEM|Problemas interativos|Usar números da rotina|2121
Educação básica|Vídeos e exercícios|Capturar explicações pessoais|2122
Carreira|Certificados e trilhas|Revisão entre cursos|1120
Profissionais|Catálogo de cursos|Testar retenção após aula|1120
Universitários|Cursos acadêmicos|Guiar seleção de pré-requisitos|1121
Pesquisadores|Diálogo com fontes|Agendar recuperação sem pista|1011
Generalistas|Chat multimodal|Exigir tentativa antes da resposta|1111
Produtividade|Assistência integrada|Oferecer memória portável|1111
Autores|Análise de documentos|Medir transferência sem chat|1011
Pesquisadores|Busca e síntese|Criar prova com evidências|1011
Equipes|Bases e documentação|Ligar notas a avaliações|1011
Autores|Arquivos locais e links|Simplificar prática guiada|1012
Leitores|Destaques e revisão|Testar resolução concreta|1200
Reuniões|Dispositivo e resumos|Preservar voz local|2000
Wearables|Memória de conversas|Garantir exportação na saída|0000
Entusiastas|Assistente vestível|Minimizar coleta de terceiros|2000
Idiomas|Memorização agendada|Prova de aplicação|2201
Estudantes|Conversão de notas|Combinar rubrica e revisão|2201
Autodidatas|Markdown e repetição|Gerar desafios profissionais|2202
Foco|Temporizador com árvore|Medir domínio em vez de tempo|0001
Hábitos|RPG de tarefas|Verificar solução antes de premiar|0001
Professores|Quiz coletivo|Adicionar resposta livre|1101
Instituições|Cursos e avaliações|Entrada sem servidor institucional|1122
Pesquisa|Referências e PDFs|Praticar a partir de citações|1002
Reuniões|Transcrição e busca|Converter ata em caso fictício|2001
Idiomas|Frases com lacunas|Pedir fala espontânea|2201
Programadores|Exercícios no navegador|Explicar decisões em voz alta|1121
Programadores|Projetos e exercícios|Revisão verbal de código|1122
Ciências|Simulações interativas|Registrar hipóteses e resultados|1022
Alunos e docentes|Tutoria guiada|Testar uso sem ajuda|1120
Viajantes|Tradução imediata|Reapresentar a frase dias depois|2002
Escritores|Notas locais abertas|Ligar registros a um currículo|1002
Criadores|Edição local de áudio|Reduzir edição manual|2002""".splitlines()
price={1:(0,0,0,'Desktop'),11:(0,0,35.99,'Plus anual, oferta observada'),12:(0,0,96,'Pro anual'),14:(0,0,0,'Conteúdo básico'),15:(0,59,0,'Plus mensal'),21:(0,20,0,'Pro mensal'),24:(0,5,0,'Sync mensal'),28:(129,0,0,'Dispositivo + base'),30:(0,0,95.99,'Anual'),31:(0,5,0,'Pro mensal'),33:(0,4.99,0,'Individual'),36:(0,0,20,'2 GB'),37:(0,16.99,0,'Pro mensal'),40:(0,0,0,'Currículo aberto'),41:(0,0,0,'Simulações'),44:(0,0,0,'Local'),45:(0,0,0,'Local')}
w=Workbook();a=w.active;a.title='Mercado';a.append('Solução|Público|Experiência central|Diferenciação proposta|Captura 25|Revisão 35|Aplicação 25|Acesso 15|Índice /100|Canal|IA citada|Offline citado|Privacidade a verificar|Situação da fonte|Página consultada|Título observado|Modelo provável|Limite gratuito observado|Reclamações'.split('|'))
b=w.create_sheet('TCO USD');b.append(['Produto','Entrada','Mensal','Anual antecipado','Extras/mês','1 mês','12 meses','36 meses','60 meses','Escopo'])
for i,((n,_,url,title,offline,ai),line) in enumerate(zip(rows,d)):
 u,v,o,s=line.split('|');j=i+2
 a.append([n,u,v,o,*map(int,s),f'=(E{j}*25+F{j}*35+G{j}*25+H{j}*15)/2','Vestível' if i in (26,27,28) else 'Software','Sim' if ai else 'ND','Sim' if offline else 'ND','Consentimento e retenção de voz' if i in (26,27,28,37,5,6,7) else 'Sincronização e exclusão','Fim de vendas e indisponível no Brasil' if i==27 else 'Página localizada',url,title,'Equipamento + serviço' if i in (26,27,28) else 'Aberto / doações / serviços' if i in (1,14,35,40,41,44,45) else 'Assinatura ou licença a conferir',{21:'Cotas por janela',31:'Sincronização no Pro',36:'300 MB',24:'Sync cobrado',28:'Plano base com compra',12:'Cotas de IA'}.get(i,'ND'),'Sem amostra auditada'])
 if i in price:
  k,m,y,t=price[i];b.append([n,k,m,y,0,*[f'=B{j}+(C{j}+E{j})*{l}+D{j}*{(l+11)//12}' for l in [1,12,36,60]],t])
 else:b.append([n]+[None]*8+['Preço comparável não confirmado'])
c=w.create_sheet('Leitura')
for t in ['Consulta em 12/12/2026. Cada link é uma fonte de produto, sem teste de contrato ou disponibilidade em loja brasileira.','Índice editorial de adequação ao piloto. 0 periférico, 1 possível ou parcial, 2 central. Acesso prioriza versão gratuita.','Pesos nas colunas. A nota não mede eficácia, satisfação ou superioridade. Acesso e modelos são hipóteses de triagem.','ND indica dado não confirmado. IA e offline indicam menção textual na página, sem garantia de cobertura ou qualidade.','TCO em dólares, sem câmbio, impostos ou reajuste. Extras editáveis. Zero em extras pressupõe equipamento existente e cota incluída.','Células vazias de preço não são zero. Planos distintos não equivalem em escopo. Verifique localidade e checkout antes da decisão.','Priorizar alunos que usam planilhas e inglês. Evitar competir por catálogo universitário, tradução ampla ou gravação passiva.','Benchmark proposto: tarefa equivalente com Anki, Mochi e Vozilha. Medir custo, tempo até primeira resposta e acerto cego em D7 e D30.']:c.append([t])
for sh in w:
 sh.freeze_panes='B2';sh.auto_filter.ref=sh.dimensions
 for cell in sh[1]:cell.fill=PatternFill('solid',fgColor='27244C');cell.font=Font(color='FFFFFF',bold=True)
 for col in sh.columns:sh.column_dimensions[col[0].column_letter].width=min(160 if sh==c else 55,max(14,max(len(str(x.value or '')) for x in col)+3))
w.save('Mercado.xlsx')
