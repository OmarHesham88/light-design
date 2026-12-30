/* Edit mode: the owner drags an image file onto any picture on the site to replace it.
   Overrides live in db collection "imgs" (doc id = original file name), files in assets.
   Visitors without db just see the original images. */
(()=>{
const NAME=src=>{const m=/img\/(?:t\/)?([^/?#]+)\.webp/.exec(src||'');return m?m[1]:null};
let OV={},db=null,assets=null,on=false,ui=null,last=[];
const apply=root=>{(root.querySelectorAll?root:document).querySelectorAll('img').forEach(im=>{
  const n=im.dataset.orig||NAME(im.getAttribute('src'));if(!n)return;
  if(!im.dataset.orig)im.dataset.orig=n,im.dataset.osrc=im.getAttribute('src');
  const want=OV[n]?'/_blob/'+OV[n]:im.dataset.osrc;if(im.getAttribute('src')!==want){im.setAttribute('src',want);im.removeAttribute('srcset')}})};
new MutationObserver(ms=>{if(Object.keys(OV).length||on)ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&apply(n)))}).observe(document.documentElement,{childList:true,subtree:true});

const css=`.ld-eb{position:fixed;z-index:9999;bottom:18px;inset-inline-start:18px;display:flex;gap:8px;font:600 14px "IBM Plex Sans Arabic",system-ui,sans-serif}
.ld-eb button{border:0;border-radius:999px;padding:10px 16px;cursor:pointer;font:inherit;background:#1c1c1f;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.15)}
.ld-eb button.on{background:#ffd21f;color:#111}
.ld-eb .msg{align-self:center;color:#fff;background:rgba(0,0,0,.7);padding:8px 12px;border-radius:999px;display:none}
.ld-edit img[data-orig]{outline:2px dashed rgba(255,210,31,.75);outline-offset:-2px;cursor:copy}
.ld-edit img.ld-over{outline:4px solid #ffd21f;filter:brightness(1.15)}
.ld-edit .hc,.ld-edit .fan,.ld-edit figure,.ld-edit .ar,.ld-edit .band{pointer-events:auto!important}
.ld-edit .band .track{animation-play-state:paused!important}
.ld-edit .hc i{animation-play-state:paused!important}`;

const say=t=>{const m=ui.querySelector('.msg');m.textContent=t;m.style.display=t?'block':'none';clearTimeout(say.t);if(t)say.t=setTimeout(()=>m.style.display='none',3500)};
const target=e=>{const el=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.tagName==='IMG'&&x.dataset.orig);return el||null};
let hov=null;const mark=el=>{if(hov&&hov!==el)hov.classList.remove('ld-over');hov=el;el&&el.classList.add('ld-over')};

const save=async(n,id)=>{const prev=OV[n]||null;last.push([n,prev]);if(id)OV[n]=id;else delete OV[n];apply(document);
  try{id?await db.doc('imgs/'+n).set({a:id,t:Date.now()}):await db.doc('imgs/'+n).delete()}catch(err){say('ما اتحفظش: '+(err.message||err));if(prev)OV[n]=prev;else delete OV[n];apply(document);last.pop()}};

const drop=async e=>{if(!on)return;e.preventDefault();const im=target(e);mark(null);
  const f=[...(e.dataTransfer?.files||[])].find(x=>x.type.startsWith('image/'));
  if(!im){say('حط الصورة فوق التصميم اللي عايز تغيّره');return}if(!f){say('اسحب ملف صورة من جهازك');return}
  const n=im.dataset.orig;say('بيترفع…');
  try{const r=await assets.upload(f);await save(n,r.id);say('اتغيّرت ✓')}catch(err){say('ما اترفعش: '+(err.message||err))}};

const build=()=>{const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  ui=document.createElement('div');ui.className='ld-eb';ui.innerHTML='<button type="button" class="t">✎ تعديل الصور</button><button type="button" class="u" hidden>↶ تراجع</button><span class="msg" role="status"></span>';document.body.appendChild(ui);
  const tb=ui.querySelector('.t'),ub=ui.querySelector('.u');
  tb.onclick=()=>{on=!on;tb.classList.toggle('on',on);ub.hidden=!on;document.documentElement.classList.toggle('ld-edit',on);tb.textContent=on?'✓ خلّصت':'✎ تعديل الصور';if(on){apply(document);say('اسحب أي صورة من جهازك وحطها فوق التصميم')}};
  ub.onclick=async()=>{const x=last.pop();if(!x){say('مفيش حاجة ترجع لها');return}const [n,prev]=x;await save(n,prev);last.pop();say('رجعت')};
  addEventListener('dragover',e=>{if(!on)return;e.preventDefault();mark(target(e))});
  addEventListener('dragleave',e=>{if(on&&!e.relatedTarget)mark(null)});
  addEventListener('drop',drop)};

(async()=>{if(!window.claude?.use)return;
  db=await claude.use('db');if(!db)return;
  try{db.collection('imgs').onSnapshot(s=>{const o={};s.docs.forEach(d=>{const v=d.data();if(v&&typeof v.a==='string'&&/^[\w-]+$/.test(v.a))o[d.id]=v.a});OV=o;apply(document)})}catch(e){}
  const user=await claude.use('user');if(!user||!(await user.canEdit()))return;
  assets=await claude.use('assets');if(!assets)return;build()})();
})();
