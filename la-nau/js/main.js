import * as THREE from 'three';
import * as SH from './shaders.js';
import {EDS,addEdif} from './edif.js';import {buildPorta,dinsPati} from './porta.js';
import {T,STOPS,SPOTS,LLOCS} from './text.js';import {RUTA,METRES,NAU} from './lloc.js';
const $=s=>document.querySelector(s), clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const V3=(...a)=>new THREE.Vector3(...a), U=v=>({value:v});
const qs=new URLSearchParams(location.search), TEST=qs.has('test'), CALM=matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH=matchMedia('(pointer: coarse)').matches;
const QL=qs.get('lang');let lang=['ca','es'].includes(QL)?QL:(()=>{try{return localStorage.getItem('nau-lang')}catch{return null}})()||'ca';
const S={t:+(qs.get('t')||0),goal:+(qs.get('t')||0),night:+(qs.get('n')||0),nightGoal:+(qs.get('n')||0),free:false,yaw:0,pitch:0,my:0,mx:0,score:[0,0],ready:false,hall:false};
const END=9.75;

// ---------------------------------------------------------------- renderer
const canvas=$('#c'); let R;
try{R=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:TEST})}catch(e){fail('nogl');throw e}
function fail(k){$('#load').classList.add('err');$('#loadt').textContent=T[lang][k];$('#bar').style.display='none'}
R.autoClear=true;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.info.autoReset=false;
const cam=new THREE.PerspectiveCamera(50,1,.06,12000), quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;const quadScene=new THREE.Scene();quadScene.add(quad);
const HF={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
let W=1,H=1,ratio=1,rtMain,rtRef,down=[],up=[];
const mat=(fs,u,vs=SH.QUAD_VS)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
const mDown=mat(SH.DOWN_FS,{t:U(null),px:U(new THREE.Vector2()),th:U(0)}),mUp=mat(SH.UP_FS,{t:U(null),b:U(null),px:U(new THREE.Vector2())}),
 mFin=mat(SH.FINAL_FS,{t:U(null),bl:U(null),uExp:U(1),uBloom:U(.07),uFade:U(0),uTime:U(0),uVig:U(.55),uCon:U(.25),uLift:U(0),uWB:U(new THREE.Vector3(1,1,1)),uRes:U(new THREE.Vector2()),fD:U(null),fN:U(null),uF:U(0),uFN:U(0),uFY:U(0),uFS:U(0),uFL:U(0),uTan:U(new THREE.Vector2(1,1)),uCR:U(new THREE.Matrix3()),uCP:U(new THREE.Vector3())});
function blit(m,rt){quad.material=m;R.setRenderTarget(rt);R.render(quadScene,quadCam)}
let phFull=false,quality=+(qs.get('q')||1);
function resize(){
 const w=innerWidth,h=innerHeight;ratio=Math.min(devicePixelRatio||1,TOUCH?2:2)*(phFull&&S.hall?1:quality);R.setPixelRatio(ratio);R.setSize(w,h,false);W=Math.max(2,Math.round(w*ratio));H=Math.max(2,Math.round(h*ratio));
 [rtMain,rtRef,...down,...up].forEach(r=>r&&r.dispose());down=[];up=[];
 rtMain=new THREE.WebGLRenderTarget(W,H,{...HF,depthBuffer:true,samples:4});
 rtRef=new THREE.WebGLRenderTarget(W>>1,H>>1,{...HF,depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 let a=W>>1,b=H>>1;for(let i=0;i<6&&a>4&&b>4;i++){down.push(new THREE.WebGLRenderTarget(a,b,HF));up.push(new THREE.WebGLRenderTarget(a,b,HF));a>>=1;b>>=1}
 cam.aspect=w/h;if(ck){ck=CK();encaixa()}}
addEventListener('resize',resize);

// ---------------------------------------------------------------- càrrega
const TL=new THREE.TextureLoader(), aniso=Math.min(12,R.capabilities.getMaxAnisotropy());let done=0,total=0;
function prog(phase){$('#bar i').style.transform=`scaleX(${total?done/total:0})`}
function tex(url,o={}){total++;return new Promise((ok,no)=>TL.load(url,t=>{t.wrapS=t.wrapT=o.rep?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=o.an??aniso;t.colorSpace=THREE.NoColorSpace;if(o.nomip){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}done++;prog();ok(t)},undefined,()=>no(new Error(url))))}
async function bin(url){total++;const r=await fetch(url);if(!r.ok)throw new Error(url);const P=(await r.json()).map(atob),u=new Uint8Array(P.reduce((a,x)=>a+x.length,0));let o=0;for(const x of P)for(let i=0;i<x.length;i++)u[o++]=x.charCodeAt(i);const b=u.buffer;const n=new DataView(b).getUint32(0,true);done++;prog();return[JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,4+n]}

// ================================================================ EL CLOT
const city=new THREE.Scene(), enu=new THREE.Group();city.add(enu);
// est-nord-amunt → eixos de la nau (X cap al sud de la façana)
const cs=-.2350,sn=.9720;enu.matrixAutoUpdate=false;const CE=.05,CN=-1.6;
{const m=new THREE.Matrix4().set(cs,0,sn,0, 0,1,0,0, -sn,0,cs,0, 0,0,0,1);m.multiply(new THREE.Matrix4().makeTranslation(-CE,0,CN));enu.matrix.copy(m);enu.matrixWorldNeedsUpdate=true}
const sun=V3(...(()=>{const e=.62,n=-.5,u=.62;return[cs*e-sn*n,u,-sn*e-cs*n]})()).normalize();
const SUN0=sun.clone(),SUN1=V3(.62,.62,.80).normalize(); // a l'entrada, sol de tarda
const E2W=(e,n,u=0)=>V3(e,u,-n).applyMatrix4(enu.matrix);
const CU={mA:U(null),mB:U(null),mC:U(null),oA:U(null),oB:U(null),oC:U(null),uCam:U(V3()),uWave:U(0),uTime:U(0),uFog:U(.0001),uCen:U(new THREE.Vector2(0,-1.6)),uSun:U(sun),uSel:U(0),uPin:U(new THREE.Vector4()),uTl:U(0),uNauK:U(0),uN:U(NAU.map(p=>new THREE.Vector2(...p))),uB:U([]),uGrow:U(0),uBr:U(null),uVis:U(0),uTap:U(new THREE.Vector4()),uNit:U(0)};
const cm=(vs,fs,o={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:CU,side:THREE.DoubleSide,...o});
let nauExt,porta,pins=[],CLOT=V3();
function tagGeo(g,id){const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c[i*3]=id/10+.001;g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
function buildCity(h,b,o){
 const at=(k,A)=>new A(b,o+h.man[k][0],h.man[k][1]/A.BYTES_PER_ELEMENT);
 const g=new THREE.BufferGeometry();g.setAttribute('pos4',new THREE.BufferAttribute(at('v',Int16Array),4));
 const hf=at('u',Uint16Array),uf=new Float32Array(h.nv*4);for(let i=0;i<h.nv;i++)for(let k=0;k<4;k++)uf[i*4+k]=THREE.DataUtils.fromHalfFloat(hf[i*4+k]);
 g.setAttribute('uvw',new THREE.BufferAttribute(uf,4));g.setAttribute('nrm',new THREE.BufferAttribute(at('n',Int8Array),4,true));g.setIndex(new THREE.BufferAttribute(at('i',Uint32Array),1));
 const m=new THREE.Mesh(g,cm(SH.BLD_VS,SH.BLD_FS));m.frustumCulled=false;enu.add(m);
 // límit del barri
 const bb=at('b',Float32Array);CU.uB.value=[];let cx=0,cy=0;for(let i=0;i<16;i++){const j=Math.min(i,h.nb-1);CU.uB.value.push(new THREE.Vector2(bb[j*2],bb[j*2+1]));if(i<h.nb){cx+=bb[i*2]/h.nb;cy+=bb[i*2+1]/h.nb}}
 CLOT.copy(E2W(cx,cy));CLOT.e=cx;CLOT.n=cy;
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),cm(SH.GROUND_VS,SH.GROUND_FS,{defines:{NB:h.nb,NN:NAU.length}}));gr.renderOrder=-.5;gr.material.depthWrite=false;enu.add(gr);
 // arbres
 const t=at('t',Float32Array),ic=new THREE.IcosahedronGeometry(1,3),p=ic.attributes.position,v=V3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const d=.86+.16*Math.sin(v.x*5.1+v.y*3.3)*Math.sin(v.z*4.7+1.)+.10*Math.sin(v.y*9.+v.x*7.);p.setXYZ(i,v.x*d,v.y*d*.9,v.z*d)}ic.computeVertexNormals();
 const ig=new THREE.InstancedBufferGeometry();ig.setAttribute('position',ic.attributes.position);ig.setAttribute('normal',ic.attributes.normal);
 const TR=[];for(let i=0;i<h.nt;i++){const w=E2W(t[i*6],t[i*6+1]);if(!dinsPati(w.x,w.z))TR.push([t[i*6],t[i*6+1],t[i*6+2],t[i*6+3],t[i*6+4],t[i*6+5]])}h.nt=TR.length;
 const ip=new Float32Array(h.nt*4),co=new Float32Array(h.nt*3);TR.forEach((q,i)=>{ip.set([q[0],q[1],q[2],(i*.618)%1],i*4);co.set(q.slice(3),i*3)});
 ig.setAttribute('iPos',new THREE.InstancedBufferAttribute(ip,4));ig.setAttribute('iCol',new THREE.InstancedBufferAttribute(co,3));ig.instanceCount=h.nt;
 const tr=new THREE.Mesh(ig,cm(SH.TREE_VS,SH.TREE_FS));tr.frustumCulled=false;enu.add(tr);
 // cel
 const sk=new THREE.Mesh(new THREE.SphereGeometry(9000,24,16),cm(SH.SOLID_VS,SH.SKY_FS,{side:THREE.BackSide,depthWrite:false}));sk.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(sk.geometry.attributes.position.count*3),3));sk.renderOrder=-1;city.add(sk);city.userData.sky=sk;
 buildNau();buildPins();
}
function buildNau(){
 nauExt=new THREE.Group();const M=cm(SH.SOLID_VS,SH.NAU_FS),add=(g,id)=>{const m=new THREE.Mesh(tagGeo(g,id),M);nauExt.add(m);return m};
 const box=(x0,x1,y0,y1,z0,z1,id)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),id);
 const wall=(x0,z0,x1,z1,h,id=0,y0=0)=>{const L=Math.hypot(x1-x0,z1-z0),g=new THREE.PlaneGeometry(L,h-y0).translate(L/2,(h+y0)/2,0);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/2.08,p.getY(i)/1.96);g.rotateY(-Math.atan2(z1-z0,x1-x0)).translate(x0,0,z0);return add(g,id)};
 const x0=-20.95,x1=25.25,z=9.85,h=10.75;
 const xb=21.05,hb=7.7;wall(xb,-z,x0,-z,h);wall(x1,-z,xb,-z,hb);wall(x0,-z,x0,z,h);wall(xb,-z,xb,z,h,0,hb-.1);porta=buildPorta(CU,TL,aniso,TOUCH);nauExt.add(porta);
 for(let x=-20.4;x<25;x+=5.05){box(x-.2,x+.2,0,x>xb?hb:h,-z-.12,-z,4)}
 // coberta grava fosca, ampit clar, claraboia
