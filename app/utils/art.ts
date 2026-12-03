import { COL, TINTS } from '~/data/site'

let uid = 0
export const PATS=['stripes','dots','waves','half'];
export function hat(c1,c2,pat,c3){
  const id='h'+(uid++), crown='M32 64C30 30 46 16 60 16C74 16 90 30 88 64Z';
  let p='';
  if(pat==='stripes')p=[28,38,48,58].map(y=>`<rect x="20" y="${y}" width="80" height="5" fill="${c3}"/>`).join('');
  if(pat==='dots')p=[[44,30],[60,25],[76,30],[38,46],[54,41],[70,41],[84,46],[46,58],[62,55],[78,58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="${c3}"/>`).join('');
  if(pat==='waves')p=[32,45,58].map(y=>`<path d="M20 ${y}q10 -8 20 0t20 0t20 0t20 0" fill="none" stroke="${c3}" stroke-width="3.5"/>`).join('');
  if(pat==='half')p=`<rect x="20" y="10" width="40" height="60" fill="${c3}"/>`;
  return `<svg viewBox="0 0 120 90" role="img" aria-label="hat"><defs><clipPath id="${id}"><path d="${crown}"/></clipPath></defs><path d="${crown}" fill="${c1}"/><g clip-path="url(#${id})">${p}</g><path d="${crown}" fill="none" stroke="#0d1240" stroke-width="2.5"/><path d="M10 67C30 78 90 78 110 67C110 58 96 58 88 62L32 62C24 58 10 58 10 67Z" fill="${c2}" stroke="#0d1240" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
}
export const palm=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" fill="none" stroke-linecap="round" stroke-width="5"><path d="M0 0Q5 45 -2 90"/>${['M0 0Q-22 -26 -46 -10','M0 0Q-14 -34 -34 -34','M0 0Q0 -40 18 -38','M0 0Q22 -30 44 -12','M0 0Q26 -6 42 16','M0 0Q-26 -4 -42 16'].map(d=>`<path d="${d}"/>`).join('')}</g>`;
export function scene(k,slice){
  const id='g'+(uid++), C=COL;
  const grad=s=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${s.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="400" height="240" fill="url(#${id})"/>`;
  const wave=(y,a,l,c)=>{let p=`M0 ${y}`;for(let x=0;x<400;x+=l)p+=` q${l/4} ${-a} ${l/2} 0 t${l/2} 0`;return `<path d="${p}V240H0Z" fill="${c}"/>`};
  const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  let d='';
  if(k==='sunset')d=grad([[0,C.ultra],[.4,C.violet],[.7,C.pink],[1,C.sky]])+circ(200,130,48,'#fff')+wave(140,3,40,C.turq)+wave(165,4,50,C.blue)+wave(195,5,60,C.ultra);
  if(k==='pool'){d=`<rect width="400" height="240" fill="${C.turq}"/>`;[25,65,105,145,185,225].forEach((y,i)=>d+=`<path d="M0 ${y}q25 -10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#fff" stroke-opacity="${i%2?.55:.85}" stroke-width="3"/>`);for(let i=0;i<14;i++)d+=circ(15+i*28,120,6,i%2?'#fff':C.pink)}
  if(k==='palm')d=grad([[0,C.pink],[1,C.sky]])+circ(280,115,40,'#fff')+wave(170,4,80,C.ultra)+palm(80,70,1.15,C.ultra)+palm(170,105,.8,C.ultra)+palm(330,60,1.25,C.ultra);
  if(k==='waves')d=`<rect width="400" height="240" fill="${C.sky}"/>`+wave(60,8,80,'#fff')+wave(100,9,90,C.turq)+wave(145,10,100,C.blue)+wave(190,10,110,C.ultra);
  if(k==='grid'){d=grad([[0,C.ultra],[.55,C.violet]]).replace('height="240"','height="130"')+`<rect y="130" width="400" height="110" fill="${C.ultra}"/>`+circ(200,115,56,C.pink).replace('/>',' clip-path="inset(0 0 15px 0)"/>')+`<rect y="130" width="400" height="110" fill="${C.ultra}"/>`;[6,18,34,56,86].forEach(y=>d+=`<line x1="0" x2="400" y1="${130+y}" y2="${130+y}" stroke="${C.turq}" stroke-width="2"/>`);for(let i=-6;i<=6;i++)d+=`<line x1="200" y1="130" x2="${200+i*70}" y2="240" stroke="${C.turq}" stroke-width="2"/>`}
  if(k==='neon')d=`<rect width="400" height="240" fill="${C.violet}"/><path d="M50 240V120a60 60 0 0 1 120 0V240Z" fill="${C.pink}"/>`+circ(270,85,42,C.turq)+`<path d="M225 240L295 140L370 240Z" fill="${C.sky}"/><path d="M20 40q30 -30 60 0t60 0t60 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`+circ(110,90,12,C.green);
  if(k==='green')d=grad([[0,C.sky],[.6,C.turq],[1,C.green]])+circ(300,70,32,'#fff')+wave(150,10,120,C.green)+wave(185,8,100,'#fff')+palm(70,60,1.2,C.ultra)+palm(150,95,.8,C.ultra)+wave(215,5,90,C.turq);
  if(k==='pink')d=grad([[0,C.pink],[1,C.violet]])+circ(200,120,50,'#fff')+wave(150,6,60,C.pink)+wave(185,6,70,C.violet)+palm(60,70,1.1,'#fff')+palm(340,60,1.2,'#fff');
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="${slice?'xMidYMid slice':'xMidYMid meet'}" role="img" aria-label="${k}">${d}</svg>`;
}
export function rnd(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
export function randHat(r,pool){const pick=a=>a[Math.floor(r()*a.length)];const c1=pick(pool);let c2=pick(pool);while(c2===c1)c2=pick(pool);let c3=pick(pool);while(c3===c1||c3===c2)c3=pick(pool);return hat(c1,c2,pick(PATS),c3)}
export function hatGrid(seed,pool,n,label){const r=rnd(seed);return `<div class="grid">${Array.from({length:n},(_,i)=>`<figure class="fig"><div class="tile" style="background:${TINTS[i%4]}">${randHat(r,pool)}</div>${label?`<figcaption>${label(i)}</figcaption>`:''}</figure>`).join('')}</div>`}
