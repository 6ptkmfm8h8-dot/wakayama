import subprocess,time,json,os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['python3','-I','-m','http.server','8124','-d',ROOT],stdout=-3,stderr=-3);time.sleep(1)
ng=[];n=0
def T(a,b):
  global n;n+=1;print('OK ' if b else 'NG ',a); b or ng.append(a)
from datetime import datetime,timezone
now=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
D={'staff':{'u1':{'n':'山田','ok':True,'t':now}},'projects':{'5':{'id':5,'name':'既存の現場','addr':'大分','status':'進行中','start':'','end':'','tasks':[],'docs':[],'reports':[],'members':[],'groups':[],'chat':[]}},'visits':{'v9':{'id':'v9','pid':5,'n':'佐藤','in':now,'out':None,'uid':'u2'}}}
stub=open(ROOT+'/tools/test/fb.js').read()
with sync_playwright() as p:
  b=p.chromium.launch()
  def page(db,ls,P={}):
    c=b.new_context(viewport={'width':390,'height':844},locale='ja-JP',timezone_id='Asia/Tokyo',service_workers='block');pg=c.new_page();pg.er=[];pg.on('pageerror',lambda e:pg.er.append(str(e)[:200]));pg.on('console',lambda m:pg.er.append('CSP '+m.text[:120]) if 'Content Security' in m.text else 0)
    page_html=__import__('re').sub(r' integrity="sha384[^"]+"','',open(ROOT+'/index.html').read())  # にせ部品を使うので、試験の時だけ照合を外す
    pg.route('**/*',lambda r:r.fulfill(body=page_html,content_type='text/html; charset=utf-8') if r.request.url.endswith('/index.html') else r.continue_() if 'localhost' in r.request.url else r.fulfill(body=stub if 'app-compat' in r.request.url else '',content_type='text/javascript') if 'gstatic' in r.request.url else r.abort())
    pg.add_init_script("if(!sessionStorage.ini){sessionStorage.ini=1;sessionStorage.fbD="+json.dumps(json.dumps(db))+";sessionStorage.fbP="+json.dumps(json.dumps(P))+";for(const[k,v]of Object.entries("+json.dumps(ls)+"))localStorage.setItem(k,v)}");pg.goto('http://localhost:8124/index.html');pg.wait_for_timeout(2500);return pg
  ok={'wk-ok':'1','wk-name':'山田','wk-ats':'x'}
  pg=page(D,ok);ev=pg.evaluate
  T('承認済みの社員は案件が見える',ev("S.some(p=>p.name==='既存の現場')"));T('一般社員は管理者にならない',ev("window.TROLE='ad';const r=ADM();delete window.TROLE;r")==False if False else ev("()=>{window.TROLE='ad';const r=ADM();delete window.TROLE;return r}")==False)
  T('ホームが出る(本番モード)',pg.locator('.hdy').count()==1); ev("document.querySelectorAll('.mdl').forEach(x=>x.remove())")
  pg.locator('.pc .iob').first.click();pg.wait_for_timeout(500);T('入場がサーバーに保存される',ev("Object.values(FDB.visits).filter(v=>v.uid==='u1').length")==1);T('他人の入退場は変わらない',ev("FDB.visits.v9.out")is None)
  T('他人の退場ボタンは出ない',ev("canV({uid:'u2'})")==False)
  ev("st.pid=5;st.tab='rep';render()");pg.fill('#fr textarea','配線');pg.click('#fr .btn.p');pg.wait_for_timeout(600);T('日報がサーバーに保存される',ev("FDB.projects['5'].reports.length")==1)
  T('実行ファイルは資料に入らない',ev("async()=>{st.tab='docs';render();await upFiles(S.find(p=>p.id===5),[new File(['x'],'a.exe'),new File(['x'],'b.html',{type:'text/html'})],'doc','');return Object.keys(FDB.files||{}).length}")==0)
  T('PDF・Excelは入る',ev("async()=>{await upFiles(S.find(p=>p.id===5),[new File(['%PDF-1'],'a.pdf',{type:'application/pdf'}),new File(['x'],'b.xlsx')],'doc','');return Object.keys(FDB.files||{}).length}")==2)
  ev("()=>{window.PWZ=0;const s=document.createElement('script');s.textContent='window.PWZ=1';document.body.append(s);document.body.insertAdjacentHTML('beforeend','<img src=x onerror=\"window.PWZ=2\">')}");pg.wait_for_timeout(300);T('仮に文字が混ざってもCSPが実行を止める',ev("window.PWZ")==0)
  T('本番モードで画面エラーなし',not [e for e in pg.er if not e.startswith('CSP')]);print(pg.er[:4])
  D2=json.loads(json.dumps(D));D2['staff']['u1']['ok']=False
  pg=page(D2,{});T('未承認の人には案件を1件も渡さない',pg.evaluate("S.filter(p=>p.id!=='etc0').length")==0 and pg.locator('#gate').count()==1)
  D3=json.loads(json.dumps(D));del D3['staff']['u1'];ls=dict(ok,**{'wk-unsent':'[{"id":1,"name":"秘密邸","addr":"住所"}]','wk-xwd':'[{"id":"x","M":{}}]','wk-drf':'{"a":"b"}','wk-addd':'{}'})
  pg=page(D3,ls);pg.wait_for_timeout(1500);left=pg.evaluate("Object.keys(localStorage)");T('利用停止の端末から書きかけ・名前が消える',not any(k in left for k in ['wk-unsent','wk-xwd','wk-drf','wk-addd','wk-name','wk-ok']));print('残り',left);T('利用停止の端末は登録画面になる',pg.locator('#gate').count()==1)
s.terminate();print('合計',n,'NG',ng);sys.exit(1 if ng else 0)