for(const[a,b,y,c,d]of[[x0,xb,h,z-.18,z+.05],[x0,xb,h,-z-.14,-z+.18],[x0-.12,x0+.2,h,-z,z],[xb-.2,xb+.05,h,-z,z],[xb,x1+.05,hb,z-.18,z+.05],[xb,x1+.05,hb,-z-.14,-z+.18],[x1-.2,x1+.12,hb,-z,z]])box(a,b,y-.02,y+.09,c,d,6);
 // cos sud, més baix: xapa i finestral
 box(x1-.05,x1+.02,3.9,hb,-z,z,4);add(new THREE.PlaneGeometry(2*z,3.9).rotateY(Math.PI/2).translate(x1-.02,1.95,0),3);for(let k=0;k<=8;k++){const zz=-9.6+k*2.4;box(x1-.04,x1+.05,0,3.9,zz-.04,zz+.04,5)}
 // annex nord (s 48,2–60,4 m) amb l'extrem vidrat corbat
 const aw=-22.95,ae=-35.15,an=-5.55,as=6.95,ha=5.7;wall(aw,as,aw,an,ha);wall(aw,an,ae,an,ha);wall(aw,9.65,aw,as,3.7);wall(-33.85,as,-33.85,9.65,3.7);
 const s_=new THREE.Shape();s_.moveTo(ae,an);for(let i=1;i<=14;i++)s_.lineTo(ae-2.9*(1-(2*i/14-1)**2)**.85,an+(as-an)*i/14);const pts=s_.getPoints();for(let i=0;i<pts.length-1;i++)wall(pts[i].x,pts[i].y,pts[i+1].x,pts[i+1].y,ha);const rg=new THREE.ShapeGeometry(s_).rotateX(Math.PI/2);rg.translate(0,ha,0);add(rg,2);
 box(ae-.2,aw,ha-.02,ha+.2,as,as+.2,6);box(ae-.2,aw,ha-.02,ha+.2,an-.2,an,6);box(-33.95,aw+.1,3.68,3.86,9.6,9.86,6);
 const n=nauExt.children.length;city.add(nauExt);
}
function buildPins(){
 const lathe=(a,m,seg)=>tagGeo(new THREE.LatheGeometry(a.map(p=>new THREE.Vector2(...p)),seg),m*10);
 // perfil amb cantells arrodonits: [radi, alçada, arrodoniment]
 const round=a=>{const o=[];a.forEach((p,i)=>{const q=a[i-1],n=a[i+1],r=p[2]||0;if(!q||!n||!r){o.push([p[0],p[1]]);return}const v=(b)=>{const x=b[0]-p[0],y=b[1]-p[1],l=Math.hypot(x,y),k=Math.min(r,l*.5)/l;return[p[0]+x*k,p[1]+y*k]};const A=v(q),B=v(n);for(let k=0;k<=8;k++){const u=k/8,w=1-u;o.push([w*w*A[0]+2*w*u*p[0]+u*u*B[0],w*w*A[1]+2*w*u*p[1]+u*u*B[1]])}});return o};
 const head=lathe(round([[0,1.488],[.10,1.492,.05],[.205,1.500,.03],[.248,1.492,.03],[.250,1.352,.032],[.178,1.318,.06],[.150,1.20,.07],[.147,1.08,.07],[.172,.965,.06],[.292,.918,.045],[.302,.812,.028],[.235,.790,.02],[.05,.786,.02],[.036,.755,.01],[.018,.750]]),0,112);
 const ndl=lathe([[0,0],[.0045,.02],[.010,.07],[.0155,.15],[.017,.22],[.017,.80]],1,28);
 const g=new THREE.Group(),m=new THREE.ShaderMaterial({vertexShader:SH.PIN_VS,fragmentShader:SH.PIN_FS,uniforms:CU,side:THREE.DoubleSide});g.add(new THREE.Mesh(head,m),new THREE.Mesh(ndl,m));city.add(g);pins.push(g);
}
// càmera de ciutat: focus, distància, inclinació, azimut
const SOUTH=Math.atan2(-.235,.972);
const PORT=()=>innerWidth<innerHeight;
const CK=()=>[ // t, focus, dist, polar, azimut
 [0,CLOT.clone().add(V3(0,0,0)),6200,.42,SOUTH],[1,CLOT.clone(),2150,.50,SOUTH-(PORT()?.24:.42)],[1.25,E2W(-105,-235),1080,PORT()?.90:.80,SOUTH-(PORT()?.18:.58)],[1.5,E2W(-150,20),1010,.55,SOUTH-(PORT()?.30:.25)],[2.02,V3(12,0,0),330,.62,SOUTH],[2.12,V3(8,0,0),310,.62,SOUTH],[2.4,V3(7,4,7),120,1.02,1.30],[2.62,PORT()?V3(17.5,5.46,6.98):V3(7.42,5.46,8.93),50,Math.acos(9.54/50),PORT()?Math.atan2(48.87,4.25):Math.atan2(46.92,14.33)],[2.88,V3(20.3,3.2,10),22,1.40,Math.PI/2],[3.1,V3(20.65,2.57,9.85),9.05,Math.acos(-.95/9.05),Math.PI/2],[3.95,V3(18.35,1.72,9.4),1.5,1.571,Math.PI/2]];
let ck;
function hermite(K,i,t,get){const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];const h=c[0]-b[0],u=(t-b[0])/h;const vb=get(b),vc=get(c),va=get(a),vd=get(d);
 let m0=i===0?0:(vc-va)/(c[0]-a[0])*h,m1=i+2>=K.length?(vc-vb):(vd-vb)/(d[0]-b[0])*h;
 // monòton: sense rebots
 const dl=vc-vb;if((va-vb)*(vc-vb)>=0&&i>0)m0=0;if((vb-vc)*(vd-vc)>=0&&i+2<K.length)m1=0;if(dl===0){m0=m1=0}else{const lim=3*Math.abs(dl);m0=clamp(m0,-lim,lim);m1=clamp(m1,-lim,lim)}
 const u2=u*u,u3=u2*u;return vb*(2*u3-3*u2+1)+m0*(u3-2*u2+u)+vc*(-2*u3+3*u2)+m1*(u3-u2)}
