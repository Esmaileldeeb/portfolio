/* FarmBot demo: a gantry that waters the plants you choose. */
try{
const S=studio(document.getElementById('demo'),{yaw:.62,pitch:.5,r:4.1,target:[-.1,1.65,0],span:5.6}),{T,root,M,mat,add,box,cyl,rail,rnd,clamp,lin,still}=S,Q=Math.PI/2,$=i=>document.getElementById(i);
const wood=S.canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#a8713f';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){const y=rnd()*h,a=rnd()*4;c.strokeStyle=`rgba(${rnd()<.5?'70,38,16':'214,160,104'},${.08+rnd()*.2})`;c.lineWidth=.5+rnd()*2;c.beginPath();for(let x=0;x<=w;x+=32)c.lineTo(x,y+Math.sin(x*.006+a)*5);c.stroke()}for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h;for(let r=11;r>1;r-=2){c.strokeStyle='rgba(66,34,14,.45)';c.beginPath();c.ellipse(x,y,r*2,r,0,0,7);c.stroke()}}});
const W=mat('#ffffff',0,.72,{map:wood});
for(const z of[-2.06,2.06])for(const y of[.24,.62])box(null,6.4,.36,.13,W,0,y,z,.02);for(const x of[-3.14,3.14])for(const y of[.24,.62])box(null,4,.36,.13,W,x,y,0,.02).rotation.y=Q;
/* soil: lumpy ground with a grainy texture */
const grain=S.canvasTex(512,512,(c,w,h)=>{c.fillStyle='#4a2f1e';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd();c.fillStyle=v<.5?`rgba(24,13,7,${rnd()*.6})`:v<.96?`rgba(122,84,56,${rnd()*.5})`:'rgba(200,180,150,.5)';const s=1+rnd()*3;c.fillRect(rnd()*w,rnd()*h,s,s)}});grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2);
const sg=new T.PlaneGeometry(6.2,4,120,80);sg.rotateX(-Q);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*3.1+z)*.018+Math.sin(z*5.3-x*2)*.016+(rnd()-.5)*.035)}sg.computeVertexNormals()}
add(null,sg,mat('#ffffff',0,.98,{map:grain}),0,.66,0);
/* plants */
const leaf=(L,B,curl)=>{const g=new T.PlaneGeometry(1,1,4,8),p=g.attributes.position,q=[];for(let i=0;i<p.count;i++){const u=p.getX(i)*2,t=p.getY(i)+.5,w=Math.sin(Math.PI*Math.pow(t*.96+.02,.62))*B;q.push(.62+.3*t+.2*(1-Math.min(1,Math.abs(u)*4)),.62+.3*t+.2*(1-Math.min(1,Math.abs(u)*4)),.6+.2*t);p.setXYZ(i,u*w,t*L,Math.abs(u)*w*.35-curl*t*t+Math.sin(t*16+u*2)*.012*Math.abs(u))}g.setAttribute('color',new T.Float32BufferAttribute(q,3));g.computeVertexNormals();return g};
const kinds=[{n:20,g:leaf(.44,.17,.2),c:['#6da33a','#86b94c','#4f8a2e'],lay:i=>[.18+i/20*1.02,i*2.4,.55+.45*i/20]},{n:20,g:leaf(.62,.065,.12),c:['#3f7d3a','#5c9b45','#2f6a35'],lay:i=>[.12+(i%5)*.13,i*2.4,.7+(i%4)*.12]}];
const plants=[],N=15,o=new T.Object3D(),col=new T.Color();
const leaves=kinds.map(k=>{const m=new T.InstancedMesh(k.g,mat('#ffffff',0,.55,{side:T.DoubleSide,vertexColors:true,sheen:new T.Color(.05,.12,.03)}),k.n*N);m.castShadow=m.receiveShadow=true;m.count=0;m.frustumCulled=false;root.add(m);return m});
const spot=S.canvasTex(128,128,(c)=>{const g=c.createRadialGradient(64,64,6,64,64,63);g.addColorStop(0,'rgba(14,7,3,.95)');g.addColorStop(.6,'rgba(14,7,3,.75)');g.addColorStop(1,'rgba(14,7,3,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
for(let i=0;i<N;i++){const c=i%5,r=Math.floor(i/5),k=(c+r)%2,x=-2.3+c*1.15,z=-1.2+r*1.2,p={i,x,z,k,at:leaves[k].count,wet:[.9,.12,.7,.8,.1,.75,.85,.15,.95,.7,.1,.8,.7,.12,.85][i],last:-1,s:.95+rnd()*.25};
  leaves[k].count+=kinds[k].n;for(let j=0;j<kinds[k].n;j++)leaves[k].setColorAt(p.at+j,col.copy(lin(kinds[k].c[j%3])));
  p.damp=new T.Mesh(new T.PlaneGeometry(1.15,1.15),new T.MeshStandardMaterial({map:spot,transparent:true,depthWrite:false,roughness:.62,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-4}));p.damp.rotation.x=-Q;p.damp.position.set(x,.715,z);root.add(p.damp);
  p.hit=new T.Mesh(new T.CylinderGeometry(.45,.45,.7,12),new T.MeshBasicMaterial({visible:false}));p.hit.position.set(x,.95,z);p.hit.userData.id=i;root.add(p.hit);plants.push(p)}
const grow=p=>{if(Math.abs(p.wet-p.last)<.01)return;p.last=p.wet;const k=kinds[p.k],m=leaves[p.k],w=1-clamp(p.wet*2.2);p.damp.material.opacity=clamp(p.wet*1.1);
  for(let j=0;j<k.n;j++){const[t,a,s]=k.lay(j);o.position.set(p.x,.69,p.z);o.rotation.set(0,0,0);o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=Math.min(1.62,t+w*(.45+.35*(j%3)/2));o.scale.setScalar(s*p.s*(1-w*.14));o.updateMatrix();m.setMatrixAt(p.at+j,o.matrix)}m.instanceMatrix.needsUpdate=true};
/* the machine */
const motor=(g,x,y,z,rx=0,rz=0)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q);box(q,.42,.3,.42,M.black,0,0,0,.05);for(const s of[-1,1])box(q,.42,.07,.42,M.alu,0,s*.18,0,.05);cyl(q,.045,.2,M.steel,0,.3,0);return q};
const wheel=(g,x,y,z,rx=Q)=>{const w=new T.Group();w.position.set(x,y,z);w.rotation.x=rx;g.add(w);cyl(w,.12,.1,M.rubber,0,0,0);cyl(w,.055,.12,M.steel,0,0,0);cyl(w,.03,.15,M.black,0,0,0,0,0,0,6);return w};
for(const z of[-2.06,2.06]){rail(null,1,2,6.5,M.alu,0,1.0,z,0,Q);for(const x of[-2.6,0,2.6])box(null,.3,.3,.03,M.black,x,.76,z+Math.sign(z)*.08,.01);box(null,6.4,.012,.06,M.rubber,0,1.21,z,.003)}
const G=new T.Group();root.add(G);const wheels=[];
for(const s of[-1,1]){box(G,.62,.62,.05,M.bone,0,1.12,s*2.24,.02);for(const x of[-.2,.2]){wheels.push(wheel(G,x,1.32,s*2.12),wheel(G,x,.76,s*2.12))}rail(G,2,1,1.75,M.alu,0,2.16,s*2.32,Q);motor(G,0,1.12,s*2.52,s*Q);box(G,.5,.4,.05,M.bone,0,2.88,s*2.24,.02);for(const a of[-.17,.17])for(const y of[2.78,2.98])cyl(G,.032,.05,M.steel,a,y,s*2.275,Q,0,0,6)}
rail(G,1,2,4.6,M.alu,0,3.02,0);box(G,.05,.012,4.4,M.rubber,0,3.235,0,.003);
const C=new T.Group();G.add(C);box(C,.05,.74,.62,M.cop,.15,3.02,0,.02);for(const z of[-.2,.2])for(const y of[2.72,3.33])wheels.push((w=>{w.rotation.set(0,0,0);w.rotation.x=Q;w.rotation.z=0;return w})(wheel(C,0,y,z)));motor(C,.42,3.62,0);box(C,.5,.05,.5,M.bone,.4,3.42,0,.02);
for(const z of[-.14,.14])box(C,.12,.14,.1,M.black,.22,2.9,z,.02);
const Z=new T.Group();C.add(Z);rail(Z,1,1,2.1,M.alu,.36,2.75,0,Q);cyl(Z,.035,2,M.steel,.55,2.75,0);box(Z,.34,.24,.34,M.bone,.42,1.66,0,.04);cyl(Z,.1,.16,M.brass,.42,1.47,0);cyl(Z,.05,.12,M.brass,.42,1.34,0);
{const c=new T.CatmullRomCurve3([[.5,1.72,.1],[.72,2.1,.16],[.66,3,.2],[.55,3.75,.18]].map(p=>new T.Vector3(...p)));add(Z,new T.TubeGeometry(c,40,.035,10),mat('#3aa0d8',0,.2,{clearcoat:1}))}
const chain=[];for(let i=0;i<20;i++)chain.push(box(G,.16,.1,.2,M.black,-.2,0,0,.02));
const drops=new T.InstancedMesh(new T.SphereGeometry(.026,8,6),mat('#9bd8f5',0,.05,{transparent:true,opacity:.85}),40);drops.frustumCulled=false;root.add(drops);
/* control */
const pos={x:-2.3,z:-1.2,y:1},queue=[];let job=null,flow=0,t=0;const say=s=>$('say').textContent=s;
const cells=plants.map(p=>{const b=document.createElement('button');b.type='button';b.onclick=()=>send(p.i);$('map').append(b);return b});
const dry=()=>plants.filter(p=>p.wet<.35);
const send=i=>{if(queue.includes(i)||(job&&job.i===i))return;queue.push(i);say(`Plant ${i+1} is in the queue.`);ui()};
$('all').onclick=()=>{const d=dry();if(!d.length){say('Every plant has enough water.');return}/* nearest first */let x=pos.x,z=pos.z;while(d.length){d.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));const p=d.shift();x=p.x;z=p.z;if(!queue.includes(p.i)&&!(job&&job.i===p.i))queue.push(p.i)}say(`Watering ${queue.length} dry plants, nearest first.`);ui()};
$('dryout').onclick=()=>{plants.forEach(p=>p.wet=Math.min(p.wet,.05+rnd()*.5));say('A hot day went by. Some plants are thirsty.');ui()};
const ui=()=>{plants.forEach((p,i)=>{const s=(job&&job.i===i)?'being watered':queue.includes(i)?'in the queue':p.wet<.35?'dry':'watered',b=cells[i];if(b.dataset.s!==s){b.dataset.s=s;b.setAttribute('aria-label',`Plant ${i+1}, ${s}`);b.title=`Plant ${i+1}, ${s}`}b.style.setProperty('--w',Math.round(p.wet*100)+'%')});
  $('xyz').textContent=`X ${Math.round((pos.x+2.3)*200)}  Y ${Math.round((pos.z+1.2)*200)}  Z ${Math.round((1-pos.y)*-300)||0}`};
