/* 🔒 배포할 때 학습앱 내용을 잠가요(엄마 1/2 「주소비공개해야지」, 카드 「창고 비공개 + 내용 잠그기」).
   저장소의 앱은 평소처럼 그대로 고치면 돼요. hosting.yml이 이 파일로 복사본(_site)을 잠가서 올려요.
   쓰는 법: node tools/lock-site.mjs <나갈 폴더> [열쇠 파일]   (열쇠 파일은 공개돼도 되는 값) · 새 학습앱은 따로 할 일 없이 잠겨요. */
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';import {execFileSync} from 'node:child_process';
const ROOT=path.resolve(import.meta.dirname,'..'),OUT=path.resolve(process.argv[2]),K=JSON.parse(fs.readFileSync(process.argv[3]||path.join(ROOT,'tools/site-lock.json'),'utf8'));
/* 잠그지 않는 폴더: 가족 생활 화면, 손님도 쓰는 듣기 앱, 글이 없는 껍데기. 여기 없는 폴더는 새로 만든 앱도 모두 저절로 잠겨요. */
const OPEND=['applogin','apps','lab','report','code','sesi','ears','listen','seoyun','gagyebu','food','fridge','items','sihun-board','en-study','android-lockscreen','step-ko','step-math','step-write'];
/* 배포 안 하는 것: 만드는 도구·원본 글 */
const DROP=['.git','.github','node_modules','functions','android-lockscreen','tools','_site','README.md','firestore.rules','_config.yml','club-en/src','club-en/build.js','ko-recall/build-club.js','concept/src','concept/tools'];
/* 안 잠그는 것: 글이 없는 프로그램(자기 주소·import를 씀)과 로그인 연결 화면 */
const OPEN=new Set(['en-book/lock.js','en-book/sync.js','ko-recall/core.js','ko-recall/hook.js','sihun/link.html','sihun/import.html']);
/* 배포마다 새 열쇠를 만들어 잠그고, 그 열쇠는 공개 열쇠로 싸서 화면에 넣어요. 여는 열쇠는 가족 DB 열쇠가 있어야 나와서 저장소엔 비밀이 없어요. */
const raw=crypto.randomBytes(32),EK=crypto.publicEncrypt({key:crypto.createPublicKey({key:Buffer.from(K.pub,'base64'),format:'der',type:'spki'}),oaepHash:'sha256',padding:crypto.constants.RSA_PKCS1_OAEP_PADDING},raw).toString('base64');
const ivOf=(f,b,n)=>crypto.createHmac('sha256',raw).update(f+'\0').update(b).digest().subarray(0,n);
const RT=fs.readFileSync(path.join(ROOT,'tools/lock-runtime.js'),'utf8').trim();
const b=x=>x.toString('base64');
function lockJs(f,src){const iv=ivOf(f,src,16),c=crypto.createCipheriv('aes-256-ctr',raw,iv),ct=Buffer.concat([c.update('SL1\n'),c.update(src),c.final()]);return [b(iv),b(ct)]}
function lockHtml(f,src){const z=zlib.gzipSync(src,{level:9}),iv=ivOf(f,z,12),c=crypto.createCipheriv('aes-256-gcm',raw,iv),ct=Buffer.concat([c.update(z),c.final(),c.getAuthTag()]);
  const s=src.toString('utf8'),end=s.search(/<\/head>|<body/i),head=s.slice(0,end<0?6000:end).replace(/<(script|style)[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
  const keep=(head.match(/<title>[^<]*<\/title>|<meta\b[^>]*>|<link\b[^>]*>/gi)||[]).filter(t=>!/^<meta/i.test(t)||/charset|viewport|robots|color|capable|web-app/i.test(t)).filter(t=>!/name=["']?(description|og:)/i.test(t)).join('\n');
  const up='../'.repeat(f.split('/').length-1);
  /* import()는 잠금 화면 주소에서 재요 */
  return `<!doctype html>\n<html lang="ko"><head>\n${/charset/i.test(keep)?'':'<meta charset="utf-8">\n'}${keep}\n</head><body>\n<!--SL1 ${b(iv)} ${b(ct)} -->\n<script>${RT}((function(){var m;for(var n=document.body.firstChild;n;n=n.nextSibling)if(n.nodeType===8&&(m=n.data.match(/^SL1 ([^ ]+) ([^ ]+) $/)))return {iv:m[1],ct:m[2]}})(),${JSON.stringify({...K.wrap,ek:EK})},${JSON.stringify(up+'config.js')})</script>\n</body></html>\n`}
if(fs.existsSync(OUT))throw Error(OUT+' 이미 있음');
const files=execFileSync('git',['ls-files','-z'],{cwd:ROOT,maxBuffer:1e8}).toString().split('\0').filter(Boolean).filter(f=>!DROP.some(d=>f===d||f.startsWith(d+'/'))&&!/(^|\/)\./.test(f));
const locked=new Set();let nj=0,nh=0,nm=0;
for(const f of files){const o=path.join(OUT,f);fs.mkdirSync(path.dirname(o),{recursive:true});
  const inD=f.includes('/')&&!OPEND.includes(f.split('/')[0])&&!OPEN.has(f)&&!/(^|\/)sw\.js$|\.enc\.js$/.test(f);
  if(inD&&f.endsWith('.html')){fs.writeFileSync(o,lockHtml(f,fs.readFileSync(path.join(ROOT,f))));locked.add(f);nh++}
  else if(inD&&f.endsWith('.js')){const src=fs.readFileSync(path.join(ROOT,f)),t=src.toString('utf8'),[iv,ct]=lockJs(f,src);locked.add(f);
    if(/^\s*(import|export)\b/m.test(t)&&/^export\b/m.test(t)){
      if(/^\s*import\b|import\.meta|^export\s*[{*d]/m.test(t)){console.log('::warning::'+f+' 는 다른 파일을 import하는 모듈이라 안 잠갔어요. 학습 글이 있으면 글만 다른 파일로 빼요.');locked.delete(f);fs.copyFileSync(path.join(ROOT,f),o);continue}
      const ex=[...t.matchAll(/^export\s+(?:const|let|var|function|async function|class)\s+([\w$]+)/gm)].map(m=>m[1]);
      if(ex.length!==(t.match(/^export\b/gm)||[]).length)throw Error(f+': export 모양을 못 읽음');
      fs.writeFileSync(o,`const m=await __SL.mod("${iv}","${ct}");\n`+ex.map(x=>`export const ${x}=m.${x};`).join('\n')+'\n');nm++}
    else{fs.writeFileSync(o,`/*SL1*/__SL.js("${iv}","${ct}")\n`);nj++}}
  else{try{fs.linkSync(path.join(ROOT,f),o)}catch(e){fs.copyFileSync(path.join(ROOT,f),o)}}}
/* 검사: 안 잠긴 화면이 잠긴 파일을 부르면 안 열리므로 배포를 멈춰요 */
for(const f of files)if(!locked.has(f)&&/\.(html|js)$/.test(f)&&!f.endsWith('.enc.js')){const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  for(const m of t.matchAll(/<script[^>]*\ssrc=["']([^"'?]+\.js)/g)){const p=path.posix.normalize(path.posix.join(path.posix.dirname(f),m[1]));if(f.endsWith('.html')&&locked.has(p))throw Error(`${f} 는 안 잠겼는데 잠긴 ${p} 를 불러요`)}}
console.log(`잠금: 화면 ${nh}, 글 파일 ${nj}, 모듈 ${nm} / 전체 ${files.length}`);
