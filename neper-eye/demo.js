/* Neper's Eye demo: a simplified board on a Raspberry Pi. Lift it apart and look at each section. */
try{
const S=studio(document.getElementById('demo'),{yaw:.5,pitch:.72,r:3.1,target:[0,1.2,0],span:5,exposure:.66}),{T,root,M,mat,add,box,cyl,rnd,still,lin}=S,$=i=>document.getElementById(i),Q=Math.PI/2,W=5,D=3.4,PX=300;
/* the artwork: traces, pads and white print, drawn once and used for mask and copper */
const nets=[];{const L=(...p)=>nets.push(p);
for(let i=0;i<9;i++)L([-.62,-.5+i*.13],[-1.0-i*.035,-.5+i*.13],[-1.35,-.85+i*.2],[-2.0,-.85+i*.2]);for(let i=0;i<8;i++)L([.62,-.45+i*.13],[.95+i*.03,-.45+i*.13],[1.2,-.2+i*.1-.35],[1.62,-.55+i*.1]);
for(let i=0;i<11;i++)L([-1.27+i*.254,1.42],[-1.27+i*.254,1.12-Math.abs(i-5)*.05],[-.45+i*.09,.85],[-.45+i*.09,.7]);for(let i=0;i<4;i++)L([1.75,.75+i*.12],[1.3,.75+i*.12],[1.1,.55+i*.1],[.62,.5+i*.02]);}
const pads=[],pad=(x,z,w,h)=>pads.push([x,z,w,h]);for(let i=0;i<20;i++)for(const z of[1.38,1.52])pad(-1.5+i*.158,z,.1,.1);
const small=[];{const spots=[];for(const[x0,z0,nx,nz]of[[-2.15,.98,5,2],[-1.05,-1.5,9,2],[1.05,-1.4,7,1],[1.25,.42,3,1],[-1.0,.78,2,1],[.8,.82,2,1]])for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)spots.push([x0+i*.2,z0+j*.24,(i+j)%3]);for(const s of spots){small.push(s);pad(s[0],s[1]-.055,.09,.05);pad(s[0],s[1]+.055,.09,.05)}}
const art=(mode)=>S.canvasTex(W*PX,D*PX,(c,w,h)=>{const X=x=>(x+W/2)*PX,Y=z=>(z+D/2)*PX;c.fillStyle=mode==='mask'?'#0b5a43':'#c98a4a';if(mode==='copper'){c.fillStyle='#8a8456';c.fillRect(0,0,w,h);c.fillStyle='#d28a4e';for(const[x,z,a,b]of[[-2.4,-1.6,1.1,.5],[1.3,.95,1.05,.6],[-.6,-1.6,1.6,.1]])c.fillRect(X(x),Y(z),a*PX,b*PX)}else c.fillRect(0,0,w,h);
  c.lineJoin=c.lineCap='round';c.strokeStyle=mode==='mask'?'#17805f':'#e0955a';c.lineWidth=.045*PX;for(const n of nets){c.beginPath();n.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke()}
  c.fillStyle=mode==='mask'?'#e3b04f':'#e9a468';for(const[x,z,a,b]of pads)c.fillRect(X(x-a/2),Y(z-b/2),a*PX,b*PX);for(let i=0;i<60;i++){c.beginPath();c.arc(X((rnd()-.5)*4.6),Y((rnd()-.5)*2.6),6,0,7);c.fill()}
  for(const x of[-2.28,2.28])for(const z of[-1.48,1.48]){c.fillStyle='#e3b04f';c.beginPath();c.arc(X(x),Y(z),40,0,7);c.fill();c.fillStyle='#0a1414';c.beginPath();c.arc(X(x),Y(z),24,0,7);c.fill()}
  if(mode==='mask'){c.fillStyle=c.strokeStyle='#f2efe4';c.lineWidth=4;c.font='600 34px Figtree,sans-serif';for(const[t,x,z]of[["Neper’s Eye",-.52,1.14],['ESP32-S3',.02,-.97],['SENSOR INPUTS',-2.3,.86],['POWER',1.62,-1.12]])c.fillText(t,X(x),Y(z));c.strokeRect(X(-1.62),Y(1.27),3.24*PX,.36*PX);c.strokeRect(X(-.68),Y(-.88),1.36*PX,1.6*PX)}});
