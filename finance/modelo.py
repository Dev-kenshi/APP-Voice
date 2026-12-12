from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as L
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
w=Workbook();w.remove(w.active)
def sheet(n,h):
 s=w.create_sheet(n);s.append(h.split('|'));return s
def finish(path):
 for s in w:
  s.freeze_panes='B2';s.auto_filter.ref=s.dimensions;s.sheet_view.showGridLines=False
  for col in s.columns:s.column_dimensions[col[0].column_letter].width=min(65,max(16,len(str(col[0].value))+4,max([len(str(x.value)) for x in col if x.data_type=='s']or[1])+2))
  for i,row in enumerate(s.rows,1):
   for x in row:
    x.font=Font(name='Calibri',size=11,bold=i==1,color='FFFFFF' if i==1 else '1653BA' if x.data_type=='n' else '15203A')
    x.fill=PatternFill('solid',fgColor='242148' if i==1 else 'EEF4F8' if i%2==0 else 'FFFFFF')
    if x.data_type in ['n','f']:x.number_format='#,##0.00;[Red](#,##0.00);0.00'
    if x.data_type=='s' and str(x.value).startswith('https://'):x.hyperlink=x.value
    x.alignment=Alignment(vertical='center',wrap_text=True)
   s.row_dimensions[i].height=45 if i==1 else 46 if s.title in ['Peças','Leitura','Premissas'] else 24
 w.save(root/path)
