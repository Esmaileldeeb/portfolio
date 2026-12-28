/* One pool of parts, eight machines. Each machine is a set of invisible, animated "slots";
   every frame each real part is placed between its slot in this machine and its slot in the next. */
{
const T=window.THREE,cv=document.getElementById('stage'),note=document.getElementById('load');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C={bone:'#f1e7d4',dark:'#14292b',cop:'#f0813c',steel:'#93aaa8',petrol:'#127078',leaf:'#7fbb45',leaf2:'#4f9136',soil:'#4a2c1b',wood:'#c98a55',sky:'#58b9e6',gold:'#e8b04e',board:'#0d6a5c',black:'#0b1415',white:'#ffffff'};
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);

/* ---- tiny modelling kit ---- */
const kit=()=>{
  const root=new T.Group(),slots={b:[],c:[]};
  const g=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);(p||root).add(o);return o};
  const add=k=>(p,w,h,d,col,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Object3D();o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.userData.c=new T.Color(col).convertSRGBToLinear();(p||root).add(o);slots[k].push(o);return o};
  const box=add('b'),raw=add('c');
  const cyl=(p,r,h,col,x,y,z,rx,rz)=>raw(p,r*2,h,r*2,col,x,y,z,rx||0,0,rz||0);
  return{root,slots,g,box,cyl};
};
const Q=Math.PI/2;

/* 1. Robot dog: 12 servos, trot gait solved with two-link inverse kinematics */
function dog(){
  const k=kit(),{g,box,cyl}=k,B=g(null,0,2.15,0);
  box(B,3.5,.5,1.25,C.bone);box(B,3.1,.16,1.4,C.dark,0,-.3,0);box(B,2.1,.1,.95,C.board,-.2,.32,0);box(B,.6,.12,.5,C.black,-.1,.41,0);
  box(B,.95,.3,.8,C.cop,-1.05,.42,0);for(let i=0;i<6;i++)box(B,.07,.14,.07,C.gold,.35+i*.12,.42,.32);
  cyl(B,.34,.3,C.dark,.95,.42,0);cyl(B,.3,.1,C.cop,.95,.6,0);
  for(const s of[-1,1])for(const x of[-1.1,-.35,.4,1.15])cyl(B,.06,.05,C.steel,x,0,s*.64,Q);
  const H=g(B,2.05,.35,0);box(H,.95,.7,.9,C.bone);box(H,.08,.46,.74,C.black,.5,.04,0);
  for(const s of[-1,1]){cyl(H,.12,.06,C.cop,.56,.07,s*.2,0,Q);box(H,.3,.36,.1,C.dark,-.2,.46,s*.34,0,0,-.25)}box(H,.24,.14,.4,C.dark,.58,-.22,0);cyl(B,.16,.6,C.steel,1.7,.15,0,0,Q);
  const tail=g(B,-1.75,.15,0);box(tail,.75,.1,.1,C.cop,-.32,.18,0,0,0,-.5);
  const legs=[[1.35,1,0],[1.35,-1,.5],[-1.35,1,.5],[-1.35,-1,0]].map(([x,s,ph])=>{
    const hip=g(B,x,-.12,s*.82);box(hip,.62,.5,.34,C.dark);cyl(hip,.2,.44,C.cop,0,0,s*.06,Q);
    const up=g(hip,0,0,s*.24);box(up,.32,1.05,.2,C.bone,0,-.5,0);box(up,.2,.6,.24,C.petrol,0,-.42,0);
    const kn=g(up,0,-1.05,0);cyl(kn,.19,.3,C.dark,0,0,0,Q);box(kn,.2,.92,.16,C.steel,0,-.46,0);cyl(kn,.16,.26,C.cop,0,-.95,0,Q);
    return{up,kn,ph}});
  k.tick=t=>{const w=t*1.25;B.position.y=2.06+Math.sin(w*TAU*2)*.035;B.rotation.z=Math.sin(w*TAU)*.018;H.rotation.z=Math.sin(t*1.3)*.09;H.rotation.y=Math.sin(t*.8)*.28;tail.rotation.y=Math.sin(t*9)*.4;
    for(const l of legs){const p=(w+l.ph)%1,sw=p<.5,u=sw?p*2:(p-.5)*2,x=(sw?-.42+.84*sm(u):.42-.84*u)-.05,y=-1.72+(sw?Math.sin(u*Math.PI)*.42:0),a=1.05,b=.95,d=Math.min(a+b-.01,Math.hypot(x,y));
      const kneeA=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),off=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),dir=Math.atan2(x,-y);
      l.up.rotation.z=dir-off;l.kn.rotation.z=kneeA}};
  k.yaw=-.62;k.mid=1.65;k.r=3.1;return k;
}

