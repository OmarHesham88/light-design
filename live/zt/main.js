import {logo,BOX1} from './logo.js';import {PRODUCTS,SETS,WA} from './shop.js';import {world} from './world.js';import {pour} from './pour.js';
const $=i=>document.getElementById(i),B=document.body,still=matchMedia('(prefers-reduced-motion:reduce)').matches,E='<svg viewBox="0 0 14 14"><path d="M1 7h12M7 1v12"/></svg>';
$('home').innerHTML=`<svg viewBox="${BOX1}" aria-hidden="true">${logo('#b7d64a',false)}</svg>`;
let cart={};try{cart=JSON.parse(localStorage.zaatar||'{}')}catch{}
let now=-1,W=null,qty=1,raw=false;const n=PRODUCTS.length;
const spots=PRODUCTS.map((p,i)=>{const b=document.createElement('button');b.className='spot';b.setAttribute('aria-label',p.name);b.innerHTML=`<i class="g">${E}</i>`;b.onclick=()=>go(i);$('spots').append(b);return b});
const at=p=>W?.portrait?p.P:p.L;
function aim(){if(!W)return;const v=W.view();
 W.to.raw=raw?1:0;if(now<0){W.look(.5,W.portrait?.47:.53,1);W.to.title=1;return}
 const p=PRODUCTS[now],[x,a,b]=at(p),[y,z]=raw?p.in[W.portrait?1:0]:[(a+b)/2,W.portrait?2.1:1.95];
 const right=!W.portrait&&x>.65;B.classList.toggle('flip',right);W.look(x+(W.portrait?0:right?-.17:.17)*v[0]/z,y+(W.portrait?.17:0)*v[1]/z,z);W.to.title=.0}
function go(i){now=i;if(i<0)raw=false;B.classList.toggle('in',i>=0);if(i>=0){const p=PRODUCTS[i];$('card').querySelector('h2').textContent=p.name;$('card').querySelector('p').textContent=raw?p.inside:p.line;$('pack').setAttribute('aria-pressed',!raw);$('inside').setAttribute('aria-pressed',raw);qty=1;step(0);
  $('prev').lastElementChild.textContent=PRODUCTS[(i+n-1)%n].name;$('next').firstElementChild.textContent=PRODUCTS[(i+1)%n].name}aim()}
