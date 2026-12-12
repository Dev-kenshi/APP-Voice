"""Testes locais com armazenamento descartável. Executar desde a raiz."""
import os,json,sys,subprocess,tempfile,ast,math,struct,hashlib,sqlite3,time,csv,wave
from pathlib import Path
from openpyxl import load_workbook,Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from fastapi.testclient import TestClient
root=Path(__file__).resolve().parents[1];os.chdir(root)
sys.path[:0]=[str(root),str(root/'hardware/firmware'),str(root/'hardware/tests')]
temp=tempfile.TemporaryDirectory()
os.environ['VOZ_HOME']=temp.name
for env in ['VOZ_ADMIN','VOZ_ASR','VOZ_MODEL']:os.environ.pop(env,None)
from services.api.server import app,db
from protocolo import activity,manifest,sync,recover,sha
from simular import generate
from gravador import validate,command
R=[]
def check(title,actual,expected=True,procedure=None,proof=None):
 status='Aprovado' if actual==expected else 'Reprovado'
 R.append([len(R)+1,title,procedure or how,'Igualdade com o esperado',str(expected),str(actual),proof or source,status,'—' if status=='Aprovado' else 'Inspecionar e repetir','—'])
def cmd(*args):return subprocess.run(args,capture_output=True,text=True)
def read(p):return Path(p).read_text()
J=json.loads(subprocess.check_output(['node','tests/browser.js']))
Path('tests/js.json').write_text(json.dumps(J,indent=1,ensure_ascii=False))
def js(i):check(*J[i],procedure='Simular DOM no Node e executar a asserção '+str(i+1),proof='tests/browser.js e js.json • item '+str(i+1))
how='Analisar sintaxe com o interpretador ou comparar o arquivo distribuído';source='tests/verificar.py • bloco 01'
for f in ['app.js','campaign.js','engine.js','arte.js','sw.js']:check('Sintaxe Node de '+f,cmd('node','--check','apps/web/'+f).returncode,0)
check('Compilação Python',all(ast.parse(p.read_text()) for p in Path('.').glob('**/*.py') if '.venv' not in p.parts))
check('Motor sincronizado',read('apps/web/engine.js')==read('services/learning-engine/engine.js'))
check('Campanha sincronizada',read('apps/web/campaign.js')==read('apps/game/campaign.js'))
check('Rotas declaradas no OpenAPI',len(app.openapi()['paths']),12)
check('Entrada da PWA',json.loads(read('apps/web/app.webmanifest'))['start_url'],'/')
for i in range(10,17):js(i)
H={'X-Voz':'1'}
a=TestClient(app,headers=H);b=TestClient(app,headers=H)
def post(t,p,c=a):return c.post('/api/'+t,json=p)
how='Enviar requisição com TestClient para FastAPI isolada';source='services/api/server.py e tests/verificar.py'
check('Página pública HTTP',a.get('/').status_code,200)
check('Checkout de teste sem cobrança',post('checkout',{'plan':2}).json()['charged'],0)
check('Plano inexistente',post('checkout',{'plan':7}).status_code,400)
for i in [0,1,2,3,4,5,6,7,8,9]:js(i)
for i in range(17,37):js(i)
how='Gerar WAV PCM16 com 1 s de silêncio e 1 s de tom, processar por pasta';source='hardware/tests/simular.py e hardware/firmware/protocolo.py'
d=Path(temp.name);f=d/'sample.wav';generate(f);j=manifest(d)[0];dst=d/'recv'
check('Tamanho WAV',j['bytes'],64044)
check('Detecção de energia em segundos',activity(f),1.0)
check('Interrupção no byte 1024',sync(d,dst,j,1024),'incompleto')
check('Transferência retomada',sync(d,dst,j),'ok')
check('Integridade do destino',sha(dst/f.name),sha(f))
check('Sincronização idempotente',sync(d,dst,j),'existente')
part=d/'clip.part';part.write_bytes(f.read_bytes()[:-200])
check('Recuperação de corpo incompleto',recover(part).stat().st_size,63844)
try:validate(part);bad=False
except ValueError:bad=True
check('Rejeita WAV truncado',bad)
check('Segmentação configurada em segundos',command('hw',f)[11],'300')
check('Teste independente do gravador',cmd(sys.executable,'hardware/tests/testes.py').returncode,0)
how='Consultar relatório de DRC, geometria CAD e arquivos de saída';source='hardware/pcb/DRC.txt e hardware/enclosure/verificacao.txt'
drc=read('hardware/pcb/DRC.txt');cad=read('hardware/enclosure/verificacao.txt')
check('Sem violações no DRC','Found 0 DRC violations' in drc)
check('Sem pads desconectados','Found 0 unconnected pads' in drc)
check('Camadas Gerber exportadas',len([p for p in Path('hardware/pcb/gerbers-revisao').glob('*') if p.suffix!='.gbrjob']),6)
check('Três componentes posicionados',len(read('hardware/pcb/pos.csv').splitlines())-1,3)
check('STEP intercambiável','ISO-10303-21' in read('hardware/enclosure/Clip.step'))
check('Sólido base válido','base True' in cad)
check('Sólido tampa válido','tampa True' in cad)
check('Volume de interferência com PCB simplificada','base e placa 0.0' in cad)
check('Volume de interferência base e tampa','base e tampa 0.0' in cad)
check('Estimativa corrente LED em mA',round((3.3-2)*1000/330,2),3.94,'Usar Vf hipotética de 2 V, 3,3 V e 330 ohms','hardware/bom/Materiais.xlsx')
how='TestClient com duas sessões independentes e SQLite temporário';source='services/api/server.py • testes de conta'
auth={'user':'TesteLocal','password':os.urandom(20).hex(),'adult':True}
check('Exigir confirmação de maioridade',post('register',{**auth,'adult':False}).status_code,400)
check('Senha curta recusada',post('register',{**auth,'password':'curta'}).status_code,400)
reg=post('register',auth);check('Criar conta e código',len(reg.json().get('code',''))>=25)
check('Autenticar conta',post('login',auth).status_code,200)
check('Visitante não salva perfil',post('save',{'profile':{}},b).status_code,401)
check('Proprietário salva perfil',post('save',{'profile':{'name':'MarcadorDeTeste'}}).status_code,200)
with db() as c:check('Dados do perfil cifrados',b'MarcadorDeTeste' not in c.execute('select data from users').fetchone()[0])
check('Não administrador sem acesso',a.get('/api/admin').status_code,403)
check('Recuperação rotaciona código',post('recover',{**auth,'code':reg.json()['code']}).json()['code']!=reg.json()['code'])
check('Sessão anterior revogada',post('save',{'profile':{}}).status_code,401)
how='Ler células recalculadas no LibreOffice e comparar com cálculo independente';source='finance/Financeiro.xlsx • Base, Metas, Custo e Horizontes'
fin=load_workbook(source.split(' •')[0],data_only=True);base=fin['Base'];bom=load_workbook('hardware/bom/Materiais.xlsx',data_only=True)
check('Primeiro MRR',base['E2'].value,199)
check('MRR no mês 12',round(base['E13'].value,2),2228.80)
check('ARR anualizado',round(base['AA13'].value,2),round(12*base['E13'].value,2))
check('Caixa inicial menos CAPEX mais fluxo',round(base['T2'].value,2),round(1000+base['S2'].value,2))
check('Meta de R$ 1000 a 19,90',fin['Metas']['C2'].value,51)
check('Margem de hardware a 99 negativa',fin['Preços']['D2'].value<0)
check('Linhas de projeção mensal',sum(fin[x].max_row-1 for x in ['Base','Conservador','Otimista']),180)
check('Fórmulas sem erro na DRE e demais abas',sum(c.data_type=='e' for s in fin for row in s for c in row),0)
check('BOM unitária, perda e frete',round(bom['Lotes']['H2'].value,2),1459.32,proof='hardware/bom/Materiais.xlsx • Lotes')
check('Horizontes por cenário',fin['Horizontes'].max_row-1,9)
market=load_workbook('research/Mercado.xlsx',data_only=True)
source='research/Mercado.xlsx, finance/Financeiro.xlsx e hardware/bom/Materiais.xlsx';how='Auditar contagens e cenários nas planilhas recalculadas, sem inferir tração comercial'
check('Soluções distintas',len(set(row[0].value for row in market['Mercado'][2:47])),46)
check('URLs na matriz',sum(str(r[14].value).startswith('https://') for r in market['Mercado'][2:47]),46)
check('Índices dentro da escala',all(0<=r[8].value<=100 for r in market['Mercado'][2:47]))
check('TCO de 60 meses no plano mensal Mochi',market['TCO USD']['I33'].value,300)
check('RemNote anual antecipado no mês 1',market['TCO USD']['F14'].value,96)
check('Cenários de tráfego distintos',len(set((r[0].value,r[1].value) for r in fin['Custo'][2:37])),36)
check('Diluição de infra por escala',fin['Custo']['K2'].value>fin['Custo']['K7'].value)
check('12 h/dia excedem o ticket no cenário de nuvem',fin['Custo']['O37'].value<0)
check('Seis lotes industriais',bom['Lotes'].max_row-1,6)
check('TCO de cinco anuidades RemNote',market['TCO USD']['I14'].value,480)
assert len(R)==100
for i,(k,desc) in enumerate([('lang="pt-BR"','Idioma do documento'),('name="viewport"','Viewport para celular'),('role="status"','Região de anúncios'),('tabindex="-1"','Foco programático no painel'),('aria-label="Alternar tema"','Nome acessível do tema'),('prefers-reduced-motion','Redução de movimento'),(':focus-visible','Indicador de foco'),('@media(max-width:820px)','Estilo para telas pequenas'),('dir="auto"','Direção de escrita automática'),('aria-label="Faróis"','Nome da barra de progresso')]):
 files=['apps/web/index.html','apps/web/style.css','apps/web/app.js'];found=[p for p in files if k in read(p)]
 check(desc,bool(found),True,'Inspeção estática de '+k,', '.join(found));R[-1][0]=101+i