/* 2. FarmBot: gantry tending a planted bed */
function farm(){
  const k=kit(),{g,box,cyl}=k;
  box(null,6.2,.55,.16,C.wood,0,.55,1.95);box(null,6.2,.55,.16,C.wood,0,.55,-1.95);box(null,.16,.55,4.05,C.wood,3.05,.55,0);box(null,.16,.55,4.05,C.wood,-3.05,.55,0);
  box(null,6,.4,3.8,C.soil,0,.5,0);for(const x of[-2.9,2.9])for(const z of[-1.85,1.85])box(null,.24,.6,.24,C.dark,x,.2,z);
  const P=[];for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-2.2+i*1.1,z=-1.15+j*1.15,p=g(null,x,.7,z),s=.75+((i*7+j*5)%4)*.13;p.scale.setScalar(s);cyl(p,.045,.5,C.leaf2,0,.25,0);
    box(p,.52,.05,.24,C.leaf,.24,.42,0,0,0,.5);box(p,.52,.05,.24,C.leaf,-.24,.42,0,0,0,-.5);box(p,.24,.05,.52,C.leaf2,0,.36,.24,-.5,0,0);if((i+j)%3===0)cyl(p,.12,.2,C.cop,0,.6,0);P.push([x,z,p])}
  for(const z of[-2.1,2.1]){box(null,6.4,.12,.14,C.steel,0,.92,z)}
  const br=g(null);for(const z of[-2.1,2.1]){box(br,.36,2.1,.18,C.bone,0,2,z);box(br,.75,.32,.26,C.dark,0,1.05,z);for(const x of[-.24,.24])cyl(br,.11,.32,C.cop,x,.98,z,Q)}
  box(br,.3,.34,4.5,C.bone,0,3.05,0);box(br,.06,.1,4.2,C.steel,.18,3.05,0);
  const car=g(br);box(car,.62,.62,.6,C.dark,.12,3.05,0);box(car,.36,.36,.36,C.cop,.12,3.55,0);
  const tool=g(car);box(tool,.14,2,.14,C.steel,.34,2.75,0);cyl(tool,.17,.36,C.bone,.34,1.68,0);cyl(tool,.07,.24,C.cop,.34,1.42,0);
  const drops=[];for(let i=0;i<5;i++)drops.push(cyl(tool,.035,.1,C.sky,.34,1.2,0));
  const N=P.length,ord=[...P.keys()].map(i=>{const c=Math.floor(i/3),r=i%3;return c*3+(c%2?2-r:r)});
  k.tick=t=>{const f=t/1.9,i=Math.floor(f),u=f-i,m=sm(clamp(u/.45)),a=P[ord[i%N]],b=P[ord[(i+1)%N]];br.position.x=a[0]+(b[0]-a[0])*m-.34;car.position.z=a[1]+(b[1]-a[1])*m;
    const dip=u>.45?Math.sin((u-.45)/.55*Math.PI):0;tool.position.y=.12-dip*.12+ .1;drops.forEach((d,n)=>{const q=(t*2.2+n/5)%1,on=dip>.25?1:.001;d.position.y=1.28-q*.5;d.scale.set(.07*on,.1*on,.07*on)});
    P.forEach(([, ,p],n)=>{p.rotation.z=Math.sin(t*1.4+n)*.04})};
  k.yaw=-.55;k.mid=1.75;k.r=3.75;return k;
}

