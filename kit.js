/* Building blocks for every 3D model: five shapes, a set of real-world materials, and the shader that draws them. */
window.KIT=(()=>{
const T=window.THREE,Q=Math.PI/2;
/* name: colour, metalness, roughness, surface (1 printed layers, 2 brushed metal, 3 wood, 4 circuit board, 5 solar cells, 6 water, 7 soil or grass, 8 carbon fibre, 9 lit, 10 fabric, 11 road) */
const RAW={bone:['#efe7d6',0,.46,1],white:['#f8f8f6',0,.34,0],shell:['#c3c9ca',0,.44,1],dark:['#14292b',.1,.5,0],black:['#0b1415',0,.36,0],rub:['#17191a',0,.92,0],cop:['#f0813c',0,.42,1],steel:['#93aaa8',1,.3,2],alu:['#c6ccce',1,.36,2],gold:['#e8b04e',1,.28,0],
board:['#0d6a5c',0,.34,4],blueb:['#174f9c',0,.34,4],redb:['#a3262a',0,.34,4],petrol:['#127078',0,.42,1],leaf:['#7fbb45',0,.6,0],leaf2:['#4f9136',0,.62,0],soil:['#4a2c1b',0,1,7],grass:['#5e8a3a',0,1,7],sand:['#d9b27c',0,1,7],wood:['#c98a55',0,.7,3],water:['#2f86ad',.1,.08,6],solar:['#16275a',.35,.16,5],
sky:['#58b9e6',0,.12,0],glass:['#a9cfdd',.2,.04,0],red:['#d33b2f',0,.4,1],blue:['#2b62c4',0,.4,1],yel:['#f2b91f',0,.4,1],grn:['#2f9e5b',0,.4,1],skin:['#c08a68',0,.6,0],cloth:['#2f4a70',0,.95,10],cloth2:['#1d2226',0,.95,10],carbon:['#23282b',.25,.3,8],road:['#3b4043',0,.96,11],
lred:['#ff4a3a',0,.4,9],lgrn:['#5dff9a',0,.4,9],lscr:['#7fe3ff',0,.4,9],lamb:['#ffd27a',0,.4,9]};
const C={},MAT={};for(const k in RAW){C[k]=RAW[k][0];MAT[RAW[k][0]]=RAW[k].slice(1)}
const kit=()=>{const root=new T.Group(),slots={b:[],c:[],s:[],r:[],t:[]};
  const g=(p,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);(p||root).add(o);return o};
  const add=k=>(p,w,h,d,col,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Object3D();o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.userData.c=new T.Color(col).convertSRGBToLinear();o.userData.m=MAT[col]||[0,.45,0];(p||root).add(o);slots[k].push(o);return o};
  const box=add('b'),raw=add('c'),soft=add('r'),ball=add('s'),con=add('t');
  const cyl=(p,r,h,col,x,y,z,rx,rz)=>raw(p,r*2,h,r*2,col,x,y,z,rx||0,0,rz||0);
  const cone=(p,r,h,col,x,y,z,rx,rz)=>con(p,r*2,h,r*2,col,x,y,z,rx||0,0,rz||0);
  const sph=(p,a,b,c,col,x,y,z,rx,ry,rz)=>ball(p,a*2,b*2,c*2,col,x,y,z,rx,ry,rz);
  const up=new T.Vector3(0,1,0),v=new T.Vector3();
  const tube=(p,pts,r,col)=>{const curve=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),n=pts.length*3,s=curve.getPoints(n);for(let i=0;i<n;i++){v.subVectors(s[i+1],s[i]);const L=v.length(),o=raw(p,r*2,L*1.12,r*2,col,(s[i].x+s[i+1].x)/2,(s[i].y+s[i+1].y)/2,(s[i].z+s[i+1].z)/2);o.quaternion.setFromUnitVectors(up,v.normalize())}};
  return{root,slots,g,box,cyl,soft,sph,cone,tube}};
/* unit cube with generous corners */
const softGeo=()=>{const n=5,r=.3,s=2*n+1,g=new T.BoxGeometry(1,1,1,s,s,s),P=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3(),f=u=>{const i=Math.round((u+.5)*s);return i<=n?-.5+r*i/n:.5-r*(s-i)/n},cl=x=>Math.max(r-.5,Math.min(.5-r,x));
  for(let i=0;i<P.count;i++){v.set(f(P.getX(i)),f(P.getY(i)),f(P.getZ(i)));c.set(cl(v.x),cl(v.y),cl(v.z));v.sub(c);if(v.lengthSq()>1e-10){v.normalize();N.setXYZ(i,v.x,v.y,v.z);c.addScaledVector(v,r);P.setXYZ(i,c.x,c.y,c.z)}}return g};
