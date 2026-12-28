/* The home page: one pool of parts, eight machines. Every frame each real part is placed
   between its slot in this machine and its slot in the next. The models are in models.js. */
{
const T=window.THREE,cv=document.getElementById('stage'),note=document.getElementById('load');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);

try{
  if(!T)throw new Error('three.js did not load');
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<820?1.6:2));const floor=KIT.light(R,sc,6);
  const turn=new T.Group();sc.add(turn);

  const X=MODELS,M=[X.dog(),X.farm(),X.rov(),X.lego(),X.human(),X.board(),X.printer(),X.armM()];
  const far=new T.Object3D();far.scale.setScalar(.001);far.position.set(0,1.6,0);far.userData.c=new T.Color(KIT.C.steel).convertSRGBToLinear();far.userData.m=[1,.3,2];far.updateMatrixWorld(true);
  const parts=KIT.meshes(turn,k=>Math.max(...M.map(m=>m.slots[k].length)));
  const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
  const pa=new T.Vector3(),pb=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),sa=new T.Vector3(),sb=new T.Vector3(),mx=new T.Matrix4(),col=new T.Color(),sp=new T.Quaternion(),eu=new T.Euler();

  const place=(x,t)=>{
    const i=clamp(Math.floor(x),0,M.length-1),j=Math.min(i+1,M.length-1);let f=clamp(((x-i)-.22)/.56);if(still)f=Math.round(f);
    const A=M[i],B=M[j];
    A.tick(t);A.root.updateMatrixWorld(true);if(f>0&&A!==B){B.tick(t);B.root.updateMatrixWorld(true)}
    for(const[key,mesh,am]of parts){const a=A.slots[key],b=B.slots[key],n=mesh.count;
      am.needsUpdate=true;for(let q=0;q<n;q++){const so=a[q]||far,to=b[q]||far,r=rnd(q+key.charCodeAt(0)*37),mt=(u0=>(u0<.5?so:to).userData.m)(clamp(f*1.5-rnd(q+key.charCodeAt(0)*37)*.5)),u=sm(clamp(f*1.5-r*.5));am.setXYZ(q,...mt);
        if(u<=0||u>=1){const o=u<=0?so:to;mesh.setMatrixAt(q,o.matrixWorld);mesh.setColorAt(q,o.userData.c);continue}
        so.matrixWorld.decompose(pa,qa,sa);to.matrixWorld.decompose(pb,qb,sb);const w=Math.sin(u*Math.PI),an=r*TAU*3;
        pa.lerp(pb,u);pa.x+=Math.cos(an)*w*(1+r*1.5);pa.y+=w*(.3+rnd(q+99)*1.9);pa.z+=Math.sin(an)*w*(1+r*1.2);
        qa.slerp(qb,u);eu.set(w*r*2.4,w*3*(r-.5),0);qa.multiply(sp.setFromEuler(eu));sa.lerp(sb,u);
        mesh.setMatrixAt(q,mx.compose(pa,qa,sa));mesh.setColorAt(q,col.copy(so.userData.c).lerp(to.userData.c,u))}
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
    const e=sm(f),mix=(p,d)=>{const m=A[p]===undefined?d:A[p],n=B[p]===undefined?d:B[p];return m+(n-m)*e};
    floor.material.opacity=mix('shade',.42);return{f,yaw:mix('yaw',0),mid:mix('mid',2),r:mix('r',3.2)};
  };

  /* scroll position -> which machine, and the colour of the world */
  const ch=[...document.querySelectorAll('[data-w]')],W=ch.map(c=>new T.Color(c.dataset.w));let pts=[],W0=0,H0=0,top5=0,end4=0,wide=true;
  /* pts: [scroll position, machine number]. The machine for any scroll position is read between two of them. */
  const measure=()=>{W0=innerWidth;wide=W0>820;const y=scrollY,box=c=>c.getBoundingClientRect(),L=ch.length-1;H0=wide?innerHeight:cv.clientHeight;R.setSize(W0,H0,false);
    end4=box(ch[L-1]).bottom+y;top5=box(ch[L]).top+y;pts=[];
    if(wide){ch.forEach((c,i)=>{const r=box(c);pts.push([r.top+y+Math.min(r.height,H0)/2-H0/2,i])});return}
    /* phone: hold while a text rests under the stage, rebuild while one text makes room for the next */
    const sv=H0/.5;ch.forEach((c,i)=>{const r=box(c),d=c.querySelector('div'),h=d.offsetHeight,t=Math.min(H0,sv-h);d.style.setProperty('--t',t+'px');
      if(i===L){pts.push([r.top+y-sv,i]);return}
      const T=r.top+y+(i?0:H0);if(i)pts.push([T-H0,i-.2]);pts.push([Math.max(r.bottom+y-t-h,T-H0+1),i+.2])})};
  const where=()=>{const y=scrollY;if(y<=pts[0][0])return Math.round(pts[0][1]);for(let i=0;i<pts.length-1;i++){const[a,m]=pts[i],[b,n]=pts[i+1];if(y<b)return m+(n-m)*(y-a)/(b-a)}return ch.length-1};
  let px=0,ps=0,cur=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse')px=e.clientX/innerWidth-.5});
  /* finger: swipe the stage sideways to turn the machine, up and down still scrolls */
  let spin=0,fling=0,hold=null;cv.addEventListener('pointerdown',e=>{hold=e.clientX;fling=0});cv.addEventListener('pointermove',e=>{if(hold===null)return;fling=(e.clientX-hold)*.011;spin+=fling;hold=e.clientX;if(still)frame(.4,true)});for(const n of['pointerup','pointercancel','pointerleave'])cv.addEventListener(n,()=>hold=null);
  const frame=(t,snap)=>{const x=where();cur=snap?x:cur+(x-cur)*.16;if(Math.abs(x-cur)>1.2)cur=x;ps+=(px-ps)*.06;
    if(hold===null){spin+=fling;fling*=.94}const s=place(cur,t),nav=62,rw=wide?W0*.54:W0*.96,rh=wide?H0*.86:(H0-nav)*.95,cx=wide?W0*.715:W0*.5,cy=wide?H0*.54:nav+(H0-nav)*.5,go=wide?0:Math.sin(s.f*Math.PI),tn=Math.tan(cam.fov*Math.PI/360),d=Math.max(s.r*H0/(rw*tn),s.r*.93*H0/(rh*tn))*(1+go*.16);
    turn.rotation.y=s.yaw+spin+(wide||still?0:sm(s.f)*TAU)+ps*.9+(still?0:Math.sin(t*.25)*.1);cam.aspect=W0/H0;cam.position.set(0,s.mid+d*.24,d);cam.lookAt(0,s.mid,0);cam.setViewOffset(W0,H0,W0/2-cx,H0/2-cy,W0,H0);
    const i=Math.min(Math.floor(cur),W.length-2),f=sm(clamp((cur-i-.2)/.6));document.documentElement.style.setProperty('--world','#'+col.copy(W[i]).lerp(W[i+1],f).getHexString());
    R.render(sc,cam)};
  let t0=0,clock=0,busy=false;const seen=()=>scrollY<end4||scrollY+H0>top5;
  const loop=n=>{if(document.hidden||!seen()){busy=false;return}clock+=t0?Math.min(.05,(n-t0)/1000):0;t0=n;frame(clock,false);requestAnimationFrame(loop)};
  const wake=()=>{if(window.__hold)return;if(still){frame(.4,true);return}if(!busy&&seen()&&!document.hidden){busy=true;t0=0;requestAnimationFrame(loop)}};
  addEventListener('scroll',wake,{passive:true});document.addEventListener('visibilitychange',wake);
  const size=new ResizeObserver(()=>{measure();frame(still?.4:clock,true);wake()});size.observe(document.body);addEventListener('resize',()=>{measure();frame(still?.4:clock,true)});
  measure();frame(still?.4:0,true);note.remove();wake();window.__frame=t=>{measure();frame(t,true)};window.__parts=parts.map(p=>[p[0],p[1].count]);
}catch(e){cv.remove();note.textContent='The 3D machines can’t run in this browser, but everything else works.';note.style.maxWidth='26ch';console.error(e)}
}
