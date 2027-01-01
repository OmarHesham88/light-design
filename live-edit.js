/* LIGHT DESIGN live edit: edit the real pages by hand, then publish as one GitHub commit.
   Shows only for the owner (after one login in admin.html, which keeps the key in this browser).
   Library: drag folders to reorder, drag pictures to reorder, drop a picture on a folder in the side list to move it,
   drop files from the computer on a picture to replace it or on the page to add. Home: drag the flying hero cards. */
(()=>{
let C=null;try{C=JSON.parse(localStorage.getItem('ld-admin')||'null')}catch(e){}
if(!C||!C.tok)return;
const API='https://api.github.com',page=/library\.html/.test(location.pathname)?'lib':/(index\.html|\/)$/.test(location.pathname)?'home':'';
if(!page)return;
let on=false,dirty=0,branch='main',SITE0=null,PUT={},DEL=new Set();
const gh=async(path,opt={})=>{const r=await fetch(API+'/repos/'+C.own+'/'+C.rep+path,{...opt,headers:{Authorization:'Bearer '+C.tok,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.body?{'Content-Type':'application/json'}:{})}});
 if(!r.ok){let m='';try{m=(await r.json()).message}catch(e){}throw new Error(r.status+' '+m)}return r.status===204?null:r.json()};
const fromB64=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
const readFile=async p=>{const j=await gh('/contents/'+p+'?ref='+branch);if(j.content)return fromB64(j.content);return fromB64((await gh('/git/blobs/'+j.sha)).content)};
const parse=(s,re)=>JSON.parse(s.trim().replace(re,'').replace(/;\s*$/,''));

/* ---------- UI ---------- */
const css=document.createElement('style');css.textContent=`
.le-btn{position:fixed;z-index:90;inset-inline-end:18px;bottom:18px;background:#ffd21f;color:#111;border:0;border-radius:999px;padding:12px 18px;font:700 14px 'IBM Plex Sans Arabic',system-ui;box-shadow:0 10px 30px -8px #000;cursor:pointer}
.le-bar{position:fixed;z-index:91;inset-inline:16px;bottom:16px;max-width:760px;margin:auto;display:none;gap:10px;align-items:center;background:#1a1a1c;border:1px solid #333;border-radius:18px;padding:10px 12px;box-shadow:0 20px 50px -10px #000;font:500 14px 'IBM Plex Sans Arabic',system-ui;color:#f5f5f7}
.le-on .le-bar{display:flex}.le-on .le-btn,.le-on .waf{display:none}.le-bar .m{flex:1}.le-bar button{border:0;border-radius:12px;padding:10px 16px;font:700 14px inherit;cursor:pointer;background:#2c2c2e;color:#fff}.le-bar .pub{background:#ffd21f;color:#111}.le-bar button:disabled{opacity:.45;cursor:default}
.le-on [data-le]{cursor:grab;outline:2px dashed rgba(255,210,31,.55);outline-offset:3px}.le-on [data-le]:active{cursor:grabbing}
.le-drag{opacity:.35}.le-over{outline:3px solid #ffd21f!important;outline-offset:3px}
.le-tools{position:absolute;top:8px;inset-inline-start:8px;display:flex;gap:6px;z-index:5}.le-tools button{width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.75);color:#fff;font-size:15px;cursor:pointer}.le-tools .cv{background:#ffd21f;color:#111}
.le-hint{position:fixed;z-index:91;top:70px;inset-inline:16px;max-width:760px;margin:auto;background:rgba(26,26,28,.95);border:1px solid #333;border-radius:14px;padding:10px 14px;font:500 13.5px 'IBM Plex Sans Arabic',system-ui;color:#d1d1d6;display:none}.le-on .le-hint{display:block}
.le-on .hc{pointer-events:auto}.le-on .hc i{animation:none!important}`;
document.head.appendChild(css);
const bar=document.createElement('div');bar.className='le-bar';bar.innerHTML='<span class="m" id="le-m">وضع التعديل</span><button id="le-undo" disabled>تراجع</button><button id="le-x">خروج</button><button class="pub" id="le-pub" disabled>انشر</button>';
const btn=document.createElement('button');btn.className='le-btn';btn.textContent='✎ عدّل الصفحة';
const hint=document.createElement('div');hint.className='le-hint';
hint.textContent=page==='lib'?'اسحب أي فولدر أو صورة لمكانها. ارمي صورة على فولدر في القايمة الجانبية عشان تنقلها له. ارمي صورة من جهازك على صورة عشان تبدّلها، أو على الصفحة عشان تضيفها. ★ غلاف، ✕ مسح.':'اسحب الكروت الطايرة لأي مكان. ارمي صورة من جهازك على كارت عشان تبدّلها. ترتيب المشاريع تحت بيتغيّر من المكتبة.';
document.body.append(btn,bar,hint);
const $=id=>document.getElementById(id),msg=t=>$('le-m').textContent=t;
const hist=[];const snap=()=>{hist.push(JSON.stringify({L:LIB,S:SITE0,P:Object.keys(PUT)}));$('le-undo').disabled=false};
const changed=t=>{dirty++;$('le-pub').disabled=false;msg(t+' · '+dirty+' تعديل لسه ما اتنشرش')};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

btn.onclick=async()=>{btn.textContent='بيحمّل…';
 try{const r=await gh('');branch=r.default_branch||'main';
  const L=parse(await readFile('lib-data.js'),/^const LIB=/),S=parse(await readFile('site-data.js'),/^(const|var) SITE=/);
  LIB.splice(0,LIB.length,...L);SITE0=S;if(window.SITE)Object.assign(window.SITE,S);/* work on what is live now, not a cached copy */
  on=true;document.documentElement.classList.add('le-on');msg('وضع التعديل: اسحب وارمي');redraw()}
 catch(e){btn.textContent='✎ عدّل الصفحة';alert('مقدرتش أفتح وضع التعديل: '+e.message+'\nادخل من admin.html تاني.')}};
$('le-x').onclick=()=>{if(dirty&&!confirm('فيه تعديلات ما اتنشرتش. تخرج وتسيبها؟'))return;dirty=0;location.reload()};
$('le-undo').onclick=()=>{const s=hist.pop();if(!s)return;const o=JSON.parse(s);LIB.splice(0,LIB.length,...o.L);SITE0=o.S;Object.keys(PUT).forEach(k=>{if(!o.P.includes(k))delete PUT[k]});dirty=Math.max(0,dirty-1);$('le-undo').disabled=!hist.length;$('le-pub').disabled=!dirty;msg(dirty?dirty+' تعديل لسه ما اتنشرش':'وضع التعديل');redraw()};

/* new pictures show from memory until they are published */
const fixSrc=root=>root.querySelectorAll('img').forEach(i=>{const m=(i.getAttribute('src')||'').match(/^img\/(t\/)?([^/]+)\.webp$/);if(m){const k='img/'+(m[1]||'')+m[2]+'.webp';if(PUT[k])i.src=PUT[k].url}});
new MutationObserver(()=>on&&fixSrc(document)).observe(document.body,{childList:true,subtree:true});

/* ---------- images (same recipe as admin.html) ---------- */
const loadImg=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('الصورة دي مش مقروءة'));i.src=URL.createObjectURL(f)});
const toWebp=(img,max,q)=>{const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*s),h=Math.round(img.naturalHeight*s),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);return new Promise(ok=>c.toBlob(b=>ok({b,w,h}),'image/webp',q))};
const palette=img=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.drawImage(img,0,0,48,48);const d=x.getImageData(0,0,48,48).data,m={};
 for(let i=0;i<d.length;i+=4){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|(d[i+2]>>4);(m[k]=m[k]||[0,0,0,0]),m[k][0]+=d[i],m[k][1]+=d[i+1],m[k][2]+=d[i+2],m[k][3]++}
 const top=Object.values(m).sort((a,b)=>b[3]-a[3]).slice(0,6),sum=top.reduce((n,v)=>n+v[3],0);return top.map(v=>['#'+[0,1,2].map(j=>Math.round(v[j]/v[3]).toString(16).padStart(2,'0')).join(''),Math.max(1,Math.round(v[3]/sum*100))])};
