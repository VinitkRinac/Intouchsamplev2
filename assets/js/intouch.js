(function(){
/* ===== CONFIGURE BEFORE PUBLISHING ===== */
const CONFIG={
  stats:[ {v:0,s:''}, {v:0,s:''}, {v:0,s:''} ],   // produce tonnes / cold storages / capacity (0 = hide)
  gameUrl:'',                                      // hosted Beat the Cold Chain URL ('' = hide the block)
  images:{ leader:'', soji:'', fruit:'', multi:'', pharma:'', ams:'' }  // image URLs ('' = keep placeholder)
};

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* progress bar + scrollspy */
const bar=$('#ritBar'), links=$$('.rit-nav .links a'), secs=links.map(a=>$(a.getAttribute('href')));
addEventListener('scroll',()=>{
  const h=document.documentElement; bar.style.width=(scrollY/(h.scrollHeight-innerHeight)*100)+'%';
  let cur=-1; secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)cur=i});
  links.forEach((a,i)=>a.classList.toggle('on',i===cur));
},{passive:true});

/* config: images, stats, game link */
$$('[data-img]').forEach(el=>{const u=CONFIG.images[el.dataset.img];if(u){el.innerHTML='';const i=new Image();i.src=u;i.alt='';i.loading='lazy';i.style.cssText='width:100%;height:100%;object-fit:cover;display:block';el.style.padding='0';el.style.overflow='hidden';el.appendChild(i)}});
$$('.rit-stat strong').forEach((n,i)=>{const c=CONFIG.stats[i]||{};if(c.v){n.dataset.count=c.v;n.dataset.suffix=c.s||''}else n.closest('.rit-stat').hidden=true});
if(!CONFIG.stats.some(c=>c&&c.v))$('.rit-stats').hidden=true;
if(CONFIG.gameUrl){$('#ritFull').href=CONFIG.gameUrl;$('#ritFull').target='_blank';$('#ritFull').rel='noopener'}else $('#ritFullWrap').hidden=true;

/* reveal + counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');
  $$('[data-count]',e.target).forEach(n=>{const t=+n.dataset.count;if(reduce||!t){n.textContent=t.toLocaleString('en-IN');return}
    const s=performance.now();(function f(now){const p=Math.min((now-s)/1400,1);n.textContent=Math.round(t*(1-Math.pow(1-p,3))).toLocaleString('en-IN')+(n.dataset.suffix||'');if(p<1)requestAnimationFrame(f)})(s)});
  io.unobserve(e.target)}}),{threshold:.15});
$$('.rit-rv').forEach(el=>io.observe(el));

/* hero: pendulum bulb + interactive snow */
const hero=$('#ritHero'),cv=$('#ritSnow'),cx=cv.getContext('2d'),bob=$('#ritBob'),lbtn=$('#ritLight');
let W,H,px,L,P=[],theta=.5,omega=0,drag=false,pv=null,bx=0,by=0,pbx=0,pby=0,ptr={x:-999,y:-999,vx:0,vy:0},hint=1,pm=0,moved=0,dpr=1;
/* light / dark mode – lit bulb = light mode, dark bulb = dark mode */
const root=$('#rit'),lit=()=>root.dataset.theme==='light';
function setTheme(t,save){root.dataset.theme=t;lbtn.textContent=t==='light'?'Switch to dark mode':'Switch to light mode';
  if(save){try{localStorage.setItem('rit-theme',t)}catch(e){}}}
let saved=null;try{saved=localStorage.getItem('rit-theme')}catch(e){}
setTheme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
function toggle(){setTheme(lit()?'dark':'light',true);if(reduce)frame(.016)}
function size(){dpr=Math.min(devicePixelRatio||1,2);W=hero.offsetWidth;H=hero.offsetHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
  px=W-Math.max(W*.09,56);L=Math.min(170,H*.32);
  P=Array.from({length:Math.min(120,Math.round(W/9))},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.6+.8,v:Math.random()*.6+.25,vx:0,vy:0,a:Math.random()*6,s:(Math.random()-.5)*.03}))}