s=sheet('Peças','Componente e função|Fabricante|Modelo de referência|Qtd|R$ unitário|R$ total|Base da entrada|Link • verificar estoque BR|Tensão e consumo|Dimensão e compatibilidade|Fonte técnica|Redução|Melhoria')
links=json.loads((root/'hardware/bom/links.json').read_text())
parts=[
('Computador','Raspberry Pi','Zero 2 W',1,699,'5 V • medir conjunto','65 × 30 mm. Preço histórico de 25/09/26 sem header','https://www.raspberrypi.com/documentation/computers/zero.html','Reaproveitar','WH soldado'),
('Lapela com presilha','BOYA','BY-LM40',1,163.8,'USB 5 V • medir','Cabo 4 m. Confirmar ALSA antes de comprar','ND','Lapela UAC usada','Cabo curto UAC'),
('microSD','Kingston','High Endurance 32 GB',1,249,'3,3 V via placa','microSD. Conferir SKU','https://www.kingston.com/en/memory-cards/high-endurance-microsd-card','Cartão disponível','64 GB'),
('Adaptador OTG','Conex','Micro USB 2.0',1,9.41,'Passivo','Micro B OTG para A fêmea','ND','Reuso','Cabo flexível'),
('Botões de painel','Genérico','PBS-33B NA',2,5.65,'GPIO 3,3 V','Furo 12,4 mm. Conferir corpo e porca','ND','Mesmo modelo com adesivos','Selado curto'),
('Banco de energia externo','Basike','10000 mAh 22,5 W',1,127.32,'Exigir 5 V 2,5 A estáveis','Referência de preço. Checar modo baixa corrente e porta','ND','Fonte de bancada já disponível','Modo contínuo'),
('Cabo de alimentação','Intelbras','EUABC 12PB',1,24.90,'Exigir 2,5 A ou mais','Verificar conectores e queda de tensão','ND','Reuso','Curto certificado'),
('Header GPIO','Genérico','2 × 20 macho',1,6,'Passivo','Passo 2,54 mm. Zerar se usar WH','ND','WH','Pré-soldado'),
('LED vermelho','Genérico','Difuso 5 mm',1,1,'Vf 2 V estimado, 4 mA','Furo 5,3 mm','ND','Avulso','Alto brilho'),
('Resistor','Genérico','330 Ω ¼ W 5%',1,.20,'3,3 V série LED','Axial, passo 7,62 mm','ND','Avulso','1%'),
('Jumpers','Genérico','Fêmea para fio',6,1,'Sinal','10–15 cm','ND','Crimpar','Chicote'),
('Fixador da placa','Genérico','M2,5 × 12 nylon',4,1.2,'Passivo','Inclui porca e arruela','ND','Lote','Isolante'),
('Rosca plástico','Genérico','3 × 10 mm',4,.5,'Passivo','Piloto 2,4 mm','ND','Lote','Inserto'),
('Caixa e tampa','Impressão local','PETG',1,35,'Passivo','94 × 56 × 36,4 mm','caixa.scad','FabLab','SLS'),
('Consumíveis','Local','Solda, termo, cola, etiquetas',1,12,'Isolar','Juntas individuais','ND','Estoque','Kit'),
('Ferramentas • opcional','Local','Ferro, leitor, multímetro, chave, alicate',0,180,'Conforme fabricante','Emprestar na validação','ND','Empréstimo','Bancada'),
('Placa auxiliar opcional','Vozilha','Clip PCB + fios extras',0,40,'Sinais','26 × 20 mm externa','Clip.kicad_pcb','Ligação direta','Montagem profissional')]
for i,(name,make,part,q,powerprice,power,size,url,cheap,best) in enumerate(parts):s.append([name,make,part,q,powerprice,f'=D{i+2}*E{i+2}','Referência BR, sem estoque confirmado' if i<7 else 'Estimativa, cotar',links[i] if i<7 else 'Cotar em Feira de Santana',power,size,url,cheap,best])
s=sheet('Lotes','Unidades|Subtotal unitário|Desconto negociado|Perda fração|Frete lote|Imposto adicional fração|Total R$|Por unidade R$')
for j,n in enumerate([1,10,100,1000,10000,100000],2):s.append([n,"=SUM('Peças'!F2:F18)",0,.05,40 if j==2 else 0,0,f'=A{j}*B{j}*(1-C{j})*(1+D{j})*(1+F{j})+E{j}',f'=G{j}/A{j}'])
s=sheet('Energia','Horas|WAV GB|Opus 24 kbps GB|Ativo W|Espera W|Fração ativa|Banco Wh nominal|Eficiência|Autonomia h estimada')
for j,n in enumerate([1,8,12,24,168,720],2):s.append([n,f'=A{j}*0.1152',f'=A{j}*0.0108',2,1,.8,37,.8,f'=G{j}*H{j}/(D{j}*F{j}+E{j}*(1-F{j}))'])
s=sheet('Leitura','Tema|Critério')
for row in [('Preço','Células azuis editáveis. Referências em 12/12/26, não constituem proposta vinculante.'),('Lotes','Sem descontos de escala. Frete dos lotes maiores e tributo incremental pendentes. Zeros não são isenção.'),('Energia','Cenário 3,7 V × 10 Ah. Substitua W por medições USB. Não valida 12 ou 24 h.'),('Escopo','Montagem direta. Sem componentes de bateria avulsos. Proteção e capacitores pertencem aos módulos comerciais.'),('Limite','Cotar SKUs, soldagem, mão de obra, compatibilidade e certificações antes de encomendar.')]:s.append(row)
finish('hardware/bom/Materiais.xlsx')
w=Workbook();w.remove(w.active)
s=sheet('Premissas','Parâmetro|Conservador|Base|Otimista|Unidade ou hipótese • não é previsão')
for line in [
('Capital',500,1000,5000,'R$ disponíveis'),('CAPEX',0,0,500,'R$ mês 1'),('Giro reservado',100,300,800,'Caixa mínimo, não despesa'),('Ticket',9.9,19.9,39.9,'R$ por conta'),('Novos iniciais',3,10,20,'Contas por mês'),('Crescimento',.01,.04,.07,'Fração mensal de novas contas'),('Churn',.10,.06,.035,'Fração mensal'),('CAC',40,22,15,'R$ por nova conta'),('Fixos',150,300,700,'R$/mês excluindo pró-labore'),('Suporte e processamento',4,3,2.5,'R$ por conta, uso local'),('Imposto sobre vendas',.08,.08,.08,'Cenário, consultar contador'),('Taxa pagamento',.05,.045,.04,'Fração'),('Inadimplência',.04,.02,.01,'Fração'),('Devolução',.03,.02,.01,'Fração'),('Garantia sobre hardware',.05,.05,.05,'Fração'),('Custo fabril hipotético',180,150,110,'R$ futuro, não é o DIY'),('Preço hardware',199,299,299,'R$'),('Unidades por adesão',0,0,0,'Fração. Ativar só com fornecedor'),('Pró-labore',0,0,0,'Horas do fundador não remuneradas no piloto'),('Câmbio',5.5,5.5,5.5,'R$/USD hipotético'),('ASR por minuto USD',.003,.003,.003,'Referência mini transcribe R23'),('Fração enviada',.1,.1,.1,'Áudio após seleção local'),('Tradução por min R$',.001,.001,.001,'Estimativa de teste'),('Texto por min R$',.002,.002,.002,'Estimativa'),('Voz por min R$',.005,.005,.005,'Estimativa'),('GB-mês R$',.15,.15,.15,'Estimativa'),('Transferência GB R$',.5,.5,.5,'Estimativa')]:s.append(line)
for k,n in enumerate(['Conservador','Base','Otimista']):
 s=sheet(n,'Mês|Novos|Perdas|Ativos|MRR|Hardware|Bruta|Estornos e tributos|Líquida|Serviço e produção|Lucro bruto|Taxas e garantia|Contribuição|Aquisição|OPEX fixo|Depreciação|Resultado operacional|CAPEX|Fluxo livre|Caixa antes de aporte|Aporte acumulado necessário|Margem bruta|Margem contribuição|Equilíbrio em contas|LTV simples|Payback CAC meses|ARR|ROIC operacional acumulado')
 for j in range(2,62):
  def f(x):return '='+x.replace('@',str(j)).replace('~',str(j-1)).replace('$','Premissas!'+L(k+2))
  s.append([j-1,f('ROUND($6*(1+$7)^(A@-1),0)'),0 if j==2 else f('ROUND(D~*$8,0)'),f('B@-C@'+('+D~' if j>2 else '')),f('D@*$5'),f('ROUND(B@*$19,0)*$18'),f('E@+F@'),f('G@*($12+$14+$15)'),f('G@-H@'),f('D@*$11+ROUND(B@*$19,0)*$17'),f('I@-J@'),f('G@*$13+F@*$16'),f('K@-L@'),f('B@*$9'),f('$10+$20'),f('IF(A@<=36,$3/36,0)'),f('M@-N@-O@-P@'),f('$3') if j==2 else 0,f('Q@+P@-R@'),f('S@+'+('$2' if j==2 else 'T~')),f('MAX(0,$4-MIN(T2:T@))'),f('IFERROR(K@/I@,0)'),f('IFERROR(M@/G@,0)'),f('IF(M@>0,ROUNDUP((N@+O@+P@)*D@/M@,0),"inviável")'),f('IFERROR(($5*(1-$12-$13-$14-$15)-$11)/$8,0)'),f('IF(Y@*$8>0,$9/(Y@*$8),"inviável")'),f('E@*12'),f('IFERROR(SUM(Q2:Q@)/($2+U@),0)')])
