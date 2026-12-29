/* Shared by about.html and thank-you.html: menu, light and dark mode, moving sea */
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
const loop=t=>{if(!run)return;draw(t);requestAnimationFrame(loop)};
const seaRo=new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);draw(performance.now())});seaRo.observe(cv);
if(!still){const seaIo=new IntersectionObserver(([e])=>{const on=e.isIntersecting;if(on&&!run){run=1;requestAnimationFrame(loop)}else if(!on)run=0});seaIo.observe(cv)}

/* Light and dark mode */
const root=document.documentElement, modeBtn=$('mode');
const label=()=>{modeBtn.setAttribute('aria-label',night()?'Switch to light mode':'Switch to dark mode');modeBtn.title=modeBtn.getAttribute('aria-label');document.querySelector('meta[name=theme-color]').content=night()?'#0b1a30':'#fcf5e8'};
const setMode=m=>{const go=()=>{root.dataset.mode=m;label();draw(performance.now())};if(document.startViewTransition&&!still)document.startViewTransition(go);else go()};
modeBtn.onclick=()=>{const m=night()?'light':'dark';try{localStorage.setItem('sf-mode',m)}catch{}setMode(m)};
label();

}
