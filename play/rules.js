/* The rules of the three games, with no graphics, so they can be tested in Node. */
const RULES=(()=>{
/* ---------- 1. PCB. Nets join two pads. Traces on one layer can't touch. Parts block the top layer only.
   parts: type, x, y, width, height, label.  nets: name, x1, y1, x2, y2.  par: steps in a short solution ---------- */
const PCB=[
{name:'Blink an LED',par:15,tip:'Drag from a pad to its twin. The dashed line shows which two belong together.',done:'It’s blinking. Every board starts with this one.',w:8,h:6,
 parts:[['batt',0,1,1,4,'3V'],['res',4,2,1,2,'R1'],['led',6,2,2,2,'D1']],nets:[['3V3',1,1,4,1],['SIG',4,4,6,1],['GND',6,4,1,4]]},
{name:'Distance sensor',par:36,tip:'Four wires, and a capacitor in the way. Leave room for the outer traces.',done:'The sensor is measuring distance.',w:10,h:7,
 parts:[['esp',0,1,2,4,'U1'],['sonar',6,0,4,2,'U2'],['cap',4,4,1,1,'C1']],nets:[['5V',2,1,6,2],['TRIG',2,2,7,2],['ECHO',2,3,8,2],['GND',2,4,9,2]]},
{name:'Motor driver',par:43,tip:'These wires have to cross. Stop partway, switch layer, then carry on from the end of the trace. That makes a via.',done:'The motor is turning.',two:1,w:9,h:7,
 parts:[['conn',1,0,2,1,'J1'],['esp',5,0,3,1,'U1'],['motor',4,2,2,2,'M1'],['chip',1,6,7,1,'DRIVER']],nets:[['VM',0,0,8,6],['PWM',8,0,0,6],['GND',3,0,6,5],['DIR',4,0,2,5]]},
{name:'Robot brain',par:51,tip:'Parts only block the top layer. The bottom layer can pass underneath them.',done:'Everything has power. You just routed a robot.',two:1,w:10,h:8,
 parts:[['chip',0,0,2,2,'IMU'],['esp',4,2,2,4,'U1'],['oled',7,0,3,2,'DS1'],['led',0,7,3,1,'D1'],['servo',7,6,3,2,'SV']],nets:[['SDA',3,2,9,2],['SCL',3,3,8,2],['LED',6,2,1,6],['3V3',3,5,0,2],['SV1',6,3,8,5],['SV2',6,4,9,5],['GND',6,5,1,2]]}];
const inside=(L,x,y)=>x>=0&&y>=0&&x<L.w&&y<L.h,body=(L,x,y)=>L.parts.some(p=>x>=p[1]&&y>=p[2]&&x<p[1]+p[3]&&y<p[2]+p[4]),padAt=(L,x,y)=>L.nets.findIndex(n=>(n[1]===x&&n[2]===y)||(n[3]===x&&n[4]===y));
/* paths: per net {c:[[x,y,layer]...],done}. Can net n use this cell? */
const free=(L,paths,n,x,y,l)=>{if(!inside(L,x,y))return false;const p=padAt(L,x,y);if(p>=0)return p===n;if(l===0&&body(L,x,y))return false;return!paths.some((q,i)=>i!==n&&q.c.some(a=>a[0]===x&&a[1]===y&&a[2]===l))};
/* cheapest legal route for one net around what's already there */
const route=(L,paths,n,w=()=>1)=>{const N=L.nets[n],D=new Map(),P=new Map(),Q=[],K=c=>c.join();for(let l=0;l<(L.two?2:1);l++){D.set(K([N[1],N[2],l]),0);Q.push([0,[N[1],N[2],l]])}
  while(Q.length){let b=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[b][0])b=i;const[d,c]=Q.splice(b,1)[0];if(d>D.get(K(c)))continue;if(c[0]===N[3]&&c[1]===N[4]){const r=[c];while(P.has(K(r[0])))r.unshift(P.get(K(r[0])));return r}
    for(const m of[[1,0],[-1,0],[0,1],[0,-1],0]){if(!m&&(!L.two||padAt(L,c[0],c[1])>=0))continue;const t=m?[c[0]+m[0],c[1]+m[1],c[2]]:[c[0],c[1],1-c[2]];if(!free(L,paths,n,...t))continue;const e=d+(m?w(K(t)):3);if(e<(D.get(K(t))??1e9)){D.set(K(t),e);P.set(K(t),c);Q.push([e,t])}}}return null};
const measure=paths=>{let n=0,v=0;for(const q of paths)q.c.forEach((a,i)=>{const b=q.c[i-1];if(b)(b[0]===a[0]&&b[1]===a[1])?v++:n++});return[n,v]};

/* ---------- 2. Breadboard. Rows 0 +, 1 -, 2-6 upper block, 7-11 lower block, 12 +, 13 -. 16 columns ---------- */
const COLS=16,node=(r,c)=>r===0||r===12?'+':r===1||r===13?'-':(r<7?'A':'B')+c;
const BREAD=[
{name:'Light an LED',tray:{res:1,red:1,wire:4},tip:'Take 5 V from the red rail, through the resistor and the LED, and back to the blue rail.',done:'Lit, at a safe current. The resistor is what keeps it alive.',
 goal:s=>{const a=s();return a.leds.some(l=>l.lit)?1:'Switched on, but no current reaches the LED. Follow the path from red to blue and find the gap.'},
 sol:[['wire',0,2,2,2],['res',4,2,4,6],['red',5,6,5,9],['wire',3,9,1,9]]},
{name:'Add a button',tray:{res:1,green:1,btn:1,wire:4},tip:'Put the button in the path, so the LED lights only while you hold it.',done:'It lights when you press. That’s your first input.',
 goal:s=>{const off=s(false),on=s(true);if(off.leds.some(l=>l.lit))return'It’s lit without pressing. The button has to be part of the path, not beside it.';return on.leds.some(l=>l.lit)?1:'Pressing does nothing yet. Check that the path runs from red to blue through the button.'},
 sol:[['wire',0,2,2,2],['btn',4,2,4,5],['res',5,5,5,9],['green',4,9,4,12],['wire',2,12,1,12]]},
{name:'Two bright LEDs',tray:{res:2,red:1,green:1,wire:6},tip:'Light both, and make them both bright.',done:'Two paths side by side. Each LED gets the full 5 V to itself.',
 goal:s=>{const a=s().leds;if(a.length<2||!a.every(l=>l.lit))return'Both LEDs have to light. Give each one a way back to the blue rail.';return a.every(l=>l.mA>8)?1:'Both are on, but dim. In one line they share the 5 V. Give each LED its own path.'},
 sol:[['wire',0,1,2,1],['res',4,1,4,5],['red',5,5,5,8],['wire',2,8,1,8],['wire',12,1,11,1],['res',9,1,9,5],['green',8,5,8,8],['wire',11,8,13,8]]},
{name:'Traffic light',nano:1,tray:{res:3,red:1,yellow:1,green:1,wire:8},tip:'The Arduino turns on D2, D3 and D4 in turn. Make them red, yellow and green. It already shares the blue rail.',done:'Stop, wait, go. The code decides, and your wiring makes it real.',
 goal:s=>{const want=['red','yellow','green'];for(let i=0;i<3;i++){const a=s(false,i).leds,on=a.filter(l=>l.lit).map(l=>l.t);if(on.length!==1||on[0]!==want[i])return`When D${i+2} is on, only the ${want[i]} LED should light. Check that path.`}return 1},
 sol:[['wire',2,1,2,8],['res',3,8,3,11],['red',4,11,4,13],['wire',2,13,1,13],['wire',3,2,8,8],['res',9,8,9,11],['yellow',10,11,10,13],['wire',11,13,13,13],['wire',4,3,5,9],['res',6,9,6,14],['green',4,14,4,15],['wire',2,15,1,15]]}];
const SPAN={res:6,red:4,green:4,yellow:4,btn:4,wire:99},isLed=t=>t==='red'||t==='green'||t==='yellow';
/* work out every voltage and current. parts: {t,a:[r,c],b:[r,c]}; an LED's a is its long leg */
const simulate=(parts,{pressed=false,pin=-1}={})=>{
  const up=new Map(),find=x=>{while(up.has(x))x=up.get(x);return x},join=(a,b)=>{a=find(a);b=find(b);if(a!==b)up.set(a,b)};
  for(const p of parts)if(p.t==='wire'||(p.t==='btn'&&pressed))join(node(...p.a),node(...p.b));
  const V=new Map(),set=(n,v)=>{n=find(n);if(V.has(n)&&Math.abs(V.get(n)-v)>.1)return false;V.set(n,v);return true};
  let short=!(set('+',5)&set('-',0));if(pin>=0)for(let i=0;i<3;i++)if(!set('A'+(i+1),i===pin?5:0))short=true;
  const leds=parts.filter(p=>isLed(p.t)).map(p=>({p,t:p.t,on:true,mA:0,lit:false,burnt:false}));if(short)return{short,leds,mA:0};
  const free=[...new Set(parts.flatMap(p=>[find(node(...p.a)),find(node(...p.b))]))].filter(n=>!V.has(n)),ix=new Map(free.map((n,i)=>[n,i])),N=free.length;let v;
  for(let k=0;k<24;k++){const A=free.map((_,i)=>{const r=new Float64Array(N+1);r[i]=1e-9;return r});
    const link=(a,b,g,e)=>{/* conductance g from a to b with a drop e in series */a=find(a);b=find(b);if(a===b)return;for(const[x,y,s]of[[a,b,1],[b,a,-1]]){const i=ix.get(x);if(i===undefined)continue;A[i][i]+=g;if(ix.has(y))A[i][ix.get(y)]-=g;else A[i][N]+=g*V.get(y);A[i][N]+=s*g*e}};
    for(const p of parts)if(p.t==='res')link(node(...p.a),node(...p.b),1/220,0);for(const l of leds)if(l.on)link(node(...l.p.a),node(...l.p.b),1/12,1.9);
    for(let i=0;i<N;i++){let m=i;for(let j=i+1;j<N;j++)if(Math.abs(A[j][i])>Math.abs(A[m][i]))m=j;[A[i],A[m]]=[A[m],A[i]];for(let j=0;j<N;j++)if(j!==i){const f=A[j][i]/A[i][i];if(f)for(let q=i;q<=N;q++)A[j][q]-=f*A[i][q]}}
    v=n=>{n=find(n);return V.has(n)?V.get(n):A[ix.get(n)][N]/A[ix.get(n)][ix.get(n)]};let same=true;
    for(const l of leds){const d=v(node(...l.p.a))-v(node(...l.p.b)),I=(d-1.9)/12;l.mA=l.on?Math.max(0,I*1000):0;const on=l.on?I>1e-7:d>1.9001;if(on!==l.on){l.on=on;same=false}}if(same)break}
  let mA=0;for(const l of leds){l.lit=l.mA>1.5;l.burnt=l.mA>60;mA+=l.mA}
  /* resistors straight across the supply also draw current */
  for(const p of parts)if(p.t==='res'){const a=find(node(...p.a)),b=find(node(...p.b));if(V.has(a)&&V.has(b))mA+=Math.abs(V.get(a)-V.get(b))/220*1000}
  return{short,leds,mA}};
const canPlace=(L,parts,t,a,b)=>{if(a[0]===b[0]&&a[1]===b[1])return'Pick a different second hole.';if(Math.hypot(a[0]-b[0],a[1]-b[1])>SPAN[t])return'Those holes are too far apart for that part.';const used=(r,c)=>parts.some(p=>[p.a,p.b].some(q=>q[0]===r&&q[1]===c))||(L.nano&&c<=6&&(r===6||r===7));return used(...a)||used(...b)?'That hole is taken.':''};

/* ---------- 3. Robot. S start, B piece, T target, # wall. F forward, L left, R right, A arm ---------- */
const BOT=[
{name:'First delivery',map:['......','S..B.T','......'],tip:'Drive up to the piece, use the arm to pick it up, then put it down on the green square.'},
{name:'Round the wall',map:['S..#..','.B.#.T','......'],tip:'The robot can’t drive through bricks or over the piece. The arm reaches the square in front.'},
{name:'Two pieces',map:['S.#T..','..#..B','.B...T'],tip:'It carries one piece at a time. Which one first?'},
{name:'The warehouse',map:['S.#..T','B.#.#.','..#.#.','....#B','T.#...'],tip:'Plan the whole route before you press Run.'}];
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const botStart=L=>{const s={x:0,y:0,d:0,hold:false,b:[],t:[]};L.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='S'){s.x=x;s.y=y}if(c==='B')s.b.push([x,y]);if(c==='T')s.t.push([x,y])}));return s};
const botStep=(L,s,c)=>{const n={...s,b:s.b.map(b=>[...b])},[dx,dy]=DIR[s.d],fx=s.x+dx,fy=s.y+dy,cell=(L.map[fy]||'')[fx],brick=s.b.findIndex(b=>b[0]===fx&&b[1]===fy);
  if(c==='L')n.d=(s.d+3)%4;else if(c==='R')n.d=(s.d+1)%4;else if(c==='F'){if(cell===undefined)return{err:'It reached the edge of the table'};if(cell==='#')return{err:'It hit the wall'};if(brick>=0)return{err:'It bumped into a piece'};n.x=fx;n.y=fy}
  else if(s.hold){if(cell===undefined||cell==='#'||brick>=0)return{err:'There’s no room to put the piece down'};n.b.push([fx,fy]);n.hold=false}else{if(brick<0)return{err:'There’s nothing in front of the arm'};n.b.splice(brick,1);n.hold=true}return{s:n}};
const botWon=s=>!s.hold&&s.t.every(t=>s.b.some(b=>b[0]===t[0]&&b[1]===t[1]));
const botSolve=L=>{const k=s=>[s.x,s.y,s.d,+s.hold,s.b.map(b=>b.join()).sort().join('|')].join(),s0=botStart(L),seen=new Set([k(s0)]);let q=[[s0,'']];while(q.length){const nx=[];for(const[s,p]of q){if(botWon(s))return p;for(const c of'FLRA'){const r=botStep(L,s,c);if(r.err)continue;const key=k(r.s);if(!seen.has(key)){seen.add(key);nx.push([r.s,p+c])}}}q=nx}return null};
for(const L of BOT)L.par=0;
return{PCB,inside,body,padAt,free,route,measure,COLS,node,BREAD,SPAN,isLed,simulate,canPlace,BOT,DIR,botStart,botStep,botWon,botSolve}})();
if(typeof module!=='undefined')module.exports=RULES;