function at(K,t,get){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;return hermite(K,i,clamp(t,K[0][0],K[K.length-1][0]),get)}
const pos=V3(),look=V3(),dir=V3();let fov=50;
const dAsp=t=>{const asp=innerWidth/innerHeight;return asp<1&&t<2.6?mix(1.55,1,ss(2.15,2.6,t))*mix(clamp(.85/Math.max(asp,.46),1,1.25),1,ss(2.15,2.6,t)):1};
// mida de la xinxeta: gran quan cau, discreta quan ja hi ha edificis al voltant
const pinS=(t,d)=>mix(d*(PORT()?.085:.115)*mix(1,PORT()?.52:.56,ss(.72,1,t)),PORT()?42:34,ss(1.5,2.02,t));
const edBox=(e,G)=>{const o=[],a=e.r*.74*G;for(const i of[-a,a])for(const j of[-a,a])for(const h of[0,e.H*G])o.push(E2W(e.o[0]+i,e.o[1]+j,h));return o};
const pinPts=s=>[[0,0],[.3,.8],[-.3,.8],[.3,1.5],[-.3,1.5]].flatMap(([x,y])=>[-.3,.3].map(z=>V3((x*Math.cos(.2)-y*Math.sin(.2))*s,(x*Math.sin(.2)+y*Math.cos(.2))*s,y?z*s:0)));
// zona lliure del mapa: tot el que no és capçalera, text ni botons
function lliure(){const w=innerWidth,h=innerHeight;if(PORT())return[16,76+104+54,w-16,h-196];const l=Math.min(w*.40,Math.max(300,w*.27)+64);return[l,h<520?96:124,w-36,h-(h<520?104:92)]}
// encaixa cada parada del mapa dins la zona lliure perquè cap text no tapi res
function encaixa(){
 const c=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,1,20000),z=lliure(),W=innerWidth,H=innerHeight,v=V3();
 const ed=EDS.flatMap(e=>edBox(e,e.Gm)),two=EDS.slice(0,2).flatMap(e=>edBox(e,e.Gm)),nau=NAU.map(p=>E2W(...p)),rt=RUTA.map(p=>E2W(...p));
 for(const [t,P0,pad] of [[1,ed,0],[1.25,ed,0],[1.5,[...two,...rt],0],[2.02,nau,.16]]){const K=ck.find(k=>k[0]===t);const f=K[1].clone();f.y=0;let d=K[2]*dAsp(t);
  const zx=(z[2]-z[0])*pad,zy=(z[3]-z[1])*pad,q=[z[0]+zx,z[1]+zy,z[2]-zx,z[3]-zy];
  for(let n=0;n<40;n++){c.position.set(Math.cos(K[4])*Math.sin(K[3]),Math.cos(K[3]),Math.sin(K[4])*Math.sin(K[3])).multiplyScalar(d).add(f);c.lookAt(f);c.updateMatrixWorld();
   let a=1e9,b=1e9,e=-1e9,g=-1e9;for(const p of [...P0,...pinPts(pinS(t,d))]){v.copy(p).project(c);const x=(v.x+1)*W/2,y=(1-v.y)*H/2;a=Math.min(a,x);e=Math.max(e,x);b=Math.min(b,y);g=Math.max(g,y)}
   const m=2*d*Math.tan(19*Math.PI/180)/H,dx=((a+e)/2-(q[0]+q[2])/2)*m,dy=((b+g)/2-(q[1]+q[3])/2)*m/Math.cos(K[3]);
   f.x+=(Math.sin(K[4])*dx+Math.cos(K[4])*dy)*.8;f.z+=(-Math.cos(K[4])*dx+Math.sin(K[4])*dy)*.8;d*=Math.pow(Math.max((e-a)/(q[2]-q[0]),(g-b)/(q[3]-q[1])),.6)}
  K[1]=f;K[2]=d/dAsp(t)}
 const a=ck.find(k=>k[0]===2.02),b=ck.find(k=>k[0]===2.12);b[1]=a[1].clone();b[2]=a[2]*.94}
function cityCam(t){
 const f=V3(at(ck,t,k=>k[1].x),at(ck,t,k=>k[1].y),at(ck,t,k=>k[1].z));let d=Math.exp(at(ck,t,k=>Math.log(k[2])));const asp=innerWidth/innerHeight,po=at(ck,t,k=>k[3]),az=at(ck,t,k=>k[4]);d*=dAsp(t);
 fov=mix(mix(38,46,ss(2.2,2.6,t)),54,ss(2.66,3.1,t));if(asp<1)fov=mix(mix(fov,66,ss(2.2,2.6,t)),72,ss(2.66,3.1,t));orb({f,d,po,az})}
function orb(o){look.copy(o.f);pos.set(Math.cos(o.az)*Math.sin(o.po),Math.cos(o.po),Math.sin(o.az)*Math.sin(o.po)).multiplyScalar(o.d).add(o.f);OC=o}
let OC;
// ---- visita a un edifici: òrbita pròpia amb viatge suau des d'on sigui la càmera
const VZ={i:-1,k:0,u:1,a:null,b:null,w:0,ms:2600,yaw:0,po:0,z:0};
function vGoal(i){const e=EDS[i],o=E2W(0,0),d=E2W(...e.dir).sub(o),asp=innerWidth/innerHeight;return{f:E2W(e.o[0],e.o[1],e.h),d:e.d*(asp<1?clamp(.95/asp,1,1.75):asp<1.4?1.15:1),po:e.po,az:Math.atan2(d.z,d.x)}}
function visit(i){if(!S.ready||!EDS[i]?.mesh)return;const from=VZ.i>=0;VZ.a={...OC,f:OC.f.clone()};VZ.b=vGoal(i);VZ.i=i;VZ.u=0;VZ.ms=CALM?1:from?3000:3400;VZ.yaw=VZ.po=VZ.z=0;anim=null;EDS[i].foto();if(VZ.w<=.001)CU.uCen.value.set(...EDS[i].o);ui.classList.add('visita');capI=-1;closeCard()}
function leave(){if(VZ.i<0)return;CU.uCen.value.set(...EDS[VZ.i].o);VZ.a={...OC,f:OC.f.clone()};VZ.i=-1;VZ.u=0;VZ.ms=CALM?1:2600;ui.classList.remove('visita');capI=-1}
function visitCam(dt){
 const on=VZ.i>=0;if(!on&&VZ.u>=1&&VZ.w<=0)return;VZ.u=Math.min(1,VZ.u+dt*1000/VZ.ms);const e=VZ.u*VZ.u*VZ.u*(VZ.u*(VZ.u*6-15)+10);
 VZ.w=on?Math.min(1,VZ.w+dt*1000/(CALM?1:3600)):Math.max(0,VZ.w-dt*1000/(CALM?1:2000));VZ.k=on?Math.max(VZ.k,Math.min(1,VZ.k+dt/1.6)):Math.max(0,VZ.k-dt/1.6);
 if(on&&!CALM&&VZ.u>=1&&!Object.keys(P).length)VZ.yaw+=dt*.018;
 const b=on?{...VZ.b,az:VZ.b.az+VZ.yaw,po:clamp(VZ.b.po+VZ.po,.25,1.5),d:VZ.b.d*Math.exp(VZ.z)}:OC,a=VZ.a;if(VZ.u>=1&&!on)return;
 const da=Math.atan2(Math.sin(b.az-a.az),Math.cos(b.az-a.az)),far=a.f.distanceTo(b.f),hump=on&&a.d<600?Math.min(1.1,far/420)*Math.sin(Math.PI*e):0,ph=hump*.35;
 fov=38;orb({f:a.f.clone().lerp(b.f,e),d:Math.exp(mix(Math.log(a.d),Math.log(b.d),e)+hump),po:mix(a.po,b.po,e)-ph,az:a.az+da*e})}
// interior: posicions (X, alçada, Z) i punt de mira
const HK=[[3.95,23.6,1.72,8.7,19,1.75,7.0,64],[4.2,20.8,1.95,7.4,2,2.5,2.4,66],[4.42,17.9,2.35,5.4,-9,2.8,.4,64],[4.6,15.6,2.6,2.6,-13,2.9,-.8,62],[5.1,7.4,1.75,2.4,-9,2.9,-5,58],[5.6,3.6,1.7,1.0,2.1,3.3,-9.6,62],[6.1,-3.4,1.65,.2,-9.8,3.0,-3.6,56],[6.6,-8.6,1.6,-2.5,-12.7,3.15,.15,50],[7.1,-11,1.6,-5.4,-17.4,1.9,.8,56],[7.6,-9.4,1.9,-6.2,-19.6,2.2,-1.2,58],[8.1,-5.4,1.75,-4.4,-10,2.2,8,60],[8.6,-3.6,1.7,-1.5,-4.2,2.4,9.6,64],[9.1,-2.5,2.3,3.2,6,3.2,-4,62],[9.75,-1.5,1.62,6.6,8.4,3.0,-3.4,64]];
const foraD=()=>Math.min(Math.abs(S.t-3.1),Math.abs(S.t-2.62));   // distància a les dues parades de fora
function hallCam(t){const g=i=>at(HK,t,k=>k[i]);pos.set(g(1),g(2),g(3));look.set(g(4),g(5),g(6));fov=g(7)}

