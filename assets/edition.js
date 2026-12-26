'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const menu = $('#menu');
function toggleMenu(open) {
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',event=>{if (!menu.contains(event.target) && !event.target.closest('.navextra summary')) toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){toggleMenu(false);menu.focus()}
});
function filters(selector,action){
 const group=all(selector);
 group.forEach(button=>button.onclick=()=>{
   group.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   action(button);
 });
}
const dialog=$('#detail'), tiles=all('.gallery button');
let currentTile=null;
const clientOf=item=>item.querySelector('span').firstChild.textContent.trim();
function openDetail(kind,title,body,photo){
 dialog.classList.toggle('contact',!photo);

 $('#full').hidden=$('#zoomNav').hidden=!photo;
 if(photo){$('#full').src=photo.src;$('#full').alt=photo.alt}
 $('#kind').textContent=kind;
 $('#topic').textContent=title;
 $('#why').textContent=body;
 if(!dialog.open) dialog.showModal();
}
function openTile(tile){
 currentTile=tile;
 const pic=tile.querySelector('img'),visible=tiles.filter(t=>!t.hidden);
 $('#zoomCount').textContent=(visible.indexOf(tile)+1)+' / '+visible.length;
 openDetail(tile.dataset.credit,tile.dataset.caption,tile.dataset.note,pic);
}
function stepTile(delta){
 const visible=tiles.filter(t=>!t.hidden);
 openTile(visible[(visible.indexOf(currentTile)+delta+visible.length)%visible.length]);
}
for(const item of tiles){
 item.setAttribute('aria-label','View thumbnail — '+clientOf(item)+' · '+item.querySelector('img').alt);
 item.onclick=()=>openTile(item);
}
$('#zoomPrev').onclick=()=>stepTile(-1);
$('#zoomNext').onclick=()=>stepTile(1);
dialog.addEventListener('keydown',e=>{
 if($('#zoomNav').hidden)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  stepTile(e.key==='ArrowLeft'?-1:1);
 }
});

dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const art=$('#thumbnails'),track=$('#thumb-window'),hero=$('.hero');
const mobile=matchMedia('(max-width:740px)'),systemStill=matchMedia('(prefers-reduced-motion:reduce)');
const still={get matches(){return systemStill.matches||document.body.classList.contains('reduced')}};
const pauseBtn=$('#stripPause'),motionBtn=$('#motion');
let center=0,timer,held=false,hovered=false,inView=false;
function schedule(){
 clearTimeout(timer);
 if(!inView||held||hovered||document.hidden||dialog.open||still.matches||track.contains(document.activeElement))return;
 timer=setTimeout(()=>{
   if(performance.now()<gestureUntil){schedule();return}
   displayArt(center+1);
 },3850);
}
function updateMotion(){
 const off=held||still.matches;
 art.classList.toggle('held',off);
 pauseBtn.hidden=still.matches;
 pauseBtn.classList.toggle('off',off);
 pauseBtn.setAttribute('aria-label',off?'Play slideshow':'Pause slideshow');
 motionBtn.setAttribute('aria-pressed',String(still.matches));
 schedule();
}
pauseBtn.onclick=()=>{held=!held;updateMotion()};
motionBtn.onclick=()=>{document.body.classList.toggle('reduced');updateMotion()};
systemStill.addEventListener('change',updateMotion);
track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;schedule()}});
track.addEventListener('pointerleave',()=>{hovered=false;schedule()});
art.addEventListener('focusin',schedule);
art.addEventListener('focusout',()=>requestAnimationFrame(schedule));
dialog.addEventListener('close',schedule);
document.addEventListener('visibilitychange',schedule);
function wall(section,images){
 const target=section.querySelector('.print'),fragment=document.createDocumentFragment();
 const unique=Array.from(new Set(images.map(i=>i.getAttribute('src'))));
 for(let i=0;i<8;i++){
   const row=document.createElement('div');
   row.className='ribbon';
   row.style.setProperty('--period',(61+i%3*9)+'s');
   row.style.setProperty('--delay',(-12-i*13)+'s');
   for(let j=0;j<16;j++){
     const img=new Image(640,360);
     img.alt='';img.decoding='async';img.fetchPriority='low';
     if(section!==hero)img.loading='lazy';
     img.src=unique[(j%8+3*i)%unique.length];
     row.append(img);
   }
   fragment.append(row);
 }
 target.replaceChildren(fragment);
 target.classList.add('moving');
}
wall(hero,all('.hero .print img'));
const observer=new IntersectionObserver(changes=>{
 for(const e of changes){
  e.target.classList.toggle('sleep',!e.isIntersecting);
  if(e.target===art){
   if(e.isIntersecting&&!art.querySelector('.ribbon'))wall(art,all('.sample img:not(.priorCover)'));
   inView=e.intersectionRatio>=.21;
   schedule();
  }
 }
},{threshold:[0,.21]});
observer.observe(hero);observer.observe(art);updateMotion();
const swipeZones=new WeakMap();
let gestureUntil=0;
function addSwipe(el,callback){
 if(swipeZones.has(el)){swipeZones.get(el).push(callback);return}
 const actions=[callback];swipeZones.set(el,actions);
 let start=null,blockClick=0,raf=0,amount=0;
 const opt={passive:true},reset=()=>{
  cancelAnimationFrame(raf);raf=0;
  if(amount){el.style.transition='translate 230ms cubic-bezier(.18,.82,.3,1)';el.style.translate='0px';amount=0}
  if(start?.axis==='x')blockClick=performance.now()+370;
  start=null
 };
 const bounce=x=>{
  if(still.matches)return;
  amount=Math.tanh(x/132)*Math.min(66,innerWidth*.145);
  if(!raf)raf=requestAnimationFrame(()=>{
   raf=0;el.style.transition='none';el.style.translate=amount.toFixed(2)+'px'
  })
 };
 const axis=(dx,dy)=>{
  if(Math.abs(dx)+Math.abs(dy)<8)return '';
  if(Math.abs(dy)>=Math.abs(dx)*.91)return 'y';
  if(Math.abs(dx)>=Math.abs(dy)*1.18)return 'x';
  return ''
 };
 const locked=()=>window.visualViewport?.scale>1.02;
 el.addEventListener('touchstart',e=>{
  reset();
  if(e.touches.length!==1||locked()||e.target.closest('video[controls],input,textarea,select'))return;
  const t=e.touches[0];blockClick=0;
  start={id:t.identifier,x:t.clientX,y:t.clientY,at:performance.now(),axis:''};
  gestureUntil=start.at+1300
 },opt);
 el.addEventListener('touchmove',e=>{
  if(!start)return;
  if(e.touches.length!==1||locked()){reset();return}
  const t=e.touches[0],x=t.clientX-start.x,y=t.clientY-start.y;
  if(!start.axis)start.axis=axis(x,y);
  if(start.axis==='y'){reset();return}
  if(start.axis==='x'){gestureUntil=performance.now()+950;bounce(x)}
 },opt);
 el.addEventListener('touchend',e=>{
  if(!start)return;
  const p=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
  if(!p||locked()||e.touches.length){reset();return}
  const dx=start.x-p.clientX,dy=start.y-p.clientY;
  const fast=Math.abs(dx)/Math.max(35,performance.now()-start.at)>.38;
  if(!start.axis)start.axis=axis(dx,dy);
  const commit=start.axis==='x'&&Math.abs(dx)>(fast?14:Math.min(29,innerWidth*.061))&&Math.abs(dx)>Math.abs(dy)*1.05;
  reset();
  if(commit){gestureUntil=performance.now()+1250;for(const fn of actions)fn(Math.sign(dx))}
 },opt);
 el.addEventListener('touchcancel',reset,opt);
 el.addEventListener('click',e=>{
  if(e.detail&&performance.now()<blockClick){e.stopImmediatePropagation();e.preventDefault()}
 },true)
}
function prepareSlide(frame,items,prop,reach=1){
 const snapshot=el=>{
  const c=getComputedStyle(el);
  return {transform:c.transform,opacity:+c.opacity,zIndex:parseInt(c.zIndex)||0}
 };
 const visible=()=>items.filter(el=>!el.hidden&&Math.abs(Number(el.dataset[prop]))<=reach);
 const live=visible(), before=new Map(),bySlot=new Map();
 if(!live.length||still.matches||document.hidden||!frame.animate)return ()=>{};
 for(const el of live){
  const d=+el.dataset[prop];
  before.set(el,{d,style:snapshot(el)});
  bySlot.set(d,el);
 }
 for(const el of items)if(el._travel){el._travel.cancel();el._travel=null}
 return ()=>{
  const next=visible(),front=next.find(el=>+el.dataset[prop]===0);
  if(!front||front===bySlot.get(0))return;
  const nextStyles=new Map(next.map(el=>[el,snapshot(el)]));
  const normal=Math.abs(before.get(front)?.d)===1&&next.includes(bySlot.get(0))&&next.length===live.length;
  if(!normal&&prop==='slot'){
   for(const el of next){
    const prior=bySlot.get(+el.dataset[prop]);
    if(!prior||prior===el)continue;
    const copy=prior.querySelector('img').cloneNode(false);
    copy.alt='';copy.loading='eager';copy.className='priorCover';el.append(copy);
    const drop=()=>copy.remove();
    el.querySelector('img').decode().catch(()=>{}).then(()=>{
     if(!copy.isConnected)return;
     copy.animate([{opacity:1},{opacity:0}],{duration:480,easing:'ease-in-out'}).finished.then(drop,drop)
    })
   }
   return
  }
  const outer=(style,dir)=>({transform:'translateX('+(dir*36)+'%) '+(style.transform==='none'?'':style.transform)+' scale(.83)',opacity:0,zIndex:0});
  for(const el of new Set([...live,...next])){
   const old=before.get(el),now=nextStyles.get(el);
   const a=old?.d,b=now?+el.dataset[prop]:undefined;
   if(a===b)continue;
   let frames;
   if(!old)frames=[outer(now,Math.sign(b)),now];
   else if(!now)frames=[old.style,outer(old.style,Math.sign(a))];
   else if(a*b<0){
    frames=[old.style,{...outer(old.style,Math.sign(a)),offset:.48},{...outer(now,Math.sign(b)),offset:.52},now]
   }else if(a===0||b===0){
    const dir=Math.sign(a||b);
    // Separate the two faces briefly before exchanging their paint order.
    const side=dir*(prop==='place'?45:48);
    const mid={transform:'translateX('+side+'%) scale(.88) rotateY('+(-dir*8)+'deg)',opacity:1};
    frames=[old.style,{...mid,zIndex:old.style.zIndex,offset:.499},{...mid,zIndex:now.zIndex,offset:.501},now]
   }else frames=[old.style,now];
   const travel=el.animate(frames,{duration:mobile.matches?385:545,easing:'cubic-bezier(.29,.1,.21,1)',id:'slide'});
   el._travel=travel;
   travel.onfinish=()=>{if(el._travel===travel)el._travel=null}
  }
 }
}
function navigateByWheel(el,step,dragMouse=true){
 if(!el)return;
 let sum=0,prev=0,dir=0,release=0,lastSize=0,decaying=0;
 el.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||dialog.open)return;
  const x=Math.abs(e.deltaX),y=Math.abs(e.deltaY);
  if(!e.shiftKey&&x<=y*1.18)return;
  const raw=e.shiftKey&&y>x?e.deltaY:e.deltaX;
  if(!raw)return;
  if(e.cancelable)e.preventDefault();
  const now=performance.now(),gap=now-prev,unit=e.deltaMode===1?18:e.deltaMode===2?360:1;
  const size=Math.abs(raw)*unit,flip=Math.sign(raw)!==dir;
  if(gap>135||flip){sum=0;decaying=0;lastSize=0}
  if(gap>135||flip&&size>15)release=0;
  dir=Math.sign(raw);prev=now;
  decaying=size<lastSize?decaying+1:size>lastSize+1?0:decaying;
  lastSize=size;
  if(now<release||decaying>3&&size<13)return;
  sum+=size;
  if(sum>=(release?65:18)){sum=0;release=now+470;step(dir)}
 },{passive:false});
 if(!dragMouse)return;
 let drag=null,suppress=0;
 el.addEventListener('dragstart',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,y:e.clientY,id:e.pointerId,active:false}
 });
 el.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!(e.buttons&1)){drag=null;return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active&&Math.abs(dx)>10&&Math.abs(dx)>1.4*Math.abs(dy)){
    el.setPointerCapture(e.pointerId);drag.active=true;el.style.cursor='grabbing';
  }
 });
 el.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=drag.x-e.clientX;
  if(drag.active){
   suppress=performance.now()+220;
   if(Math.abs(dx)>32)step(Math.sign(dx))
  }
  el.style.cursor='';drag=null
 });
 el.addEventListener('pointercancel',()=>{drag=null;el.style.cursor=''});
 window.addEventListener('click',e=>{if(e.detail&&el.contains(e.target)&&performance.now()<suppress){e.stopImmediatePropagation();e.preventDefault()}},true)
}
const currentArt=()=>tiles.filter(item=>!item.hidden);
function displayArt(index,run=prepareSlide(track,tiles,'slot')){
 const items=currentArt(), n=items.length;
 center=(index+n)%n;
 items.forEach((card,i)=>{
   const offset=(i-center+n+Math.floor(n/2))%n-Math.floor(n/2);
   const pos=Math.abs(offset)>1&&n<5?3:offset;
   card.dataset.slot=pos;
   card.inert=Math.abs(pos)>1;
   card.tabIndex=pos===0?0:-1;
   const selected=pos===0;
   const label=clientOf(card)+' · '+card.querySelector('img').alt;
   card.setAttribute('aria-label',(selected?'Enlarge ':'Show ')+label);
   if(selected)card.setAttribute('aria-haspopup','dialog');else card.removeAttribute('aria-haspopup');
 });
 const active=items[center];
 $('#designer').textContent=clientOf(active);
 $('#artTitle').textContent=active.dataset.caption;
 $('#stripCount').textContent=String(center+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
 const description=data[tiles.indexOf(active)];
 $('#creativeEpisodeClient').textContent=description.client;
 $('#creativeEpisodeTitle').textContent=description.title;
 $('#creativeEpisodeSummary').textContent=description.summary;
 $('#creativeEpisodeNotes').replaceChildren(...description.notes.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 run();schedule();
}
for(const item of tiles)item.onclick=()=>{

 const i=currentArt().indexOf(item);
 if(i===center)openTile(item);
 else displayArt(i);
};
$('#stripNext').onclick=()=>displayArt(center+1);
$('#stripPrev').onclick=()=>displayArt(center-1);
filters('[data-designer]',button=>{
 const run=prepareSlide(track,tiles,'slot');
 const key=button.dataset.designer;
 tiles.forEach(item=>item.hidden=key!=='All'&&clientOf(item)!==key);
 displayArt(0,run);
});
art.addEventListener('keydown',event=>{
 if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
 event.preventDefault();
 displayArt(center+(event.key==='ArrowRight'?1:-1));
 if(event.target.closest('.sample'))currentArt()[center].focus({preventScroll:true});
});

for(const [el,step] of [[track,d=>displayArt(center+d)]]){
 addSwipe(el,step);
 navigateByWheel(el,step);
}
addSwipe($('#full'),stepTile);
dialog.addEventListener('close',()=>{
 if(!currentTile)return;
 displayArt(currentArt().indexOf(currentTile));
 currentTile.focus({preventScroll:true});currentTile=null;
});
const followFAQ=()=>{
 const target=document.getElementById(location.hash.slice(1));
 if(target?.matches('details')){target.open=true;target.scrollIntoView({block:'start'})}
};
window.addEventListener('hashchange',followFAQ);
followFAQ();
const data=[
    {client:'Martin · AI systems',title:'AI education concept',summary:'A founder-led explainer visual that turns abstract AI workflow strategy into something immediate and clickable.',notes:['Built as premium packaging for AI/business education.','Designed to make a complex system feel simple at a glance.']},
    {client:'Jordan Guess · The 7 Levels of Claude',title:'Productized AI education',summary:'Context from the Jordan thread: an educational Claude concept packaged like a clear framework, so the promise feels structured instead of vague.',notes:['Thread found: “The 7 Levels of Claude”.','Turns a software/tutorial topic into a ladder-style visual idea.','Good proof for AI educators who need their concepts to feel productized.']},
    {client:'Martin · You’re About To Automate The Wrong Thing',title:'High-concept warning hook',summary:'Context from the episode thread: the angle warns founders that automation can create more mess when the underlying process is wrong.',notes:['Thread found: “You’re About To Automate The Wrong Thing”.','The thumbnail sells the risk before the viewer reads any description.','Good example of turning a business operations lesson into a visual warning.']},
    {client:'Jordan Guess · Save You 20 Hours a Week',title:'Outcome-first promise',summary:'Context from the episode thread: the creative leads with a concrete productivity outcome — saving time — instead of only naming the AI tool.',notes:['Thread found: “Give Me [X] Minutes and I’ll Save You 20 Hours a Week”.','The hook is built around a measurable viewer benefit.','Useful example of packaging an AI workflow as a business result.']},
    {client:'Martin · AI mistakes series',title:'Business + AI pain point',summary:'A problem-first AI thumbnail built around the common founder fear: spending time with AI tools but still not getting useful business leverage.',notes:['The creative direction frames AI as a practical business problem.','Strong contrast between founder presence and simple visual metaphor.','Works as context even without needing the full transcript on-page.']},
    {client:'Jordan Guess · AI/business hook',title:'Big problem framing',summary:'A direct “problem with AI” angle that makes the viewer curious about what they are missing before getting into the actual explanation.',notes:['Uses a broad pain point instead of a niche technical phrase.','Makes the abstract AI problem feel urgent and human.','Good for founders who need a sharper entry point into complex material.']},
    {client:'Martin · founder authority',title:'Founder authority design',summary:'A cleaner expert-framing version from the Martin set, built to feel less gimmicky and more like a credible operator explaining where teams go wrong.',notes:['Less chaotic, more premium/consultative.','Keeps the human expert as the trust anchor.','Useful for showing range inside the same client/topic.']},
    {client:'Jordan Guess · contrarian AI angle',title:'Pattern interrupt thumbnail',summary:'A contrarian AI thumbnail built around the idea that most people are using AI wrong — simple, provocative, and easy to understand fast.',notes:['The value is the pattern interrupt: familiar tool, unexpected critique.','Keeps the message broad enough for a cold viewer.','Shows how Keys Media can package expertise into a clickable argument.']}
  ];

displayArt(0);
const navextra=$('.navextra');
document.addEventListener('click',e=>{if(!navextra.contains(e.target)||e.target.closest('a'))navextra.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')navextra.open=false});
function rail(root,selector,children,tabSelector){
 const parent=$(root),line=parent.querySelector(selector),rows=[...line.querySelectorAll(children)];
 const tabs=tabSelector?[...parent.querySelectorAll(tabSelector)]:[];
 const stride=()=>rows[1].offsetLeft-rows[0].offsetLeft;
 const last=()=>Math.round((line.scrollWidth-line.clientWidth)/stride());
 const go=index=>{line.scrollTo({left:Math.min(index*stride(),line.scrollWidth-line.clientWidth),behavior:still.matches?'instant':'smooth'})};
 parent.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
  const index=Math.round(line.scrollLeft/stride()),dir=+b.dataset.step;
  go(index+dir<0?last():index+dir>last()?0:index+dir)
 });
 tabs.forEach((t,i)=>t.onclick=()=>go(i));
 line.addEventListener('scroll',()=>{
  if(tabs.length)tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===Math.round(line.scrollLeft/stride()))))
 },{passive:true});
 line.tabIndex=0;
 line.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(Math.max(0,Math.min(last(),Math.round(line.scrollLeft/stride())+(e.key==='ArrowLeft'?-1:1))))}
 });
}
rail('.about-strip','.about-track','.about-slide','.about-tabs button');
{
 const shell=$('.proof-shell'),track=$('#proofCarousel'),cards=all('#proofCarousel .film');
 const interval=6000;
 let active=0,visible=false,hover=false,pressed=false,rotation;
 function canRotate(){
  return visible && !hover && !pressed && !still.matches && !document.hidden
    && !document.querySelector('dialog[open]') && !shell.querySelector('details[open], :focus-visible');
 }
 function scheduleResult(){
  clearTimeout(rotation);
  if(canRotate())rotation=setTimeout(()=>{
   if(canRotate())advance(1);
  },interval);
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.5;
  scheduleResult();
 },{threshold:.5}).observe(track);
 track.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse'){hover=true;scheduleResult()}
 });
 track.addEventListener('pointerleave',()=>{hover=false;scheduleResult()});
 shell.addEventListener('pointerdown',()=>{pressed=true;scheduleResult()});
 function releaseResult(){
  if(pressed){pressed=false;scheduleResult()}
 }
 for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,releaseResult);
 for(const type of ['focusin','focusout'])shell.addEventListener(type,()=>queueMicrotask(scheduleResult));
 const expansion=new MutationObserver(scheduleResult);
 for(const el of [...shell.querySelectorAll('details'),...all('dialog')]){
  expansion.observe(el,{attributes:true,attributeFilter:['open']});
 }
 document.addEventListener('visibilitychange',scheduleResult);
 motionBtn.addEventListener('click',scheduleResult);
 systemStill.addEventListener('change',scheduleResult);
 function advance(delta){
  const count=cards.length, half=Math.floor(count/2);
  active=(active+delta+count)%count;
  const moveFocus=track.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  cards.forEach((card,i)=>{
   const slot=(i-active+count+half)%count-half;
   card.dataset.pos=slot;
   card.style.setProperty('--slot',slot);
   if(slot)card.querySelector('details').open=false;
   for(const el of card.querySelectorAll('button, a, summary'))el.tabIndex=slot?-1:0;
   card.setAttribute('aria-hidden',String(!!slot))
  });
  if(moveFocus)cards[active].querySelector('button').focus({preventScroll:true});
  scheduleResult();
 }
 advance(0);
 requestAnimationFrame(()=>requestAnimationFrame(()=>track.classList.add('ready')));
 for(const control of shell.querySelectorAll('[data-step]'))control.onclick=()=>advance(Number(control.dataset.step));
 addSwipe(track,advance);
 navigateByWheel(track,advance);
 track.addEventListener('click',e=>{
  const slot=Number(e.target.closest('.film')?.dataset.pos);
  if(slot){e.preventDefault();e.stopImmediatePropagation();advance(Math.sign(slot))}
 },true);
 shell.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
 })
}