const layer=(m,t,y,h)=>{const e=mat(h,0,.5),tm=mat('#ffffff',m?.35:0,m?.4:.32,{map:t,clearcoat:m?0:.7,clearcoatRoughness:.2}),q=new T.Mesh(new T.BoxGeometry(W,.05,D),[e,e,t?tm:e,e,e,e]);q.castShadow=q.receiveShadow=true;const g=new T.Group();g.add(q);g.userData.y=y;return g};
const B=new T.Group();root.add(B);
const top=layer(0,art('mask'),0,'#0a4a38'),cu=layer(1,art('copper'),-.05,'#d28a4e'),core=layer(0,null,-.1,'#b9ab72'),parts=new T.Group();parts.userData.y=.025;for(const g of[parts,top,cu,core])B.add(g);
const grp=id=>{const g=new T.Group();g.userData.id=id;parts.add(g);return g};
const chip=(p,x,z,w,d,n)=>{box(p,w,.12,d,M.black,x,.085,z,.02);cyl(p,.022,.006,M.alu,x-w/2+.07,.147,z-d/2+.07);for(let i=0;i<n;i++)for(const s of[-1,1])box(p,w/n*.45,.03,.1,M.steel,x-w/2+(i+.5)*w/n,.03,z+s*(d/2+.035),.008)};
/* ESP32-S3 module */
{const p=grp('esp');box(p,1.2,.05,1.45,mat('#101516',0,.5),0,.03,-.1,.01);box(p,1.06,.13,1.02,M.steel,0,.115,.07,.03);const t=S.canvasTex(512,490,(c,w,h)=>{c.fillStyle='#c4cacb';c.fillRect(0,0,w,h);c.fillStyle='#4b5457';c.font='700 62px Figtree,sans-serif';c.fillText('ESP32-S3',60,120)});const f=new T.Mesh(new T.PlaneGeometry(.98,.94),mat('#ffffff',.9,.35,{map:t}));f.rotation.x=-Q;f.position.set(0,.1815,.07);f.receiveShadow=true;p.add(f);
for(let i=0;i<7;i++)box(p,.05,.012,.26,M.gold,-.45+i*.15,.06,-.65,.003);for(let i=0;i<6;i++)box(p,.2,.012,.03,M.gold,-.35+i*.15,.06,-.52-(i%2?0:.26),.003);for(let i=0;i<9;i++)for(const s of[-1,1])box(p,.07,.04,.07,M.gold,s*.6,.03,-.48+i*.13,.01)}
/* sensor inputs */
{const p=grp('sense');for(const z of[-.72,-.1,.52]){box(p,.42,.32,.52,mat('#1f6b3d',0,.45),-2.26,.18,z,.03);for(const s of[-.13,.13]){cyl(p,.07,.02,M.steel,-2.26,.345,z+s);box(p,.1,.01,.02,M.black,-2.26,.357,z+s,.002);box(p,.02,.14,.14,M.black,-2.475,.15,z+s,.005)}}chip(p,-1.5,-.5,.36,.3,4);chip(p,-1.5,.05,.36,.3,4);chip(p,-1.5,.55,.36,.3,4)}
/* power */
{const p=grp('power');for(const[x,z]of[[1.45,-1.0],[1.85,-.82]]){cyl(p,.17,.42,mat('#1c2c4a',.2,.35),x,.24,z);cyl(p,.155,.01,M.alu,x,.452,z)}box(p,.5,.26,.5,mat('#3b4144',.2,.6),1.85,.16,-.2,.05);cyl(p,.17,.02,mat('#8a5a33',.6,.4),1.85,.29,-.2);chip(p,1.25,0,.32,.28,4);box(p,.36,.18,.46,M.steel,2.32,.12,.35,.07);box(p,.03,.09,.3,M.black,2.505,.12,.35,.01)}
/* 40-pin link to the Pi */
{const p=grp('pi');box(p,3.24,.44,.32,M.black,-.0,-.37,1.45,.02);for(let i=0;i<20;i++)for(const z of[1.38,1.52])box(p,.04,.34,.04,M.gold,-1.5+i*.158,.02,z,.01)}
const sm=[mat('#c9a878',0,.5),M.black,mat('#7f6a55',0,.45)];for(const[x,z,k]of small){box(parts,.09,.055,.11,sm[k],x,.03,z,.01);for(const s of[-1,1])box(parts,.092,.058,.03,M.steel,x,.03,z+s*.052,.008)}
box(parts,.1,.05,.07,mat('#38c172',0,.2,{emissive:lin('#38c172'),emissiveIntensity:1.6}),.95,.03,1.05,.01);
/* Raspberry Pi 5 underneath */
const P=new T.Group();P.userData.id='pi';P.position.set(0,-.95,0);root.add(P);{const g=mat('#14633a',0,.4,{clearcoat:.5});box(P,W,.08,D,g,0,0,0,.02);box(P,.95,.1,.95,M.steel,-.35,.1,-.15,.03);box(P,.7,.07,.7,M.black,.75,.08,-.2,.02);for(const z of[-.95,.1])box(P,1.0,.62,.72,M.steel,2.15,.35,z,.03);box(P,1.05,.6,.78,M.steel,2.1,.34,1.12,.03);for(const z of[-.95,.1])box(P,.02,.2,.56,mat('#1d63b8',0,.4),2.655,.36,z,.005);box(P,.34,.12,.42,M.steel,-2.0,.1,-1.55,.05);for(const x of[-1.1,-.4])box(P,.4,.12,.3,M.steel,x,.1,-1.6,.03);box(P,3.24,.28,.32,M.black,-.0,.18,1.45,.02);for(let i=0;i<30;i++)box(P,.08,.04,.05,sm[i%3],-2.1+rnd()*3.2,.06,(rnd()<.5?-1:1)*(.7+rnd()*.35),.008)}
for(const x of[-2.28,2.28])for(const z of[-1.48,1.48])cyl(P,.09,.68,M.brass,x,.38,z,0,0,0,6);root.position.y=1.55;
const INFO={all:['The whole stack','The sensor board sits on a Raspberry Pi 5. Pick a section, or tap it on the model.',[0,1.1,0],3.15],esp:['ESP32-S3','This runs the measurement. It handles timing and readings, so the bigger computer never has to rush.',[0,1.75,0],1.25],sense:['Sensor inputs','The measuring side of the board, where the signals from a sample come in.',[-1.9,1.75,0],1.25],power:['Power','A field device can’t count on a wall socket, so clean power gets its own corner of the board.',[1.75,1.75,-.3],1.2],pi:['Raspberry Pi 5','This does the thinking. It takes the measurements from the ESP32-S3 and works out what they mean.',[0,.8,.3],2.5]};
let sel='all',lift=0,L=0;const glow=new Map();parts.children.concat(P).forEach(g=>{if(!g.userData.id)return;g.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)){m.material=m.material.clone();(glow.get(g.userData.id)||glow.set(g.userData.id,[]).get(g.userData.id)).push(m.material)}})});
const choose=id=>{sel=id;const i=INFO[id];$('ph').textContent=i[0];$('pt').textContent=i[1];S.view.t.set(...i[2]);S.view.r=i[3]+(id==='all'?lift*.75:0);document.querySelectorAll('#picks button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===id));for(const[k,ms]of glow)for(const m of ms){m.emissive.set(k===id&&id!=='pi'?0x5a2408:0);m.emissiveIntensity=.55}};
$('picks').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.k)};$('lift').oninput=e=>{lift=+e.target.value/100;if(sel!=='all'&&lift>.02)choose('all');if(sel==='all')S.view.r=3.15+lift*.75};
S.pick([...parts.children.filter(g=>g.userData.id),P],choose);
S.start(dt=>{L+=(lift-L)*(still||!dt?1:1-Math.exp(-dt*8));[parts,top,cu,core].forEach((g,i)=>g.position.y=g.userData.y+L*[1.35,.85,.45,.1][i]);P.position.y=-.87-L*.6});
choose('all');window.__demo={choose,sel:()=>sel};
}catch(e){studioFail(e)}
