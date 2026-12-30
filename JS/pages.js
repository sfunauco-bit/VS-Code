/* Shared by about.html and thank-you.html: menu, motion, light and dark mode, moving sea */
{
const $=id=>document.getElementById(id), still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=s=>{const v=Math.sin(s*127.1)*43758.5453;return v-Math.floor(v)};
/* Menu */
const nav=$('nav'), menu=$('menu'), shut=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>shut(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))shut(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')shut(false)});

/* Sea made of waveform bars */
const cv=$('sea'), cx=cv.getContext('2d'); let W=0,H=0,run=0;
const night=()=>document.documentElement.dataset.mode==='dark';
const dusk=[['#2b659b','#17385f'],['#4DA3FF','#1f5c97'],['#1b3d66','#0b1a30']];
const layers=[[['#c3dce6','#8fbad0'],.08,.11,.0052,.00010,0],[['#5b9abf','#2a6c9a'],.32,.10,.0066,-.00013,2],[['#1b4c72','#0d2b45'],.56,.08,.0080,.00016,4]];
const draw=t=>{cx.clearRect(0,0,W,H);const dk=night();let n=0;
  for(const [day,top,amp,k,sp,ph] of layers){const c=dk?dusk[n]:day;n++;const g=cx.createLinearGradient(0,H*top,0,H*.95);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);cx.fillStyle=g;cx.beginPath();
    for(let x=0,i=0;x<W+9;x+=9,i++){
      const swell=Math.sin(x*k+t*sp*2+ph)*.62+Math.sin(x*k*2.3-t*sp*1.4+ph)*.38;
      const y=H*(top+amp*(1-swell)*.9+.09*rnd(i+ph*31)*(1+.18*Math.sin(t*.0009+i)));
      cx.roundRect(x,y,6,H-y+6,3)}
    cx.fill()}
  cx.fillStyle=dk?'#0b1a30':'#0d2b45';cx.fillRect(0,H-5,W,5)};
let clk=0,last=0;
const loop=t=>{if(!run)return;const phone=W<700;if(t-last>=(phone?32:0)){clk+=Math.min(t-last,60)*(phone?.55:.85);last=t;draw(clk)}requestAnimationFrame(loop)};
const seaRo=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);draw(clk)});seaRo.observe(cv);
if(!still){const seaIo=new IntersectionObserver(([e])=>{const on=e.isIntersecting;if(on&&!run){run=1;requestAnimationFrame(loop)}else if(!on)run=0});seaIo.observe(cv)}

/* Motion */
const ease='cubic-bezier(.22,1,.36,1)', make=(tag,name)=>{const e=document.createElement(tag);e.className=name;e.setAttribute('aria-hidden','true');return e};
document.addEventListener('touchstart',()=>{},{passive:true}); /* lets iPhones show the pressed state */
/* Fine lines along each section edge */
document.querySelectorAll('.edge').forEach(e=>e.insertAdjacentHTML('afterbegin','<svg class="crest" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 30C50 42 30 52 210 28C390 4 610 6 820 28C1030 50 1230 58 1440 18"/><path pathLength="1" d="M0 50C50 62 40 70 220 46C400 18 640 18 840 44C1040 70 1240 78 1440 36"/></svg>'));
/* Splits a headline into the lines it already has, slides them up, then puts the plain text back */
const unmask=(e,wait=0)=>{const text=e.textContent;e.replaceChildren(...text.split(' ').flatMap((w,i)=>{const s=document.createElement('span');s.textContent=w;return i?[' ',s]:[s]}));
  const lines=[];let y=null;[...e.children].forEach(w=>{if(y===null||w.offsetTop>y+4){lines.push([]);y=w.offsetTop}lines.at(-1).push(w.textContent)});
  e.replaceChildren(...lines.flatMap((l,i)=>{const o=document.createElement('span'),n=document.createElement('span');o.className='ln';n.textContent=l.join(' ');o.append(n);return i?[' ',o]:[o]}));
  const runs=[...e.querySelectorAll('.ln>span')].map((n,i)=>n.animate([{transform:'translateY(118%)',opacity:.2},{transform:'none',opacity:1}],{duration:900,delay:wait+i*85,easing:ease,fill:'backwards'}).finished);
  Promise.allSettled(runs).then(()=>{e.textContent=text})};
