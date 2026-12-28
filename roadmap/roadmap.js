/* The roadmap: a trace that grows as you scroll, a robot that rides it, and a machine that rebuilds itself at every step. */
{
const{GOALS,LEVELS,ROAD,copy}=ROADMAP,$=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const WORLD=['#0a4247','#17427f','#5c213a','#28491f','#74351a','#0b3c6b','#5f4307'],PIC=['robot-dog','neper-eye','smart-home','plant-disease','lego-robots'];
let st={};try{st=JSON.parse(localStorage.getItem('roadmap')||'{}')}catch{}st.goal=clamp(st.goal|0,0,GOALS.length-1);st.level=clamp(st.level|0,0,2);st.done=Array.isArray(st.done)?st.done:[];const keep=()=>{try{localStorage.setItem('roadmap',JSON.stringify(st))}catch{}};
let steps=[],cur=-1,li=[],len=0,path,bar,rider,ends=[],show=null;const isDone=s=>st.done.includes(s[0]);

/* ---- choices ---- */
$('goal').innerHTML=GOALS.map((g,i)=>`<button type="button" data-i="${i}"><img src="/img/p/${PIC[i]}.webp" width="900" height="600" alt=""><span>${g[0]}</span></button>`).join('');
$('level').innerHTML='<i></i>'+LEVELS.map((l,i)=>`<button type="button" data-i="${i}">${l}</button>`).join('');
const marks=()=>{for(const b of $('goal').children)b.setAttribute('aria-pressed',+b.dataset.i===st.goal);const bs=[...$('level').querySelectorAll('button')];bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===st.level));const b=bs[st.level],s=$('level').querySelector('i');s.style.cssText=`left:${b.offsetLeft}px;top:${b.offsetTop}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px`};
$('goal').onclick=e=>{const b=e.target.closest('button');if(b)change(()=>st.goal=+b.dataset.i)};$('level').onclick=e=>{const b=e.target.closest('button');if(b)change(()=>st.level=+b.dataset.i)};
const change=f=>{f();keep();marks();build();cur=-1;active()};

/* ---- the list ---- */
const build=()=>{steps=ROAD.filter(s=>s[4]>=st.level&&s[5].includes(GOALS[st.goal][1]));
  $('steps').innerHTML=steps.map((s,i)=>{const ex=PROJECTS.find(p=>s[3]&&(p.name===s[3]||s[3].startsWith(p.name)||s[3].startsWith(p.name.split(' for')[0])));return`<li style="--i:${i}"><button class="node" type="button" data-n="${i}" aria-label="Go to step ${i+1}, ${s[0]}">${i+1}</button><div class="card"><h3>${s[0]}</h3><p>${s[1]}</p><p class="b"><b>Build</b> ${s[2]}</p><div class="row"><button class="ok" type="button" data-d="${i}" aria-pressed="${isDone(s)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.500l5.500 5.500L20 7"/></svg><span>${isDone(s)?'Built it':'I built this'}</span></button>${s[7]?`<a class="btn on" href="${s[8]}">${s[7]}</a>`:''}${ex?`<a class="btn" href="${projectUrl(ex)}">My example: ${ex.name}</a>`:s[3]?`<small>My example: ${s[3]}</small>`:''}</div></div></li>`}).join('');
  li=[...$('steps').children];draw();progress()};