// ================================================================ LA NAU
const hall=new THREE.Scene();const black=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;
const HU={uCam:U(V3()),uVP:U(new THREE.Matrix4()),uSc:U(new THREE.Vector2(1,1)),uMix:U(new THREE.Vector2(1,0)),uEnv:U(null),uEnvOn:U(0),uTime:U(0),uMac:U(null),uRef:U(black),uRes:U(new THREE.Vector2()),uBall:U(new THREE.Vector4()),uEmit:U(1)};
let floorMesh,glass,ball,marcTex,marcImg,envRT,envCam;const I4=new THREE.Matrix4();
function hm(def,extra={},o={}){return new THREE.ShaderMaterial({vertexShader:SH.HALL_VS,fragmentShader:SH.HALL_FS,defines:def,uniforms:{...HU,uPS:U(1/800),uM:U(I4),uTex:U(null),uNor:U(null),uLD:U(null),uLN:U(null),uFlat:U(V3()),...extra},side:THREE.DoubleSide,...o})}
async function buildHall(){
 const names=['westfield','aquamiga','fisio','totsalut','paisatge','ovella','instax','visitant','melosa','barna','herbolaris','somelier','tercer','armand','equips','ball'];
 const [nb,brick,bn,wood,mac,...rest]=await Promise.all([bin('nau.json'),tex('tex/brick.jpg',{rep:1}),tex('tex/brick_n.jpg',{rep:1}),tex('tex/wood.jpg',{rep:1}),tex('tex/macro.jpg',{rep:1}),
  ...names.map(n=>tex(`tex/${n}.jpg`)),...['floor','wallA','wallB','wallN'].flatMap(k=>['dia','nit'].map(m=>tex(`lm/${k}_${m}.jpg`,{an:2,nomip:1})))]);
 const tx=Object.fromEntries(names.map((n,i)=>[n,rest[i]])),lm=rest.slice(names.length);
 marcImg=new Image();marcImg.src='tex/marcador.jpg';await marcImg.decode();const cv=document.createElement('canvas');cv.width=marcImg.width;cv.height=marcImg.height;marcTex=new THREE.CanvasTexture(cv);marcTex.colorSpace=THREE.NoColorSpace;marcTex.anisotropy=aniso;drawScore();tx.marcador=marcTex;
 HU.uMac.value=mac;const [h,b,o]=nb;HU.uSc.value.set(h.sc.dia,h.sc.nit);HU.hoops=h.hoops;
 for(const e of h.g){
  const g=new THREE.BufferGeometry(),B=(A,k,n,it,nz)=>new THREE.BufferAttribute(new A(b,o+e[k],n),it,nz);
  g.setAttribute('pos4',e.k==='emit'?B(Float32Array,'p',e.n*4,4):B(Int16Array,'p',e.n*4,4));g.setAttribute('nrm',B(Int8Array,'nr',e.n*4,4,true));g.setAttribute('col',B(Uint8Array,'c',e.n*4,4,true));
  if(e.u!==undefined)g.setAttribute('uv2d',B(Float32Array,'u',e.n*2,2));
  if(e.ld!==undefined){g.setAttribute('ld',B(Uint8Array,'ld',e.n*4,4,true));g.setAttribute('ln',B(Uint8Array,'ln',e.n*4,4,true))}
  g.setIndex(e.i32?B(Uint32Array,'i',e.t,1):B(Uint16Array,'i',e.t,1));
  let m,k=e.k;
  const w=['floor','wallA','wallB','wallN'].indexOf(k);
  if(w>=0){const ex={uLD:U(lm[w*2]),uLN:U(lm[w*2+1])};
   if(w===0)m=hm({FLOOR:1,LIGHTMAP:0},{...ex,uTex:U(wood)});else{m=hm({BRICK:1,WALLUV:1,LIGHTMAP:w===3?2:1},{...ex,uTex:U(brick),uNor:U(bn)})}
   // UV de paret a partir de la posició
   if(w>0){const P=g.attributes.pos4,uv=new Float32Array(e.n*2);for(let i=0;i<e.n;i++){uv[i*2]=(w===3?-P.getZ(i):P.getX(i))/800/2.08;uv[i*2+1]=P.getY(i)/800/1.96}g.setAttribute('uv2d',new THREE.BufferAttribute(uv,2));m.defines.UVS=1}}
  else if(k==='brickv')m=hm({BRICK:1,UVS:1},{uTex:U(brick),uNor:U(bn)});
  else if(k==='emit')m=hm({EMIT:1},{uPS:U(1)});
  else if(k==='glass')m=hm({GLASS:1},{},{transparent:true,depthWrite:false});
  else if(k.startsWith('t_')){m=hm({TEXMAP:1,UVS:1,...(k==='t_marcador'?{SCORE:1}:{})},{uTex:U(tx[k.slice(2)])})}
  else m=hm({});
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;if(w===0)floorMesh=M;if(k==='glass'){glass=M;M.renderOrder=5}hall.add(M)}
 // pilota Wilson
 const sg=new THREE.SphereGeometry(.12,48,32),bg=new THREE.BufferGeometry(),p=sg.attributes.position,p4=new Float32Array(p.count*4),n4=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){p4.set([p.getX(i),p.getY(i),p.getZ(i),0],i*4);n4.set([p.getX(i)/.12,p.getY(i)/.12,p.getZ(i)/.12,0],i*4)}
 bg.setAttribute('pos4',new THREE.BufferAttribute(p4,4));bg.setAttribute('nrm',new THREE.BufferAttribute(n4,4));bg.setAttribute('uv2d',sg.attributes.uv);bg.setIndex(sg.index);
 const c1=new Float32Array(p.count*4).fill(.5);bg.setAttribute('col',new THREE.BufferAttribute(c1,4));
 ball=new THREE.Mesh(bg,hm({TEXMAP:1,UVS:1,FLAT:1},{uPS:U(1),uM:U(new THREE.Matrix4()),uTex:U(tx.ball)}));ball.frustumCulled=false;hall.add(ball);
 envRT=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
}
function setHallCam(c,mirror){
 const v=c.matrixWorldInverse.clone(),p=c.position.clone();if(mirror){v.multiply(new THREE.Matrix4().makeScale(1,-1,1));p.y*=-1}
 HU.uVP.value.multiplyMatrices(c.projectionMatrix,v);HU.uCam.value.copy(p)}
let envMix=-1;
function captureEnv(){ // reflexos reals de la nau, des del centre
 const c=new THREE.PerspectiveCamera(-90,1,.1,80);HU.uEnvOn.value=0;HU.uRef.value=black;ball.visible=false;
 const D=[[1,0,0,0,1,0],[-1,0,0,0,1,0],[0,1,0,0,0,-1],[0,-1,0,0,0,1],[0,0,1,0,1,0],[0,0,-1,0,1,0]];
 envRT.texture.generateMipmaps=false;D.forEach((d,i)=>{c.position.set(1,3.2,0);c.up.set(d[3],d[4],d[5]);c.lookAt(1+d[0],3.2+d[1],d[2]);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();if(i===5)envRT.texture.generateMipmaps=true;setHallCam(c);R.setRenderTarget(envRT,i);R.clear();R.render(hall,c)});
 HU.uEnv.value=envRT.texture;HU.uEnvOn.value=1;ball.visible=true;envMix=S.night}
// ---------------------------------------------------------------- fotos path-traced de cada parada
const PH=[2.62,3.1,4.6,5.6,6.6,7.6,8.6,9.6].map(t=>({t,y:0,x:{}}));let phW=0,phI=-1;
async function phLoad(i,m){const p=PH[i];if(!p||p.x[m])return;p.x[m]={};try{const im=new Image();im.src=`foto/${p.t}_${m}.jpg`;await im.decode();if(!p.x[m])return;
  const t=new THREE.Texture(im);t.colorSpace=THREE.NoColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;R.initTexture(t);p.x[m]={tex:t}}catch{setTimeout(()=>{delete p.x[m]},8000)}}