const edge={b:'vec3 n=vP-clamp(vP,-(h-e),h-e);',c:'vec2 p=vec2(length(vP.xz),vP.y),k=vec2(h.x,h.y);vec2 q=p-clamp(p,-(k-e),k-e);vec3 n=vec3(vP.x/max(p.x,1e-4)*q.x,q.y,vP.z/max(p.x,1e-4)*q.x);'};
const mat=key=>{const m=new T.MeshStandardMaterial({color:0xffffff});m.extensions={derivatives:true};m.customProgramCacheKey=()=>'kit'+key;m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aM;varying vec3 vM,vP,vS,vX,vY,vZ;').replace('#include <begin_vertex>',`#include <begin_vertex>
    vM=aM;
    #ifdef USE_INSTANCING
    vS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vP=position*vS;mat3 im=mat3(modelViewMatrix)*mat3(instanceMatrix);vX=im[0];vY=im[1];vZ=im[2];
    #endif`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vM,vP,vS,vX,vY,vZ;
    float h1(vec3 p){return fract(sin(dot(floor(p),vec3(127.1,311.7,74.7)))*43758.5453);}
    float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float ln(float x,float w){float a=abs(fract(x)-.5),d=fwidth(x);return smoothstep(.5-w-d,.5-w+d,a)*(1.-smoothstep(.3,.7,d));}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
    float sf=floor(vM.z+.5);
    if(sf==3.){float a=ns(vec3(vP.x*1.4,vP.y*14.,vP.z*14.));float b=ns(vec3(vP.x*4.,vP.y*46.,vP.z*46.));diffuseColor.rgb*=.62+.5*a+.22*b;}
    else if(sf==4.){float a=ns(vP*5.);vec2 u=vP.xz*4.6;float t=max(ln(u.x+.5*floor(ns(vec3(floor(u.y),3.,1.))*3.),.05),ln(u.y,.05))*step(.45,ns(vec3(u*.8,2.)));diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.2*a),diffuseColor.rgb*1.9+.03,t*.6);}
    else if(sf==5.){vec2 u=vP.xz*3.2;diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.5*h1(vec3(u+20.,0.))),vec3(.62,.67,.72),max(max(ln(u.x,.03),ln(u.y,.03)),.35*ln(u.x*4.,.05)));}
    else if(sf==7.){float a=ns(vP*9.),b=ns(vP*34.);diffuseColor.rgb*=.5+.55*a+.5*b;}
    else if(sf==8.){vec2 u=(vP.xy+vP.zz)*17.;diffuseColor.rgb*=mix(1.,.55+.9*step(.5,fract((floor(u.x)+floor(u.y))*.5)),1.-smoothstep(.3,.8,fwidth(u.x)));}
    else if(sf==10.){vec2 u=vec2(vP.x+vP.z,vP.y)*30.;diffuseColor.rgb*=.78+.3*mix(.5,sin(u.x*3.14)*sin(u.y*3.14)*.5+.5,1.-smoothstep(.3,.8,fwidth(u.x)));}
    else if(sf==11.){diffuseColor.rgb*=.7+.35*ns(vP*40.)+.25*ns(vP*3.);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vM.y;if(sf==2.)roughnessFactor+=(ns(vec3(vP.x*3.,vP.y*60.,vP.z*60.))-.5)*.16;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vM.x;')
  .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    {vec3 ax=normalize(vX),ay=normalize(vY),az=normalize(vZ);${edge[key]?`vec3 h=vS*.5;float e=min(.045,min(h.x,min(h.y,h.z))*.45);${edge[key]}if(dot(n,n)>1e-10)normal=normalize(ax*n.x+ay*n.y+az*n.z);`:''}
    if(sf==1.){float q=vP.y*46.;normal=normalize(normal+ay*cos(q*6.2832)*.2*(1.-smoothstep(.12,.5,fwidth(q))));}
    else if(sf==6.){normal=normalize(normal+ax*(ns(vP*4.+vec3(cameraPosition.x*2.))-.5)*.35+az*(ns(vP*5.+9.)-.5)*.35);}
    else if(sf==7.||sf==11.){float w=sf==7.?.9:.3;normal=normalize(normal+(ax*(ns(vP*22.)-.5)+az*(ns(vP*22.+7.)-.5))*w);}}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(sf==9.)totalEmissiveRadiance+=diffuseColor.rgb*1.5;')};return m};
const GEO={b:()=>new T.BoxGeometry(1,1,1),c:()=>new T.CylinderGeometry(.5,.5,1,36),s:()=>new T.SphereGeometry(.5,32,20),r:softGeo,t:()=>new T.CylinderGeometry(.33,.5,1,36)};
/* one draw call per shape */
const meshes=(parent,count)=>Object.keys(GEO).filter(k=>count(k)).map(k=>{const n=count(k),geo=GEO[k](),m=new T.InstancedMesh(geo,mat(k),n),a=new T.InstancedBufferAttribute(new Float32Array(n*3),3);geo.setAttribute('aM',a);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const c=new T.Color();for(let i=0;i<n;i++)m.setColorAt(i,c);parent.add(m);return[k,m,a]});
/* lights, reflections and tone for every scene */
const light=(R,sc,span=6)=>{R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.5;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const e=new T.Scene(),l=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i*.98,i*.94),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new T.Color(.16,.18,.19);l(8,5,1,9,3,3.4);l(3,9,-9,3,3,2.6);l(1.6,8,8,3,-5,5);l(12,1,0,3,10,1.8);const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(e,.03).texture;p.dispose();
  const s=new T.DirectionalLight(0xffeed8,2.9);s.position.set(-4.5,9,6);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.radius=4;s.shadow.bias=-.0005;s.shadow.normalBias=.03;Object.assign(s.shadow.camera,{left:-span,right:span,top:span+1,bottom:-span+1,near:1,far:28});sc.add(s);
  const f=new T.Mesh(new T.PlaneGeometry(80,80),new T.ShadowMaterial({opacity:.42}));f.rotation.x=-Q;f.receiveShadow=true;sc.add(f);return f};