/* a copper trace with 45 degree corners through every step number */
const draw=()=>{const w=$('road'),R=w.getBoundingClientRect(),pts=li.map(l=>{const b=l.querySelector('.node');return[l.offsetLeft+b.offsetLeft+b.offsetWidth/2,l.offsetTop+b.offsetTop+b.offsetHeight/2]});if(!pts.length)return;let d=`M${pts[0][0]} 0V${pts[0][1]}`;ends=[];
  const jog=innerWidth<900?9:30;for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[x,y]=pts[i],s=i%2?1:-1,m=(b+y)/2,h=Math.max(0,(y-b)/2-70);d+=`V${m-h}L${a+s*jog} ${m-h+jog}V${m+h-jog}L${x} ${m+h}V${y}`}
  const H=w.offsetHeight;$('trace').setAttribute('viewBox',`0 0 ${R.width} ${H}`);$('trace').innerHTML=`<path class="bed" d="${d}"/><path class="cu" d="${d}"/><path class="spark" d="${d}"/>`;path=$('trace').querySelector('.cu');len=path.getTotalLength();path.style.strokeDasharray=len;path.style.strokeDashoffset=len;
  let j=0;for(let s=0;s<=len&&j<pts.length;s+=6)if(path.getPointAtLength(s).y>=pts[j][1]-3){ends[j++]=s}while(j<pts.length)ends[j++]=len;ride=at=ends[Math.max(0,cur)]||0;move()};
let ride=0,at=0,raf=0;rider=$('rider');
const move=()=>{if(!path)return;path.style.strokeDashoffset=len-at;const p=path.getPointAtLength(at),q=path.getPointAtLength(Math.min(len,at+4)),a=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI-90;rider.style.transform=`translate(${p.x}px,${p.y}px) rotate(${at>=len-5?0:a}deg)`};
const roll=()=>{at+=(ride-at)*.12;if(Math.abs(ride-at)<.5)at=ride;move();raf=at===ride?0:requestAnimationFrame(roll)};
const line=()=>innerWidth<900?innerHeight*.68:innerHeight*.5;
const active=()=>{if(!li.length)return;const y=line();let k=0,b=1e9;li.forEach((l,i)=>{const r=l.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-y);if(d<b){b=d;k=i}});
  /* the trace follows the scroll between steps */const c=l=>{const r=l.querySelector('.node').getBoundingClientRect();return r.top+r.height/2};let i=0;while(i<li.length-1&&c(li[i+1])<y)i++;const a=c(li[i]),n=li[i+1]?c(li[i+1]):a+1;ride=y<=a&&i===0?Math.max(0,ends[0]-(a-y)):ends[i]+((ends[i+1]??ends[i])-ends[i])*clamp((y-a)/(n-a));if(still){at=ride;move()}else if(!raf)raf=requestAnimationFrame(roll);
  if(k!==cur){cur=k;li.forEach((l,j)=>l.classList.toggle('on',j===k));li.forEach((l,j)=>l.classList.toggle('past',j<k));$('count').textContent=`Step ${k+1} of ${steps.length}`;$('what').textContent=steps[k][0];$('prev').disabled=!k;$('next').disabled=k===steps.length-1;$('journey').style.setProperty('--w',WORLD[k%WORLD.length]);show&&show(steps[k][6])}};
const go=i=>{const r=li[clamp(i,0,li.length-1)].getBoundingClientRect();scrollTo({top:scrollY+r.top+r.height/2-line(),behavior:still?'instant':'smooth'})};
$('prev').onclick=()=>go(cur-1);$('next').onclick=()=>go(cur+1);$('begin').onclick=()=>{const i=steps.findIndex(s=>!isDone(s));go(i<0?0:i)};