function phReady(i){const x=PH[i].x;return(S.night>=.999||x.dia?.tex)&&(S.night<=.001||x.nit?.tex)}
function phUpdate(dt){
 const on=(S.hall||S.goal<3.9)&&!S.free&&!BA.live&&VZ.i<0&&VZ.w<=0;let i=0;PH.forEach((p,k)=>{if(Math.abs(p.t-S.goal)<Math.abs(PH[i].t-S.goal))i=k});
 if(on&&S.goal>1.9){const m=S.nightGoal>.5?'nit':'dia',o=m==='dia'?'nit':'dia';phLoad(i,m);if(S.night>.001&&S.night<.999||S.nightGoal>.001&&S.nightGoal<.999)phLoad(i,o);
  if(PH[i].x[m]?.tex){const d=S.goal>=S.t-.01?1:-1;phLoad(i+d,m);if(PH[i+d]?.x[m]?.tex||!PH[i+d])phLoad(i,o)}
  PH.forEach((p,k)=>{if(Math.abs(k-i)>1)for(const q in p.x){if(p.x[q].tex){p.x[q].tex.dispose();delete p.x[q]}}})}
 let n=-1;PH.forEach((p,k)=>{if(Math.abs(p.t-S.t)<.06)n=k});
 if(n!==phI&&n>=0){phI=n;phW=0}
 if(phI<0)phW=0;
 const here=n>=0&&Math.abs(PH[n].t-S.goal)<.01&&phReady(n),d0=n>=0?Math.abs(PH[n].t-S.t):1;
 if(!on||n<0)phW=Math.max(0,phW-dt*6);else if(here&&d0<.004){if(phW<=0)phI=n;phW=TEST?1:Math.min(1,phW+dt*1.8)}else if(!here||d0>.012)phW=TEST?0:Math.max(0,phW-dt*5);
 const u=mFin.uniforms;u.uF.value=phW*phW*(3-2*phW);if(phW>0){const p=PH[phI],h=cam.fov*Math.PI/360;u.fD.value=p.x.dia?.tex||black;u.fN.value=p.x.nit?.tex||black;u.uFN.value=S.night;u.uFS.value=p.t>4&&S.score[0]+S.score[1]>0?1:0;
  if(p.t>4){hallCam(p.t);u.uFY.value=Math.atan2(look.z-pos.z,look.x-pos.x)}else u.uFY.value=p.t<3?-1.8675:-Math.PI/2;u.uFL.value=p.t<3?-17:0;u.uTan.value.set(Math.tan(h)*cam.aspect,Math.tan(h));u.uCR.value.setFromMatrix4(cam.matrixWorld);u.uCP.value.copy(cam.position);
  // si la foto omple tota la pantalla no cal dibuixar el 3D: més fluid i menys bateria
  let ok=u.uF.value>=.999&&!u.uFS.value;const v=V3(),f0=u.uFY.value;for(const[a,b]of[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){v.set(a*u.uTan.value.x,b*u.uTan.value.y,-1).applyMatrix3(u.uCR.value).normalize();let l=Math.atan2(v.z,v.x)-f0;l=Math.abs(Math.atan2(Math.sin(l),Math.cos(l)))*57.3;if(l>63||Math.abs(Math.asin(v.y)*57.3-u.uFL.value)>41)ok=false}
  full(ok)}else full(false)}
function full(k){if(k===phFull)return;phFull=k;if(quality<1)resize()}
// ---------------------------------------------------------------- marcador
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd'};
function drawScore(){const cv=marcTex.image,x=cv.getContext('2d'),W=cv.width,H=cv.height;x.drawImage(marcImg,0,0);
 const dg=(d,X,Y,w,h,on='#ff2a14')=>{const t=w*.17;const s={a:[X+t*.6,Y,w-t*1.2,t],g:[X+t*.6,Y+h/2-t/2,w-t*1.2,t],d:[X+t*.6,Y+h-t,w-t*1.2,t],f:[X,Y+t*.5,t,h/2-t*.7],b:[X+w-t,Y+t*.5,t,h/2-t*.7],e:[X,Y+h/2+t*.2,t,h/2-t*.7],c:[X+w-t,Y+h/2+t*.2,t,h/2-t*.7]};for(const k in s){const lit=SEG[d].includes(k);x.shadowBlur=lit?w*.18:0;x.shadowColor='#ff2010';x.fillStyle=lit?on:'#1d0d0c';x.beginPath();x.roundRect(...s[k],t*.3);x.fill()}x.shadowBlur=0};
 const two=(n,X,Y,w,h)=>{const s=String(Math.min(99,n)).padStart(2,'0');dg(s[0],X,Y,w,h);dg(s[1],X+w*1.28,Y,w,h)};
 const u=W/480,v=H/250;x.fillStyle='#0a0a0b';x.fillRect(16*u,158*v,134*u,86*v);x.fillRect(330*u,158*v,134*u,86*v);x.fillRect(128*u,6*v,224*u,66*v);
 two(S.score[0],37*u,164*v,40*u,72*v);two(S.score[1],351*u,164*v,40*u,72*v);const ck=S.clock??600,mm=Math.floor(ck/60),s2=Math.floor(ck%60);two(mm,140*u,12*v,38*u,54*v);two(s2,250*u,12*v,38*u,54*v);x.fillStyle='#ff2a14';x.fillRect(236*u,26*v,7*u,8*v);x.fillRect(236*u,44*v,7*u,8*v);marcTex.needsUpdate=true}
// ---------------------------------------------------------------- pilota
const BA={p:V3(0,.12,0),v:V3(),w:V3(),q:new THREE.Quaternion(),live:false,wasUp:false};const HO=[V3(-12.425,3.05,0),V3(12.425,3.05,0),V3(-9.15,3.05,-8.325),V3(6.1,3.05,-8.325),V3(-9.15,3.05,7.325),V3(6.1,3.05,7.325)];
const BO=[[0,-1],[0,1],[1,-1],[1,-1],[1,1],[1,1]];
function shoot(){
 if(!S.free||!S.hall)return;cam.getWorldDirection(dir);const o=cam.position.clone().addScaledVector(dir,.45);o.y+=.18;let best=null,ba=.62;
 for(const h of HO){const d=h.clone().sub(cam.position);const flat=Math.hypot(d.x,d.z);d.normalize();const dd=Math.acos(clamp((d.x*dir.x+d.z*dir.z)/(Math.hypot(d.x,d.z)*Math.hypot(dir.x,dir.z)||1),-1,1));if(dd<ba&&flat>1&&flat<17){ba=dd;best=h}}
 BA.live=true;BA.p.copy(o);BA.wasUp=false;
 if(best){const d=best.clone().sub(o),L=Math.hypot(d.x,d.z),y=d.y+.02,th=clamp(.86+.2*(y>1?1:0)+.6/L,.8,1.25),v=Math.sqrt(9.81*L*L/(2*Math.cos(th)**2*Math.max(.05,L*Math.tan(th)-y)));const g=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;const az=Math.atan2(d.z,d.x)+g()*(.012+ba*.03),vv=v*(1+g()*.012);BA.v.set(Math.cos(az)*Math.cos(th)*vv,Math.sin(th)*vv,Math.sin(az)*Math.cos(th)*vv)}
 else BA.v.copy(dir).multiplyScalar(7).add(V3(0,3,0));
 BA.w.set(BA.v.z,0,-BA.v.x).normalize().multiplyScalar(12)}
function stepBall(dt){
 if(!BA.live)return;const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,r=.12;
 for(let s=0;s<n;s++){const p=BA.p,v=BA.v,py=p.y;v.y-=9.81*h;p.addScaledVector(v,h);
  if(p.y<r){p.y=r;if(v.y<0){v.y*=-.76;if(Math.abs(v.y)<.35)v.y=0;v.x*=.985;v.z*=.985;BA.w.set(v.z/r,0,-v.x/r)}}if(p.y<=r+.001){v.x*=1-.35*h;v.z*=1-.35*h;BA.w.set(v.z/r,0,-v.x/r)}
  const bn=(a,lo,hi)=>{if(p[a]<lo){p[a]=lo;v[a]=Math.abs(v[a])*.6}else if(p[a]>hi){p[a]=hi;v[a]=-Math.abs(v[a])*.6}};bn('x',-16.2,16.9);bn('z',-9.1,9.1);
  HO.forEach((c,i)=>{const dx=p.x-c.x,dz=p.z-c.z,H2=dx*dx+dz*dz;if(H2>9)return;
   const L=Math.sqrt(H2)||1e-5,nx=dx/L,nz=dz/L,qx=c.x+nx*.2286,qz=c.z+nz*.2286,ex=p.x-qx,ey=p.y-c.y,ez=p.z-qz,D=Math.hypot(ex,ey,ez);
   if(D<r+.01){const N=V3(ex,ey,ez).divideScalar(D||1),vn=v.dot(N);p.addScaledVector(N,r+.01-D);if(vn<0)v.addScaledVector(N,-1.62*vn)}
   const[ax,sg]=BO[i],k=ax?'z':'x',o=ax?'x':'z',pl=c[k]+sg*.375;if(Math.abs(p[o]-c[o])<.95&&p.y>2.84&&p.y<4.02){const q=(p[k]-pl)*sg;if(q>-r&&q<.1&&v[k]*sg>0){p[k]=pl-sg*r;v[k]*=-.68}}
   if(L<.2&&py>=c.y&&p.y<c.y&&v.y<0){S.score[0]=(S.score[0]+(Math.hypot(BA.from?.x-c.x,BA.from?.z-c.z)>6.75?3:2))%100;drawScore();toast(S.score[0]);v.x*=.35;v.z*=.35;v.y*=.6}})}
 const w=BA.w.length();if(w>.01)BA.q.premultiply(new THREE.Quaternion().setFromAxisAngle(BA.w.clone().normalize(),w*dt))}
const _shoot=()=>{BA.from=cam.position.clone();shoot()};

// ================================================================ interacció
const ui=document.body;let userLook=V3();
function go(t,ms){anim={a:S.goal,b:t,s:performance.now(),d:ms??clamp(Math.abs(t-S.goal)*1500,1100,5200)}}
let anim=null;const setGoal=d=>{anim=null;S.goal=clamp(S.goal+d,0,END);magT=performance.now()};let magT=0,magI=4.6;
function magnet(now){ // dins la nau, en deixar de lliscar s'acosta suaument a la parada
 if(!magT||anim||S.free||Object.keys(P).length||now-magT<420)return;magT=0;if(S.goal<2.5)return;const d=S.goal-magI,c=PH.map(p=>p.t);let t=c.reduce((a,b)=>Math.abs(b-S.goal)<Math.abs(a-S.goal)?b:a);
 if(Math.abs(t-magI)<.01&&Math.abs(d)>.05){const n=c.filter(x=>d>0?x>magI+.1:x<magI-.1);if(n.length)t=d>0?n[0]:n[n.length-1]}go(t,clamp(Math.abs(t-S.goal)*2200,700,1700))}
addEventListener('wheel',e=>{if(S.free||!S.ready||e.target.closest?.('.panel'))return;e.preventDefault();const k=e.deltaMode===1?18:e.deltaMode===2?innerHeight:1;if(VZ.i>=0){VZ.z=clamp(VZ.z+clamp(e.deltaY*k,-160,160)/900,-.75,.8);return}setGoal(clamp(e.deltaY*k,-160,160)/1050)},{passive:false});
const keys={};addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const inp=e.target.closest?.('button,a,input');keys[e.code]=true;
 if(S.free){if(e.code==='Space'&&!inp){e.preventDefault();_shoot()}if(e.code==='Escape')setFree(false);if(e.code.startsWith('Arrow')&&e.target.type!=='range')e.preventDefault()}
 else if(VZ.i>=0){if(e.code==='Escape')leave();else if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();vStep(e.code==='ArrowRight'?1:-1)}}
 else if(S.ready&&e.target.type!=='range'){const f={ArrowDown:.12,ArrowRight:.12,ArrowUp:-.12,ArrowLeft:-.12,PageDown:1,PageUp:-1}[e.code]??(e.code==='Space'&&!inp?1:0);if(f){e.preventDefault();Math.abs(f)===1?stop(f):setGoal(f)}}
 if(e.code==='Escape')closeCard()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