/* 3. ROV: six thrusters, gripper, tether */
function rov(){
  const k=kit(),{g,box,cyl}=k,R=g(null,0,2.1,0);
  for(const z of[-1.15,1.15]){box(R,3.5,.2,.12,C.bone,0,.95,z);box(R,3.5,.2,.12,C.bone,0,-1,z);for(const x of[-1.6,0,1.6])box(R,.2,2,.12,C.bone,x,0,z);box(R,3.1,.16,.2,C.dark,0,-1.2,z)}
  box(R,1.45,.46,2.2,C.cop,-.9,1.18,0);box(R,1.45,.46,2.2,C.cop,.9,1.18,0);
  for(const x of[-1.5,1.5])cyl(R,.07,2.3,C.steel,x,-.9,0,Q);
  cyl(R,.46,2.5,C.steel,0,.25,0,0,Q);cyl(R,.5,.16,C.dark,1.3,.25,0,0,Q);cyl(R,.5,.16,C.dark,-1.3,.25,0,0,Q);cyl(R,.38,.2,C.sky,1.46,.25,0,0,Q);cyl(R,.16,.12,C.black,1.58,.25,0,0,Q);cyl(R,.28,1.7,C.petrol,0,-.55,0,0,Q);
  const props=[];const th=(x,y,z,rx,rz,ry)=>{const h=g(R,x,y,z);h.rotation.set(rx,ry||0,rz,'YXZ');cyl(h,.34,.3,C.dark);cyl(h,.12,.5,C.cop);const p=g(h,0,.19,0);box(p,.56,.04,.13,C.gold);box(p,.13,.04,.56,C.gold);props.push(p)};
  for(const x of[-1,1])for(const z of[-1.5,1.5])th(x*1.5,-.35,z,0,Q,(x*z>0?-1:1)*.7);th(0,.75,-1.5,0,0);th(0,.75,1.5,0,0);
  for(const z of[-.75,.75]){cyl(R,.17,.26,C.dark,1.72,.8,z,0,Q);cyl(R,.13,.06,C.white,1.87,.8,z,0,Q)}
  const arm=g(R,1.6,-.85,0);box(arm,1.1,.16,.2,C.steel,.4,0,0);box(arm,.24,.3,.44,C.dark,1,0,0);const f1=g(arm,1.1,0,.14),f2=g(arm,1.1,0,-.14);box(f1,.55,.14,.08,C.cop,.26,0,.04);box(f2,.55,.14,.08,C.cop,.26,0,-.04);
  const tet=[];for(let i=0;i<14;i++)tet.push(cyl(null,.05,.36,C.gold));
  const bub=[];for(let i=0;i<16;i++)bub.push(box(null,.09,.09,.09,C.sky));
  k.tick=t=>{R.position.set(Math.sin(t*.5)*.18,2.15+Math.sin(t*.9)*.16,0);R.rotation.set(Math.sin(t*.7)*.06,Math.sin(t*.35)*.22,Math.sin(t*.8+1)*.07);props.forEach((p,i)=>p.rotation.y=t*(i%2?13:-13));const o=.12+.25*(.5+.5*Math.sin(t*1.6));f1.rotation.y=-o;f2.rotation.y=o;
    tet.forEach((s,i)=>{const u=i/13,w=Math.sin(t*1.1-i*.45)*u*.22;s.position.set(R.position.x-1.6-u*1.9+w,R.position.y+1.4+u*u*2.5,w);s.rotation.z=1.35-u*1});
    bub.forEach((b,i)=>{const q=(t*.22+i*.137)%1,s=.05+.09*((i*5%7)/7);b.position.set(Math.sin(i*2.4)*2.1+Math.sin(t*2+i)*.1,q*5.4-.4,Math.cos(i*1.7)*1.9);b.scale.setScalar(s*Math.sin(q*Math.PI)+.001);b.rotation.set(t+i,t*.7,0)})};
  k.yaw=-.62;k.mid=2.25;k.r=3.2;k.shade=.12;return k;
}