function step(d){qty=Math.min(20,Math.max(1,qty+d));$('qty').textContent=qty;$('less').disabled=qty===1;$('add').textContent='ضيف للصندوق'}
$('less').onclick=()=>step(-1);$('plus').onclick=()=>step(1);
$('prev').onclick=()=>go((now+n-1)%n);$('next').onclick=()=>go((now+1)%n);
$('pack').onclick=()=>{raw=false;go(now)};$('inside').onclick=()=>{raw=true;go(now)};$('go').onclick=()=>go(2);$('home').onclick=()=>{go(-1);scrollTo({top:0})};document.querySelectorAll('[href="#box"]').forEach(a=>a.onclick=e=>{e.preventDefault();$('box').scrollIntoView()});
const MINUS='<svg viewBox="0 0 14 14"><path d="M1 7h12"/></svg>',name=id=>PRODUCTS.find(p=>p.id===id).name;
function put(id,n){const was=cart[id]||0;cart[id]=Math.max(0,Math.min(20,n));paint();if(cart[id]>was){$('open').classList.remove('hop');void $('open').offsetWidth;$('open').classList.add('hop')}}
$('add').onclick=()=>{const p=PRODUCTS[now];put(p.id,(cart[p.id]||0)+qty);$('add').textContent='اتضاف لصندوقك'};
// the islands, the sets and the list in the box all show the same counts
const stepper=id=>`<div class="q" ${cart[id]?'':'hidden'}><button data-less="${id}" aria-label="قلّل ${name(id)}">${MINUS}</button><output>${cart[id]||0}</output><button data-add="${id}" aria-label="زوّد ${name(id)}">${E}</button></div>`;
$('isles').innerHTML=['honey','oil','seed','herbs','soap'].map(id=>{const p=PRODUCTS.find(p=>p.id===id);return `<article class="isle"><button class="pic" data-see="${id}" aria-label="شوف ${p.name} من قريب"><img src="img/isle-${id}.webp" width="900" height="1080" alt="" loading="lazy"></button><h3>${p.name}</h3><p>${p.line}</p><div class="buy" data-buy="${id}"></div></article>`}).join('');
document.querySelector('#sets .grid').innerHTML=SETS.map((s,i)=>`<article class="set"><div class="pic"><img src="img/${s.img}.webp" alt="" loading="lazy"></div><h3>${s.name}</h3><p>${s.line}</p><div class="buy"><button class="btn" data-set="${i}">${s.add}</button></div></article>`).join('');
$('scene').innerHTML=['box','in-oil','in-honey','in-herbs','in-seed','in-soap'].map(k=>`<img src="img/${k}.webp" ${k==='box'?'':`data-in="${k.slice(3)}"`} alt="" loading="lazy">`).join('');
$('list').innerHTML=PRODUCTS.map(p=>`<li><b>${p.name}</b><button data-less="${p.id}" aria-label="قلّل ${p.name}">${MINUS}</button><output></output><button data-add="${p.id}" aria-label="زوّد ${p.name}">${E}</button></li>`).join('');
function paint(){try{localStorage.zaatar=JSON.stringify(cart)}catch{}
 const total=PRODUCTS.reduce((a,p)=>a+(cart[p.id]||0),0);$('num').textContent=total;$('none').hidden=total>0;$('f').hidden=!total;
 PRODUCTS.forEach((p,i)=>{const k=cart[p.id]||0,li=$('list').children[i];li.querySelector('output').textContent=k;li.querySelector('[data-less]').disabled=!k;
  $('scene').querySelector(`[data-in=${p.id}]`).classList.toggle('on',k>0);
  const b=document.querySelector(`[data-buy=${p.id}]`),had=b.contains(document.activeElement);b.innerHTML=k?stepper(p.id):`<button class="btn" data-add="${p.id}" aria-label="ضيف ${p.name}">ضيف للصندوق</button>`;if(had)b.querySelector('[data-add]').focus({preventScroll:true})})}
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-less],[data-set],[data-see]');if(!t)return;const d=t.dataset;
 if(d.add)put(d.add,(cart[d.add]||0)+1);
 if(d.less)put(d.less,(cart[d.less]||0)-1);
 if(d.set){const s=SETS[d.set];for(const id of s.ids)put(id,(cart[id]||0)+1);t.textContent='اتضافوا لصندوقك';setTimeout(()=>t.textContent=s.add,1800)}
 if(d.see){scrollTo({top:0,behavior:'instant'});raw=true;go(PRODUCTS.findIndex(p=>p.id===d.see))}});
// a plain link, because the viewer blocks window.open; an incomplete form stops the click
const F=[...$('f').querySelectorAll('input')],val=k=>$('f').elements[k].value.trim();
try{F.forEach(i=>i.value=localStorage['zaatar-'+i.name]||'')}catch{}
function send(e){let bad;for(const i of F){const no=!i.value.trim();i.nextElementSibling.hidden=!no;i.setAttribute('aria-invalid',no);if(no)bad??=i}if(bad){e.preventDefault();return bad.focus()}
 $('wa').href=`https://wa.me/${WA}?text=${encodeURIComponent(`أهلًا زعتر، ده طلبي:\n${PRODUCTS.filter(p=>cart[p.id]>0).map(p=>`${cart[p.id]} × ${p.name}`).join('\n')}\n\nالاسم: ${val('name')}\nالمدينة: ${val('city')}`)}`}
$('wa').onclick=send;$('f').onsubmit=e=>{e.preventDefault();$('wa').click()};
F.forEach(i=>i.oninput=()=>{i.nextElementSibling.hidden=true;try{localStorage['zaatar-'+i.name]=i.value}catch{}});
// the page scrolls; a sideways swipe or the arrows walk along the rock while a product is open
const walk=d=>{if(now>=0)go((now+d+n)%n)};
let tx,ty;$('top').addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
$('top').addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-tx,y=e.changedTouches[0].clientY-ty;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.4)walk(Math.sign(x))},{passive:true});
addEventListener('keydown',e=>{if(e.target.matches('input')||now<0)return;if(e.key==='Escape')go(-1);if(e.key==='ArrowLeft')walk(1);if(e.key==='ArrowRight')walk(-1)});
// the forest stays behind the page: day at the top, night at the end, asleep while covered
const stem=$('stem');{let g='',N=13;for(let i=1;i<N;i++){const x=1400*i/N,y=75+Math.sin(x/1400*9.4)*34,a=Math.cos(x/1400*9.4)*12;g+=`<g transform="translate(${x} ${y}) rotate(${a+90})"><g data-at="${i/N}">${[-58,58].map(r=>`<path style="stroke:none;fill:#4f7d2a" transform="rotate(${r}) scale(${i%3?.95:1.25})" d="M0 0C-11-12-12-30 0-46C12-30 11-12 0 0Z"/>`).join('')}</g></g>`}
 let d='M0 75';for(let x=20;x<=1400;x+=20)d+=`L${x} ${(75+Math.sin(x/1400*9.4)*34).toFixed(1)}`;stem.innerHTML=`<path pathLength="1" d="${d}"/>${g}`}
