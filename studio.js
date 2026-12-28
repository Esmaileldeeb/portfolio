/* A small photo studio for the project pages: lights, camera, materials and shapes shared by the three demos. */
window.studio=(cv,o)=>{
const T=window.THREE,still=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=o.exposure||.62;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||28,1,.1,400),root=new T.Group();scene.add(root);
/* soft boxes reflected in every surface */
{const e=new T.Scene(),box=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i*.98,i*.94),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
e.background=new T.Color(.16,.18,.19);box(8,5,1,9,3,3.4);box(3,9,-9,3,3,2.6);box(1.6,8,8,3,-5,5);box(12,1,0,3,10,1.8);const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(e,.03).texture;p.dispose()}
const sun=new T.DirectionalLight(0xffeed8,2.9);sun.position.set(-5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
{const s=o.span||5;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:30})}scene.add(sun);
const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.42}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

const lin=c=>new T.Color(c).convertSRGBToLinear();
const mat=(c,m=0,r=.5,x={})=>new T.MeshPhysicalMaterial({color:lin(c),metalness:m,roughness:r,...x});
const M={alu:mat('#c9ced0',1,.34),steel:mat('#aeb6b8',1,.22),black:mat('#15191a',.1,.42),rubber:mat('#0d0f10',0,.85),bone:mat('#efe6d4',0,.42,{clearcoat:.3,clearcoatRoughness:.4}),cop:mat('#ea7430',0,.4,{clearcoat:.5,clearcoatRoughness:.3}),gold:mat('#e3b04f',1,.28),brass:mat('#c79a3f',1,.3)};
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;(p||root).add(q);return q};
const cache={},rg=(w,h,d,r)=>{const k=[w,h,d,r]+'';if(cache[k])return cache[k];const n=3,g=new T.BoxGeometry(1,1,1,n*2+1,n*2+1,n*2+1),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2],v=new T.Vector3(),c=new T.Vector3(),s=2*n+1;
  const f=(u,H)=>{const i=Math.round((u+.5)*s);return i<=n?-H+r*(i/n):H-r*((s-i)/n)};
  for(let i=0;i<P.count;i++){v.set(f(P.getX(i),H[0]),f(P.getY(i),H[1]),f(P.getZ(i),H[2]));c.set(clamp(v.x,r-H[0],H[0]-r),clamp(v.y,r-H[1],H[1]-r),clamp(v.z,r-H[2],H[2]-r));const e=v.clone().sub(c);if(e.lengthSq()>1e-12){e.normalize();N.setXYZ(i,e.x,e.y,e.z);v.copy(c).addScaledVector(e,r)}P.setXYZ(i,v.x,v.y,v.z)}return cache[k]=g};