/* 4. Brick-built competition robot: fetches a mission piece, brings it home, takes it back */
function lego(){
  const k=kit(),{g,box,cyl}=k,YEL='#ffc62e',RED='#e2453a',AZ='#3fb3e0',BLK='#20282b',G2='#5b6a6e';
  box(null,7,.16,4.2,'#e9dfc8',0,.0,0);for(const z of[-2.12,2.12])box(null,7.24,.42,.12,C.wood,0,.13,z);for(const x of[-3.56,3.56])box(null,.12,.42,4.12,C.wood,x,.13,0);
  box(null,5.2,.02,.1,BLK,.1,.09,0);box(null,.1,.02,2.6,BLK,1.7,.09,0);box(null,1.5,.02,1.9,AZ,-2.6,.088,0);box(null,1.1,.02,.9,C.leaf,2.7,.088,-1.35);box(null,1.1,.02,.9,YEL,.4,.088,1.45);
  const brick=(p,w,h,d,col,x,y,z,nx,nz)=>{box(p,w,h,d,col,x,y,z);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)cyl(p,.075,.07,col,x-w/2+(i+.5)*w/nx,y+h/2+.03,z-d/2+(j+.5)*d/nz)};
  brick(null,.66,.3,.66,RED,2.75,.24,-1.35,2,2);brick(null,.66,.3,.66,YEL,2.75,.54,-1.35,2,2);brick(null,.34,.6,.34,C.leaf2,2.75,.99,-1.35,1,1);
  brick(null,.9,.26,.44,AZ,.4,.22,1.5,3,1);const lev=g(null,.4,.4,1.5);box(lev,.1,.9,.1,G2,0,.4,0);box(lev,.34,.2,.2,RED,0,.86,0);
  const B=g(null,0,.08,0);B.scale.setScalar(1.45);box(B,1.75,.3,.96,BLK,0,.42,0);brick(B,1.5,.26,.96,BLK,-.08,.7,0,4,3);
  box(B,.98,.36,.78,C.white,-.2,1.0,0);box(B,.6,.03,.6,BLK,-.12,1.19,0);const dots=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if([[1,1],[1,3],[3,0],[4,1],[4,2],[4,3],[3,4]].some(([a,b])=>a===i&&b===j))dots.push(box(B,.085,.03,.085,YEL,-.34+i*.11,1.21,-.22+j*.11));cyl(B,.07,.05,AZ,-.56,1.19,0);
  for(const s of[-1,1]){box(B,1.95,.17,.13,YEL,.02,.62,s*.56);for(let i=0;i<5;i++)cyl(B,.045,.15,BLK,-.7+i*.36,.62,s*.565,Q)}
  const wh=[-1,1].map(s=>{const w=g(B,-.38,.42,s*.76);cyl(w,.42,.24,BLK,0,0,0,Q);cyl(w,.27,.27,AZ,0,0,0,Q);box(w,.44,.09,.29,C.white);box(w,.09,.44,.29,C.white);return w});cyl(B,.16,.3,G2,.68,.16,0,Q);
  for(const s of[-1,1]){box(B,.2,.26,.2,C.white,.92,.3,s*.3);cyl(B,.06,.05,RED,.92,.15,s*.3)}
  const A=g(B,.72,.78,0);cyl(A,.13,1.02,RED,0,0,0,Q);for(const s of[-1,1]){box(A,1.05,.13,.11,G2,.5,0,s*.36);box(A,.34,.11,.11,YEL,1.1,-.02,s*.36)}box(A,.11,.13,.8,YEL,1.0,0,0);
  const tip=new T.Object3D();tip.position.set(1.32,-.06,0);A.add(tip);const P=g(null);P.scale.setScalar(1.25);brick(P,.5,.24,.5,RED,0,0,0,2,2);brick(P,.26,.24,.26,C.leaf,0,.24,0,1,1);box(P,.1,.1,.66,YEL,0,-.02,0);
  const K=[[0,0,0],[2.2,1,0],[3.2,1,1],[5.2,0,1],[6.2,0,0],[7,0,0],[8,0,1],[10,1,1],[11,1,0],[13,0,0],[14,0,0]],v=new T.Vector3();
  const set=(d,a)=>{const x=-2.05+d*1.35;B.position.x=x;wh.forEach(w=>w.rotation.z=-x/.61);A.rotation.z=-.36+a*.95;k.root.updateMatrixWorld(true);tip.getWorldPosition(v);k.root.worldToLocal(v)};
  set(1,0);const there=v.clone();
  k.tick=t=>{const c=t%14;let i=0;while(c>=K[i+1][0])i++;const a=K[i],b=K[i+1],u=sm((c-a[0])/(b[0]-a[0]));set(a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);P.position.copy(c>2.2&&c<11?v:there);
    dots.forEach((d,n)=>d.scale.y=(Math.sin(t*3+n*.5)>-.7)?.03:.001);lev.rotation.z=Math.sin(t*1.1)*.35};
  k.yaw=-.5;k.mid=1.05;k.r=3.9;return k;
}