function curStop(){let b=0;STOPS.forEach((s,i)=>{if(Math.abs(s.t-S.goal)<Math.abs(STOPS[b].t-S.goal))b=i});return b}
function stop(d){const i=clamp(curStop()+d,0,STOPS.length-1);go(STOPS[i].t)}
const vStep=d=>visit((VZ.i+d+EDS.length)%EDS.length);
function pick(x,y){if(S.t<.9||S.t>2.1)return -1;let b=-1,bd=1e9;const v=V3();EDS.forEach((e,i)=>{if(!e.mesh||!e.mesh.visible)return;v.copy(E2W(e.o[0],e.o[1],e.H*.5));const D=v.distanceTo(cam.position);v.project(cam);const f=innerHeight/2/Math.tan(cam.fov*Math.PI/360)/D,dx=Math.abs((v.x+1)*innerWidth/2-x),dy=Math.abs((1-v.y)*innerHeight/2-y);if(dx<Math.max(20,e.r*f*.9*e.G)&&dy<Math.max(20,(e.H*.55+e.r*.4)*f*e.G)&&dx+dy<bd){bd=dx+dy;b=i}});return b}
const ray=new THREE.Raycaster(),gp=new THREE.Plane(V3(0,1,0),0);function ground(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);return ray.ray.intersectPlane(gp,V3())}
const P={};let moved=0,pinAt=null,vy=0;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;closeCard();ui.classList.add('drag')});
canvas.addEventListener('pointermove',e=>{S.mx=e.clientX/innerWidth*2-1;S.my=e.clientY/innerHeight*2-1;const q=P[e.pointerId];
 if(!q){if(S.ready&&S.t<.4&&e.pointerType==='mouse')pinAt=ground(e.clientX,e.clientY);return}
 const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(!S.ready)return;
 const k=2.1/innerHeight;if(VZ.i>=0){VZ.yaw+=dx*k*1.3;VZ.po=clamp(VZ.po-dy*k*.7,.25-VZ.b.po,1.5-VZ.b.po);return}if(S.free){S.yaw+=dx*k;S.pitch=clamp(S.pitch+dy*k,-1.2,1.3)}else if(e.pointerType==='touch'){setGoal(-dy/430);if(S.t>4||foraD()<.2)S.yaw=clamp(S.yaw+dx*k*.8,-1.2,1.2)}else if(S.t>4||foraD()<.2){S.yaw=clamp(S.yaw+dx*k*.7,-1.3,1.3);S.pitch=clamp(S.pitch+dy*k*.7,-.6,.8)}});
function upP(e){delete P[e.pointerId];ui.classList.remove('drag');if(moved<8&&S.ready&&!S.free&&e.type==='pointerup'&&VZ.i<0){const pk=pick(e.clientX,e.clientY);if(pk>=0)visit(pk);else if(S.goal<.6){const g=ground(e.clientX,e.clientY);if(g&&g.distanceTo(CLOT)<1100)go(1,2600);else toast(T[lang].hintNo,1)}else if(S.goal<1.12)go(1.25,2600);else if(S.goal<1.4)go(1.5,3000);else if(S.goal<2)go(2.02,3000);else if(S.goal<2.5)go(2.62,3600);else if(S.goal<3)go(3.1,3600);else if(S.goal<3.6)go(4.6,5200)}}
canvas.addEventListener('pointerup',upP);canvas.addEventListener('pointercancel',upP);
// palanca tàctil
const J=$('#joy');let jv={x:0,y:0},jid=null;J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);jm(e)});const jm=e=>{if(e.pointerId!==jid)return;const r=J.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.36),y=(e.clientY-r.top-r.height/2)/(r.height*.36);const l=Math.max(1,Math.hypot(x,y));jv={x:x/l,y:y/l};J.firstElementChild.style.transform=`translate(${jv.x*30}px,${jv.y*30}px)`};J.addEventListener('pointermove',jm);for(const k of['pointerup','pointercancel'])J.addEventListener(k,()=>{jid=null;jv={x:0,y:0};J.firstElementChild.style.transform=''});
function setFree(on){if(!S.hall)return;if(on)leave();S.free=on;ui.classList.toggle('free',on);$('#bfree').textContent=on?T[lang].tour:T[lang].free;$('#bfree').setAttribute('aria-pressed',on);
 if(on){if(S.t<4.3){S.t=S.goal=9.75}anim=null;cam.getWorldDirection(dir);FP.p.set(clamp(cam.position.x,-15.6,16),1.68,clamp(cam.position.z,-7.4,8));S.yaw=Math.atan2(-dir.x,-dir.z);S.pitch=Math.asin(clamp(dir.y,-1,1));toast(TOUCH?T[lang].helpT:T[lang].help,1);if(!BA.live){BA.live=true;BA.p.set(FP.p.x+dir.x*2.2,1.1,FP.p.z+dir.z*2.2);BA.v.set(0,0,0)}}
 else{S.yaw=S.pitch=0;BA.live=false;magT=performance.now()}}
const FP={p:V3(0,1.68,6),v:V3(),bob:0};
let tt;function toast(m,long){const e=$('#toast');e.textContent=typeof m==='number'?`${lang==='ca'?'Cistella':'Canasta'}: ${m}`:m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),long?5200:1800)}
// ---------------------------------------------------------------- interfície
const nav=$('#stops'),spots=$('#spots'),card=$('#card');
STOPS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>{if(S.free)setFree(false);leave();go(s.t)});nav.append(b)});
SPOTS.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='spot';b.append(document.createElement('i'));b.addEventListener('click',()=>openCard(i));spots.append(b);s.el=b;s.v=V3(...s.p)});
let open=-1;function openCard(i){open=i;card.querySelector('h3').textContent=SPOTS[i][lang][0];card.querySelector('p').textContent=SPOTS[i][lang][1];card.classList.add('on')}function closeCard(){open=-1;card.classList.remove('on')}
$('#cardx').addEventListener('click',closeCard);$('#bfree').addEventListener('click',e=>{setFree(!S.free);e.currentTarget.blur()});$('#bshoot').addEventListener('click',e=>{_shoot();e.currentTarget.blur()});$('#go').addEventListener('click',()=>{const t=S.goal;t<.6?go(1,2600):stop(1)});
$('#logo').addEventListener('click',()=>{setFree(false);leave();go(0)});$('#light').addEventListener('input',e=>{S.nightGoal=+e.target.value});
document.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.l;try{localStorage.setItem('nau-lang',lang)}catch{}texts()}));
$('#surt').addEventListener('click',e=>{if(document.referrer&&history.length>1){e.preventDefault();history.back()}});$('#vb').addEventListener('click',leave);$('#vp').addEventListener('click',()=>vStep(-1));$('#vn').addEventListener('click',()=>vStep(1));
let capI=-1;function texts(){const t=T[lang];$('#surt').textContent=t.surt;$('#vb').textContent=t.torna;$('#vp').setAttribute('aria-label',t.ant);$('#vn').setAttribute('aria-label',t.seg);llocText();document.documentElement.lang=lang;document.title=t.doc;[...nav.children].forEach((b,i)=>{b.setAttribute('aria-label',STOPS[i][lang][0]);b.dataset.n=STOPS[i][lang][0]});SPOTS.forEach(s=>s.el.setAttribute('aria-label',s[lang][0]));
 $('#bfree').textContent=S.free?t.tour:t.free;$('#bshoot').textContent=t.shoot;$('#ld').textContent=t.day;$('#ln').textContent=t.night;$('#light').setAttribute('aria-label',t.light);$('#cardx').setAttribute('aria-label',t.close);$('#cred summary').textContent=t.credits;$('#cred p').textContent=t.src;if(!S.ready)$('#loadt').textContent=t.load;
 document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));capI=-1;closeCard()}
function caption(){let i=-1;STOPS.forEach((s,k)=>{if(S.t>s.t-.32&&S.t<s.t+.42&&(i<0||Math.abs(S.t-s.t)<Math.abs(S.t-STOPS[i].t)))i=k});if(VZ.i>=0)i=100+VZ.i;if(i!==capI){capI=i;const c=$('#cap');const tx=VZ.i>=0?EDS[VZ.i]:STOPS[i];c.classList.remove('on');if(i>=0)setTimeout(()=>{if(capI!==i)return;c.querySelector('h1').textContent=tx[lang][0];c.querySelector('p').textContent=tx[lang][1];c.classList.add('on')},capI<0?0:220)}
 const cs_=curStop();[...nav.children].forEach((b,k)=>b.toggleAttribute('aria-current',k===cs_));let ri=0;while(ri<STOPS.length-2&&S.t>STOPS[ri+1].t)ri++;const rk=ri+clamp((S.t-STOPS[ri].t)/(STOPS[ri+1].t-STOPS[ri].t)),bw=nav.firstElementChild.offsetWidth/(nav.offsetWidth||1);$('#rail i').style.transform=`scaleX(${bw/2+rk/(STOPS.length-1)*(1-bw)})`;
 $('#go').textContent=S.goal<.6?T[lang].hint0:S.goal<1.12?T[lang].veins:S.goal<1.4?T[lang].how:S.goal<1.9?T[lang].near:T[lang].scroll;$('#go').classList.toggle('hide',S.t>4||S.free||VZ.i>=0);ui.classList.toggle('clar',S.t<2.45&&VZ.i<0);ui.classList.toggle('dins',S.t>=3.95&&S.hall);{const f=S.t>=2.45&&S.t<3.95&&VZ.i<0,w=f?T[lang].nit:T[lang].night,l=$('#ln');ui.classList.toggle('porta',f);if(l.textContent!==w)l.textContent=w}}