/* one frame of a machine turning into another: f runs from 0 (all A) to 1 (all B) */
const far=new T.Object3D();far.scale.setScalar(.001);far.position.set(0,1.6,0);far.userData.c=new T.Color(C.steel).convertSRGBToLinear();far.userData.m=MAT[C.steel];far.updateMatrixWorld(true);
const rnd=i=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)},pa=new T.Vector3(),pb=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),sa=new T.Vector3(),sb=new T.Vector3(),mx=new T.Matrix4(),col=new T.Color(),sp=new T.Quaternion(),eu=new T.Euler();
const morph=(parts,A,B,f)=>{A.root.updateMatrixWorld(true);if(B!==A)B.root.updateMatrixWorld(true);for(const[key,mesh,am]of parts){const a=A.slots[key],b=B.slots[key],n=mesh.count,k0=key.charCodeAt(0)*37;
  for(let q=0;q<n;q++){const so=a[q]||far,to=b[q]||far,r=rnd(q+k0),x=Math.max(0,Math.min(1,f*1.5-r*.5)),u=x*x*(3-2*x),m=(x<.5?so:to).userData.m;am.setXYZ(q,m[0],m[1],m[2]);
    if(u<=0||u>=1){const o=u<=0?so:to;mesh.setMatrixAt(q,o.matrixWorld);mesh.setColorAt(q,o.userData.c);continue}
    so.matrixWorld.decompose(pa,qa,sa);to.matrixWorld.decompose(pb,qb,sb);const w=Math.sin(u*Math.PI),an=r*Math.PI*6;pa.lerp(pb,u);pa.x+=Math.cos(an)*w*(1+r*1.5);pa.y+=w*(.3+rnd(q+99)*1.9);pa.z+=Math.sin(an)*w*(1+r*1.2);
    qa.slerp(qb,u);eu.set(w*r*2.4,w*3*(r-.5),0);qa.multiply(sp.setFromEuler(eu));sa.lerp(sb,u);mesh.setMatrixAt(q,mx.compose(pa,qa,sa));mesh.setColorAt(q,col.copy(so.userData.c).lerp(to.userData.c,u))}
  mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=am.needsUpdate=true}};
return{C,kit,meshes,light,morph};
})();