size();addEventListener('resize',size);
function flake(p){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);
  if(p.r<1.7){cx.beginPath();cx.arc(0,0,p.r,0,7);cx.fill()}
  else{cx.lineWidth=.9;cx.beginPath();for(let i=0;i<3;i++){const t=i*Math.PI/3;cx.moveTo(Math.cos(t)*p.r*2,Math.sin(t)*p.r*2);cx.lineTo(-Math.cos(t)*p.r*2,-Math.sin(t)*p.r*2)}cx.stroke()}
  cx.restore()}
function frame(dt){
  /* pendulum */
  if(drag){const dx=ptr.x-px,dy=ptr.y,d=Math.hypot(dx,dy)||1,len=Math.min(Math.max(d,L),L+48);bx=px+dx/d*len;by=dy/d*len;
    const nt=Math.atan2(dx,Math.max(dy,1));omega=(nt-theta)/Math.max(dt,.001)*.5+omega*.5;theta=nt}
  else{omega+=(-24*Math.sin(theta)-.55*omega)*dt;theta+=omega*dt;bx=px+L*Math.sin(theta);by=L*Math.cos(theta)}
  const bvx=(bx-pbx)/Math.max(dt,.001),bvy=(by-pby)/Math.max(dt,.001);pbx=bx;pby=by;
  const w=lit();
  /* sky glow follows the bulb */
  cx.clearRect(0,0,W,H);
  const g=cx.createRadialGradient(bx,by+20,4,bx,by+20,w?460:260);
  g.addColorStop(0,w?'rgba(255,205,110,.6)':'rgba(150,200,240,.16)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  /* snow / embers */
  cx.fillStyle=w?'rgba(40,120,190,.75)':'rgba(255,255,255,.88)';cx.strokeStyle=cx.fillStyle;
  P.forEach(p=>{
    for(const [ox,oy,ovx,ovy,R,k] of [[ptr.x,ptr.y,ptr.vx,ptr.vy,120,.05],[bx,by,bvx,bvy,100,.02]]){
      const dx=p.x-ox,dy=p.y-oy,d=Math.hypot(dx,dy);if(d<R){const f=(1-d/R);p.vx+=dx/(d||1)*f*1.4+ovx*k*f;p.vy+=dy/(d||1)*f*1.4+ovy*k*f}}
    p.vx*=.95;p.vy*=.95;p.a+=p.s+p.vx*.02;
    p.x+=p.vx+Math.sin(p.y/45+p.a)*.25;p.y+=p.vy+p.v*(reduce?0:1);
    if(p.y>H+6)p.y=-6;if(p.y<-6)p.y=H+6;if(p.x<-6)p.x=W+6;if(p.x>W+6)p.x=-6;
    flake(p)});
  ptr.vx*=.8;ptr.vy*=.8;
  /* cord + bulb */
  cx.strokeStyle=w?'rgba(11,42,74,.65)':'rgba(255,255,255,.75)';cx.lineWidth=2;cx.beginPath();cx.moveTo(px,0);cx.lineTo(bx,by-18);cx.stroke();
  cx.fillStyle=w?'#ffd36e':'#566f86';cx.shadowColor=w?'rgba(255,190,60,.95)':'rgba(120,170,210,.35)';cx.shadowBlur=w?60:8;
  cx.beginPath();cx.ellipse(bx,by+6,17,22,0,0,7);cx.fill();cx.shadowBlur=0;
  cx.fillStyle='#8aa0b3';cx.fillRect(bx-7,by-20,14,10);
  if(hint>0){cx.fillStyle=(w?'rgba(11,42,74,':'rgba(255,255,255,')+hint*.9+')';cx.font='500 12px Poppins,sans-serif';cx.textAlign='center';cx.fillText('Pull me down',bx,by+46)}
  bob.style.left=bx+'px';bob.style.top=(by+6)+'px'}
let last=performance.now();
(function loop(n){const dt=Math.min((n-last)/1000,.04);last=n;frame(dt);if(!reduce)requestAnimationFrame(loop)})(last);
/* bulb drag */
bob.addEventListener('pointerdown',e=>{drag=true;moved=0;hint=0;bob.setPointerCapture(e.pointerId);const r=hero.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;pm=by});
bob.addEventListener('pointermove',e=>{if(!drag)return;const r=hero.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;moved++});
const rel=()=>{if(!drag)return;drag=false;const stretch=Math.hypot(bx-px,by)-L;if(stretch>24||moved<3){toggle();if(moved<3)omega=3.2}};
bob.addEventListener('pointerup',rel);bob.addEventListener('pointercancel',rel);
/* snow follows hand / cursor */
let lp=null;
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(lp){ptr.vx=x-lp.x;ptr.vy=y-lp.y}lp={x,y};if(!drag){ptr.x=x;ptr.y=y}});
hero.addEventListener('pointerleave',()=>{lp=null;if(!drag){ptr.x=-999;ptr.y=-999}});
hero.addEventListener('pointerdown',e=>{if(e.target===bob)return;const r=hero.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;P.forEach(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<200){const f=1-d/200;p.vx+=(p.x-x)/(d||1)*f*9;p.vy+=(p.y-y)/(d||1)*f*9}})});
lbtn.addEventListener('click',()=>{toggle();omega+=2.5;hint=0});

