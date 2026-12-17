"""Local positive control checks. Run from project root. Never connects to providers."""
import os,sys,tempfile,secrets,json,logging,io
from pathlib import Path
from fastapi.testclient import TestClient
from unittest.mock import patch
sys.path.insert(0,str(Path.cwd()))
tmp=tempfile.TemporaryDirectory()
for name in list(os.environ):
 if name.startswith(('VOZ_','OPENAI_')):os.environ.pop(name)
os.environ['VOZ_HOME']=tmp.name
os.environ['VOZ_RESTRICTED']='1'
captured=io.StringIO()
audit=logging.getLogger('vozilha.audit')
audit.setLevel(logging.INFO)
audit.addHandler(logging.StreamHandler(captured))
from services.api import server as s
import app as web
from contextlib import ExitStack
out={}
def check(label,ok):
 out[label]=bool(ok)
with ExitStack() as stack:
 a,b=[stack.enter_context(TestClient(s.app,base_url="https://testserver",headers={'x-voz':'1'})) for i in range(2)]
 def post(c,url,**kw):return c.post('/api/'+url,json=kw)
 accounts=[dict(user='Test'+secrets.token_hex(5),password=secrets.token_hex(16),adult=True) for i in range(2)]
 for i,c in enumerate((a,b)):
  reg=post(c,'register',**accounts[i])
  assert reg.status_code==200
  login=post(c,'login',**accounts[i])
  assert login.status_code==200
  if not i:
   recovery=reg.json()['code']
   cookie=login.headers['set-cookie'].lower()
   check('cookie',all(x in cookie for x in ('secure','httponly','samesite=strict','max-age=28800')))
   check('cache',login.headers.get('cache-control')=='no-store')
   check('referrer',login.headers.get('referrer-policy')=='no-referrer')
   check('frame',login.headers.get('x-frame-options')=='DENY')
  assert post(c,'save',profile={'xp':i+1}).status_code==200
 with s.db() as db:
  check('isolation',all(json.loads(s.box.decrypt(db.execute('select data from users where name=?',(u['user'],)).fetchone()[0]))['xp']==i+1 for i,u in enumerate(accounts)))
  check('sqlite',db.execute('pragma integrity_check').fetchone()==('ok',))
  check('deletepragma',db.execute('pragma secure_delete').fetchone()==(1,))
  check('filemode',os.name=='posix' and (s.folder/'v.db').stat().st_mode&0o077==0)
  check('keymode',os.name=='posix' and s.key.stat().st_mode&0o077==0)
  check('digest',db.execute('select recovery from users where name=?',(accounts[0]['user'],)).fetchone()[0]==s.digest(recovery))
  check('sessionhash',db.execute('select count(*) from sessions where token=?',(s.digest(a.cookies['voz']),)).fetchone()[0]==1)
 check('reopen',post(b,'login',**accounts[1]).json()['profile']=={'xp':2})
 check('logout',post(a,'logout').status_code==200 and 'voz' not in a.cookies)
 check('erase',post(b,'delete').status_code==200)
 with s.db() as db:
  check('erase',out['erase'] and db.execute('select count(*) from users').fetchone()[0]==1 and db.execute('select count(*) from sessions').fetchone()[0]==0)
 with TestClient(web.app) as c:
  r=c.get('/api/health')
  check('health',r.json().get('storage')=='browser' and not r.json()['audio_upload'])
  check('webcache',r.headers.get('cache-control')=='no-store')
  check('webframe',r.headers.get('x-frame-options')=='DENY')
  check('policy',r.headers.get('permissions-policy','').find('camera=()')>=0)
  check('types',r.headers.get('x-content-type-options')=='nosniff')
  check('cap',c.get('/api/v1/capabilities').json()['max_bytes']==4000000)
  check('webdocs',web.app.openapi_url is None)
 check('localdocs',s.app.openapi_url is None)
 check('headers',a.get('/').headers.get('permissions-policy','').find('camera=()')>=0)
 check('logs',{'account.login','account.logout','account.delete'}.issubset(captured.getvalue().splitlines()) and set(captured.getvalue().splitlines()) <= {'account.login','account.logout','account.delete','account.register','account.recover'})
print(json.dumps(out))
if '--strict' in sys.argv and not all(out.values()):sys.exit(1)
