/* Route the board: a small PCB routing puzzle.
   Each net joins two pads. Traces on the same layer can't touch. Parts block the top layer only. */
{
const LEVELS=[
{name:'Blink an LED',tip:'Drag from a pad to its twin. The thin line shows which two belong together.',done:'The LED is blinking. Every board starts with this one.',w:8,h:6,
 parts:[['batt',0,1,1,4,'3V'],['res',4,2,1,2,'R1'],['led',6,2,2,2,'']],
 nets:[['3V3',1,1,4,1],['SIG',4,4,6,1],['GND',6,4,1,4]]},
{name:'Distance sensor',tip:'Four wires and one capacitor in the way. Leave room for the outer traces.',done:'The sensor is measuring distance.',w:10,h:7,
 parts:[['chip',0,1,2,4,'ESP32'],['sonar',6,0,4,2,''],['cap',4,4,1,1,'C1']],
 nets:[['5V',2,1,6,2],['TRIG',2,2,7,2],['ECHO',2,3,8,2],['GND',2,4,9,2]]},
{name:'Motor driver',tip:'These wires have to cross. Stop partway, switch layer, and carry on from the end of the trace. That makes a via.',done:'The motor is turning.',two:1,w:9,h:7,
 parts:[['chip',1,0,2,1,'BATTERY'],['chip',5,0,3,1,'ESP32'],['motor',4,2,2,2,''],['chip',1,6,7,1,'MOTOR DRIVER']],
 nets:[['VM',0,0,8,6],['PWM',8,0,0,6],['GND',3,0,6,5],['DIR',4,0,2,5]]},
{name:'Robot brain',tip:'Parts only block the top layer, so the bottom layer can pass underneath them.',done:'Everything is powered. You just routed a robot.',two:1,w:10,h:8,
 parts:[['chip',0,0,2,2,'IMU'],['chip',4,2,2,4,'ESP32'],['oled',7,0,3,2,''],['led',0,7,3,1,''],['chip',7,6,3,2,'SERVOS']],
 nets:[['SDA',3,2,9,2],['SCL',3,3,8,2],['LED',6,2,1,6],['3V3',3,5,0,2],['SV1',6,3,8,5],['SV2',6,4,9,5],['GND',6,5,1,2]]}];
const inside=(L,x,y)=>x>=0&&y>=0&&x<L.w&&y<L.h;
const body=(L,x,y)=>L.parts.some(p=>x>=p[1]&&y>=p[2]&&x<p[1]+p[3]&&y<p[2]+p[4]);
const padAt=(L,x,y)=>L.nets.findIndex(n=>(n[1]===x&&n[2]===y)||(n[3]===x&&n[4]===y));
if(typeof module!=='undefined')module.exports={LEVELS,inside,body,padAt};
else{
const $=i=>document.getElementById(i),svg=$('pcb'),C=40,done=new Set();
let lv=0,L,path,layer,act,cur,won,drag=false;
const mid=v=>v*C+C/2,key=()=>path.every(p=>p.done);
/* can net n put copper on this cell and layer? */
const free=(n,x,y,l)=>{if(!inside(L,x,y))return false;const p=padAt(L,x,y);if(p>=0)return p===n;if(l===0&&body(L,x,y))return false;
  return!path.some((q,i)=>i!==n&&q.c.some(a=>a[0]===x&&a[1]===y&&a[2]===l))};
const say=t=>{$('gsay').textContent=t};
const load=i=>{lv=i;L=LEVELS[i];layer=0;act=-1;won=false;drag=false;cur=[L.nets[0][1],L.nets[0][2]];path=L.nets.map(()=>({c:[],done:false}));say(L.tip);draw()};
const begin=(x,y)=>{if(won)return false;const p=padAt(L,x,y);
  if(p>=0){act=p;path[p]={c:[[x,y,layer]],done:false};return true}
  const n=path.findIndex(q=>{const e=q.c[q.c.length-1];return e&&!q.done&&e[0]===x&&e[1]===y});if(n>=0){act=n;return true}return false};
const step=(x,y)=>{const q=path[act],c=q.c,e=c[c.length-1];if(q.done)return false;
  const back=c.findIndex(a=>a[0]===x&&a[1]===y);if(back>=0){c.length=back+1;layer=c[back][2];return true}
  if(!free(act,x,y,layer))return false;
  if(e[2]!==layer){if(c.length===1)e[2]=layer;else{if(!free(act,e[0],e[1],layer))return false;c.push([e[0],e[1],layer])}}
  c.push([x,y,layer]);
  if(padAt(L,x,y)===act){q.done=true;act=-1;drag=false;if(key())win();else say(`${path.filter(p=>p.done).length} of ${path.length} connected.`)}
  return true};
const toward=(x,y)=>{for(let k=0;k<40&&act>=0;k++){const c=path[act].c,e=c[c.length-1],dx=x-e[0],dy=y-e[1];if(!dx&&!dy)break;
  const a=[e[0]+Math.sign(dx),e[1]],b=[e[0],e[1]+Math.sign(dy)],o=Math.abs(dx)>=Math.abs(dy)?[a,b]:[b,a];
  if(!o.some(([i,j])=>(i!==e[0]||j!==e[1])&&step(i,j)))break}};
const win=()=>{won=true;done.add(lv);const v=stats()[1];say(`${L.done} ${v?`${v} via${v>1?'s':''} used.`:''}`)};
const stats=()=>{let n=0,v=0;path.forEach(q=>q.c.forEach((a,i)=>{const b=q.c[i-1];if(b)(b[0]===a[0]&&b[1]===a[1])?v++:n++}));return[n,v]};
const flip=()=>{if(!L.two||won)return;layer=1-layer;say(layer?'Bottom layer. Parts don’t block you here.':'Top layer.');draw()};

const art=([t,x,y,w,h,s])=>{const X=x*C+3,Y=y*C+3,W=w*C-6,H=h*C-6,cx=X+W/2,cy=Y+H/2,r=Math.min(W,H)/2;
  const tx=(q,f='#f4ecdd')=>q?`<text x="${cx}" y="${cy}" fill="${f}"${H>W?` transform="rotate(-90 ${cx} ${cy})"`:''}>${q}</text>`:'';
  const b=f=>`<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="4" fill="${f}"/>`;
  if(t==='batt')return b('#f08a4b')+tx(s,'#1b0d04');
  if(t==='res')return b('#c98a55')+[.25,.45,.65].map((k,i)=>`<rect x="${X}" y="${Y+H*k}" width="${W}" height="6" fill="${['#4a2c1b','#e8b04e','#0b1415'][i]}"/>`).join('');
  if(t==='led')return b('#0b1415')+`<circle class="glow" cx="${cx}" cy="${cy}" r="${r*1.5}"/><circle class="lamp" cx="${cx}" cy="${cy}" r="${r*.72}"/>`;
  if(t==='cap')return`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b1415"/><circle cx="${cx}" cy="${cy}" r="${r*.7}" fill="#93aaa8"/>`;
  if(t==='motor')return b('#0b1415')+`<circle cx="${cx}" cy="${cy}" r="${r*.86}" fill="#93aaa8"/><g class="spin" style="transform-origin:${cx}px ${cy}px"><rect x="${cx-r*.72}" y="${cy-5}" width="${r*1.44}" height="10" rx="5" fill="#f08a4b"/><rect x="${cx-5}" y="${cy-r*.72}" width="10" height="${r*1.44}" rx="5" fill="#f08a4b"/></g>`;
  if(t==='sonar')return b('#17427f')+[.25,.75].map(k=>`<circle cx="${X+W*k}" cy="${cy}" r="${r*.78}" fill="#93aaa8"/><circle class="ping" cx="${X+W*k}" cy="${cy}" r="${r*.5}" fill="#0b1415"/>`).join('');
  if(t==='oled')return b('#0b1415')+`<text class="hi" x="${cx}" y="${cy}" fill="#58b9e6">HELLO</text>`;
  return b('#0b1415')+tx(s)};
const line=(q,l)=>{let d='',pen=false;q.c.forEach((a,i)=>{const b=q.c[i-1];if(b&&b[2]===l&&a[2]===l){if(!pen)d+=`M${mid(b[0])} ${mid(b[1])}`;d+=`L${mid(a[0])} ${mid(a[1])}`;pen=true}else pen=false});return d&&`<path class="t${l}" d="${d}"/>`};
const draw=()=>{
  svg.setAttribute('viewBox',`-6 -6 ${L.w*C+12} ${L.h*C+12}`);svg.classList.toggle('live',won);svg.classList.toggle('under',layer===1);
  let o=`<rect x="-6" y="-6" width="${L.w*C+12}" height="${L.h*C+12}" rx="12" fill="#0d6a5c"/>`;
  for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)o+=`<circle cx="${mid(x)}" cy="${mid(y)}" r="1.8" fill="#58a497"/>`;
  const bot=path.map(q=>line(q,1)).join(''),parts=`<g class="parts">${L.parts.map(art).join('')}</g>`;
  o+=layer?parts+path.map(q=>line(q,0)).join('')+bot:bot+parts+path.map(q=>line(q,0)).join('');
  path.forEach((q,i)=>{const n=L.nets[i];if(!q.done){const e=q.c[q.c.length-1]||[n[1],n[2]],far=q.c.length&&q.c[0][0]===n[3]&&q.c[0][1]===n[4]?[n[1],n[2]]:[n[3],n[4]];o+=`<path class="rat" d="M${mid(e[0])} ${mid(e[1])}L${mid(far[0])} ${mid(far[1])}"/>`}
    q.c.forEach((a,k)=>{const b=q.c[k-1];if(b&&b[0]===a[0]&&b[1]===a[1])o+=`<circle cx="${mid(a[0])}" cy="${mid(a[1])}" r="10" fill="#e8b04e"/><circle cx="${mid(a[0])}" cy="${mid(a[1])}" r="4.5" fill="#081a1c"/>`});
    const e=q.c[q.c.length-1];if(e&&!q.done&&q.c.length>1)o+=`<circle class="end" cx="${mid(e[0])}" cy="${mid(e[1])}" r="13"/>`});
  L.nets.forEach((n,i)=>[[n[1],n[2]],[n[3],n[4]]].forEach(([x,y])=>{o+=`<rect x="${x*C+1}" y="${y*C+8}" width="38" height="24" rx="12" fill="${path[i].done?'#f4ecdd':'#e8b04e'}"/><text x="${mid(x)}" y="${mid(y)}" fill="#1b0d04">${n[0]}</text>`}));
  o+=`<rect class="cur" x="${cur[0]*C+1}" y="${cur[1]*C+1}" width="38" height="38" rx="6"/>`;
  svg.innerHTML=o;
  $('glv').innerHTML=LEVELS.map((l,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===lv}">${i+1}. ${l.name}${done.has(i)?' ✓':''}</button>`).join('');
  const[n,v]=stats();$('gstat').textContent=`${path.filter(p=>p.done).length}/${path.length} connected, ${Math.round(n*2.54)} mm of copper${L.two?`, ${v} via${v===1?'':'s'}`:''}`;
  $('glay').hidden=!L.two||won;$('glay').textContent=layer?'Layer: bottom':'Layer: top';$('gnext').hidden=!won||lv===LEVELS.length-1;$('gclr').textContent=won?'Play again':'Clear board'};

const cell=e=>{const m=svg.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[Math.max(0,Math.min(L.w-1,Math.floor(p.x/C))),Math.max(0,Math.min(L.h-1,Math.floor(p.y/C)))]};
svg.addEventListener('pointerdown',e=>{if(e.button)return;const c=cell(e);cur=c;drag=begin(...c);if(drag)svg.setPointerCapture(e.pointerId);draw()});
svg.addEventListener('pointermove',e=>{if(!drag)return;const c=cell(e);if(c[0]===cur[0]&&c[1]===cur[1])return;cur=c;toward(...c);draw()});
for(const n of['pointerup','pointercancel'])svg.addEventListener(n,()=>{if(drag){drag=false;act=-1;draw()}});
svg.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(d){e.preventDefault();const x=cur[0]+d[0],y=cur[1]+d[1];if(!inside(L,x,y))return;if(act>=0){const was=L.nets[act][0];if(step(x,y))cur=[x,y];else say(`${was} is blocked there.`)}else{cur=[x,y];const p=padAt(L,x,y);if(p>=0&&!won)say(`Pad ${L.nets[p][0]}.`)}draw()}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(act>=0){act=-1;say('Trace put down.')}else if(begin(...cur))say(`Routing ${L.nets[act][0]}. Use the arrow keys.`);draw()}
  else if(e.key.toLowerCase()==='l')flip()});
$('glv').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;load(i);$('glv').children[i].focus()};
$('glay').onclick=flip;$('gclr').onclick=()=>load(lv);$('gnext').onclick=()=>{load(lv+1);svg.focus({preventScroll:true})};
load(0);
}
}