const go=(v,to,step)=>Math.abs(to-v)<=step?to:v+Math.sign(to-v)*step;
S.pick(plants.map(p=>p.hit),send);
let uiT=0;
S.start(dt=>{t+=dt;if(!job&&queue.length){job=plants[queue.shift()];ui()}
  const f=still?99:1;flow=0;
  if(job){const far=Math.hypot(job.x-pos.x,job.z-pos.z);if(far>.002){if(pos.y<1)pos.y=go(pos.y,1,dt*2.6*f);else{const v=dt*2.3*f*clamp(far*2.2,.12,1);pos.x=go(pos.x,job.x,v);pos.z=go(pos.z,job.z,v)}}
    else if(pos.y>.02&&job.wet<.98)pos.y=go(pos.y,0,dt*2.2*f);else if(job.wet<.98){flow=1;job.wet=Math.min(1,job.wet+dt*.75*f)}
    else{const n=job.i+1;job=null;say(queue.length?`Plant ${n} watered. ${queue.length} to go.`:`Plant ${n} watered. The gantry is ready.`)}}
  else pos.y=go(pos.y,1,dt*2*f);
  plants.forEach(p=>{if(p!==job)p.wet=Math.max(.04,p.wet-dt*.004);grow(p)});
  G.position.x=pos.x-.42;C.position.z=pos.z;Z.position.y=(pos.y-1)*.36+.12;wheels.forEach((w,i)=>w.rotation.y=(i<8?pos.x:pos.z)*8);
  chain.forEach((l,i)=>{const e=2.1,a=pos.z,len=20*.19,u=i*.19,top=(len-(e-a)*0-.6)/2,b=(e+a)/2+top/2-.4;/* lower run, bend, upper run */let y=3.27,z=e-u;if(z<a-.1){z=a-.1;y=3.27+Math.min(.5,(e-u-a)*-.06)}l.position.set(-.2,y,Math.max(z,-2.2));l.visible=e-u>=a-.1});
  for(let i=0;i<40;i++){const q=(t*2.4+i/40)%1,a=i*2.4;if(flow){o.position.set(pos.x+Math.cos(a)*q*.13,1.28+Z.position.y-q*(.5+Z.position.y+.05),pos.z+Math.sin(a)*q*.13);o.scale.setScalar(1)}else{o.position.set(0,-5,0);o.scale.setScalar(.001)}o.rotation.set(0,0,0);o.updateMatrix();drops.setMatrixAt(i,o.matrix)}drops.instanceMatrix.needsUpdate=true;
  if((uiT+=dt)>.12){uiT=0;ui()}});
ui();window.__demo={plants,pos,queue,busy:()=>!!job||queue.length>0};
}catch(e){studioFail(e)}
