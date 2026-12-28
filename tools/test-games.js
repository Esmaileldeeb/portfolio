/* Proves that every level of every game can be won:  node tools/test-games.js */
const R=require('../play/rules.js'),assert=require('assert');
for(const L of R.PCB){let best=null;for(let i=0;i<900;i++){const paths=L.nets.map(()=>({c:[],done:false}));let ok=true;for(const n of L.nets.map((_,i)=>i).sort(()=>Math.random()-.5)){const W=new Map(),r=R.route(L,paths,n,k=>{if(!W.has(k))W.set(k,1+Math.random()*2);return W.get(k)});if(!r){ok=false;break}paths[n]={c:r,done:true}}if(ok){const m=R.measure(paths)[0];if(best===null||m<best)best=m}}assert(best!==null,L.name);console.log('PCB',L.name,'best',best,'par',L.par)}
const mk=s=>s.map(([t,a,b,c,d])=>({t,a:[a,b],b:[c,d]}));
for(const L of R.BREAD){const parts=[],left={...L.tray};for(const p of mk(L.sol)){assert.equal(R.canPlace(L,parts,p.t,p.a,p.b),'',L.name+JSON.stringify(p));assert(left[p.t]-->0,'tray '+p.t);parts.push(p)}
  const sim=(pressed=false,pin=-1)=>R.simulate(parts,{pressed,pin});assert.equal(L.goal(sim),1,L.name);assert(!sim(true).leds.some(l=>l.burnt));console.log('Bread',L.name,sim(true,L.nano?0:-1).leds.map(l=>l.t+' '+l.mA.toFixed(1)+' mA').join(', '));for(let i=0;i<parts.length;i++){const q=parts.filter((_,j)=>j!==i);assert.notEqual(L.goal((p=false,n=-1)=>R.simulate(q,{pressed:p,pin:n})),1,L.name+' should need part '+i)}}
const one=s=>R.simulate(mk(s));
assert(one([['red',0,2,1,2]]).leds[0].burnt);/* no resistor */assert(one([['wire',0,2,1,2]]).short);assert(!one([['wire',0,2,2,2],['res',4,2,4,6],['red',5,9,5,6],['wire',3,9,1,9]]).leds[0].lit);/* backwards */
const ser=one([['res',0,1,4,1],['red',5,1,5,4],['green',4,4,4,7],['wire',2,7,1,7]]);assert(ser.leds.every(l=>l.lit&&l.mA<8));console.log('Series LEDs',ser.leds[0].mA.toFixed(1),'mA, expected',((5-3.8)/244*1000).toFixed(1));
for(const L of R.BOT){const s=R.botSolve(L);assert(s,L.name);console.log('Robot',L.name,s,s.length)}
console.log('All levels can be won.');