const inPage=[...nav.querySelectorAll('a[href^="#"]')], areas=inPage.map(a=>document.querySelector(a.getAttribute('href')));
/* The line under the menu */
const spy=make('i','spy');nav.append(spy);let onNow=nav.querySelector('[aria-current]');
const glide=()=>{if(!onNow){spy.style.opacity=0;return}const fresh=!+spy.style.opacity;if(fresh)spy.style.transition='opacity .3s ease-out';spy.style.transform=`translateX(${onNow.offsetLeft}px) scaleX(${onNow.offsetWidth/100})`;if(fresh){spy.offsetWidth;spy.style.transition=''}spy.style.opacity=1};
const navRo=new ResizeObserver(glide);navRo.observe(nav);document.fonts?.ready.then(glide);
if('IntersectionObserver' in window){
  if(areas.length){const mid=new Set(), here=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?mid.add(e.target):mid.delete(e.target));
      const i=areas.findIndex(a=>mid.has(a));if(i<0&&scrollY>innerHeight)return;
      onNow=inPage[i];inPage.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');areas[k].classList.toggle('here',k===i)});glide()},{rootMargin:'-45% 0px -54% 0px'});
    areas.forEach(a=>here.observe(a))}
  if(!still){
    /* Playhead for browsers without scroll timelines */
    if(!CSS.supports('animation-timeline','scroll()')){const bar=document.querySelector('.playhead');let due=0;const move=()=>{due=0;bar.style.transform=`scaleX(${Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))})`};addEventListener('scroll',()=>{due||=requestAnimationFrame(move)},{passive:true});move()}
    const below=q=>[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().top>innerHeight*.92);
    const heads=new Set(below('.mixtop h2,.adhead h2,.ftop h2,.why h2,.why .lead:not(.lead~.lead),.con h2,.saying blockquote,.points h2'));
    const lines=[...document.querySelectorAll('.idx,.crest')];
    const items=[...heads,...below('.mixtop .lead,.get>div,.work>div,.how>h3,.how li,.how .acts,.adhead .lead,.window,.adlist>div,#ads .wrap>.acts,.ftop .sub,.ftop .lead,.ftop .arrows,.row,.fl,#fb-flute,#flute .wrap>.acts,#morph,.why .lead~.lead,.why .acts,.me,.con .lead,.mail,.book,#form,.points li,.points .acts')];
    items.forEach(e=>e.classList.add('pre'));lines.forEach(e=>e.classList.add('undrawn'));
    /* The huge top margin counts everything above the screen as seen, so nothing hides or replays on the way back up */
    const seen=new IntersectionObserver(es=>{const now=es.filter(e=>e.isIntersecting);let i=0;
      now.forEach(({target:e,boundingClientRect:q})=>{seen.unobserve(e);e.classList.remove('pre','undrawn');
        if(q.bottom<=0||lines.includes(e))return;
        if(heads.has(e))unmask(e);
        else e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:650,delay:60+Math.min(i++,5)*70,easing:ease,fill:'backwards'})})},{rootMargin:'100000px 0px -7% 0px'});
    [...lines,...items].forEach(e=>seen.observe(e));
    addEventListener('beforeprint',()=>[...lines,...items].forEach(e=>e.classList.remove('pre','undrawn')));
    /* Ambient movement runs only while its section is on screen */
    const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('go',e.isIntersecting)));
    document.querySelectorAll('.hero,.edge').forEach(e=>near.observe(e));
    const h1=document.querySelector('.hero h1');
    if(h1)Promise.race([document.fonts?.load('600 1em "Josefin Sans"'),new Promise(r=>setTimeout(r,500))]).catch(()=>{}).then(()=>{h1.classList.add('in');unmask(h1,60)})}}
/* Pointer light on cards, only with a real mouse */
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){let card=null,px=0,py=0,due=0;
  const aim=()=>{due=0;if(!card)return;const g=card.lastElementChild,b=g.getBoundingClientRect();g.style.setProperty('--x',px-b.left+'px');g.style.setProperty('--y',py-b.top+'px')};
  document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;px=e.clientX;py=e.clientY;
    const c=e.target.closest?.('.get>div,.adlist>div,.fl,.fb,.shelf button,.points li');
    if(c!==card){card?.classList.remove('lit');card=c;if(c){if(!c.lastElementChild.classList.contains('glow')){if(getComputedStyle(c).position==='static')c.style.position='relative';c.style.isolation='isolate';c.append(make('i',c.matches('.get>div,.adlist>div')?'glow open':'glow'))}aim();c.classList.add('lit')}}
    if(card)due||=requestAnimationFrame(aim)},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{card?.classList.remove('lit');card=null})}

/* Light and dark mode */
const root=document.documentElement, modeBtn=$('mode');
const label=()=>{modeBtn.setAttribute('aria-label',night()?'Switch to light mode':'Switch to dark mode');modeBtn.title=modeBtn.getAttribute('aria-label');document.querySelector('meta[name=theme-color]').content=night()?'#0b1a30':'#fcf5e8'};
const setMode=m=>{const go=()=>{root.dataset.mode=m;label();draw(clk)};if(document.startViewTransition&&!still)document.startViewTransition(go);else{if(!still){root.classList.add('fade');setTimeout(()=>root.classList.remove('fade'),450)}go()}};
modeBtn.onclick=()=>{const m=night()?'light':'dark';try{localStorage.setItem('sf-mode',m)}catch{}setMode(m)};
label();

}