const gcd=(a,b)=>b?gcd(b,a%b):a,ratioOf=(w,h)=>{const r=w/h,k=[['1:1',1],['4:5',.8],['9:16',.5625],['16:9',1.778],['16:10',1.6],['3:4',.75],['2:3',.667],['1:√2',.707],['2.7:1',2.7]].find(([,v])=>Math.abs(v-r)/v<.03);if(k)return k[0];const g=gcd(w,h);return w/g+':'+h/g};
const used=()=>new Set(LIB.flatMap(p=>p.f.map(x=>x[0])));
const slug=s=>(s.toLowerCase().replace(/\.[a-z0-9]+$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'img');
async function addImage(file,base){const img=await loadImg(file),big=await toWebp(img,1440,.86),th=await toWebp(img,720,.8),u=used();
 const m=(base||'').match(/^(.*?)(-[dm])?$/),st=base?m[1].replace(/-r[a-z0-9]{4}x*$/,''):slug(file.name);let n=st+'-r'+Date.now().toString(36).slice(-4)+(base&&m[2]||'');while(u.has(n))n=n.replace(/(-r[a-z0-9]{4}x*)/,'$1x');
 PUT['img/'+n+'.webp']={blob:big.b,url:URL.createObjectURL(big.b)};PUT['img/t/'+n+'.webp']={blob:th.b,url:URL.createObjectURL(th.b)};
 return [n,big.w,big.h,ratioOf(img.naturalWidth,img.naturalHeight),palette(img)]}
const dropOld=n=>{if(used().has(n))return;for(const p of ['img/'+n+'.webp','img/t/'+n+'.webp']){if(PUT[p])delete PUT[p];else DEL.add(p)}};
const filesOf=e=>[...(e.dataTransfer?.files||[])].filter(f=>f.type.startsWith('image/'));
const isFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
const move=(a,i,j)=>a.splice(j,0,a.splice(i,1)[0]);

/* ---------- page hooks ---------- */
function redraw(){if(!on)return;if(page==='lib'){LIBV.splice(0,LIBV.length,...LIB.filter(p=>!p.hide&&p.f.length));const y=scrollY;route();scrollTo(0,y);hookLib()/* route() jumps to the top; stay where the owner is working */}else hookHome()}
let dragSrc=null;
function drag(el,data){el.draggable=true;el.dataset.le=1;
 el.addEventListener('dragstart',e=>{dragSrc=data;el.classList.add('le-drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','le')});
 el.addEventListener('dragend',()=>{el.classList.remove('le-drag');dragSrc=null;document.querySelectorAll('.le-over').forEach(o=>o.classList.remove('le-over'))})}
function target(el,onItem,onFiles){
 el.addEventListener('dragover',e=>{if((dragSrc&&onItem)||(isFiles(e)&&onFiles)){e.preventDefault();e.stopPropagation();el.classList.add('le-over')}});
 el.addEventListener('dragleave',()=>el.classList.remove('le-over'));
 el.addEventListener('drop',async e=>{el.classList.remove('le-over');if(isFiles(e)&&onFiles){e.preventDefault();e.stopPropagation();const fs=filesOf(e);if(fs.length)await onFiles(fs);return}
  if(dragSrc&&onItem){e.preventDefault();e.stopPropagation();const s=dragSrc;dragSrc=null;onItem(s)}})}
const projOf=id=>LIB.find(p=>p.id===id);
const curId=()=>(location.hash.match(/^#\/p\/([^/]+)/)||[])[1];

function hookLib(){const main=document.getElementById('main'),pid=curId();
 /* sidebar folders: drop a picture to move it there, or files from the computer to add */
 document.querySelectorAll('#fl a[href^="#/p/"]').forEach(a=>{const id=a.getAttribute('href').split('/')[2];
  target(a,s=>{if(s.t!=='file'||s.p===id)return;snap();const from=projOf(s.p),to=projOf(id),[x]=from.f.splice(s.j,1);to.f.push(x);if(from.cover===x[0])from.cover=from.f[0]?.[0];to.cover??=x[0];changed('اتنقلت لـ «'+to.n[0]+'»');redraw()},
   async fs=>{snap();msg('بيجهّز الصور…');const to=projOf(id);for(const f of fs)to.f.push(await addImage(f));to.cover??=to.f[0]?.[0];changed('اتضاف '+fs.length+' صورة لـ «'+to.n[0]+'»');redraw()})});
 if(!pid){/* folders grid: reorder projects */
  main.querySelectorAll('a.folder').forEach(f=>{const id=f.getAttribute('href').split('/')[2];f.addEventListener('click',e=>{if(on&&dragged)e.preventDefault()});drag(f,{t:'proj',id});
   target(f,s=>{if(s.t!=='proj'||s.id===id)return;snap();move(LIB,LIB.findIndex(p=>p.id===s.id),LIB.findIndex(p=>p.id===id));changed('اتغيّر ترتيب المشاريع');redraw()})});return}
 const p=projOf(pid);if(!p)return;
 const grid=main.querySelector('.files');
 main.querySelectorAll('a.file').forEach((a,j)=>{a.style.position='relative';drag(a,{t:'file',p:pid,j});
  const tl=document.createElement('div');tl.className='le-tools';tl.innerHTML=`<button class="${p.f[j][0]===p.cover?'cv':''}" title="خليها الغلاف" data-a="cov">★</button><button title="امسح" data-a="rm">✕</button>`;a.prepend(tl);
  tl.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const b=e.target.closest('button');if(!b)return;snap();
   if(b.dataset.a==='cov'){p.cover=p.f[j][0];changed('اتغيّر الغلاف')}
   else{if(!confirm('تمسح الصورة دي؟')){hist.pop();return}const [x]=p.f.splice(j,1);if(p.cover===x[0])p.cover=p.f[0]?.[0];dropOld(x[0]);changed('اتمسحت صورة')}redraw()});
  target(a,s=>{if(s.t!=='file'||s.p!==pid||s.j===j)return;snap();move(p.f,s.j,j);changed('اتغيّر ترتيب الصور');redraw()},
   async fs=>{snap();msg('بيجهّز الصورة…');const old=p.f[j][0],x=await addImage(fs[0],old);p.f[j]=x;if(p.cover===old)p.cover=x[0];dropOld(old);
    if(SITE0)SITE0.services.forEach(s=>s.smp&&(s.smp=s.smp.map(y=>y===old?x[0]:y)));changed('اتبدّلت الصورة');redraw()})});
 main.querySelectorAll('a.file').forEach(a=>a.addEventListener('click',e=>{if(on&&dragged)e.preventDefault()}));
 if(grid)target(main,null,async fs=>{snap();msg('بيجهّز الصور…');for(const f of fs)p.f.push(await addImage(f));p.cover??=p.f[0]?.[0];changed('اتضاف '+fs.length+' صورة');redraw()})}
let dragged=false;addEventListener('dragstart',()=>dragged=true);for(const ev of ['dragend','drop'])addEventListener(ev,()=>setTimeout(()=>dragged=false,50),true);/* the dragged node is often re-rendered away before its dragend */
if(page==='lib')addEventListener('hashchange',()=>on&&setTimeout(hookLib));

/* home: drag the flying cards; positions go to SITE.settings.hero */
function hookHome(){const W=document.getElementById('world');if(!W||W.dataset.le)return;W.dataset.le=1;scrollTo(0,0);
 const cards=[...W.querySelectorAll('.hc')];cards.forEach(c=>c.dataset.le=1);
 const save=()=>{SITE0.settings[matchMedia('(max-width:700px)').matches?'heroM':'hero']=cards.map(c=>{const g=n=>+c.style.getPropertyValue('--'+n);return [c.dataset.f,Math.round(g('x')),Math.round(g('y')),g('z'),g('ry'),g('rz'),parseInt(c.style.getPropertyValue('--w')),c.style.getPropertyValue('--g').slice(0,7)]})};
 let d=null;
 /* preserve-3d hides the cards from normal hit testing, so find the nearest card under the pointer by hand */
 const hit=e=>cards.filter(h=>{const r=h.querySelector('img').getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom}).sort((a,b)=>b.style.getPropertyValue('--z')-a.style.getPropertyValue('--z'))[0];
 W.parentElement.addEventListener('pointerdown',e=>{if(!on)return;const c=hit(e);if(!c)return;
  e.preventDefault();e.stopImmediatePropagation();const z=+c.style.getPropertyValue('--z'),k=(1100-z)/1100;/* deeper cards move further per pixel */
  d={c,k,x0:e.clientX,y0:e.clientY,x:+c.style.getPropertyValue('--x'),y:+c.style.getPropertyValue('--y')};snap();c.classList.add('le-over')},true);
 addEventListener('pointermove',e=>{if(!d)return;d.c.style.setProperty('--x',(d.x+(e.clientX-d.x0)/innerWidth*100*d.k).toFixed(1));d.c.style.setProperty('--y',(d.y+(e.clientY-d.y0)/innerHeight*100*d.k).toFixed(1))});
 addEventListener('pointerup',()=>{if(!d)return;d.c.classList.remove('le-over');d=null;save();changed('اتحرّك كارت')});
 W.parentElement.addEventListener('click',e=>{if(on){e.preventDefault();e.stopImmediatePropagation()}},true);/* no opening projects while editing */
 const H=W.parentElement;let lit=null;
 H.addEventListener('dragover',e=>{if(!on||!isFiles(e))return;e.preventDefault();const c=hit(e);if(lit!==c){lit?.classList.remove('le-over');c?.classList.add('le-over');lit=c}});
 H.addEventListener('dragleave',()=>{lit?.classList.remove('le-over');lit=null});
 H.addEventListener('drop',async e=>{if(!on)return;e.preventDefault();lit?.classList.remove('le-over');lit=null;const c=hit(e),fs=filesOf(e);if(!c||!fs.length)return;snap();msg('بيجهّز الصورة…');
   const old=c.dataset.f,pr=LIB.find(p=>p.f.some(x=>x[0]===old)),x=await addImage(fs[0],old);if(pr){const j=pr.f.findIndex(y=>y[0]===old);pr.f[j]=x;if(pr.cover===old)pr.cover=x[0]}
   dropOld(old);c.dataset.f=x[0];c.querySelector('img').src=PUT['img/t/'+x[0]+'.webp'].url;save();changed('اتبدّلت صورة الكارت')})}

/* ---------- publish: one commit ---------- */
const blobB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(b)});
$('le-pub').onclick=async()=>{const B=$('le-pub');B.disabled=true;
 try{LIB.forEach(p=>{if(p.cover&&!p.f.some(x=>x[0]===p.cover))p.cover=p.f[0]?.[0]});
  const ref=await gh('/git/ref/heads/'+branch),base=await gh('/git/commits/'+ref.object.sha),tree=[],paths=Object.keys(PUT);let k=0;
  for(const p of paths){msg(`بيرفع الصور ${++k} من ${paths.length}…`);const b=await gh('/git/blobs',{method:'POST',body:JSON.stringify({content:await blobB64(PUT[p].blob),encoding:'base64'})});tree.push({path:p,mode:'100644',type:'blob',sha:b.sha})}
  tree.push({path:'lib-data.js',mode:'100644',type:'blob',content:'const LIB='+JSON.stringify(LIB)+';\n'},{path:'site-data.js',mode:'100644',type:'blob',content:'var SITE='+JSON.stringify(SITE0,null,1)+';\n'});
  if(DEL.size){const t=await gh('/git/trees/'+base.tree.sha+'?recursive=1'),have=new Set(t.tree.map(x=>x.path)),refs=(await readFile('index.html'))+JSON.stringify(SITE0);
   /* keep a file the homepage cards or prices still point at */
   DEL.forEach(p=>{const n=p.replace(/^img\/(t\/)?|\.webp$/g,'');if(have.has(p)&&!PUT[p]&&!refs.includes("'"+n+"'")&&!refs.includes('"'+n+'"'))tree.push({path:p,mode:'100644',type:'blob',sha:null})})}
  msg('بينشر…');const nt=await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:base.tree.sha,tree})});
  const c=await gh('/git/commits',{method:'POST',body:JSON.stringify({message:'تعديل من وضع التعديل على الموقع',tree:nt.sha,parents:[ref.object.sha]})});
  await gh('/git/refs/heads/'+branch,{method:'PATCH',body:JSON.stringify({sha:c.sha})});
  PUT={};DEL=new Set();dirty=0;hist.length=0;$('le-undo').disabled=true;msg('اتنشر ✓ الموقع هيتحدّث خلال دقيقة أو اتنين')}
 catch(e){msg('النشر فشل: '+e.message+'. تعديلاتك لسه هنا، جرّب تاني.');B.disabled=false}};
})();
