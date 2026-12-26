// L'entrada real de La Nau: façana oest al final del passeig de xiprers (mesurada sobre fotos de l'Ana)
import * as THREE from 'three';
import {CITY_COMMON} from './shaders.js';
import {D} from './porta_dades.js';
const XC=25.25,ZF=9.85,F=(s,d,y)=>[XC-s,y,ZF+d];
export const COPES=D.copa.map(([s,d,r,h])=>({s,d,r,h}));                         // arbres de fons, eixos de la nau
export const dinsPati=(x,z)=>x>-19.75&&x<45.25&&z>(x>25?-6:ZF)&&z<70;                        // zona redibuixada: fora els arbres automàtics
const VS=`attribute vec3 color;varying vec3 vP,vN,vC,vL;varying vec2 vU;void main(){vU=uv;vC=color;vL=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const TX=CITY_COMMON+`varying vec3 vP,vN,vC,vL;varying vec2 vU;uniform sampler2D uD,uN_;uniform float uGrow;uniform vec2 uEd;
void main(){if(uGrow<.004)discard;vec3 a=texture2D(uD,vU).rgb;if(uNit>.001)a=mix(a,texture2D(uN_,vU).rgb,uNit);vec3 c=lin(a)*1.1+.03*lin(a);float al=1.;if(uEd.x>.5){vec2 e=min(vU,1.-vU)*uEd;al=smoothstep(0.,4.,e.x)*(vU.y>.5?1.:smoothstep(0.,4.,e.y));}gl_FragColor=vec4(mix(haze(c,vP),c,uNit),al);}`;
// xiprers, fanals i peces: color.r = material, color.g = to
const OB=CITY_COMMON+`varying vec3 vP,vN,vC,vL;varying vec2 vU;uniform float uGrow;uniform vec4 uL[11];
void main(){if(uGrow<.004)discard;vec3 N=normalize(vN);vec3 V=normalize(uCam-vP);float m=vC.r*10.,t=vC.g*2.;vec3 c;float w=0.,tr=0.;
 if(m<.5){float f=noise(vec2(atan(vL.z,vL.x)*13.+noise(vL.xy*3.)*1.6,vL.y*1.1))*.6+noise(vec2(atan(vL.z,vL.x)*41.,vL.y*4.))*.4;c=mix(vec3(.075,.058,.043),vec3(.235,.195,.15),smoothstep(.25,.62,f));if(dot(N,V)<0.)N=-N;}
 else if(m<1.5){c=mix(vec3(.018,.028,.010),vec3(.088,.108,.034),clamp(t-.35,0.,1.));w=.35;tr=.25;}
 else if(m>5.5){float f=noise(vP.xy*vec2(1.3,.7)+vP.zz*1.1)*.6+noise(vec2((vP.x+vP.z)*7.,vP.y*.9))*.4;c=(m>6.5?vec3(.52,.50,.46):vec3(.27,.255,.23))*(.72+.5*f);}
 else if(m>4.5){c=mix(vec3(.022,.034,.010),vec3(.155,.185,.055),clamp(t-.25,0.,1.));w=.3;tr=.35;}
 else if(m<2.5)c=vec3(.30,.30,.295);
 else if(m<3.5)c=vec3(.125,.020,.022);
 else{gl_FragColor=vec4(mix(vec3(.62,.46,.25),vec3(9.,6.2,3.1),uNit),1.);return;}
 float nl=max((dot(N,uSun)+w)/(1.+w),0.);vec3 d=c*(vec3(2.5,2.15,1.7)*nl+vec3(.42,.52,.70)*(.55+.45*N.y)+vec3(.12,.11,.09));if(tr>0.)d+=c*vec3(1.3,1.3,.5)*tr*max(dot(-V,uSun),0.);
 d=haze(d,vP);if(uNit>.001){vec3 n=c*vec3(.02,.028,.055);for(int i=0;i<11;i++){vec3 L=uL[i].xyz-vP;float r2=dot(L,L);n+=c*vec3(1.,.70,.36)*uL[i].w*max((dot(N,L/sqrt(r2))+w)/(1.+w),0.)/(r2+.4);}d=mix(d,n,uNit);}
 gl_FragColor=vec4(d,1.);}`;
function rnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function xiprer(v,n){ // mateixa silueta que a la foto (mateixos paràmetres), menys fulles
 const [ph,am]=D.xi[v],H=8.6,z0=1.95,R=1.22,r=rnd(7+v),ga=()=>r()+r()+r()-1.5,cl=(x,a,b)=>Math.min(b,Math.max(a,x));
 const rad=(z,a)=>{const u=(z-z0)/(H-z0),b=(u<.12?Math.sqrt(cl(1-(1-u/.12)**2,0,1))*.92+.08:1)*cl(1-cl((u-.32)/.68,0,1)**1.75,0,1);let w=0;for(let i=0;i<5;i++)w+=am[i]*Math.sin((2+i)*a+ph[i][0]+z*(.5+.45*i)*(i%2?1:-1))*Math.sin(z*(1.1+.8*i)+ph[i][1]);
  const f=Math.sin(a*11+Math.sin(z*1.3+ph[0][2])*1.6)*.5+Math.sin(a*17+z*2.1+ph[1][2])*.4+Math.sin(a*7-z*4.3+ph[2][2])*.6+.7*Math.sin(a*23+z*6+ph[3][2])*Math.sin(z*5.1+a*3);return R*b*(1+.085*w)+.07*f*cl(b*3,0,1)};
 const P=[],N=[],C=[],I=[];const push=(p,q,m,t)=>{P.push(p[0],p[2],-p[1]);N.push(q[0],q[2],-q[1]);C.push(m/10+.001,t/2,0);return P.length/3-1};
 const grid=(na,Z,f,m,t)=>{const o=P.length/3;Z.forEach(z=>{for(let i=0;i<na;i++){const a=i/na*6.28319,k=f(z,a);push([k*Math.cos(a),k*Math.sin(a),z],[Math.cos(a),Math.sin(a),0],m,t)}});for(let j=0;j<Z.length-1;j++)for(let i=0;i<na;i++){const a=o+j*na+i,b=o+j*na+(i+1)%na;I.push(a,b,b+na,a,b+na,a+na)}};
 grid(40,[...Array(44)].map((_,i)=>z0+(H-z0)*i/43),(z,a)=>Math.max(rad(z,a)-.10,.005),1,.42);
 grid(36,[0,.05,.1,.16,.24,.35,.6,.9,1.3,1.7,2.1,2.6],(z,a)=>(.225+.12*Math.exp(-z/.15)*(1+.45*Math.sin(5*a+1))-.012*z)*(1+.07*Math.sin(5*(a+z*.12)+ph[0][0])+.045*Math.sin(9*(a+z*.12)+ph[1][0])),0,1);
 for(let k=0;k<n;){const z=z0+(H-z0)*r(),a=r()*6.28319,rr=rad(z,a);if(r()>rr/R+.05)continue;k++;const e=.02,dz=(rad(z+e,a)-rad(z-e,a))/(2*e),da=(rad(z,a+e)-rad(z,a-e))/(2*e)/Math.max(rr,.2),c=Math.cos(a),s=Math.sin(a);
  const nm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const q=nm([c+s*da,s-c*da,-dz]);
  const u=.35+.75*r(),up=.25+.8*r(),d=nm([q[0]*u+ga()*.45,q[1]*u+ga()*.45,q[2]*u+up+ga()*.45]),T=nm(cr(d,[q[0]+ga()*.6,q[1]+ga()*.6,q[2]+ga()*.6])),L=.10+.08*r(),w=.013+.010*r(),o=[c*(rr-.09),s*(rr-.09),z],t=.62+.55*r()+.16*Math.sin(a*3+z*1.7);
  for(let f=0;f<3;f++){const g=(f-1)*.62,D2=nm(d.map((x,i)=>x+T[i]*g)),W=cr(D2,q),l=L*(f===1?1.15:.85),n2=nm(q.map((x,i)=>x+T[i]*g*.8+ga()*.25)),A=push(o,n2,1,t*.6),B=push(o.map((x,i)=>x+D2[i]*l*.55+W[i]*w),n2,1,t),E=push(o.map((x,i)=>x+D2[i]*l),n2,1,t*1.2),G=push(o.map((x,i)=>x+D2[i]*l*.55-W[i]*w),n2,1,t);I.push(A,B,E,A,E,G)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g}
function arbre(v,n){ // plàtan jove: tronc, brancatge i capçada de fulles soltes en ramells
 const r=rnd(41+v),ga=()=>(r()+r()+r()-1.5)*1.1,P=[],N=[],C=[],I=[],push=(p,q,m,t)=>{P.push(...p);N.push(...q);C.push(m/10+.001,t/2,0);return P.length/3-1};
 const tub=(a,b,ra,rb)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new THREE.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),w=d.clone().cross(u),o=P.length/3,k=12;for(const[p,q]of[[a,ra],[b,rb]])for(let i=0;i<k;i++){const c=Math.cos(i/k*6.2832),s=Math.sin(i/k*6.2832),e=[u.x*c+w.x*s,u.y*c+w.y*s,u.z*c+w.z*s];push(p.map((x,j)=>x+e[j]*q),e,0,1)}for(let i=0;i<k;i++){const j=(i+1)%k;I.push(o+i,o+j,o+k+j,o+i,o+k+j,o+k+i)}};
 const T=[ga()*.15,2.5,ga()*.15];tub([0,0,0],T,.17,.115);const L=[];for(let i=0;i<17;i++){const a=i*2.4+r(),y=3.1+4.1*((i+.5)/17),R=2.05*Math.sqrt(Math.max(.06,1-((y-4.7)/2.7)**2))*(.72+.4*r());const c=[Math.cos(a)*R*.72,y,Math.sin(a)*R*.72];L.push([c,.85+.5*r()]);tub(T,c,.06,.012)}
 for(let k=0;k<n;k++){const[c,R]=L[Math.floor(r()*L.length)];let q=[ga(),ga(),ga()];const l=Math.hypot(...q)||1;q=q.map(x=>x/l);const f=R*(.45+.6*Math.cbrt(r())),p=[c[0]+q[0]*f,c[1]+q[1]*f*.8,c[2]+q[2]*f];
  const D=new THREE.Vector3(q[0]*.6+ga(),q[1]*.3-.35+ga()*.6,q[2]*.6+ga()).normalize(),W=new THREE.Vector3(ga(),ga(),ga()).cross(D).normalize(),nn=W.clone().cross(D);if(nn.x*q[0]+nn.y*q[1]+nn.z*q[2]<0)nn.negate();const m=[(q[0]*1.4+nn.x*.6)/1.7,(q[1]*1.4+nn.y*.6+.25)/1.7,(q[2]*1.4+nn.z*.6)/1.7],s=.10+.09*r(),w=s*.42,t=.45+.55*r()+.30*(p[1]-4.7)/2.7-.35*(1-f/R/1.05),A=push(p,m,5,t*.85),B=push([p[0]+D.x*s*.5+W.x*w,p[1]+D.y*s*.5+W.y*w,p[2]+D.z*s*.5+W.z*w],m,5,t),E=push([p[0]+D.x*s*1.25,p[1]+D.y*s*1.25,p[2]+D.z*s*1.25],m,5,t*1.1),G=push([p[0]+D.x*s*.5-W.x*w,p[1]+D.y*s*.5-W.y*w,p[2]+D.z*s*.5-W.z*w],m,5,t);I.push(A,B,E,A,E,G)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);return g}
export function buildPorta(CU,TL,aniso,mobil){
 const G=new THREE.Group(),blk=new THREE.DataTexture(new Uint8Array([150,84,56,255]),1,1),gri=new THREE.DataTexture(new Uint8Array([112,114,122,255]),1,1);blk.needsUpdate=gri.needsUpdate=true;
 const Tm=(k,ed)=>{const u={...CU,uD:{value:k==='cob'?gri:blk},uN_:{value:k==='cob'?gri:blk},uEd:{value:new THREE.Vector2(...(ed||[0,0]))}},m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:TX,uniforms:u,side:THREE.DoubleSide,transparent:!!ed,depthWrite:!ed,polygonOffset:!!ed,polygonOffsetFactor:0,polygonOffsetUnits:-8});m.k=k;return m};
 const mf=Tm('fac'),mt=Tm('terra',[40,34]),md=Tm('diag'),mo_=Tm('oest'),mc=Tm('cob'),mp=Tm('placa',[80,62]),quad=(m,p,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(12),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const o=new THREE.Mesh(g,m);G.add(o);return o};
 const fa=(s0,s1,y0,y1,d=0)=>quad(mf,[F(s1,d,y0),F(s0,d,y0),F(s0,d,y1),F(s1,d,y1)],[[1-s1/16,y0/10.8],[1-s0/16,y0/10.8],[1-s0/16,y1/10.8],[1-s1/16,y1/10.8]]);
 fa(4.2,16,0,10.75);fa(0,4.2,0,7.7);
 for(let i=0;i<10;i++)for(let j=0;j<8;j++){const a=30-i*4,b=34-j*4.25,y=.05;quad(mt,[F(a,b,y),F(a-4,b,y),F(a-4,b-4.25,y),F(a,b-4.25,y)],[[i/10,j/8],[(i+1)/10,j/8],[(i+1)/10,(j+1)/8],[i/10,(j+1)/8]]).renderOrder=1}
 // mur llarg de ponent, cobertes i annex nord amb la textura real enfornada
 const oe=(s0,s1,y0,y1,d)=>quad(mo_,[F(s1,d,y0),F(s0,d,y0),F(s0,d,y1),F(s1,d,y1)],[[s1,y0],[s0,y0],[s0,y1],[s1,y1]].map(([s,y])=>[(64-s)/48,y/10.9]));
 const co=(s0,s1,d0,d1,y)=>quad(mc,[F(s1,d1,y),F(s0,d1,y),F(s0,d0,y),F(s1,d0,y)],[[s1,d1],[s0,d1],[s0,d0],[s1,d0]].map(([s,d])=>[(65.5-s)/66,(.8-d)/21.2]));
 oe(16,46.2,0,10.78,0);oe(48.2,59.1,0,3.7,-.2);oe(48.2,60.4,3.7,5.7,-2.9);oe(59.1,60.4,0,3.7,-2.9);
 co(4.2,46.2,-19.7,0,10.62);co(0,4.2,-19.7,0,7.55);co(48.2,60.4,-15.4,-2.9,5.7);co(48.2,59.1,-2.9,-.2,3.72);
 // plaça i pistes: la pista real és 1,6 m més avall
 const pl=(s0,s1,d0,d1,y,o)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const p=(a,b)=>[s1+(s0-s1)*a/4,d1+(d0-d1)*b/4],q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];quad(mp,q.map(([s,d])=>F(s,d,y)),q.map(([s,d])=>[(66-s)/80,(62-d)/62])).renderOrder=o}},CT=-1.6;
 pl(31.4,66,0,62,CT,.7);pl(27.5,31.4,22.4,62,CT,.7);pl(-14,31.4,0,22.4,.0,.8);pl(-14,27.5,22.4,62,.0,.8);
 // mur diagonal granat i xapa
 const a=F(0,0,0),b=[D.b[0],0,-D.b[1]],L=Math.hypot(b[0]-a[0],b[2]-a[2]),t=[(b[0]-a[0])/L,(b[2]-a[2])/L];let n=[-t[1],t[0]];if(n[1]<0)n=[-n[0],-n[1]];
 const dq=(u0,u1,y0,y1,o)=>{const p=(u,y)=>[a[0]+t[0]*u+n[0]*o,y,a[2]+t[1]*u+n[1]*o];quad(md,[p(u0,y0),p(u1,y0),p(u1,y1),p(u0,y1)],[[u0/L,y0/6],[u1/L,y0/6],[u1/L,y1/6],[u0/L,y1/6]])};dq(.02,L,.02,2.98,.05);dq(L*.09,L*.89,3.02,5.88,-.75);
 // peces amb volum
 const uL={value:[...D.fan.map(([s,d])=>new THREE.Vector4(...F(s,d,4.8),20)),...D.fan2.map(([s,d])=>new THREE.Vector4(...F(s,d,4.8),20)),new THREE.Vector4(...F(4.8,20,6.2),33)]},mo=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:OB,uniforms:{...CU,uL},side:THREE.DoubleSide});
 const tag=(g,m)=>{const k=g.attributes.position.count,c=new Float32Array(k*3);for(let i=0;i<k;i++){c[i*3]=m/10+.001;c[i*3+1]=.5}g.setAttribute('color',new THREE.BufferAttribute(c,3));const o=new THREE.Mesh(g,mo);G.add(o);return o};
 tag(new THREE.BoxGeometry(8.04,.26,.12).translate(XC-4.3,3.18,ZF+.06),3);
 for(const[s,d]of[...D.fan,...D.fan2]){const[x,,z]=F(s,d,0);tag(new THREE.CylinderGeometry(.055,.068,5.05,16).translate(x,2.525,z),2);tag(new THREE.CylinderGeometry(.085,.15,.1,16).translate(x,.09,z),2);tag(new THREE.CylinderGeometry(.10,.30,.1,20).translate(x,5.1,z),2);tag(new THREE.CylinderGeometry(.24,.13,.14,20).translate(x,4.98,z),4)}
 const X=[0,1].map(v=>xiprer(v,mobil?6000:13000));for(const[s,d,v,k,r]of D.arb){const o=new THREE.Mesh(X[v],mo);o.position.set(...F(s,d,-.02));o.rotation.y=r;o.scale.set(k,k*(1+.05*Math.sin(r*3)),k);G.add(o)}
 const Y=[0,1].map(v=>arbre(v,mobil?7000:16000));COPES.forEach((q,i)=>{const o=new THREE.Mesh(Y[i%2],mo);o.position.set(...F(q.s,q.d,0));o.rotation.y=i*2.1;o.scale.set(q.r/2.55,q.h/7.7,q.r/2.55);G.add(o)});
 // grada, mur de contenció i rampa
 const fb=(s0,s1,d0,d1,y0,y1,m)=>tag(new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0).translate(XC-(s0+s1)/2,(y0+y1)/2,ZF+(d0+d1)/2),m);
 fb(31.2,31.5,0,19.2,CT,.95,6);{const w=fb(0,.3,0,4.5,CT,.95,6);w.geometry.translate(-(XC-.15),0,-(ZF+2.25)).rotateY(-Math.atan2(2.95,3.25)+0);w.position.set(...F(29.9,20.9,0))}
 for(let i=0;i<5;i++)fb(27.5+.98*i,28.48+.98*i,22.6,62,CT,-.32*i+.004,i%2?6:7);
 {const P=[],v=(s,d,y)=>P.push(...F(s,d,y)),q=(a,b,c,e)=>{for(const k of[a,b,c,a,c,e])v(...k)};q([34.1,19.4,-1.5],[32.6,19.4,-1.5],[32.6,1.2,-.02],[34.1,1.2,-.02]);
  for(const s of[32.5,34.1]){for(const k of[s,s+.16])q([k,19.4,CT],[k,1.2,CT],[k,1.2,.95],[k,19.4,-.55]);q([s+.16,19.4,-.55],[s,19.4,-.55],[s,1.2,.95],[s+.16,1.2,.95]);q([s,19.4,CT],[s+.16,19.4,CT],[s+.16,19.4,-.55],[s,19.4,-.55])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<-.3)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));tag(g,7)}
 const terres=G.children.filter(o=>o.material===mt||o.material===mp);terres.forEach(o=>o.visible=false);let on=0;const car=(q,u,fi)=>{let k=0;const M=[mf,mo_,mt,mp,mc,md];for(const m of M)TL.load(`porta/${m.k}_${q}.jpg`,x=>{x.colorSpace=THREE.NoColorSpace;x.anisotropy=aniso;m.uniforms[u].value=x;if(u==='uD')terres.forEach(o=>{if(o.material===m)o.visible=true});if(++k===M.length)fi?.()},undefined,()=>{on=0})};
 G.userData.load=()=>{if(on)return;on=1;car('dia','uD',()=>car('nit','uN_'))};
 return G}