// Scroll the native viewport so focusing or tapping a logo never resets the strip.
{
 const view=$('.logo-marquee'),set=view.querySelector('.logo-set');
 let visible=false,over=false,held=false,frame=0,last=0,offset=0,delay=0;
 function tick(now){
  const width=set.offsetWidth;
  if(!last||now<delay||Math.abs(view.scrollLeft-offset)>1)offset=view.scrollLeft;
  else if(width>0){
   offset=(offset+Math.min(50,now-last)*width/49000)%width;
   view.scrollLeft=offset;
  }
  last=now;
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  if(visible&&!over&&!held&&!still.matches&&!document.hidden&&!view.querySelector(':focus-visible'))frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(view);
 view.addEventListener('pointerenter',e=>{over=e.pointerType==='mouse';sync()});
 view.addEventListener('pointerleave',()=>{over=false;sync()});
 view.addEventListener('pointerdown',()=>{held=true;sync()});
 const release=()=>{if(held){held=false;delay=performance.now()+2200;sync()}};
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,release);
 view.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey)delay=performance.now()+1800},{passive:true});
 for(const event of ['focusin','focusout'])view.addEventListener(event,()=>queueMicrotask(sync));
 document.addEventListener('visibilitychange',sync);
 motionBtn.addEventListener('click',sync);
 systemStill.addEventListener('change',sync)
}