/* 5. Humanoid */
function human(){
  const k=kit(),{g,box,cyl}=k,B=g(null,0,2.35,0);
  box(B,1,.42,.62,C.dark,0,0,0);cyl(B,.2,.4,C.steel,0,.32,0);const Tt=g(B,0,.42,0);
  box(Tt,1.5,1.15,.72,C.bone,0,.62,0);box(Tt,.86,.5,.06,C.board,0,.74,.38);box(Tt,.24,.2,.05,C.black,-.12,.76,.42);for(let i=0;i<5;i++)box(Tt,.05,.12,.05,C.gold,.12+i*.07,.62,.42);cyl(Tt,.09,.06,C.cop,.28,.86,.42,Q);
  box(Tt,1,.8,.3,C.dark,0,.62,-.48);box(Tt,1.52,.12,.74,C.cop,0,.12,0);cyl(Tt,.17,.22,C.steel,0,1.28,0);
  const H=g(Tt,0,1.4,0);box(H,.95,.74,.78,C.bone,0,.36,0);box(H,.78,.42,.06,C.black,0,.38,.4);const eyes=[-.19,.19].map(x=>box(H,.17,.17,.05,C.cop,x,.4,.43));for(const s of[-1,1])cyl(H,.17,.12,C.dark,s*.52,.36,0,0,Q);cyl(H,.03,.34,C.steel,.28,.88,0);cyl(H,.07,.1,C.cop,.28,1.06,0);
  const arm=s=>{const sh=g(Tt,s*.95,1,0);cyl(sh,.24,.36,C.cop,0,0,0,0,Q);const u=g(sh,s*.12,0,0);box(u,.3,.78,.32,C.bone,0,-.42,0);const e=g(u,0,-.86,0);cyl(e,.17,.38,C.dark,0,0,0,0,Q);box(e,.26,.68,.28,C.steel,0,-.42,0);const w=g(e,0,-.82,0);box(w,.3,.2,.3,C.dark,0,-.05,0);box(w,.08,.28,.26,C.cop,-.1,-.26,0);box(w,.08,.28,.26,C.cop,.1,-.26,0);return{sh,e,w}};
  const L=arm(-1),R=arm(1);
  const leg=s=>{const h=g(B,s*.36,-.2,0);cyl(h,.23,.44,C.cop,0,0,0,0,Q);box(h,.38,.76,.42,C.bone,0,-.48,0);const n=g(h,0,-.95,0);cyl(n,.2,.46,C.dark,0,0,0,0,Q);box(n,.32,.76,.36,C.steel,0,-.46,0);box(n,.2,.5,.06,C.petrol,0,-.44,.2);const f=g(n,0,-.92,0);box(f,.46,.2,.86,C.dark,0,-.08,.12);box(f,.46,.08,.3,C.cop,0,.05,.4);return{h,n,f}};
  const l=leg(-1),r=leg(1);
  k.tick=t=>{const s=Math.sin(t*1.5);B.position.x=s*.1;B.position.y=2.32+Math.sin(t*3)*.015;Tt.rotation.z=-s*.05;B.rotation.z=0;H.rotation.y=Math.sin(t*.7)*.35;H.rotation.z=Math.sin(t*1.5)*.06;
    R.sh.rotation.z=2.45;R.e.rotation.z=.35+Math.sin(t*5)*.42;L.sh.rotation.x=Math.sin(t*1.5)*.22;L.sh.rotation.z=-.14;L.e.rotation.x=-.45;
    for(const q of[l,r]){q.h.rotation.x=-.16;q.n.rotation.x=.32;q.f.rotation.x=-.16;q.h.rotation.z=-s*.05;q.f.rotation.z=s*.05}
    const bl=(t%3.4)<.13?.12:1;eyes.forEach(e=>e.scale.y=.17*bl)};
  k.yaw=.42;k.mid=2.85;k.r=3.15;return k;
}

/* 6. Sensor board */
function board(){
  const k=kit(),{g,box,cyl}=k,G=g(null,0,2.3,0);
  box(G,6,.14,4,C.board);
  const tr=[[-2.6,-1.4,-.8,-1.4],[-.8,-1.4,-.8,-.7],[.8,-.3,2.3,-.3],[2.3,-.3,2.3,1.3],[-2.6,.8,-1,.8],[-1,.8,-1,.2],[.8,.4,1.5,.4],[1.5,.4,1.5,1.7],[-2.6,1.7,-1.2,1.7],[-1.9,-.4,-1.9,.8],[.3,-1.2,2.7,-1.2],[2.7,-1.2,2.7,.5],[-.3,.8,-.3,1.7],[.3,-1.2,.3,-.7]];
  for(const[a,b,c,d]of tr)box(G,Math.hypot(c-a,d-b)+.07,.03,.07,C.cop,(a+c)/2,.08,(b+d)/2,0,-Math.atan2(d-b,c-a),0);
  box(G,1.5,.2,1.3,C.steel,0,.17,-.05);box(G,1.1,.04,.9,C.bone,0,.29,-.05);for(let i=0;i<6;i++)for(const s of[-1,1])box(G,.1,.05,.2,C.gold,-.6+i*.24,.1,-.05+s*.72);
  const chip=(x,z,w,d,n)=>{box(G,w,.18,d,C.black,x,.16,z);for(let i=0;i<n;i++)for(const s of[-1,1])box(G,.07,.05,.16,C.gold,x-w/2+(i+.5)*w/n,.1,z+s*(d/2+.05))};
  chip(-1.9,-.95,.85,.6,4);chip(1.95,.85,.8,.7,4);chip(-1.6,.45,.55,.45,3);
  box(G,2.9,.2,.4,C.black,0,.17,1.7);for(let i=0;i<10;i++)cyl(G,.05,.5,C.gold,-1.26+i*.28,.42,1.7);
  for(const[x,z]of[[2.45,-1.6],[1.95,-1.6],[1.45,-1.6]]){cyl(G,.2,.46,C.dark,x,.3,z);cyl(G,.2,.05,C.steel,x,.55,z)}
  for(let i=0;i<8;i++)box(G,.2,.1,.12,i%2?C.bone:C.wood,-2.6+i*.3,.12,-1.75+(i>3?.35:0));
  box(G,.75,.4,.6,C.steel,-2.75,.26,.15);box(G,.12,.24,.42,C.black,-3.1,.26,.15);
  for(const x of[-2.75,2.75])for(const z of[-1.75,1.75])cyl(G,.16,.17,C.gold,x,0,z);
  const led=[box(G,.2,.14,.2,C.cop,1.2,.14,-.95),box(G,.2,.14,.2,C.leaf,1.6,.14,-.95)],sig=[];for(let i=0;i<5;i++)sig.push([box(G,.16,.08,.16,C.white,0,.1,0),tr[[0,2,4,10,6][i]]]);
  k.tick=t=>{G.rotation.set(.62+Math.sin(t*.6)*.07,Math.sin(t*.32)*.45,Math.sin(t*.45)*.05);G.position.y=2.35+Math.sin(t*.9)*.1;led.forEach((l,i)=>l.scale.y=.08+.14*(.5+.5*Math.sin(t*4+i*2)));sig.forEach(([o,p],i)=>{const q=(t*.6+i*.21)%1;o.position.x=p[0]+(p[2]-p[0])*q;o.position.z=p[1]+(p[3]-p[1])*q})};
  k.yaw=-.32;k.mid=2.3;k.r=3.3;k.shade=.16;return k;
}

