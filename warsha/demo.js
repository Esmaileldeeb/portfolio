/* Warsha demo: a real parametric case. The shape on screen is the shape in the file you download. */
try{
const S=studio(document.getElementById('demo'),{yaw:.6,pitch:.48,r:2.5,target:[0,.75,0],span:4.5,exposure:.62}),{T,root,M,mat,add,box,cyl,clamp,still}=S,$=i=>document.getElementById(i),U=1/40;
const ids=['w','d','h','t','r'],v={},read=()=>{ids.forEach(i=>{v[i]=+$(i).value;$(i+'o').textContent=v[i]+' mm'})};
/* rounded rectangle, always the same number of points so rings can be joined */
const K=10,ring=(w,d,r,y)=>{r=Math.max(.2,Math.min(r,w/2-.1,d/2-.1));const p=[];for(const[sx,sz,a]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=K;i++){const q=(a+i/K)*Math.PI/2;p.push([sx*(w/2-r)+Math.cos(q)*r,y,sz*(d/2-r)+Math.sin(q)*r])}return p};
/* join rings into one closed, watertight solid */
const loft=rings=>{const tri=[],n=rings[0].length,cap=(R,up)=>{const c=[0,R[0][1],0];for(let i=0;i<n;i++){const a=R[i],b=R[(i+1)%n];tri.push(up?[c,b,a]:[c,a,b])}};
  cap(rings[0],false);for(let k=0;k+1<rings.length;k++){const A=rings[k],B=rings[k+1];for(let i=0;i<n;i++){const j=(i+1)%n;tri.push([A[i],B[i],A[j]],[A[j],B[i],B[j]])}}cap(rings[rings.length-1],true);return tri};
const shapes=()=>{const{w,d,h,t,r}=v,c=.5,i=Math.max(.3,r-t);
  const base=loft([ring(w-2*c,d-2*c,r-c,0),ring(w,d,r,c),ring(w,d,r,h),ring(w-2*t,d-2*t,i,h),ring(w-2*t,d-2*t,i,t)]);
  const g=.2,L=t+3;/* lid printed upside down: plate, then a plug that fits inside with 0.2 mm to spare */
  const lid=loft([ring(w-2*c,d-2*c,r-c,0),ring(w,d,r,c),ring(w,d,r,t),ring(w-2*t-2*g,d-2*t-2*g,i-g,t),ring(w-2*t-2*g-.6,d-2*t-2*g-.6,i-g-.3,L)]);return[base,lid]};
const volume=t=>t.reduce((s,[a,b,c])=>s+(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6,0);
/* smooth round the corners, crisp at the edges */
const geo=tri=>{const g=new T.BufferGeometry(),P=[],N=[],a=new T.Vector3(),b=new T.Vector3(),fn=tri.map(([p,q,r])=>{a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);return a.clone().cross(b)}),at=new Map(),k=p=>p.map(x=>Math.round(x*50)).join();
  tri.forEach((q,i)=>q.forEach(p=>{const s=k(p);(at.get(s)||at.set(s,[]).get(s)).push(i)}));
  tri.forEach((q,i)=>{const f=fn[i].clone().normalize();q.forEach(p=>{const m=new T.Vector3();for(const j of at.get(k(p)))if(fn[j].clone().normalize().dot(f)>.85)m.add(fn[j]);m.normalize();if(!m.lengthSq())m.copy(f);P.push(p[0]*U,p[1]*U,p[2]*U);N.push(m.x,m.y,m.z)})});
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g};
/* printed plastic: fine layer lines on the sides, seen only up close */
const plane=new T.Plane(new T.Vector3(0,-1,0),99),silk=c=>{const m=mat(c,0,.36,{clearcoat:.25,clearcoatRoughness:.35,clippingPlanes:[plane],clipShadows:true,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float q=vH*100.;float w=fwidth(q);normal=normalize(normal+(viewMatrix*vec4(0.,cos(q*6.2832)*.3*(1.-smoothstep(.15,.5,w)),0.,0.)).xyz);}')};return m};
const base=add(null,new T.BufferGeometry(),silk('#ff6a3c')),lid=add(null,new T.BufferGeometry(),silk('#f59a2c'));lid.material.clippingPlanes=[];
/* print bed */
const plate=S.canvasTex(1024,1024,(c,w)=>{c.fillStyle='#22282d';c.fillRect(0,0,w,w);for(let i=0;i<26000;i++){c.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},.05)`;c.fillRect(Math.random()*w,Math.random()*w,2,2)}c.strokeStyle='rgba(200,215,235,.20)';for(let i=0;i<=22;i++){c.lineWidth=i%5?1:2.4;const q=16+i*45.1;c.beginPath();c.moveTo(q,16);c.lineTo(q,1008);c.moveTo(16,q);c.lineTo(1008,q);c.stroke()}});
const bm=[M.black,M.black,mat('#ffffff',.2,.62,{map:plate}),M.black,M.black,M.black];const bed=new T.Mesh(new T.BoxGeometry(4.6,.1,4.6),bm);bed.position.y=-.05;bed.receiveShadow=bed.castShadow=true;root.add(bed);root.position.y=.14;
for(const x of[-1.95,1.95])for(const z of[-1.95,1.95])cyl(null,.14,.1,M.cop,x,-.1,z);
/* nozzle, only seen while printing */
const head=new T.Group();root.add(head);head.visible=false;const cone=cyl(head,.09,.12,M.brass,0,.2,0);add(head,new T.CylinderGeometry(.085,.022,.14,24),M.brass,0,.07,0);box(head,.5,.32,.5,M.alu,0,.42,0,.03);for(let i=0;i<5;i++)box(head,.54,.02,.54,M.alu,0,.3+i*.06,0,.005);box(head,.6,.5,.6,M.bone,0,.84,0,.06);cyl(head,.05,.5,M.black,0,1.3,0);
let open=1,now=1,print=-1,tri,outer;const say=s=>$('say').textContent=s;
const build=()=>{read();tri=shapes();base.geometry.dispose();lid.geometry.dispose();base.geometry=geo(tri[0]);lid.geometry=geo(tri[1]);outer=ring(v.w-v.t,v.d-v.t,v.r-v.t/2,0);const g=(volume(tri[0])+volume(tri[1]))/1000*1.24;
  $('size').textContent=`${v.w} × ${v.d} × ${v.h+v.t} mm`;$('mass').textContent=`${g.toFixed(0)} g of PLA`;S.view.r=clamp(Math.max(v.w,v.d,v.h*1.5)*U*.8+1.05,2.2,4);S.view.t.y=v.h*U*.5+.3;place();S.wake&&S.wake()};
const place=()=>{const H=v.h*U,T0=v.t*U,k=now;lid.rotation.x=Math.PI;lid.position.set(0,H+T0+k*.75,0);lid.rotation.z=0;lid.rotation.x=Math.PI-k*.32;lid.position.z=-k*.35};
ids.forEach(i=>$(i).addEventListener('input',()=>{print=-1;plane.constant=99;head.visible=false;lid.visible=true;$('print').textContent='Watch it print';build()}));
$('lid').onclick=()=>{open=1-open;$('lid').textContent=open?'Close the lid':'Open the lid'};
$('print').onclick=()=>{if(print>=0){print=-1;plane.constant=99;head.visible=false;lid.visible=true;$('print').textContent='Watch it print';say('Print stopped.');return}if(still){say('Printing is animated, and your device asks for less motion, so here’s the finished part.');return}print=0;lid.visible=false;head.visible=true;$('print').textContent='Stop printing';say('Printing the case, one layer at a time.')};
const stl=t=>{const b=new ArrayBuffer(84+t.length*50),d=new DataView(b);d.setUint32(80,t.length,true);let o=84;for(const q of t){const m=q.map(p=>[p[0],-p[2],p[1]]),[a,B,c]=m,u=B.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;[...n.map(x=>x/l),...a,...B,...c].forEach((x,i)=>d.setFloat32(o+i*4,x,true));o+=50}return b};
/* case and lid side by side in one file, both flat on the bed */
const file=()=>{const gap=v.w/2+4;return stl([...tri[0].map(q=>q.map(p=>[p[0]-gap,p[1],p[2]])),...tri[1].map(q=>q.map(p=>[p[0]+gap,p[1],p[2]]))])};
$('stl').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file()],{type:'model/stl'}));a.download=`case-${v.w}x${v.d}x${v.h}.stl`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Saved. Open the file in your slicer. The case and lid are both in it.')};
build();S.start(dt=>{now+=(open-now)*(still?1:1-Math.exp(-dt*6));place();
  if(print>=0){print+=dt/9;const H=v.h*U,q=Math.min(print,1)*H,n=outer.length,f=print*46%1*n,a=outer[Math.floor(f)%n],b=outer[(Math.floor(f)+1)%n],k=f%1;plane.constant=q+root.position.y;head.position.set((a[0]+(b[0]-a[0])*k)*U,q,(a[2]+(b[2]-a[2])*k)*U);if(print>=1){print=-1;plane.constant=99;head.visible=false;lid.visible=true;$('print').textContent='Watch it print';say('Done. Change a slider to make a different one.')}}});
window.__demo={v,tri:()=>tri,volume,file,printing:()=>print>=0};
}catch(e){studioFail(e)}
