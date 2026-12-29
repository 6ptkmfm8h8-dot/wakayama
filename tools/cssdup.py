# 同じ相手(同じ書き方のセレクタ・同じ@media)に、あとから同じ項目が書き直されている古い指定だけを消す。
# 当たる相手が同じで、必ずあとの指定が勝つものに限るので、見た目は変わらない。
import re,glob,sys
F=sorted(glob.glob('src/css/*.css')); order=re.findall(r'<!--css (\d+)-->',open('src/index.html',encoding='utf8').read()); F=[f'src/css/{n}.css' for n in order]
def parse(s):
    out=[];i=0;st=[]
    while i<len(s):
        if s.startswith('/*',i): j=s.index('*/',i)+2; out.append(('t',s[i:j],None,None)); i=j; continue
        m=re.compile(r'[{}]|/\*').search(s,i)
        if not m: out.append(('t',s[i:],None,None)); break
        if m[0]=='/*': out.append(('t',s[i:m.start()],None,None)); i=m.start(); continue
        if m[0]=='}': out.append(('t',s[i:m.end()],None,None)); st and st.pop(); i=m.end(); continue
        h=s[i:m.start()]
        if h.strip().startswith('@'): out.append(('t',s[i:m.end()],None,None)); st.append(h.strip()); i=m.end(); continue
        j=s.index('}',m.end()); out.append(('r',h,s[m.end():j],'|'.join(st))); i=j+1
    return out
def decl(b):
    r=[];d=0;c='';q=''
    for ch in b:
        if q: q='' if ch==q else q
        elif ch in '"\'': q=ch
        elif ch=='(': d+=1
        elif ch==')': d-=1
        if ch==';' and not d and not q: r.append(c);c=''
        else: c+=ch
    return r+([c] if c.strip() else [])
P={f:parse(open(f,encoding='utf8').read()) for f in F};seen={};n=0;keep={}
sel=lambda h:','.join(sorted(re.sub(r'\s+',' ',x.strip()) for x in h.split(',')))
for f in reversed(F):
    for k in range(len(P[f])-1,-1,-1):
        t,h,b,m=P[f][k]
        if t!='r' or '@keyframes' in m or '/*' in b: continue
        key=(m,sel(h));L=decl(b);o=[]
        for d in reversed(L):
            if ':' not in d: o.append(d);continue
            p,v=d.split(':',1);p=p.strip();imp='!important' in v;q=(key,p)
            if q in seen and (seen[q][0] or not imp) and seen[q][1]: n+=1;continue
            # 新しい書き方は古い端末で無効になるので、書き直しとは数えない
            safe=not re.search(r'dvh|svh|color-mix|env\(|clamp|field-sizing|-webkit-box|:has|min\(|max\(',v+h) and not p.startswith('-')
            if q not in seen or (imp and not seen[q][0]): seen[q]=(imp,safe)
            o.append(d)
        o.reverse();P[f][k]=(t,h,';'.join(o),m)
for f in F:
    s=''.join(x[1] if x[0]=='t' else (x[1]+'{'+x[2]+'}' if x[2].strip() else '') for x in P[f]);open(f,'w',encoding='utf8').write(s)
print('消した重複',n)