const box=(p,w,h,d,m,x,y,z,r=Math.min(w,h,d)*.12)=>add(p,rg(w,h,d,Math.min(r,Math.min(w,h,d)*.49)),m,x,y,z);
/* cylinder with bevelled rims */
const cyl=(p,r,h,m,x,y,z,rx,ry,rz,seg=40)=>{const b=Math.min(r,h)*.1,k='c'+[r,h,seg],g=cache[k]||(cache[k]=new T.LatheGeometry([[0,-h/2],[r-b,-h/2],[r-b,-h/2],[r,-h/2+b],[r,-h/2+b],[r,h/2-b],[r,h/2-b],[r-b,h/2],[r-b,h/2],[0,h/2]].map(q=>new T.Vector2(...q)),seg));return add(p,g,m,x,y,z,rx,ry,rz)};
/* slotted aluminium profile, length along z. a x b in slots of u */
const rail=(p,a,b,len,m,x,y,z,rx,ry,rz,u=.2)=>{const s=new T.Shape(),W=a*u/2,H=b*u/2,g=u*.17,d=u*.3,pts=[];
  const side=(n,L,f)=>{for(let i=0;i<n;i++){const c=-L+u*(i+.5);for(const q of[[c-g,0],[c-g*1.5,d*.35],[c-g,d],[c+g,d],[c+g*1.5,d*.35],[c+g,0]])pts.push(f(...q))}};
  pts.push([-W,-H]);side(a,W,(t,e)=>[t,-H+e]);pts.push([W,-H]);side(b,H,(t,e)=>[W-e,t]);pts.push([W,H]);side(a,W,(t,e)=>[-t,H-e]);pts.push([-W,H]);side(b,H,(t,e)=>[-W+e,-t]);
  pts.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));const G=new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});G.translate(0,0,-len/2);return add(p,G,m,x,y,z,rx,ry,rz)};
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* camera: drag to turn. A finger moving up or down still scrolls the page. */
const view={yaw:o.yaw,pitch:o.pitch,r:o.r,t:new T.Vector3(...o.target)},now={yaw:o.yaw,pitch:o.pitch,r:o.r,t:view.t.clone()};
let dn=null,moved=0,picks=[],onPick=null;const ray=new T.Raycaster();
const hit=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(picks,true)[0];if(!h)return null;let q=h.object;while(q&&q.userData.id===undefined)q=q.parent;return q&&q.userData.id};
cv.style.touchAction=o.orbit===false?'none':'pan-y';const orb=o.orbit!==false;
if(orb){cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];moved=0;try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!dn){if(e.pointerType==='mouse'&&onPick)cv.style.cursor=hit(e)==null?'grab':'pointer';return}const dx=e.clientX-dn[0],dy=e.clientY-dn[1];moved+=Math.abs(dx)+Math.abs(dy);dn=[e.clientX,e.clientY];view.yaw-=dx*.007;if(e.pointerType==='mouse')view.pitch=clamp(view.pitch+dy*.005,.08,1.45);wake()});
cv.addEventListener('pointerup',e=>{if(dn&&moved<8&&onPick){const i=hit(e);if(i!=null)onPick(i)}dn=null});cv.addEventListener('pointercancel',()=>dn=null);
cv.addEventListener('keydown',e=>{const d={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!d)return;e.preventDefault();view.yaw+=d[0];view.pitch=clamp(view.pitch+d[1],.08,1.45);wake()})}
/* where a pointer meets the flat plane at height y */
const flat=new T.Plane(new T.Vector3(0,1,0),0),at=(e,y=0)=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);flat.constant=-y;return ray.ray.intersectPlane(flat,new T.Vector3())};

let tick=()=>{},last=0,run=false,vis=true,W=0,H=0;
const size=()=>{W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();draw(0)};
const draw=dt=>{const k=still||!dt?1:1-Math.exp(-dt*7);for(const q of['yaw','pitch','r'])now[q]+=(view[q]-now[q])*k;now.t.lerp(view.t,k);tick(dt);
  if(view.fit)view.r=Math.max(view.fit[1]/2,view.fit[0]/2/cam.aspect)*Math.min(1,cam.aspect);const a=Math.tan(cam.fov*Math.PI/360),d=now.r/(a*Math.min(1,cam.aspect));cam.position.set(now.t.x+Math.sin(now.yaw)*Math.cos(now.pitch)*d,now.t.y+Math.sin(now.pitch)*d,now.t.z+Math.cos(now.yaw)*Math.cos(now.pitch)*d);cam.lookAt(now.t);R.render(scene,cam)};
const loop=n=>{if(!vis||document.hidden){run=false;return}const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;draw(dt);requestAnimationFrame(loop)};
const wake=()=>{if(!run&&vis&&!document.hidden&&W){run=true;last=0;requestAnimationFrame(loop)}};
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',wake);new ResizeObserver(size).observe(cv);
return{T,R,scene,root,cam,view,now,at,wake,floor,sun,still,clamp,lin,mat,M,add,box,cyl,rail,canvasTex,rnd,cache,
  pick(list,f){picks=list;onPick=f},start(f){tick=f;size();wake()}};
};
window.studioFail=e=>{console.error(e);const c=document.getElementById('demo');if(c)c.remove();const n=document.getElementById('nogl');if(n)n.hidden=false};