s=sheet('Horizontes','Cenário|Mês|Contas|MRR|Receita acumulada|Resultado acumulado|Caixa|Financiamento|ARR')
for n in ['Conservador','Base','Otimista']:
 for m in [12,36,60]:
  j=m+1;s.append([n,m,f'={n}!D{j}',f'={n}!E{j}',f'=SUM({n}!G2:G{j})',f'=SUM({n}!Q2:Q{j})',f'={n}!T{j}',f'={n}!U{j}',f'={n}!AA{j}'])
s=sheet('Custo','Min/dia|Contas|Min nuvem/mês|ASR|Tradução|Geração|Voz|Dados GB|Armazenamento|Transferência|Infra por conta|Suporte|Total por conta R$|Total mensal|Margem pré taxas a 19,90')
for m in [10,30,60,240,480,720]:
 for n in [10,100,1000,10000,100000,1000000]:
  j=s.max_row+1
  s.append([m,n,*['='+x.replace('@',str(j)).replace('$','Premissas!C') for x in ['A@*30*$23','C@*$22*$21','C@*$24','C@*$25','C@*$26','C@*0.00192','H@*$27','H@*$28','(50+0.2*B@)/B@','2','SUM(D@:G@)+SUM(I@:L@)','B@*M@','19.9-M@']]])
s=sheet('Metas','Receita mensal R$|Essencial 9,90|Profissional 19,90|Avançado 39,90|Família 59,90|Referência')
for j,n in enumerate([1000,10000,50000,100000,1000000,'=1000000*Premissas!C21/12'],2):s.append([n,*[f'=ROUNDUP(A{j}/{p},0)' for p in [9.9,19.9,39.9,59.9]],'US$ 1 mi anuais' if j==7 else 'MRR'])
s=sheet('Preços','Preço R$|Custo de fabricação|Provisão taxas e perdas|Contribuição unitária')
for j,n in enumerate([99,149,199,299],2):s.append([n,'=Premissas!C17',f'=A{j}*SUM(Premissas!C12:C16)',f'=A{j}-B{j}-C{j}'])
s=sheet('Leitura','Indicador|Interpretação')
for r in [('Cenários','Valores simulados. Azuis editáveis. Percentuais em frações. Nenhuma venda real.'),('DRE','Assinatura desde o mês de entrada. Sem dívida, estoques ou IR sobre lucro. Fluxo presume recebimento no mês.'),('Retorno','ROIC simplificado usa resultado operacional acumulado sobre aporte inicial e capital adicional necessário.'),('Risco','CAC e retenção não validados. Churn em contas inteiras arredondadas. LTV sem desconto e sem hardware.'),('Custo','Stress de nuvem independente da DRE local. Recalibre serviço na linha 11 conforme a cota. Sem extrapolar capacidade real.'),('Riqueza','Receita é venda. Lucro desconta despesas. Patrimônio é ativo menos passivo. Valuation é estimativa de valor da empresa.'),('Fonte','research/Referencias.md R23. Demais taxas de processamento são hipóteses ajustáveis.')]:s.append(r)
finish('finance/Financeiro.xlsx')
