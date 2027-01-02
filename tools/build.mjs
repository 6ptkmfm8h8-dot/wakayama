/* 開発用(src/)から、公開用の index.html と sw.js を作る。
   使い方: npm install のあと npm run build */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');const req=createRequire(import.meta.url);
let es;try{es=req('esbuild')}catch(e){es=req(process.env.ESBUILD||'/opt/npm-tools/node_modules/esbuild')}
const rd=f=>fs.readFileSync(path.join(R,f),'utf8'),dev=process.argv.includes('--dev');
let h=rd('src/index.html');const H=[],js=n=>{const s=rd(`src/js/${n}.js`);const c=(dev?s:es.transformSync(s,{loader:'js',minify:true,charset:'utf8',target:'esnext',legalComments:'none'}).code).trim();if(/<\/script/i.test(c))throw new Error('script終了タグ '+n);H.push("'sha256-"+crypto.createHash('sha256').update(c).digest('base64')+"'");return `<script>${c}</script>`};
const css=n=>{const s=rd(`src/css/${n}.css`);return `<style>${(dev?s:es.transformSync(s,{loader:'css',minify:true,charset:'utf8',target:'esnext'}).code).trim()}</style>`};
const FB=[...h.matchAll(/<script src="(https:\/\/www\.gstatic\.com[^"]+)"/g)].map(m=>m[1]);
h=h.replace(/<!--js (\d+)-->\n*/g,(_,n)=>js(n)).replace(/<!--css (\d+)-->\n*/g,(_,n)=>css(n)).replace('{{HASH}}',()=>H.join(' ')).replace('{{PRELOAD}}',FB.map(u=>{const m=h.match(new RegExp(u.replace(/[.]/g,"\\.")+'" (integrity="[^"]+") crossorigin'));if(!m)throw new Error("照合値がない "+u);return `<link rel="preload" as="script" href="${u}" ${m[1]} crossorigin="anonymous">`}).join(''));
const v=crypto.createHash('sha256').update(h).update(rd('firebase-config.js')).update(rd('src/sw.js')).digest('hex').slice(0,12);h=h.replace('{{VER}}',v);
if(/\{\{|<!--(js|css) /.test(h.replace(/<script>.*?<\/script>/gs,'')))throw new Error('埋め残し');
fs.writeFileSync(path.join(R,'index.html'),h);
fs.writeFileSync(path.join(R,'sw.js'),rd('src/sw.js').replace('{{VER}}',v).replace('{{FB}}',JSON.stringify(FB)));
console.log('index.html',Math.round(Buffer.byteLength(h)/1024)+'KB','版',v);