/* 7. A bed-slinger 3D printer making the Warsha nut, layer by layer */
function printer(){
  const k=kit(),{g,box,cyl}=k,SILK=['#ff4a8b','#ff5f72','#ff7a52','#ff8f4c','#ffa347'];
  box(null,4.6,.34,.5,C.dark,0,.2,0);box(null,.5,.34,3.6,C.dark,0,.2,0);for(const s of[-1,1]){box(null,.34,4.1,.34,C.bone,s*2.15,2.3,-.35);cyl(null,.05,3.9,C.steel,s*1.88,2.3,-.35);box(null,.5,.3,.5,C.cop,s*2.15,.5,-.35)}
  box(null,4.7,.34,.38,C.bone,0,4.45,-.35);const bed=g(null,0,.55,0);box(bed,3.3,.14,3.3,C.dark);box(bed,3.1,.06,3.1,C.petrol,0,.1,0);for(const x of[-1.4,1.4])for(const z of[-1.4,1.4])cyl(bed,.12,.16,C.cop,x,-.13,z);
  const X=g(null,0,1,0);box(X,4.4,.24,.24,C.steel,0,.72,-.35);for(const s of[-1,1])box(X,.5,.62,.5,C.dark,s*2.15,.72,-.35);
  const hd=g(X);box(hd,.74,.8,.5,C.bone,0,.72,0);box(hd,.44,.44,.1,C.cop,0,.76,.28);cyl(hd,.15,.24,C.steel,0,.24,0);cyl(hd,.07,.16,C.gold,0,.08,0);
  const sp=g(null,1.2,4.95,-.35);cyl(sp,.56,.34,SILK[2],0,.3,0,Q);cyl(sp,.4,.06,C.dark,0,.3,.2,Q);cyl(sp,.6,.06,C.dark,0,.3,-.2,Q);
  const r=1.12,h=.28,w=.44,P=[...Array(6)].map((_,i)=>[Math.cos(i*TAU/6)*r,Math.sin(i*TAU/6)*r]),bits=[];
  for(let l=0;l<5;l++)for(let i=0;i<6;i++){const a=P[i],b=P[(i+1)%6];bits.push({a,b,y:.13+h*(l+.5),L:Math.hypot(b[0]-a[0],b[1]-a[1]),m:box(bed,1,h*.94,w,SILK[l],0,0,0,0,-Math.atan2(b[1]-a[1],b[0]-a[0]),0),e:cyl(bed,w/2,h*.94,SILK[l],a[0],.13+h*(l+.5),a[1])})}
  k.tick=t=>{const c=(t+10)%13.5,p=clamp(c/9.5)*30,n=Math.min(29,Math.floor(p)),u=p>=30?1:p-n,q=bits[n],x=q.a[0]+(q.b[0]-q.a[0])*u,z=q.a[1]+(q.b[1]-q.a[1])*u,up=clamp((c-9.5)/.8)*clamp((13.5-c)/.6);
    bits.forEach((s,i)=>{const f=clamp(p-i),v=f>0?1:.001;s.m.scale.set(Math.max(.001,s.L*f),h*.94*v,w*v);s.m.position.set(s.a[0]+(s.b[0]-s.a[0])*f/2,s.y,s.a[1]+(s.b[1]-s.a[1])*f/2);s.e.scale.set(w*v,h*.94*v,w*v)});
    bed.position.z=-z*(1-up)+up*.5;hd.position.x=x;X.position.y=.55+.13+h*(Math.floor(n/6)+1)+up*.9;sp.rotation.z=-t*.5};
  k.yaw=-.5;k.mid=2.65;k.r=3.25;return k;
}

