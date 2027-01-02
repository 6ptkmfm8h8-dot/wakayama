import sys
from playwright.sync_api import sync_playwright
import os
src=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'../../preview/index.html'))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='ja-JP',timezone_id='Asia/Tokyo');pg=c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)[:160]))
  pg.goto('file://'+src);pg.wait_for_timeout(1000)
  js=r'''()=>{window.PWN=[];const X=i=>`"'><img src=x onerror="PWN.push('${i}')"><svg onload="PWN.push('${i}s')">\`\${PWN.push('${i}t')}</script><script>PWN.push('${i}u')</scr`+`ipt>`;const t=today(),n=new Date().toISOString();
  const raw={id:777,name:X('name'),addr:X('addr'),status:'進行中',start:X('start'),end:t,pic:X('pic'),cg:X('cg'),cv:X('cv'),mp:X('mp'),doneAt:X('done'),loc:{la:X('la'),lo:1},
   tasks:[{n:X('tn'),s:t,e:t,col:X('col'),st:X('st'),et:X('et'),done:0}],docs:[{f:X('docf'),c:X('docc')}],reports:[{d:t,t:X('rep'),by:X('repby'),at:n}],members:[{n:X('mem'),r:X('memr'),t:X('memt'),g:X('memg')}],groups:[{name:X('gn'),leader:X('gl'),work:X('gw')}],chat:[{w:X('cw'),t:X('ct'),d:t,at:n}],tr:[{id:X('trid'),k:'rep',by:X('trby'),at:n,v:{t:X('trv'),d:t}}],hs:[{by:X('hsby'),at:n,c:[{k:X('hk'),a:X('ha'),b:X('hb')}]}],ex:{xabcdef123:{v:2,k:X('xk'),n:X('xn'),pl:X('xpl'),d:t,m:X('xm'),w:{wabcdef1:{d:t,n:X('xwn'),t:60}},mt:[{n:X('mn'),md:X('mmd'),q:X('mq'),u:X('mu')}],st:0,at:n,by:X('xby'),pc:{a:X('pc')},rv:'a'}},pn_1:{c:X('pn'),t:[X('pnt')]},['nt_x1']:{t:X('nt'),by:X('ntby'),at:n},['dr_'+t+'_x']:{n:X('drn'),at:n},zzz:X('unk')};
  const q=cleanP(raw,'777');if(!q)return 'cleanPで拒否';xwSet('777',raw.ex);const v=cleanV({id:'v1',pid:777,n:X('vn'),g:X('vg'),in:n,out:n,memo:X('memo'),uid:X('uid'),site:X('site'),il:{la:1,lo:X('lo')}});const v2=cleanV({id:'v2',pid:777,n:X('vn2'),g:'',in:n,out:null,memo:'',uid:''});q.visits=[v,v2].filter(Boolean);q.photos=[];S.push(q);
  const e=cleanE({id:'e1',d:t,e:t,t:X('et'),c:0,cs:[0],ts:X('ts'),te:X('te'),n:X('en'),pid:777,by:X('eby'),as:{a:{b:X('as')}}});if(e)EV.push(e);window.STF=[{id:'s1',n:X('stf'),t:X('stt'),ok:false,of:false}];FL.items=[{id:'f1',pid:'777',name:X('fn'),kind:'doc',cat:X('fc'),mime:X('fm'),size:X('fs'),by:X('fb'),t:n,n:1,th:''}];return Object.keys(q).length+'項目'}'''
  print(pg.evaluate(js));cnt=0
  def go(j):
    global cnt
    try: pg.evaluate("()=>{document.querySelectorAll('.mdl').forEach(x=>x.remove());"+j+"}");cnt+=1
    except Exception as e: print('実行時',j[:70],str(e).split('\n')[0][:120])
    pg.wait_for_timeout(120)
  for t in ['list','cal','att','xw','add']: go(f"st.pid=null;st.t='{t}';render()")
  for v in ['w','d','m']: go(f"st.pid=null;st.t='cal';cvS('{v}');render()")
  for t in ['home','photos','extra','rep','gantt','docs','chat','visits','members','gps','groups','import','info','trash']: go(f"st.pid=777;st.tab='{t}';render()")
  go("st.tab='gantt';st.gv='list';render()")
  for j in ["drOpen()","ntOpen()","meOpen()","cgOpen()","xwDet('777','xabcdef123')","xwForm('777',xwX('777','xabcdef123'))","xwFSheet()","openTE(0)","openEX('rep|0')","openEX('mem|0')","openEX('grp|0')","openEX('chat|0')","txDel('rep|0')","txDel('task|0')","ioOut('v2')","nxOpen&&nxOpen(S.find(p=>p.id===777))","pdMenu(S.find(p=>p.id===777))","whoBox()","devBox()"]: go(j)
  go("document.body.insertAdjacentHTML('beforeend',viewHTML('x<y',[{p:S.find(p=>p.id===777),f:[{p:'x',f:FL.items[0]}],v:S.find(p=>p.id===777).visits}]).replace(/<script[\\s\\S]*?<\\/script>/g,''))")
  bad=pg.evaluate('PWN.length');print('画面',cnt,'実行された攻撃',pg.evaluate("[...new Set(PWN)]"),'page errors',er[:5])
sys.exit(1 if bad else 0)
