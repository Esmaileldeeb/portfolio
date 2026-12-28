/* One 3D model on a stage: drag to turn, a button to start and stop it. */
window.viewer=(cv,name)=>{
const T=window.THREE,still=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,120);KIT.light(R,sc,5.5);
const M=MODELS[name](),turn=new T.Group();sc.add(turn);const parts=KIT.meshes(turn,k=>M.slots[k].length);
for(const[k,m,a]of parts)M.slots[k].forEach((o,i)=>{a.setXYZ(i,...o.userData.m);m.setColorAt(i,o.userData.c)});
let yaw=M.yaw,goal=M.yaw,pitch=.3,gp=.3,dn=null,on=!still,a=still?0:1,w=still?2:0,t=still?2:0,last=0,run=false,vis=true,W=0,H=0;
cv.style.touchAction='pan-y';
cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!dn)return;goal+=(e.clientX-dn[0])*.009;if(e.pointerType==='mouse')gp=clamp(gp+(e.clientY-dn[1])*.005,.02,1.3);dn=[e.clientX,e.clientY];wake()});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>dn=null);
cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];if(!d)return;e.preventDefault();goal+=d[0];gp=clamp(gp+d[1],.02,1.3);wake()});
const draw=dt=>{const k=still||!dt?1:1-Math.exp(-dt*7);a+=((on?1:0)-a)*(still?1:1-Math.exp(-dt*4));t+=still?0:dt;w+=still?0:dt*a;yaw+=(goal-yaw)*k;pitch+=(gp-pitch)*k;
  M.tick(t,w,a);M.root.updateMatrixWorld(true);for(const[key,m]of parts){M.slots[key].forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));m.instanceMatrix.needsUpdate=true}
  turn.rotation.y=yaw+(still||dn?0:Math.sin(t*.25)*.08);const d=M.r*1.08/(Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect));cam.position.set(0,M.mid+Math.sin(pitch)*d,Math.cos(pitch)*d);cam.lookAt(0,M.mid,0);R.render(sc,cam)};
const loop=n=>{if(!vis||document.hidden){run=false;return}const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);if(still){run=false;return}requestAnimationFrame(loop)};
const wake=()=>{if(!run&&vis&&!document.hidden&&W){run=true;last=0;requestAnimationFrame(loop)}};
new ResizeObserver(()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<820?1.7:2));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();draw(0);wake()}).observe(cv);
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',wake);
return{toggle(){on=!on;if(still)w+=.6;wake();return on},pose(T0,y,p){on=true;a=1;t=w=T0;if(y!==undefined)yaw=goal=y;if(p!==undefined)pitch=gp=p;draw(0)},count:()=>parts.map(p=>p[1].count)}};
