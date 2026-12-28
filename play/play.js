/* The frame around the three games: tabs, levels, stars, sound and confetti. */
{
const $=(s,p=document)=>p.querySelector(s),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let save={};try{save=JSON.parse(localStorage.getItem('play')||'{}')}catch{}const keep=()=>{try{localStorage.setItem('play',JSON.stringify(save))}catch{}};
/* short sounds made in the browser, nothing to download */
let ac=null,mute=!!save.mute;const tone=(f,d=.08,type='sine',v=.09,to=f,at=0)=>{if(mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const sound={tick:()=>tone(1500,.025,'square',.018),snap:()=>{tone(420,.06,'triangle',.14,240);tone(1900,.03,'square',.02)},good:()=>{tone(660,.1,'sine',.09);tone(990,.16,'sine',.09,990,.08)},no:()=>tone(170,.16,'sawtooth',.05,90),via:()=>tone(900,.09,'triangle',.1,300),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.11,f,i*.11)),pop:()=>{tone(130,.28,'sawtooth',.16,40);tone(2400,.05,'square',.05,300)},motor:(d=.4)=>tone(95,d,'sawtooth',.035,130),turn:()=>tone(120,.3,'sawtooth',.03,170),lift:()=>tone(240,.3,'triangle',.07,430)};
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.300 1.800 9.300l7.100-.9z"/></svg>';
/* paper confetti in the same 3D scene */
const confetti=S=>{const{T}=S,n=110,m=new T.InstancedMesh(new T.PlaneGeometry(1,.6),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),n),o=new T.Object3D(),c=new T.Color(),P=[];m.visible=false;m.frustumCulled=false;S.scene.add(m);for(let i=0;i<n;i++){m.setColorAt(i,c.set(['#f08a4b','#f4ecdd','#58b9e6','#e8b04e','#7fbb45'][i%5]).convertSRGBToLinear());P.push({})}let life=0,k=1;
  return{fire(size=1){if(still)return;k=size;life=3.2;m.visible=true;for(const p of P){const a=Math.random()*6.28,v=2+Math.random()*4;p.x=(Math.random()-.5)*3;p.z=(Math.random()-.5)*3;p.y=.5;p.vx=Math.cos(a)*v;p.vz=Math.sin(a)*v;p.vy=5+Math.random()*7;p.r=Math.random()*9;p.s=.12+Math.random()*.12}},tick(dt){if(life<=0)return;life-=dt;P.forEach((p,i)=>{p.vy-=9*dt;p.vx*=1-dt;p.vz*=1-dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;o.position.set(p.x*k,p.y*k,p.z*k);o.rotation.set(p.r+life*5,p.r*2+life*4,0);o.scale.setScalar(p.s*k*Math.min(1,life));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;if(life<=0)m.visible=false}}};
const made={},open=id=>{
  for(const b of $('#tabs').children)b.setAttribute('aria-selected',b.dataset.g===id);for(const s of document.querySelectorAll('.game'))s.hidden=s.id!==id;
  if(made[id])return;const el=document.getElementById(id),won=$('.won',el),tip=$('.tip',el);let lv=0,G;save[id]=save[id]||[];
  const chips=()=>{$('.lv',el).innerHTML=G.levels.map((l,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===lv}">${i+1}. ${l.name}${save[id][i]?` <small aria-label="${save[id][i]} of 3 stars">${'★'.repeat(save[id][i])}</small>`:''}</button>`).join('')};
  const load=i=>{lv=i;won.hidden=true;chips();G.load(i)};
  const ctx={el,cv:$('canvas',el),sound,still,confetti,say:t=>{tip.textContent=t},stat:t=>{$('.stat',el).textContent=t},tools:$('.tools',el),btns:$('.btns',el),
    win(n,msg){save[id][lv]=Math.max(save[id][lv]||0,n);keep();chips();sound.win();won.innerHTML=`<div class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>star.replace('<svg','<svg class="'+(i<=n?'on':'')+'"')).join('')}</div><p>${msg}</p><div class="row">${lv<G.levels.length-1?'<button class="btn on" type="button" data-a="next">Next level</button>':''}<button class="btn" type="button" data-a="again">Play again</button></div>`;won.hidden=false},
    clearWin(){won.hidden=true}};
  try{G=made[id]=GAMES[id](ctx)}catch(e){console.error(e);made[id]=1;ctx.say('This game needs 3D graphics, and this browser can’t run them.');return}
  $('.lv',el).onclick=e=>{const b=e.target.closest('button');if(b){load(+b.dataset.i);$('.lv',el).children[lv].focus()}};won.onclick=e=>{const a=e.target.dataset.a;if(a){load(a==='next'?lv+1:lv);ctx.cv.focus({preventScroll:true})}};
  const mb=$('.mute',el),mt=()=>{for(const b of document.querySelectorAll('.mute'))b.textContent=mute?'Sound off':'Sound on'};mb.onclick=()=>{mute=save.mute=!mute;keep();mt();sound.tick()};mt();
  load(Math.min(G.levels.length-1,Math.max(0,save[id].findIndex(x=>!x)===-1?save[id].length%G.levels.length:save[id].findIndex(x=>!x))))};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;history.replaceState(null,'','#'+b.dataset.g);open(b.dataset.g)};
$('#tabs').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:2}[e.key];if(!d)return;const c=[...$('#tabs').children],n=c[(c.indexOf(document.activeElement)+d)%3];n.focus();n.click()};
window.GAMES=window.GAMES||{};window.__made=made;addEventListener('DOMContentLoaded',()=>open(GAMES[location.hash.slice(1)]?location.hash.slice(1):'pcb'));addEventListener('hashchange',()=>GAMES[location.hash.slice(1)]&&open(location.hash.slice(1)));
}