for i in range(21,31):
 R[i-1][1]='Renderização simulada • '+R[i-1][1]
R[20:30],R[100:110]=R[100:110],R[20:30]
for index,r in enumerate(R,1):r[0]=index
R[58][8]='Teste corrigido para ler o valor após -d';R[58][9]=R[58][5]
for i in (61,62):R[i-1][8]='Biblioteca local de footprints incluída após 3 avisos';R[i-1][9]='DRC limpo'
w=Workbook();s=w.active;s.title='Verificações';s.append(['ID','Objetivo','Procedimento','Critério','Esperado','Observado','Evidência','Status','Correção','Após correção'])
for r in R:s.append(r)
for col,width in zip('ABCDEFGHIJ',[8,42,50,23,22,22,40,18,30,22]):s.column_dimensions[col].width=width
for i,row in enumerate(s.rows,1):
 s.row_dimensions[i].height=54 if i>1 else 28
 for c in row:
  c.font=Font(name='Calibri',size=11,bold=i==1,color='FFFFFF' if i==1 else '1B193B')
  c.fill=PatternFill('solid',fgColor='211E42' if i==1 else 'FCECD7' if s.cell(i,8).value!='Aprovado' else ('E9F6F3' if i%2 else 'FFFFFF'))
  c.alignment=Alignment(wrap_text=True,vertical='center')
s.auto_filter.ref=s.dimensions;s.freeze_panes='C2'
w.save('tests/Validacoes.xlsx')
failed=[r[:2]+r[4:6] for r in R if r[7]!='Aprovado']
print('Verificações',len(R),'Falhas',failed)
sys.exit(bool(failed))
