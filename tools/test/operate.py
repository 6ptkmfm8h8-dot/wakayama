import sys,os
PV=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../preview/index.html'))
from playwright.sync_api import sync_playwright
ok=0;ng=[]
def T(n,c):
  global ok
  if c: ok+=1
  else: ng.append(n)
  print('OK ' if c else 'NG ',n)
with sync_playwright() as p:
  b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='ja-JP',timezone_id='Asia/Tokyo'); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
  U='file://'+PV; pg.goto(U); pg.wait_for_timeout(1000)
  ev=pg.evaluate; W=lambda t=300:pg.wait_for_timeout(t); txt=lambda s:pg.locator(s).first.inner_text()
  before=ev("JSON.stringify(S.map(p=>[p.id,p.name,p.tasks.length,p.reports.length]))")
  # 出勤
  ev("setMe('若山テスト');render()"); pg.click('.hdb.p'); W(); T('ホームから出勤時間を選べる',pg.locator('#atp').count()==1)
  pg.click('#atp [data-tmk]'); W(500); T('出勤後は「出勤中」と退勤ボタン','出勤中' in txt('.hda') and '退勤する' in txt('.hda'))
  # 入場→本日の現場へ
  pg.locator('.pc',has_text='サンプルB邸').locator('.iob').click(); W(500)
  T('「本日の現場」の欄がない','本日の現場' not in txt('#app'));T('入場した現場が一覧の一番上に出る','サンプルB邸' in txt('.grid .pc')); T('下の一覧と重複しない',pg.locator('.pc',has_text='サンプルB邸').count()==1); T('件数は全件のまま',txt('.cnt')=='3件')
  T('入場は1件だけ記録',ev("S.reduce((t,p)=>t+(p.visits||[]).filter(v=>!v.out).length,0)")==1)
  pg.screenshot(path='/tmp/t_in.png')
  # 検索で本日の現場も出る
  pg.click('#sqb'); pg.fill('#sqi','B邸'); W(); T('検索で入場中の現場も見つかる',pg.locator('#app .grid .pc:visible').count()==1)
  pg.locator('.grid .pc .bd').first.click(); W(); T('カードを押すと詳細',ev("st.pid!==null")); T('案件名が上に出る','サンプルB邸' in txt('header .pht b'))
  pg.click('#bk'); W(); T('戻っても検索条件が残る',pg.input_value('#sqi')=='B邸'); pg.reload(); W(900); T('開き直しても検索条件が残る',ev("st.q")=='B邸'); ev("st.q='';render()")
  # タブ
  ev("st.pid=S.find(p=>/A邸/.test(p.name)).id;st.tab='home';render()")
  for t,n in [('photos','写真'),('extra','追加工事'),('rep','日報'),('gantt','工程表'),('docs','資料'),('chat','チャット'),('home','概要')]:
    pg.click(f".ptab [data-tab={t}]"); W(150); T('タブ '+n,ev("st.tab")==t and pg.locator('.ptab .on').inner_text().startswith(n))
  for t in ['visits','members','gps','groups','import','info','trash']:
    ev("st.tab='home';render()"); pg.click(f"[data-htab={t}]"); W(150); ok1=ev("st.tab")==t; pg.click('#bk'); W(150); T('概要の一覧 '+t+' →戻る',ok1 and ev("st.tab")=='home')
  ev("st.tab='photos';render()"); pg.click('#bk'); W(); T('タブから1回で一覧へ戻る',ev("st.pid===null"))
  # 日報
  ev("st.pid=S.find(p=>/A邸/.test(p.name)).id;st.tab='rep';render()"); n0=ev("S.find(p=>/A邸/.test(p.name)).reports.length")
  pg.locator('[data-rpk]').nth(1).click(); pg.locator('[data-rpk]').nth(2).click(); pg.locator('[data-rpk]').nth(1).click(); W(100); k=pg.locator('[data-rpk]').nth(2).inner_text(); T('作業を押して選べる・もう一度で外れる',pg.input_value('#fr textarea')==k)
  pg.click('.ptab [data-tab=chat]'); W(150); pg.click('.ptab [data-tab=rep]'); W(150); T('日報の書きかけが残る',pg.input_value('#fr textarea')==k and pg.locator('[data-rpk].on').count()==1)
  ev("()=>{const b=document.querySelector('#fr .btn.p');b.click();b.click();const c=document.querySelector('#fr .btn.p');c&&c.click()}"); W(500); T('3連打しても日報は1件',ev("S.find(p=>/A邸/.test(p.name)).reports.length")==n0+1); T('登録後は書きかけが消える',pg.input_value('#fr textarea')=='')
  # メンバーの書きかけ
  ev("st.tab='members';render()"); pg.fill('#fmb [name=n]','山田'); pg.fill('#fmb [name=r]','大工'); ev("st.tab='home';render()"); pg.reload(); W(900); ev("st.pid=S.find(p=>/A邸/.test(p.name)).id;st.tab='members';render()"); T('メンバー入力が開き直しても残る',pg.input_value('#fmb [name=n]')=='山田' and pg.input_value('#fmb [name=r]')=='大工')
  pg.click('#fmb .btn.p'); W(500); T('メンバー登録',ev("S.find(p=>/A邸/.test(p.name)).members.some(m=>m.n==='山田')") and pg.input_value('#fmb [name=n]')=='')
  ev("st.tab='groups';render()"); pg.fill('#fg [name=name]','電気班'); pg.click('#fg .btn.p'); W(200); T('必須が空なら止まる',pg.locator('.ferr').count()>0 and pg.input_value('#fg [name=name]')=='電気班'); ev("st.tab='home';render();st.tab='groups';render()"); T('止まった後も書きかけが残る',pg.input_value('#fg [name=name]')=='電気班')
  # 退場
  ev("st.pid=null;st.t='list';render()"); pg.click('.iob.out'); W(); pg.locator('#fio [data-ic]').nth(1).click(); pg.click('#fio .btn.p'); W(700); T('退場できる',ev("S.reduce((t,p)=>t+(p.visits||[]).filter(v=>!v.out).length,0)")==0)
  ev("document.querySelectorAll('.mdl').forEach(x=>x.remove());st.pid=S.find(p=>/B邸/.test(p.name)).id;st.tab='rep';render()"); pg.screenshot(path='/tmp/t_rep.png'); T('退場時の作業内容が日報タブに出る','若山テスト' in txt('#app'))
  # スクロール位置
  ev("()=>{for(let i=0;i<70;i++)S.push({id:900000+i,name:'現場テスト'+i,addr:'大分',status:'進行中',start:'',end:'',tasks:[],docs:[],reports:[],photos:[],members:[],chat:[],visits:[],groups:[],money:[]});st.pid=null;st.t='list';render();scrollTo(0,2600)}"); W(400)
  y=ev("()=>{const c=[...document.querySelectorAll('#app .grid .pc')].find(x=>x.getBoundingClientRect().top>250);return [c.dataset.p,c.getBoundingClientRect().top]}"); pg.locator(f"[data-p='{y[0]}'] .bd").click(); W(300); T('詳細は上から始まる',ev("scrollY")<5); pg.click('.ptab [data-tab=photos]'); W(150); pg.click('#bk'); W(400)
  d=ev(f"document.querySelector(\"[data-p='{y[0]}']\").getBoundingClientRect().top")-y[1]; T(f'一覧に戻ると同じ位置(ずれ{d:.0f}px)',abs(d)<4)
  pg.locator(f"[data-p='{y[0]}'] .bd").click(); W(300); pg.go_back(); W(500); d=ev(f"document.querySelector(\"[data-p='{y[0]}']\").getBoundingClientRect().top")-y[1]; T(f'スマホの「戻る」でも同じ位置(ずれ{d:.0f}px)',abs(d)<4)
  t=ev("()=>{const a=performance.now();for(let i=0;i<10;i++)render();return (performance.now()-a)/10}"); print('描き直し ms',round(t,1))
  # 役割
  for r,l in [('ge','職人'),('of','事務員'),('ad','管理者')]:
    ev("st.pid=null;st.t='list';render();scrollTo(0,0)"); pg.click('.hpr'); W(); pg.click(f'[data-sh=tr{r}]'); W(400); pg.screenshot(path=f'/tmp/t_{r}.png')
    o=ev("[...document.querySelectorAll('.hdy,.hck')].map(x=>x.className).join()"); print(l,o); T('役割 '+l,o=='hdy')
  for s,t in []:
    ev("st.pid=null;st.t='list';render()"); pg.click(s); W(200); T('ホームの件数を押す→'+t,ev("st.t")==t)
  ev("st.pid=null;st.t='list';render();scrollTo(0,0)"); pg.click('.hdr'); W(300); T('日報が開く',pg.locator('#drv').count()==1); ev("document.querySelectorAll('.mdl').forEach(x=>x.remove())")
  pg.click(".hdb"); W(300); T('退勤の確認が出る','退勤' in pg.locator('.mdl').last.inner_text()); pg.locator('.mdl .btn.p').last.click(); W(600); ev("document.querySelectorAll('.mdl').forEach(x=>x.remove())"); T('退勤済みになる','退勤済み' in txt('.hda'))
  T('前からあった案件と工程はそのまま',all(x in ev("JSON.stringify(S.map(p=>[p.id,p.name,p.tasks.length]))") for x in [s.rsplit(',',1)[0] for s in before.strip('[]').split('],[')]))
  T('プログラムのエラーなし',not er); print(er[:5])
print('合計',ok,'NG',ng);sys.exit(1 if ng else 0)