/* 8. Robotic arm sorting a block */
function armM(){
  const k=kit(),{g,box,cyl}=k;cyl(null,1.05,.3,C.dark,0,.15,0);cyl(null,.85,.2,C.cop,0,.4,0);
  for(let i=0;i<8;i++)cyl(null,.06,.06,C.steel,Math.cos(i/8*TAU)*.93,.32,Math.sin(i/8*TAU)*.93);
  const Y=g(null,0,.5,0);cyl(Y,.62,.4,C.bone,0,.2,0);for(const s of[-1,1])box(Y,.6,.9,.16,C.bone,0,.7,s*.36);
  const S=g(Y,0,.95,0);cyl(S,.3,.92,C.cop,0,0,0,Q);box(S,.4,2,.46,C.bone,0,1.05,0);box(S,.18,1.4,.5,C.petrol,0,1.05,0);
  const E=g(S,0,2.1,0);cyl(E,.27,.76,C.cop,0,0,0,Q);box(E,.32,1.6,.36,C.bone,0,.85,0);box(E,.5,.5,.5,C.dark,0,.28,0);
  const W=g(E,0,1.75,0);cyl(W,.2,.52,C.cop,0,0,0,Q);box(W,.3,.34,.3,C.dark,0,.24,0);box(W,.3,.12,.86,C.steel,0,.42,0);const f1=box(W,.2,.5,.08,C.cop,0,.68,.2),f2=box(W,.2,.5,.08,C.cop,0,.68,-.2);const tip=new T.Object3D();tip.position.y=.78;W.add(tip);
  const pads=[1,-1].map(s=>{const a=s*.95,x=Math.cos(a)*2.45,z=-Math.sin(a)*2.45;box(null,1,.5,1,C.dark,x,.25,z,0,a,0);box(null,1.04,.06,1.04,C.steel,x,.52,z,0,a,0);return new T.Vector3(x,.76,z)});
  const cube=box(null,.4,.4,.4,C.gold);for(let i=0;i<14;i++)box(null,.16,.1,.16,i%2?C.cop:C.steel,Math.cos(i/14*TAU)*3.2,.05,Math.sin(i/14*TAU)*3.2,0,i,0);
  /* reach r (from axis), height h above shoulder; wrist kept pointing down */
  const pose=(yaw,r,h,open)=>{const a=2.1,b=1.75,y=h+.78,d=Math.min(a+b-.02,Math.hypot(r,y)),dir=Math.atan2(r,y),o=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),e=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
    Y.rotation.y=yaw;S.rotation.z=-(dir-o);E.rotation.z=-e;W.rotation.z=-(Math.PI-(dir-o)-e);f1.position.z=.24+open*.12;f2.position.z=-.24-open*.12};
  const lo=.76-1.45,hi=.85,KF=[[.95,hi,1],[.95,lo,1],[.95,lo,0],[.95,hi,0],[-.95,hi,0],[-.95,lo,0],[-.95,lo,1],[-.95,hi,1]],v=new T.Vector3();
  k.tick=t=>{const n=KF.length,f=t/.8,cyc=Math.floor(f/n),s=cyc%2?-1:1,x=f%n,i=Math.floor(x),u=sm(x-i);let a=KF[i],b=KF[(i+1)%n];const yb=i===n-1?-.95:b[0];
    pose((a[0]+(yb-a[0])*u)*s,2.45,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);
    if(i>=2&&i<5){k.root.updateMatrixWorld(true);tip.getWorldPosition(v);k.root.worldToLocal(v);cube.position.copy(v);cube.rotation.y=Y.rotation.y}
    else{const p=pads[(i<2)===(s>0)?0:1];cube.position.copy(p);cube.rotation.y=(p===pads[0]?.95:-.95)}};
  k.yaw=-.75;k.mid=1.85;k.r=3.2;return k;
}