/* Rinac cursor glow */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce){
  const gl=document.createElement('div');gl.className='rit-glow';gl.setAttribute('aria-hidden','true');$('#rit').appendChild(gl);
  let gx=0,gy=0,tx=0,ty=0,seen=false;
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX;ty=e.clientY;if(!seen){gx=tx;gy=ty;seen=true;gl.style.opacity=1}},{passive:true});
  document.documentElement.addEventListener('mouseleave',()=>{gl.style.opacity=0;seen=false});
  addEventListener('pointerdown',()=>gl.classList.add('press'));addEventListener('pointerup',()=>gl.classList.remove('press'));
  (function glow(){gx+=(tx-gx)*.16;gy+=(ty-gy)*.16;gl.style.transform='translate3d('+gx+'px,'+gy+'px,0)';requestAnimationFrame(glow)})();
}

/* read more */
$('#ritMoreBtn').onclick=e=>{const o=$('#ritMore').classList.toggle('open');e.target.setAttribute('aria-expanded',o);e.target.textContent=o?'Show less':'Read the full message'};

/* panel finder – brand names from rinac.com */
const panels=[
 ['Cold rooms & freezers','PUF / PIR panels','Insulated panels for chillers, freezers and modular cold rooms such as PreServa, LiteCold and MRW.',['Cold storage','Pharma','Dairy']],
 ['Data centres & high-tech','R-Wool stonewool panels','Fire-safe stonewool insulation for data centres, semiconductor, battery and EV plants, renewable energy, aerospace and defence.',['Fire safety','Data centres','Semiconductor']],
 ['Roofs','InstaRoof 30 / 50 mm','Insulated roofing panels for cooler interiors, lower heat load and faster installation.',['Warehouses','Factories','Cattle sheds']],
 ['Walls & partitions','InstaWall 50 mm','Wall and partition panels for quick, clean modular builds.',['Offices','Cleanrooms','Food plants']],
 ['Ceilings','InstaCeil 30 mm','Ceiling panels for hygienic, insulated interiors.',['Cleanrooms','Pharma','Retail']]
];
const tabs=$('#ritTabs'),pane=$('#ritPane');
panels.forEach((p,i)=>{const b=document.createElement('button');b.className='rit-tab';b.role='tab';b.textContent=p[0];b.onclick=()=>show(i);tabs.appendChild(b)});
function show(i){const p=panels[i];$$('.rit-tab').forEach((t,j)=>t.setAttribute('aria-selected',i===j));
  pane.innerHTML='<h3>'+p[1]+'</h3>'+p[3].map(t=>'<span class="rit-tag">'+t+'</span>').join('')+'<p>'+p[2]+'</p><p class="rit-who">Not sure? <a href="https://rinac.com/contact" style="color:var(--rit-blue);text-decoration:underline">Talk to a Rinac engineer</a>.</p>'}
show(0);