// ---------------------------------------------------------------- rètols i camí sobre el mapa
const geo=$("#geo"),lloc=$("#lloc"),geoP=[...geo.children],MIN=Math.round(METRES/75);
LLOCS.forEach(l=>{const b=document.createElement(l.k==='nau'?'button':'span');b.className='ll '+l.k;if(l.k==='nau'){b.type='button';b.innerHTML='<img src="tex/escut.png" alt="" width="20" height="26"><span><b></b><small></small></span>';b.addEventListener('click',()=>S.goal<1.9?go(2.02,S.goal<1.25?4200:3000):go(4.6,5600))}lloc.append(b);l.el=b;l.v=E2W(...l.p)});
const RW=RUTA.map(p=>E2W(...p)),NWP=NAU.map(p=>E2W(...p)),tmpV=V3();
EDS.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.className='ll ed';b.addEventListener('click',()=>visit(i));lloc.append(b);e.el=b});
function llocText(){EDS.forEach(e=>{e.el.textContent=e[lang][0]});LLOCS.forEach(l=>{const a=l[lang];if(l.k==='nau'){l.el.querySelector('b').textContent=a[0];l.el.querySelector('small').textContent=a[1]}else l.el.textContent=a[0].replace('{m}',MIN).replace('{d}',METRES)})}
function llocs(t){const on=t<2.35&&S.ready&&VZ.k<.02;geo.style.display=lloc.style.display=on?'':'none';if(!on)return;const X=v=>{tmpV.copy(v).project(cam);return[(tmpV.x+1)*innerWidth/2,(1-tmpV.y)*innerHeight/2]};
 const k=ss(1.3,1.5,t),o=k>0?1-ss(1.84,2.0,t):0;geo.style.opacity=o;if(o>0){const d='M'+RW.map(v=>X(v).map(n=>n.toFixed(1)).join(' ')).join('L');geoP.forEach(p=>{p.setAttribute("d",d);p.style.strokeDashoffset=1-k});}
 // obstacles en pantalla: edificis, xinxeta, planta de la Nau i text
 const rect=a=>{const q=a.map(X),x=q.map(p=>p[0]),y=q.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]},ob=[];
 for(const e of EDS)if(e.mesh&&e.G){e.rc=rect(edBox(e,e.G));ob.push(e.rc)}
 const p1=pins[0],pr=rect(pinPts(p1.scale.x).map(v=>v.add(p1.position))),nr=rect(NWP);ob.push(pr);if(t>1.4)ob.push(nr);
 {const c=$('#cap');if(c.classList.contains('on')){const b=c.getBoundingClientRect();ob.push([b.left,b.top,b.right,b.bottom])}const g=$('#go').getBoundingClientRect();ob.push([g.left,g.top,g.right,g.bottom])}
 const put=(el,own,cand,w,h)=>{let bi=0,bc=1e9;cand.forEach(([x,y,tip],i)=>{const cx=clamp(x,8,innerWidth-w-8),cy=clamp(y,70,innerHeight-h-100);let c=i*60+(Math.abs(cx-x)+Math.abs(cy-y))*6;for(const o of ob){if(o===own&&!(Math.abs(cx-x)+Math.abs(cy-y)))continue;const ix=Math.min(cx+w+4,o[2])-Math.max(cx-4,o[0]),iy=Math.min(cy+h+4,o[3])-Math.max(cy-4,o[1]);if(ix>0&&iy>0)c+=200+ix*iy}if(i===el._c)c-=160;if(c<bc){bc=c;bi=i}});el._c=bi;el.classList.toggle('no',bc>360);const [x,y,tip]=cand[bi],cx=clamp(x,8,innerWidth-w-8),cy=clamp(y,70,innerHeight-h-100);el.classList.toggle('tip',!!tip&&Math.abs(cx-x)<w*.3);if(tip)el.style.setProperty('--sx',(x+w/2-cx)+'px');el.style.transform=`translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;ob.push([cx,cy,cx+w,cy+h])};
 for(const l of LLOCS){const vis=t>l.t[0]&&t<l.t[1];l.el.classList.toggle('on',vis);if(l.k==='nau')l.el.tabIndex=vis?0:-1;if(!vis)continue;const w=l.el.offsetWidth,h=l.el.offsetHeight;
  if(l.k==='nau'){const y=(nr[1]+nr[3])/2-h/2,R=Math.max(nr[2],X(NWP[0])[0])+12;put(l.el,null,[[R,y],[R,nr[3]+2],[(nr[0]+nr[2])/2-w/2,nr[3]+12],[nr[0]-w-12,nr[3]+2],[nr[0]-w-12,y],[R,nr[1]-h-4],[R+20,y-60]],w,h)}
  else{const[x,y]=X(l.v);if(l.k==='ref')l.el.classList.toggle('no',x+w/2>innerWidth-8||y>innerHeight-110),l.el.style.transform=`translate(${(x-w/2).toFixed(1)}px,${(y-h/2).toFixed(1)}px)`;else if(l.k==='est')put(l.el,null,[[x-w/2,y-h-12],[x+14,y-h/2],[x-w-14,y-h/2]],w,h);else put(l.el,null,[[x-w/2,y+12],[x-w/2,y-h-12],[x+16,y-h-6],[x-w-16,y+6]],w,h)}}
 const vis=t>1.1&&t<1.42;const L=EDS.filter(e=>{const v=vis&&!!e.mesh;e.el.classList.toggle('on',v);e.el.tabIndex=v?0:-1;return v&&e.rc}).sort((a,b)=>a.rc[1]-b.rc[1]);
 for(const e of L){const w=e.el.offsetWidth,h=e.el.offsetHeight,r=e.rc,[tx,t0]=X(E2W(e.o[0],e.o[1],(e.H+3)*e.G)),ty=Math.min(t0,r[1]+5),m=(r[1]+r[3])/2-h/2;put(e.el,e.rc,[[tx-w/2,ty-h-9,1],[tx-w/2,ty-h-30,2],[r[2]+4,m],[r[0]-w-4,m],[(r[0]+r[2])/2-w/2,r[3]+4],[tx-w*.85,ty-h-9,1],[tx-w*.15,ty-h-9,1]],w,h)}}

// ================================================================ bucle
const INV=new THREE.Matrix4(),cz=V3(),smooth={x:0,y:0};let last=performance.now(),slow=0,fast=0,frames=0;
function updateCity(t,time){
 const drop=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*u};const d=cam.position.distanceTo(look);
 CU.uNit.value=S.night*ss(2.25,2.58,t);sun.lerpVectors(SUN0,SUN1,ss(2.12,2.5,t)).normalize();if(t>1.2)porta.userData.load();CU.uCam.value.copy(cam.position);CU.uTime.value=time;CU.uWave.value=VZ.w>0?(VZ.w<.75?620*ss(0,1,VZ.w/.75):mix(620,7000,((VZ.w-.75)/.25)**2)):t<2.06?0:t<2.95?mix(0,640,ss(2.06,2.95,t)*.55+.45*clamp((t-2.06)/.89)):mix(640,7000,ss(2.95,3.25,t));CU.uSel.value=Math.max((1-ss(.25,.6,t))*(CALM?.55:.5+.2*Math.sin(time*2.6)),ss(.55,.9,t)*(1-ss(1.55,1.9,t)));CU.uNauK.value=ss(.72,.95,t)*(1-ss(2.1,2.3,t));CU.uFog.value=mix(.00001,.00032,ss(2.2,3.1,t));CU.uVis.value=VZ.w;{const v=CU.uTap.value;if(VZ.i>=0){const i=INV.copy(enu.matrix).invert();tmpV.copy(cam.position).applyMatrix4(i);v.set(tmpV.x,-tmpV.z,EDS[VZ.i].ob||EDS[VZ.i].r,ss(.35,.95,VZ.u));CU.uCen.value.set(...EDS[VZ.i].o)}else v.w=0}if(VZ.w>0)CU.uFog.value=mix(CU.uFog.value,.0008,VZ.w);if(VZ.i<0&&VZ.w<=0)CU.uCen.value.set(0,-1.6);CU.uSel.value*=1-VZ.w;CU.uNauK.value*=1-VZ.w;
 EDS.forEach((e,i)=>e.mesh&&e.grow(VZ.i===i?1:clamp((t-.42-i*.07)/.34),frame.dt||.016,(1-ss(1.55,2.05,t))*(1-ss(0,.45,VZ.w))));
 // xinxeta 1: segueix el cursor i es clava al Clot
 const p1=pins[0],k1=drop(.35,.72),s1=pinS(t,d),out=ss(2.12,2.5,t),NW=V3(0,0,0);const hov=pinAt&&t<.35?pinAt:CLOT;cz.copy(hov);const f1=ss(.12,.42,t),px=mix(cz.x,NW.x,f1),pz=mix(cz.z,NW.z,f1);
 // cau, clava i tremola un instant; queda una mica inclinada, com una de debò
 const hit=k1>=1?.05*Math.exp(-(t-.72)*22)*Math.sin((t-.72)*160):0,tilt=mix(.34,.20,k1)+hit,lift=(1-k1)*(1.0+(CALM?0:.06*Math.sin(time*2)))+out*out*4;
 p1.visible=out<1&&S.ready&&VZ.k<.98;p1.position.set(px,lift*s1,pz);p1.scale.setScalar(s1*(1-out*.5)*(1-VZ.k)+.0001);p1.rotation.set(0,0,tilt);
 {const v=V3(px,0,pz).applyMatrix4(enu.matrix.clone().invert());CU.uPin.value.set(v.x,-v.z,lift,p1.visible?s1*(1-out*.5)*(1-VZ.k)*1.5:0);CU.uTl.value=Math.sin(tilt)}
 const g=Math.max(clamp((t-2.12)/.42),clamp(VZ.w*1.6)),gy=g<=0?0:1+2.4*Math.pow(g-1,3)+1.4*Math.pow(g-1,2);nauExt.visible=g>0;nauExt.scale.y=Math.max(gy,.001);CU.uGrow.value=g;city.userData.sky.position.copy(cam.position)}
const freeMove=dt=>{const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-jv.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv.x,sp=(keys.ShiftLeft?6:3.4);const a=S.yaw,vx=(-Math.sin(a)*f+Math.cos(a)*s)*sp,vz=(-Math.cos(a)*f-Math.sin(a)*s)*sp;const k=1-Math.exp(-dt*9);FP.v.x+=(vx-FP.v.x)*k;FP.v.z+=(vz-FP.v.z)*k;FP.p.x=clamp(FP.p.x+FP.v.x*dt,-15.9,16.7);FP.p.z=clamp(FP.p.z+FP.v.z*dt,-8.7,8.35);
 const v=Math.hypot(FP.v.x,FP.v.z);FP.bob+=v*dt*1.9;pos.copy(FP.p);pos.y=1.68+(CALM?0:Math.sin(FP.bob*2)*.018*Math.min(1,v/3));look.set(pos.x-Math.sin(a)*Math.cos(S.pitch),pos.y+Math.sin(S.pitch),pos.z-Math.cos(a)*Math.cos(S.pitch));fov=62};
function render(){
 const inHall=S.hall&&S.t>=3.95,time=mFin.uniforms.uTime.value;R.info.reset();
 if(phFull){}else if(inHall){
  HU.uTime.value=time;HU.uMix.value.set((1-S.night)*1+.0,S.night);HU.uRes.value.set(W,H);HU.uBall.value.set(BA.p.x,BA.p.y,BA.p.z,BA.live?1:0);ball.visible=BA.live;
  if(BA.live){ball.material.uniforms.uM.value.compose(BA.p,BA.q,V3(1,1,1));const l=1-S.night;ball.material.uniforms.uFlat.value.set(.62*l+.62*S.night*.27,.58*l+.54*S.night*.27,.56*l+.46*S.night*.27).multiplyScalar(1.)}
  if(Math.abs(envMix-S.night)>.12||(envMix!==S.night&&S.night===S.nightGoal))captureEnv();
  setHallCam(cam,true);floorMesh.visible=false;glass.visible=!TOUCH;HU.uRef.value=black;R.setRenderTarget(rtRef);R.setClearColor(0,1);R.clear();R.render(hall,cam);floorMesh.visible=glass.visible=true;HU.uRef.value=rtRef.texture;
  setHallCam(cam,false);R.setRenderTarget(rtMain);R.clear();R.render(hall,cam);
 }else{R.setRenderTarget(rtMain);R.setClearColor(0xc8d6e0,1);R.clear();R.render(city,cam)}
 let src=rtMain.texture;if(!phFull){mDown.uniforms.th.value=inHall?1.1:1.3;let w=W,h=H;for(const d of down){mDown.uniforms.t.value=src;mDown.uniforms.px.value.set(.5/w,.5/h);blit(mDown,d);mDown.uniforms.th.value=0;src=d.texture;w=d.width;h=d.height}
 for(let i=down.length-2;i>=0;i--){mUp.uniforms.t.value=src;mUp.uniforms.b.value=down[i].texture;mUp.uniforms.px.value.set(1/down[i+1].width,1/down[i+1].height);blit(mUp,up[i]);src=up[i].texture}}
 const u=mFin.uniforms;u.t.value=rtMain.texture;u.bl.value=src;u.uBloom.value=inHall?.035:.02;u.uExp.value=inHall?mix(1.7,3.9,S.night)*(1+1.6*(1-ss(3.95,4.4,S.t))):mix(1.,1.02,ss(2,3,S.t));u.uFade.value=Math.max(0,1-Math.abs(S.t-3.95)/.09)*.92;u.uVig.value=inHall?.38:.35;u.uLift.value=inHall?.6:0;inHall?u.uWB.value.set(mix(.93,.95,S.night),1,mix(1.10,1.12,S.night)):u.uWB.value.set(1,1,1);u.uCon.value=inHall?.12:mix(.05,.3,Math.max(ss(2.1,2.8,S.t),VZ.w));u.uRes.value.set(W,H);blit(mFin,null)}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;if(!TEST)requestAnimationFrame(frame);if(!S.ready)return;const time=now/1000;frame.dt=dt;
 if(anim){const u=clamp((now-anim.s)/anim.d);S.goal=mix(anim.a,anim.b,u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2);if(u>=1)anim=null}
 magnet(now);if(!anim&&!magT){const q=PH.find(p=>Math.abs(p.t-S.goal)<.01);if(q)magI=q.t}
 if(!S.hall&&S.goal>3.86)S.goal=3.86;   // l'interior encara es carrega
 S.t+=(S.goal-S.t)*(TEST||CALM?1:1-Math.exp(-dt*(anim?14:4.6)))*(TEST||S.free||Math.abs(S.goal-S.t)<.01?1:(1-phW)**2);{const e=S.goal-S.t;if(Math.abs(e)<.06&&!S.free&&phW<=0)S.t+=Math.sign(e)*Math.min(Math.abs(e),dt*.05);if(Math.abs(S.goal-S.t)<.0015)S.t=S.goal}S.night+=(S.nightGoal-S.night)*(TEST?1:1-Math.exp(-dt*5));if(Math.abs(S.night-S.nightGoal)<.004)S.night=S.nightGoal;
 if(S.free)freeMove(dt);else{if(S.t<3.95){cityCam(S.t);visitCam(dt)}else hallCam(S.t);if(!Object.keys(P).length){const k=Math.exp(-dt*(Math.abs(S.goal-S.t)>.01?2.2:.35));S.yaw*=k;S.pitch*=k}}
 const k=1-Math.exp(-dt*3.5);smooth.x+=(S.mx-smooth.x)*k;smooth.y+=(S.my-smooth.y)*k;
 cam.fov=(()=>{const a=innerWidth/innerHeight;return S.t<3.95&&!S.free?fov:a<1?clamp(2*Math.atan(Math.tan(fov*Math.PI/360)*clamp(.98/a,1,1.32))*180/Math.PI,fov,84):fov})();
 cam.near=S.t<3.95?clamp(cam.position.distanceTo(look)*.03,.15,60):.06;cam.far=S.t<3.95?20000:200;cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(look);
 if(!S.free){if(S.t>=3.95){const m=CALM||TOUCH?0:1;cam.rotateOnWorldAxis(V3(0,1,0),S.yaw-smooth.x*.075*m);cam.rotateX(S.pitch-smooth.y*.045*m);if(!CALM){cam.position.y+=Math.sin(time*.7)*.008*(1-phW)}}else{const w=1-ss(.05,.24,foraD());cam.rotateOnWorldAxis(V3(0,1,0),S.yaw*.55*w);cam.rotateX(S.pitch*.5*w);if(!CALM&&!TOUCH&&S.t>2.4)cam.rotateY(-smooth.x*.02)}}
 {const t=S.t,W=innerWidth,h=innerHeight,k=S.free||W<h*1.3?0:VZ.w*.12;if(k>0)cam.setViewOffset(W,h,-W*k,0,W,h);else if(cam.view?.enabled)cam.clearViewOffset()}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 mFin.uniforms.uTime.value=time;if(S.free||BA.live)stepBall(dt);if(S.t<3.95||!S.hall)updateCity(S.t,time);
 phUpdate(dt);render();llocs(S.t);caption();
 const vis=S.hall&&!S.free&&S.t>4.15;SPOTS.forEach(s=>{const v=s.v.clone().project(cam);const on=vis&&S.t>s.f[0]&&S.t<s.f[1]&&v.z<1&&Math.abs(v.x)<.93&&Math.abs(v.y)<.8;s.el.classList.toggle('on',on);s.el.tabIndex=on?0:-1;if(on)s.el.style.transform=`translate(${(v.x+1)*innerWidth/2}px,${(1-v.y)*innerHeight/2}px)`});
 if(open>=0){const v=SPOTS[open].v.clone().project(cam);if(v.z>1||!vis)closeCard();else{const w=card.offsetWidth,h=card.offsetHeight;card.style.transform=`translate(${clamp((v.x+1)*innerWidth/2+26,12,innerWidth-w-12)}px,${clamp((1-v.y)*innerHeight/2-h/2,70,innerHeight-h-130)}px)`}}
 // qualitat adaptativa: primer fluïdesa, després nitidesa
 if(!TEST&&!qs.has('q')&&++frames>40&&!document.hidden){const f=now-(frame.p||now);if(f>27){slow++;fast=0}else if(f<14){fast++;slow=Math.max(0,slow-1)}if(slow>35&&quality>.5){quality=Math.max(.5,quality-.15);slow=0;frames=0;resize();render()}}frame.p=now}

// ================================================================ arrencada
async function start(){
 texts();resize();if(S.night)$('#light').value=S.night;
 try{
  const names=['map_a','map_b','map_c','orto_a','orto_b','orto_c'];const [c,br,...t]=await Promise.all([bin('city/clot.json'),tex('tex/brick.jpg',{rep:1}),...names.map(n=>tex(`city/${n}.jpg`))]);
  ['mA','mB','mC','oA','oB','oC'].forEach((k,i)=>CU[k].value=t[i]);CU.uBr.value=br;buildCity(...c);ck=CK();encaixa();
  if(!TEST){S.ready=true;ui.classList.add('ok');requestAnimationFrame(frame)}
  const ld=EDS.map(e=>bin(`city/l_${e.id}.json`).then(d=>addEdif(e,d,R,enu,CU,TL,aniso)).catch(x=>console.error(x)));
  await buildHall();await Promise.all(ld);R.compile(hall,cam);S.hall=true;captureEnv();ui.classList.add('hall');
  if(TEST){S.ready=true;ui.classList.add('ok');frame(performance.now()+50)}
 }catch(e){console.error(e);if(!S.ready)fail('err');else toast(T[lang].err,1)}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('err');ui.classList.remove('ok')});
if(TEST)window.nau={VZ,EDS,visit,leave,OC:()=>OC,PH,phLoad,marc:()=>marcTex.image,S,cam,HU,CU,BA,FP,setFree,shoot:_shoot,step(ms=16){frame(last+ms)},view(p,l,f){S.t=S.goal=5;const o=hallCam;pos.set(...p);look.set(...l);cam.fov=f;cam.near=.06;cam.far=200;cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();render()},THREE};
start();