/* ---- progress ---- */
const progress=()=>{const n=steps.filter(isDone).length;$('ring').style.strokeDashoffset=100-n/steps.length*100;$('pct').textContent=`${n}/${steps.length}`;$('begin').textContent=n&&n<steps.length?'Pick up where I left off':'Start the journey';$('rsay').textContent=n===steps.length?'You’ve built the whole road. Show me what you made!':n?`${n} built, ${steps.length-n} to go.`:`${steps.length} steps, ending with a real project.`;$('fin').hidden=n!==steps.length};
const spark=b=>{if(still)return;const r=b.getBoundingClientRect(),c=document.createElement('div');c.className='burst';c.style.left=r.left+22+'px';c.style.top=r.top+r.height/2+'px';c.innerHTML=Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;--d:${46+(i*37)%60}px;--c:${['#f08a4b','#e8b04e','#7fbb45','#58b9e6','#f4ecdd'][i%5]}"></i>`).join('');document.body.append(c);setTimeout(()=>c.remove(),900)};
$('steps').onclick=e=>{const n=e.target.closest('.node');if(n){go(+n.dataset.n);return}const b=e.target.closest('.ok');if(!b)return;const s=steps[+b.dataset.d],was=isDone(s);st.done=was?st.done.filter(x=>x!==s[0]):[...st.done,s[0]];keep();b.setAttribute('aria-pressed',!was);b.querySelector('span').textContent=was?'I built this':'Built it';if(!was){spark(b);cheer=1}progress()};
$('cproad').onclick=e=>copy(`My robotics roadmap: ${GOALS[st.goal][0]}\n\n`+steps.map((s,i)=>`${i+1}. [${isDone(s)?'x':' '}] ${s[0]}\n   Build: ${s[2]}`).join('\n')+'\n\nBy Esmail Eldeeb, https://esmaileldeeb.vercel.app/roadmap/',e.currentTarget);

/* ---- the machine ---- */
let cheer=0;try{const T=window.THREE,cv=$('machine'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,120);KIT.light(R,sc,5.5);const turn=new T.Group();sc.add(turn);
  const names=[...new Set(ROAD.map(s=>s[6]))],M={};for(const n of names)M[n]=MODELS[n]();const parts=KIT.meshes(turn,k=>Math.max(...names.map(n=>M[n].slots[k].length)));let A=null,B=null,f=1,t=0,last=0,run=false,vis=true,W=0,H=0,spin=0,drag=null,wait=null;
  show=n=>{if(!A){A=B=M[n];f=1}else if(M[n]===B)return;else if(f<1&&f>.0){wait=n;return}else{A=B;B=M[n];f=still?1:0}wake()};
  const mix=(a,b,u)=>a+(b-a)*u,draw=dt=>{if(!A)return;t+=still?0:dt;if(f<1){f=Math.min(1,f+dt/1.25);if(f>=1&&wait){const n=wait;wait=null;if(M[n]!==B){A=B;B=M[n];f=0}}}A.tick(still?2:t);if(B!==A)B.tick(still?2:t);KIT.morph(parts,A,B,f);const e=f*f*(3-2*f);cheer=Math.max(0,cheer-dt*.9);turn.rotation.y=mix(A.yaw,B.yaw,e)+spin+(still?0:e*Math.PI*2+Math.sin(t*.4)*.12);turn.position.y=Math.sin(cheer*Math.PI*3)**2*cheer*.7;
    const r=mix(A.r,B.r,e)*1.1*(1+Math.sin(f*Math.PI)*.16),m=mix(A.mid,B.mid,e),d=r/(Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect));cam.position.set(0,m+d*.3,d*.95);cam.lookAt(0,m,0);R.render(sc,cam)};
  const loop=n=>{if(!vis||document.hidden){run=false;return}const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);if(still){run=false;return}requestAnimationFrame(loop)},wake=()=>{if(!run&&vis&&W){run=true;last=0;requestAnimationFrame(loop)}};
  cv.addEventListener('pointerdown',e=>{drag=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}});cv.addEventListener('pointermove',e=>{if(drag===null)return;spin+=(e.clientX-drag)*.009;drag=e.clientX;wake()});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
  new ResizeObserver(()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<900?1.6:2));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();draw(0);wake()}).observe(cv);new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',wake);window.__road={go,state:()=>({cur,f,steps:steps.length,t}),names}}
catch(e){console.error(e);$('machine').hidden=true}

marks();build();active();addEventListener('scroll',active,{passive:true});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{marks();draw();active()},120)});document.fonts&&document.fonts.ready.then(()=>{marks();draw();active()});
}