/* project filter */
$('#ritFilters').addEventListener('click',e=>{const b=e.target.closest('.rit-f');if(!b)return;
  $$('.rit-f').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.rit-card').forEach(c=>c.hidden=!(b.dataset.f==='all'||c.dataset.t===b.dataset.f))});

/* mini game */
const steps=[
 ['Farm','Mangoes are harvested at noon in the heat. What next?',[['Pre-cool within hours',1],['Leave in the sun to dry',0],['Stack in an open shed',0]]],
 ['Storage','The produce reaches the store. How do you hold it?',[['Right temperature and humidity chamber',1],['Any room that is cool enough',0],['Mix with unrelated goods',0]]],
 ['Transport','Time to ship to the city. Which vehicle?',[['Refrigerated truck',1],['Open truck at night',0],['Wait for a full load',0]]],
 ['Retail','It reaches FreshMart. How is it displayed?',[['Chilled display unit',1],['On the shop floor',0],['Back-room stack',0]]]];
const G=$('#ritGame');let gi=0,fresh=100;
function game(){
  if(gi>=steps.length){G.innerHTML='<h3 style="font-size:1.5rem">'+(fresh>=100?'Perfectly fresh!':fresh>=60?'Good, but you lost some freshness.':'Spoiled. Try again.')+'</h3><div class="rit-meter"><i style="width:'+fresh+'%"></i></div><p>Freshness at shelf: '+fresh+'%</p><p style="margin-top:16px"><button class="rit-btn" id="ritAgain">Play again</button></p>';$('#ritAgain').onclick=()=>{gi=0;fresh=100;game()};return}
  const s=steps[gi];
  G.innerHTML='<div class="rit-stage">Stage '+(gi+1)+' of '+steps.length+': '+s[0]+'</div><div class="rit-meter"><i style="width:'+fresh+'%;'+(fresh<60?'background:#e57373':'')+'"></i></div><div class="rit-stage">Freshness '+fresh+'%</div><h3 style="font-size:1.35rem;margin-top:14px">'+s[1]+'</h3><div class="rit-opts"></div><p class="rit-fb" aria-live="polite"></p>';
  const box=$('.rit-opts',G);
  s[2].slice().sort(()=>Math.random()-.5).forEach(o=>{const b=document.createElement('button');b.className='rit-opt';b.textContent=o[0];
    b.onclick=()=>{$$('.rit-opt',G).forEach(x=>x.disabled=true);b.classList.add(o[1]?'good':'bad');if(!o[1])fresh-=25;
      $('.rit-fb',G).textContent=o[1]?'Right call. Freshness holds.':'That costs freshness: −25%.';
      setTimeout(()=>{gi++;game()},1100)};box.appendChild(b)})}
game();

/* quiz */
const qs=[
 ['Which body has Dr. Soji Abraham been appointed to chair?',['CII National Cold Chain Task Force','FSSAI Review Board','Export Council of India'],0],
 ['How long did the Karnataka pharmaceutical warehouse take to design, build and qualify?',['Six months','Eighteen months','Three years'],0],
 ['Which new panel was added for data centres and semiconductor facilities?',['R-Wool stonewool panels','InstaCeil','CoolTop'],0]];
const Q=$('#ritQuiz');let qi=0,sc=0;
function quiz(){
  if(qi>=qs.length){Q.innerHTML='<div class="rit-q"><h3 style="font-size:1.4rem">You scored '+sc+' / '+qs.length+'</h3><p class="rit-lead" style="margin:6px 0 16px">'+(sc===3?'Fully in touch.':'Skim the issue and try again.')+'</p><button class="rit-btn" id="ritQa">Retake quiz</button></div>';$('#ritQa').onclick=()=>{qi=0;sc=0;quiz()};return}
  const q=qs[qi];Q.innerHTML='<div class="rit-q"><div class="rit-dots">'+qs.map((_,i)=>'<i class="'+(i<=qi?'on':'')+'"></i>').join('')+'</div><h3 style="font-size:1.2rem">'+q[0]+'</h3></div>';
  const box=$('.rit-q',Q);q[1].map((t,i)=>[t,i]).sort(()=>Math.random()-.5).forEach(([t,i])=>{const b=document.createElement('button');b.className='rit-opt';b.textContent=t;
    b.onclick=()=>{$$('.rit-opt',box).forEach(x=>x.disabled=true);const ok=i===q[2];if(ok)sc++;b.classList.add(ok?'good':'bad');if(!ok)$$('.rit-opt',box).find(x=>x.textContent===q[1][q[2]]).classList.add('good');setTimeout(()=>{qi++;quiz()},1200)};box.appendChild(b)})}
quiz();

/* locations */
['Bengaluru (head office)','Chandigarh / Zirakpur','Delhi','Lucknow','Ahmedabad','Mumbai','Pune','Indore','Hyderabad','Vijayawada','Chennai','Kochi','Kolkata','Balasore'].forEach((c,i)=>{const s=document.createElement('span');s.textContent=c;if(!i)s.className='hq';$('#ritLocs').appendChild(s)});
})();