try{
  if(!T)throw new Error('three.js did not load');
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<820?1.6:2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.LinearToneMapping;R.toneMappingExposure=.6;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,100);
  {const e=new T.Scene(),lamp=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i*.95),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
   e.background=new T.Color(.16,.2,.21);lamp(9,9,0,9,2,3.2);lamp(5,8,-9,3,5,2);lamp(4,8,9,2,-3,1.4);const pm=new T.PMREMGenerator(R);sc.environment=pm.fromScene(e,.05).texture;pm.dispose()}
  const sun=new T.DirectionalLight(0xfff1de,2.1);sun.position.set(-4.5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:1,far:26});sc.add(sun);
  const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.34}));floor.rotation.x=-Q;floor.receiveShadow=true;sc.add(floor);
  const turn=new T.Group();sc.add(turn);

  const M=[dog(),farm(),rov(),lego(),human(),board(),printer(),armM()];
  const nb=Math.max(...M.map(m=>m.slots.b.length)),nc=Math.max(...M.map(m=>m.slots.c.length));
  const far=new T.Object3D();far.scale.setScalar(.001);far.position.set(0,1.6,0);far.userData.c=new T.Color(C.steel).convertSRGBToLinear();far.updateMatrixWorld(true);
  /* round off every edge in the shader, and treat the grey and gold parts as metal */
  const mat=round=>{const m=new T.MeshStandardMaterial({color:0xffffff,metalness:.05,roughness:.44});m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vS,vX,vY,vZ;').replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
      vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vP=position*vS;mat3 im=mat3(modelViewMatrix)*mat3(instanceMatrix);vX=im[0];vY=im[1];vZ=im[2];
      #endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vS,vX,vY,vZ;').replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      {vec3 h=vS*.5;float e=min(.045,min(h.x,min(h.y,h.z))*.45);${round?'vec2 p=vec2(length(vP.xz),vP.y),k=vec2(h.x,h.y);vec2 q=p-clamp(p,-(k-e),k-e);vec3 n=vec3(vP.xz/max(p.x,1e-4)*q.x,q.y).xzy;':'vec3 n=vP-clamp(vP,-(h-e),h-e);'}
      n=vec3(n.x,n.y,n.z);if(dot(n,n)>1e-10)normal=normalize(normalize(vX)*n.x+normalize(vY)*n.y+normalize(vZ)*n.z);}`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      {float st=1.-smoothstep(.02,.07,distance(vColor,vec3(.291,.402,.392))),go=1.-smoothstep(.02,.07,distance(vColor,vec3(.807,.434,.076)));metalnessFactor=mix(metalnessFactor,.85,max(st,go));roughnessFactor=mix(roughnessFactor,.28,max(st,go));}`)};return m};
  const mk=(geo,n,round)=>{const m=new T.InstancedMesh(geo,mat(round),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,far.userData.c);turn.add(m);return m};
  const parts=[['b',mk(new T.BoxGeometry(1,1,1),nb)],['c',mk(new T.CylinderGeometry(.5,.5,1,36),nc,true)]];
  const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)};
  const pa=new T.Vector3(),pb=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),sa=new T.Vector3(),sb=new T.Vector3(),mx=new T.Matrix4(),col=new T.Color(),sp=new T.Quaternion(),eu=new T.Euler();

  const place=(x,t)=>{
    const i=clamp(Math.floor(x),0,M.length-1),j=Math.min(i+1,M.length-1);let f=clamp(((x-i)-.22)/.56);if(still)f=Math.round(f);
    const A=M[i],B=M[j];
    A.tick(t);A.root.updateMatrixWorld(true);if(f>0&&A!==B){B.tick(t);B.root.updateMatrixWorld(true)}
    for(const[key,mesh]of parts){const a=A.slots[key],b=B.slots[key],n=mesh.count;
      for(let q=0;q<n;q++){const so=a[q]||far,to=b[q]||far,r=rnd(q+(key==='c'?500:0)),u=sm(clamp(f*1.5-r*.5));
        if(u<=0||u>=1){const o=u<=0?so:to;mesh.setMatrixAt(q,o.matrixWorld);mesh.setColorAt(q,o.userData.c);continue}
        so.matrixWorld.decompose(pa,qa,sa);to.matrixWorld.decompose(pb,qb,sb);const w=Math.sin(u*Math.PI),an=r*TAU*3;
        pa.lerp(pb,u);pa.x+=Math.cos(an)*w*(1+r*1.5);pa.y+=w*(.3+rnd(q+99)*1.9);pa.z+=Math.sin(an)*w*(1+r*1.2);
        qa.slerp(qb,u);eu.set(w*r*2.4,w*3*(r-.5),0);qa.multiply(sp.setFromEuler(eu));sa.lerp(sb,u);
        mesh.setMatrixAt(q,mx.compose(pa,qa,sa));mesh.setColorAt(q,col.copy(so.userData.c).lerp(to.userData.c,u))}
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
    const e=sm(f),mix=(p,d)=>{const m=A[p]===undefined?d:A[p],n=B[p]===undefined?d:B[p];return m+(n-m)*e};
    floor.material.opacity=mix('shade',.34);return{f,yaw:mix('yaw',0),mid:mix('mid',2),r:mix('r',3.2)};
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
  measure();frame(still?.4:0,true);note.remove();wake();window.__frame=t=>{measure();frame(t,true)};window.__parts=[nb,nc];
}catch(e){cv.remove();note.textContent='The 3D machines can’t run in this browser, but everything else works.';note.style.maxWidth='26ch';console.error(e)}
}
