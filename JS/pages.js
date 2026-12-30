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
const ease='cubic-bezier(.22,1,.36,1)';
document.addEventListener('touchstart',()=>{},{passive:true}); /* lets iPhones show the pressed state */
if(!still&&'IntersectionObserver' in window){
  const items=[...document.querySelectorAll('.mixtop>*,.get>div,.work>div,.how>h3,.how li,.how .acts,.adhead,.window,.adlist>div,#ads .wrap>.acts,.ftop>*,.row,.fl,#fb-flute,#flute .wrap>.acts,.why>*,.con>div,#form,.saying blockquote,.points h2,.points li,.points .acts')].filter(e=>e.getBoundingClientRect().top>innerHeight*.92);
  items.forEach(e=>e.classList.add('pre'));
  /* The huge top margin counts everything above the screen as seen, so nothing hides or replays on the way back up */
  const seen=new IntersectionObserver(es=>{const now=es.filter(e=>e.isIntersecting);let i=0;
    now.forEach(({target:e,boundingClientRect:q})=>{seen.unobserve(e);e.classList.remove('pre');
      if(q.bottom>0)e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:650,delay:Math.min(i++,5)*70,easing:ease,fill:'backwards'})})},{rootMargin:'100000px 0px -7% 0px'});
  items.forEach(e=>seen.observe(e));
  addEventListener('beforeprint',()=>items.forEach(e=>e.classList.remove('pre')));
  const near=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('go',e.isIntersecting)));
  document.querySelectorAll('.edge').forEach(e=>near.observe(e))}

/* Light and dark mode */
const root=document.documentElement, modeBtn=$('mode');
const label=()=>{modeBtn.setAttribute('aria-label',night()?'Switch to light mode':'Switch to dark mode');modeBtn.title=modeBtn.getAttribute('aria-label');document.querySelector('meta[name=theme-color]').content=night()?'#0b1a30':'#fcf5e8'};
const setMode=m=>{const go=()=>{root.dataset.mode=m;label();draw(clk)};if(document.startViewTransition&&!still)document.startViewTransition(go);else{if(!still){root.classList.add('fade');setTimeout(()=>root.classList.remove('fade'),400)}go()}};
modeBtn.onclick=()=>{const m=night()?'light':'dark';try{localStorage.setItem('sf-mode',m)}catch{}setMode(m)};
label();

}