const team=$('.team-auto-slider'),members=all('.team-auto-slide'),faces=all('.team-slider-roster button:not(.team-toggle)'),teamPause=$('.team-toggle');
let member=0,freeze=false,onscreen=false,teamTimer;
function roster(i){
 member=(i+members.length)%members.length;
 members.forEach((card,k)=>{
  card.classList.toggle('active',member===k);
  card.setAttribute('aria-hidden',String(member!==k));
  faces[k].setAttribute('aria-pressed',String(member===k));
 });
 clearTimeout(teamTimer);
 teamPause.hidden=still.matches;
 if(!freeze&&onscreen&&!still.matches&&!document.hidden&&!team.matches(':hover')&&!team.querySelector(':focus-visible'))teamTimer=setTimeout(()=>roster(member+1),5100)
}
faces.forEach((f,i)=>f.onclick=()=>roster(i));
teamPause.onclick=()=>{freeze=!freeze;teamPause.textContent=freeze?'▶':'Ⅱ';teamPause.setAttribute('aria-label',freeze?'Play team slideshow':'Pause team slideshow');roster(member)};
new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;roster(member)}).observe(team);
for(const type of ['pointerenter','pointerleave','focusin','focusout'])team.addEventListener(type,()=>requestAnimationFrame(()=>roster(member)));
document.addEventListener('visibilitychange',()=>roster(member));
motionBtn.addEventListener('click',()=>roster(member));systemStill.addEventListener('change',()=>roster(member));
addSwipe(team,d=>roster(member+d));navigateByWheel(team,d=>roster(member+d));
const movie=$('#movie');
for(const b of all('.playfilm'))b.onclick=()=>{
 const frame=document.createElement('iframe');
 frame.src='https://www.youtube-nocookie.com/embed/'+b.dataset.video+'?autoplay=1&playsinline=1&rel=0&start='+b.dataset.at;
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.title=b.getAttribute('aria-label');frame.referrerPolicy='strict-origin-when-cross-origin';
 movie.querySelector('.screen').replaceChildren(frame);
 movie.querySelector('a').href=b.closest('article').querySelector('h3 a').href;
 movie.showModal()
};
movie.addEventListener('close',()=>movie.querySelector('.screen').replaceChildren());
movie.onclick=e=>{if(e.target===movie)movie.close()};
const lineAbout=$('.about-track'),stepsAbout=all('.about-slide');
function fitAbout(){
 if(!mobile.matches){lineAbout.style.height='';return}
 const width=stepsAbout[1].offsetLeft-stepsAbout[0].offsetLeft;
 const i=Math.round(lineAbout.scrollLeft/width);
 if(stepsAbout[i])lineAbout.style.height=(stepsAbout[i].offsetHeight+3)+'px'
}
lineAbout.addEventListener('scroll',fitAbout,{passive:true});
const sizeObserver=new ResizeObserver(fitAbout);
stepsAbout.forEach(step=>sizeObserver.observe(step));fitAbout();
$('.creative-foot details').addEventListener('toggle',e=>{
 if(e.target.open){held=true;updateMotion()}
});