const leaves=[...stem.querySelectorAll('[data-at]')];
function scrolled(){const h=innerHeight,e=$('end').getBoundingClientRect(),s=stem.getBoundingClientRect(),p=still?1:Math.max(0,Math.min(1,(h*.92-s.top)/(h*.6)));
 stem.style.setProperty('--p',p);for(const l of leaves)l.classList.toggle('on',p>+l.dataset.at);
 B.classList.toggle('ink',[...document.querySelectorAll('.paper')].some(x=>{const r=x.getBoundingClientRect();return r.top<30&&r.bottom>60}));
 if(scrollY>h*.55&&now>=0)go(-1);B.classList.toggle('mid',scrollY>h*.7&&e.top>h*.3);if(!W)return;W.on=scrollY<h*1.1||e.top<h*1.1;
 const k=Math.max(0,Math.min(1,(h*.75-e.top)/(h*.8)));W.to.night=e.top<h*1.1?k:0;if(W.to.night&&!W.cam.night)W.cam.night=.01;if(now<0)W.look(.5,W.portrait?.47:.53,1+k*(W.portrait?.12:.05))}
addEventListener('scroll',scrolled,{passive:true});
if(!still)addEventListener('pointermove',e=>{if(W&&e.pointerType==='mouse'){W.to.px=(e.clientX/innerWidth-.5)*.022;W.to.py=(e.clientY/innerHeight-.5)*.012}});
const flies=still?[]:[0,1,2].map(i=>{const d=document.createElement('div');d.className='fly';d.style.animationDelay=-i*.13+'s';$('bg').append(d);return{d,i}});
function tick(){const z=W.cam.z,H=W.H();
 spots.forEach((b,i)=>{const [x,a,c,k]=at(PRODUCTS[i]),[X,Y]=W.screen(x-k/2,a),[X2,Y2]=W.screen(x+k/2,c);b.style.cssText=`width:${(X2-X)*innerWidth}px;height:${(Y2-Y)*H}px;transform:translate(${X*innerWidth}px,${Y*H}px)`});
 const t=performance.now()/1000;for(const {d,i} of flies){const k=t*(.16+i*.03)+i*2.1,[x,y]=W.screen(.5+.42*Math.sin(k)+.05*Math.sin(k*5.3),.42+.2*Math.sin(k*1.7+i)+.02*Math.sin(t*5+i));d.style.transform=`translate(${x*innerWidth}px,${y*H}px) rotate(${Math.cos(k)*18}deg) scale(${(.62+i*.2)*z*(Math.cos(k)<0?-1:1)},${(.62+i*.2)*z})`}}
paint();
world($('c'),{still}).then(w=>{W=w;w.tick=tick;go(-1);w.cam.x=w.to.x;w.cam.y=w.to.y;B.classList.add('live');let iw=innerWidth,ih=$('bg').clientHeight;addEventListener('resize',()=>{if(iw===innerWidth&&ih===$('bg').clientHeight)return;iw=innerWidth;ih=$('bg').clientHeight;w.fit().then(aim)});scrolled()}).catch(e=>{console.warn('3D view off:',e.message);B.classList.add('flat');PRODUCTS.forEach((p,i)=>{spots[i].style.cssText=`left:${(p.L[0]-p.L[3]/2)*100}%;top:${p.L[1]*100}%;width:${p.L[3]*100}%;height:${(p.L[2]-p.L[1])*100}%`})});
pour(document.querySelector('#pour canvas'),{still}).catch(e=>console.warn('honey off:',e.message));scrolled();
