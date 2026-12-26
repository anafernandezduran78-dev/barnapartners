// Els cinc edificis del Clot: càrrega, ombra de sol pròpia i materials
import * as THREE from 'three';
import {CITY_COMMON} from './shaders.js';
export const EDS=[
 {id:'mercat',dir:[.10,-.995],d:76,po:1.38,h:5.5,ob:50,
  ca:['Mercat del Clot','Pere Falqués, 1889. Maó, pedra i grans vidrieres sota una coberta de ferro.'],es:['Mercat del Clot','Pere Falqués, 1889. Ladrillo, piedra y grandes vidrieras bajo una cubierta de hierro.']},
 {id:'ajuntament',dir:[.42,-.91],d:58,po:1.27,h:9.5,
  ca:['Seu del Districte','L’Ajuntament a Sant Martí, a la plaça de Valentí Almirall.'],es:['Sede del Distrito','El Ayuntamiento en Sant Martí, en la plaza de Valentí Almirall.']},
 {id:'farinera',dir:[.93,-.36],d:66,po:1.27,h:9,
  ca:['La Farinera del Clot','Farinera modernista de Josep Pericas, 1908. Avui és centre cultural.'],es:['La Farinera del Clot','Harinera modernista de Josep Pericas, 1908. Hoy es centro cultural.']},
 {id:'disseny',dir:[.96,-.27],d:128,po:1.3,h:13,
  ca:['Museu del Disseny','Disseny Hub Barcelona, de MBM Arquitectes. Un volum de zinc en voladís sobre Glòries.'],es:['Museu del Disseny','Disseny Hub Barcelona, de MBM Arquitectes. Un volumen de zinc en voladizo sobre Glòries.']},
 {id:'torre',dir:[.45,-.89],d:268,po:1.36,h:66,
  ca:['Torre Glòries','L’antiga Torre Agbar, de Jean Nouvel: 144 metres de color darrere de làmines de vidre.'],es:['Torre Glòries','La antigua Torre Agbar, de Jean Nouvel: 144 metros de color tras láminas de vidrio.']}];
// mides (posició, alçada, radi) conegudes abans de carregar els models: serveixen per enquadrar el mapa
[[-191.245,-11.565,16.5,32.4],[73.57,154.958,25.2,22.8],[-246.137,-263.042,22.7,20.3],[-230.402,-557.198,30.2,69],[-126.04,-454.681,144.4,20.5]].forEach(([x,y,H,r],i)=>{const e=EDS[i];Object.assign(e,{o:[x,y],H,r,Gm:1+({torre:.12,disseny:.35}[e.id]??1.1)})});
const SH_GL=/* glsl */`uniform sampler2D uSh;uniform mat4 uSM;uniform float uK;uniform vec2 uSz;
float sunSh(vec3 L,vec3 n){vec3 p=(uSM*vec4(L+n*.10,1.)).xyz*.5+.5;if(p.x<.002||p.y<.002||p.x>.998||p.y>.998||p.z>.999)return 1.;float a=hash(floor(gl_FragCoord.xy))*6.283,s=0.;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));
 for(int i=0;i<9;i++){float f=(float(i)+.5)/9.;vec2 o=r*vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(f)*uSz;s+=step(p.z-uSz.x*.12,texture2D(uSh,p.xy+o).r);}return s/9.;}`;
const VS=/* glsl */`attribute vec3 nrm;attribute vec2 uv2;attribute vec4 lit;varying vec3 vP,vN,vL,vNl,vI;varying vec2 vU;flat varying float vM;
void main(){vL=position*.01;vNl=nrm;vU=uv2/350.;vI=lit.rgb*lit.rgb*2.;vM=floor(lit.a*255.+.5);vN=normalize(mat3(modelMatrix)*nrm);vec4 w=modelMatrix*vec4(vL,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=CITY_COMMON+SH_GL+/* glsl */`varying vec3 vP,vN,vL,vNl,vI;varying vec2 vU;flat varying float vM;uniform float uId;
float cam_(vec2 q){return hash(floor(vec2(q.x/1.5,q.y/1.05)));}
vec3 env(vec3 d){vec3 s=mix(HAZE*1.02,SKY*vec3(.62,.80,1.),pow(clamp(d.y*1.5,0.,1.),.6));float a=atan(d.z,d.x)*14.;float cl=noise(vec2(a*.35,d.y*7.))*.6+noise(vec2(a,d.y*19.))*.4;s=mix(s,vec3(.96),smoothstep(.56,.85,cl)*.45*smoothstep(.0,.2,d.y));
 float hh=.05+.13*mix(hash(vec2(floor(a),3.)),hash(vec2(floor(a)+1.,3.)),smoothstep(.92,1.,fract(a)));vec3 g=vec3(.36,.31,.26)*(.55+.6*hash(vec2(floor(a),8.)))*(.8+.35*step(.5,fract(d.y*42.)));s=mix(g,s,smoothstep(hh-.012,hh+.012,d.y));return mix(vec3(.23,.22,.21),s,smoothstep(-.05,.0,d.y));}
float ln(float x,float w){float f=abs(fract(x)-.5),p=max(fwidth(x),1e-4);return (1.-smoothstep(w-p,w+p,.5-f))*(1.-smoothstep(.35,.9,p));}
vec3 brick(vec2 u,vec3 b,out float m){vec2 q=u/vec2(.30,.068);q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q),w=max(fwidth(q),vec2(1e-4)),id=floor(q);float fa=1.-smoothstep(.35,1.1,max(w.x,w.y));
 float j=max(1.-smoothstep(.03,.03+w.x+.02,min(f.x,1.-f.x)),1.-smoothstep(.10,.10+w.y+.05,min(f.y,1.-f.y)));m=j*fa;float h=hash(id),h2=hash(id.yx+7.);vec3 c=b*mix(1.,.70+.55*h,fa);c=mix(c,b*vec3(.55,.45,.42),step(.90,h2)*.7*fa);c*=.90+.2*noise(u*37.)*fa+.0;
 c=mix(c,b*.72+vec3(.10,.09,.075),m*.62);c*=.84+.32*noise(u*.55+3.)*(.6+.8*noise(u*vec2(2.3,.35)));return c;}
void main(){
 vec3 N=normalize(vN),Nl=normalize(vNl),V=normalize(uCam-vP);float M=vM,px=max(fwidth(vU.x),fwidth(vU.y));vec2 u=vU;vec3 c=vec3(.5);float ro=0.,sp=.0,j=0.;float dirt=noise(u*vec2(3.1,.4))*.6+noise(u*vec2(9.,.9))*.4;bool vert=abs(Nl.y)<.5;
 float gl=0.;vec3 gin=vec3(0.);
 if(M<.5){c=brick(u,vec3(.46,.225,.105),j);}
 else if(M<1.5){c=brick(u,uId==0.?mix(vec3(.355,.135,.072),vec3(.455,.200,.090),smoothstep(.35,.7,noise(u*vec2(.35,.9)+vL.xz*.2))):vec3(.42,.185,.075),j);}
 else if(M<2.5){c=vec3(.70,.405,.255)*(.90+.14*noise(u*1.3)+.07*noise(u*21.)*(1.-smoothstep(.02,.1,px)));if(vert)c*=1.-.16*smoothstep(.45,.9,dirt);}
 else if(M<3.5){c=vec3(.66,.575,.43)*(.88+.18*noise(u*2.7)+.10*noise(u*33.)*(1.-smoothstep(.01,.06,px)));if(vert)c*=1.-.20*smoothstep(.5,.9,dirt);}
 else if(M<4.5){gl=1.;float cu=noise(vec2(dot(vL.xz,vec2(.31,.23)),floor(vL.y/3.3)*7.));gin=mix(vec3(.028,.030,.033),vec3(.34,.31,.26),smoothstep(.56,.60,cu)*.75)*(.6+.4*noise(u*3.));}
 else if(M<5.5){vec2 q=u/vec2(1.7,.62);q.x+=.5*step(1.,mod(q.y,2.));vec2 id=floor(q),f=fract(q),w=max(fwidth(q),vec2(1e-4));float fa=1.-smoothstep(.3,1.,max(w.x,w.y)),h=hash(id);c=vec3(.150,.158,.168)*mix(1.,.80+.40*h,.35+.65*fa);
  float e=max(1.-smoothstep(.012,.012+w.x+.01,min(f.x,1.-f.x)),1.-smoothstep(.03,.03+w.y+.03,f.y));c*=1.-.40*e*fa;c*=.93+.18*smoothstep(.9,1.,f.y)*fa;c*=.85+.3*noise(u*.4);sp=.34;ro=.35+.3*h;N=normalize(N+(vec3(h,hash(id+3.),hash(id+9.))-.5)*.10*fa);}
 else if(M<6.5){ // pell de la Torre: mòduls de .925 m de color, finestres disperses i làmines de vidre
  float a=atan(vL.z,vL.x),z=vL.y;vec2 q=vec2(a*131./6.28318,z/.925);vec2 fq=vec2(fwidth(atan(vL.z,abs(vL.x)))*20.85,fwidth(q.y));vec2 id=floor(q),f=fract(q);id.x=mod(id.x,131.);float w=max(fq.x,fq.y),fa=1.-smoothstep(.45,1.5,w);
  float fl=noise(vec2(a*2.6+9.,z*.022))*.55+noise(vec2(a*7.,z*.07))*.30;float g=z/144.4+(fl-.42)*.62;float h=hash(id),h2=hash(id.yx*1.3+5.),h3=hash(id*2.1+17.);
  float G=g+(h-.5)*.40*max(fa,.25);vec3 red=mix(vec3(.46,.035,.030),vec3(.60,.17,.045),step(.62,h2)),blu=mix(vec3(.045,.12,.36),vec3(.12,.30,.56),h2),gr=mix(vec3(.36,.44,.54),vec3(.54,.60,.67),h2);if(h3>.93)blu=vec3(.10,.36,.38);
  red=mix(vec3(.50,.08,.036),red,fa);blu=mix(vec3(.08,.205,.45),blu,fa);gr=mix(vec3(.5,.56,.64),gr,fa);float s1=.10*(1.-fa)+.015;c=mix(red,blu,smoothstep(.20-s1,.20+s1,G));c=mix(c,gr,smoothstep(.80-s1,.80+s1,G));
  float wn=step(.70,hash(floor(id/vec2(2.,3.))+31.)*.55+h3*.45)*step(z,122.);c=mix(c,vec3(.035,.042,.055),mix(.17*step(z,122.),wn,fa)*.92);
  float th=smoothstep(121.,128.,z);c=mix(c,vec3(.34,.42,.50)+.10*ln(q.x*.5,.05)+.12*ln(q.y*.333,.04),th*.85);c*=1.-.45*max(ln(q.x,.035),ln(q.y,.035))*fa;
  if(z<7.5){vec2 k=vec2(q.x*.25,0.);float o=step(.22,abs(fract(k.x)-.5));c=mix(vec3(.03),vec3(.42,.42,.41),1.-o);}
  float sl=fract(z/.31);float lw=fwidth(z/.31);float la=1.-smoothstep(.3,.9,lw);float edge=smoothstep(.10+lw,.10,sl);c=mix(c,vec3(.72,.78,.82),edge*.38*la+.05*(1.-la));N=normalize(N+vec3(0.,.16+.10*(h-.5)*fa,0.));sp=.62;ro=.06;c*=.94;}
 else if(M<7.5){float b=ln(u.x/.115,.09);float h=hash(vec2(floor(u.x/.115),2.));c=vec3(.205,.118,.062)*(.78+.45*h)*(.8+.4*noise(vec2(u.x*70.,u.y*3.)));c*=1.-.72*b;}
 else if(M<8.5){c=vec3(.40,.395,.375)*(.82+.30*noise(u*.9)+.10*noise(u*17.)*(1.-smoothstep(.02,.1,px)));if(vert){c*=1.-.45*max(ln(u.x/2.4,.006),ln(u.y/1.2,.012));c*=1.-.28*smoothstep(.42,.9,dirt);}}
 else if(M<9.5){vec2 q=u/vec2(.23,.36);float s=.5+.5*cos(fract(q.x)*6.283),fa=1.-smoothstep(.2,.6,fwidth(q.x));float h=hash(floor(q+vec2(.5,0.)));c=vec3(.40,.185,.095)*mix(1.,(.45+.62*s)*(.74+.5*h),fa)*(1.-.35*ln(q.y,.06))*(.75+.5*noise(u*.7));}
 else if(M<10.5){c=vec3(.062,.064,.068);sp=.10;ro=.3;}
 else if(M<11.5){c=(uId==2.?vec3(.20,.078,.040)*(.7+.6*noise(u*vec2(5.,2.))):vec3(.125,.026,.028)*(.88+.2*noise(u*4.)));sp=.05;ro=.4;}
 else if(M<12.5){gl=2.;gin=vec3(.058,.082,.090)*(.55+.9*noise(vec2(dot(vL.xz,vec2(.12,.16)),floor(vL.y/3.6)*5.)));}
 else if(M<13.5){float r=ln(u.y/.45,.07);c=vec3(.70,.70,.685)*(.82+.22*noise(u*.35)+.08*noise(u*vec2(.6,7.)));c*=1.-.22*r;if(uId==0.)c*=.96;if(uId==3.&&vL.y>28.){vec2 q=u/vec2(1.72,1.05),f=fract(q);float e=max(ln(q.x,.035),ln(q.y,.045));float in_=step(2.,mod(floor(q.x),14.));c=mix(vec3(.44),mix(vec3(.018,.028,.060)*(1.+.5*hash(floor(q))),vec3(.4),e),in_);sp=.25*in_;ro=.05;}}
 else if(M<14.5){vec2 q=u;float r=length(q),a=atan(q.x,q.y),e=fwidth(r)+.004;c=vec3(.125,.026,.028);c=mix(c,vec3(.80,.78,.70),smoothstep(.98+e,.98-e,r));c=mix(c,vec3(.05),smoothstep(.06+e,.03,abs(r-.93)));float tk=abs(fract(a/6.283*12.+.5)-.5)*r;c=mix(c,vec3(.03),smoothstep(.05,.03,tk)*step(.64,r)*step(r,.86));
  vec2 h1=vec2(sin(-1.05),cos(-1.05)),h2=vec2(sin(1.047),cos(1.047));float d1=length(q-h1*clamp(dot(q,h1),0.,.48)),d2=length(q-h2*clamp(dot(q,h2),0.,.76));c=mix(c,vec3(.03),smoothstep(.065+e,.045,min(d1,d2+.015)));}
 else if(M<15.5){vec2 q=u/vec2(.26,.20);if(uId==0.){float r=ln(u.y/.40,.09);c=vec3(.235,.245,.25)*(.8+.35*noise(u*.35))*(1.-.35*r);}else{q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q);float fa=1.-smoothstep(.3,.9,max(fwidth(q.x),fwidth(q.y)));float s=smoothstep(.35,.62,length(vec2(f.x-.5,(1.-f.y)*.75)));c=vec3(.30,.305,.31)*mix(.85,(.72+.4*hash(floor(q)))*(1.-.6*s*step(f.y,.6)),fa);}}
 else if(M<16.5){float b=ln(u.x/.16,.14),b2=max(ln(u.y/1.05,.03),b);c=mix(vec3(.018,.018,.020),vec3(.06,.055,.05),b2);}
 else if(M<17.5){ // xapa grecada: nervis cada .33 m, solapaments, tons per plafó, regalims
  float w=fwidth(u.y/.333),fa=1.-smoothstep(.25,.8,w),f=fract(u.y/.333),rb=smoothstep(.0,.10,f)*smoothstep(.34,.24,f);vec2 id=vec2(floor(u.y/.999),floor((u.x+hash(vec2(floor(u.y/.999),4.))*.0)/4.6));float h=hash(id+2.);
  c=vec3(.455,.468,.470)*(.86+.17*h)*(.80+.30*noise(u*vec2(.35,.9))+.10*noise(u*vec2(1.2,14.)));c*=mix(1.,.86+.24*rb,fa);float st=smoothstep(.50,.86,noise(vec2(u.x*.22,u.y*3.1))*.65+noise(vec2(u.x*.9,u.y*9.))*.35);c*=1.-.16*st;c=mix(c,vec3(.33,.24,.17),.14*smoothstep(.66,.84,noise(vec2(u.x*.5+7.,u.y*2.4)))*smoothstep(.25,.0,abs(fract(u.x/4.6)-.5)-.28));
  c*=1.-.42*ln(u.x/4.6,.006)-.28*ln(u.y/.999,.022);float d=(smoothstep(.0,.05,f)*smoothstep(.12,.07,f)-smoothstep(.24,.27,f)*smoothstep(.36,.31,f))*fa;N=normalize(N+vec3(.28,0.,1.)*d*.42);sp=.16;ro=.4;}
 else if(M<18.5){float q=u.y/.075,w=fwidth(q),fa=1.-smoothstep(.3,1.,w),f=fract(q);c=vec3(.150,.112,.078)*(.8+.4*noise(u*vec2(.6,3.)))*mix(.62,.18+1.05*smoothstep(.25,.95,f),fa);c*=1.-.5*ln(u.x/1.2,.012);}
 else if(M<19.5){vec2 q=vec2(u.x/.34,u.y/.24);vec2 f=vec2(q.x,fract(q.y)-.5);float r=abs(f.x)*1.7+abs(f.y),e=fwidth(q.y)+.03;c=vec3(.055,.095,.045)*(.7+.7*hash(floor(vec2(q.x*6.,q.y*5.))));c=mix(c,vec3(.56,.40,.09),smoothstep(.44+e,.44-e,r)*smoothstep(.16-e,.16+e,r));c=mix(c,vec3(.60,.50,.24),smoothstep(.09+e,.09-e,r));c=mix(c,vec3(.30,.25,.08),smoothstep(.40,.46,abs(q.x)));sp=.25;ro=.1;}
 else if(M<20.5){vec2 q=vec2(mod(u.x+2.,4.)-2.,u.y);float k=floor((u.x+2.)/4.),px2=fwidth(u.y);vec2 g=q*2.3+hash(vec2(k,3.))*4.,id=floor(g);float a=0.,sh=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=id+vec2(float(x),float(y));float h=hash(o+k*7.),h2=hash(o.yx+k*3.+5.);vec2 d=g-o-.5-(vec2(h,h2)-.5)*.8;float t=h*6.283;d=mat2(cos(t),-sin(t),sin(t),cos(t))*d;float th=atan(d.y,d.x),r=length(d)*(1.18+.30*cos(th*5.));float in_=step(r,.56+.16*h2);if(in_>a){a=1.;sh=.70+.6*h2-.25*smoothstep(.05,.0,abs(d.y))*step(0.,d.x);}}
  if(max(a,smoothstep(.10,.30,px2)*step(length(q),.92))*step(length(q),1.02)<.5)discard;c=mix(vec3(.105,.170,.040),vec3(.215,.270,.070),hash(vec2(k,9.)))*mix(sh,.95,smoothstep(.1,.3,px2));}
 else if(M<21.5){float n1=noise(u*vec2(2.2,1.3)),n2=noise(u*vec2(4.,2.6)+9.);c=mix(vec3(.43,.385,.29),vec3(.27,.235,.165),smoothstep(.48,.56,n1));c=mix(c,vec3(.55,.51,.41),smoothstep(.60,.66,n2));}
 else if(M<22.5){gl=1.;vec2 q=vec2(u.x*1.1,u.y);float h=hash(vec2(floor(q.x*2.),floor(q.y/.55))),n=noise(u*vec2(3.1,4.3));vec3 par=mix(vec3(.42,.10,.07),mix(vec3(.50,.34,.10),vec3(.14,.26,.08),step(.55,h)),step(.35,h));gin=vec3(.055,.045,.040)+par*smoothstep(.45,.75,n)*smoothstep(.55,.8,u.y)*smoothstep(1.75,1.45,u.y)*.8+vec3(1.,.90,.72)*.75*smoothstep(.035+fwidth(u.y),.0,abs(u.y-2.25))*step(.25,fract(u.x*.8));}
 else if(M<23.5){c=vec3(.50,.525,.505)*(.9+.15*noise(u*vec2(1.,3.)))*(1.-.45*ln(u.x/1.32,.006));sp=.12;ro=.3;}
 else{c=vec3(.42,.425,.43)*(.9+.2*noise(u*vec2(9.,1.)));sp=.42;ro=.25;}
 // junta de maó enfonsada
 if(j>0.)N=normalize(N-.0*N);
 float nl=max(dot(N,uSun),0.);if(M>19.5&&M<20.5)nl=.30+.55*abs(dot(N,uSun));float sh=nl>0.?sunSh(vL,Nl):0.;vec3 I=vI;I=mix(I,vec3(lum(I)),.28)*.86;
 vec3 S=vec3(1.70,1.50,1.22);
 if(gl>.5){vec3 R=reflect(-V,N);R=normalize(R+(noise(vL.xz*.9+vL.y*.7)-.5)*.018);float F=(gl>1.5?.17:.08)+.89*pow(1.-max(dot(N,V),0.),5.);float occ=smoothstep(.02,.42,lum(vI));vec3 r=env(R)*mix(.30,1.,occ);r+=vec3(1.,.9,.7)*3.*pow(max(dot(R,uSun),0.),900.)*sh;
  c=gin*(I*1.3+.25*S*nl*sh)+gin*.35;float rw=F+(gl>1.5?.13:.08);
  if(uId==0.&&M<4.5&&abs(N.y)<.2){ // vidrieres del mercat: hi veus el cel, els plàtans i les cases del davant
   vec2 q=vec2(dot(vL.xz,normalize(vec2(N.z,-N.x))),vL.y);q+=(cam_(q)-.5)*.35;q.x+=(uCam.x-uCen.x)*.05;vec3 sk=env(normalize(vec3(q.x*.05,.16+q.y*.045,.7)));
   float roofl=5.2+2.6*noise(vec2(floor(q.x*.22)*7.,3.))+1.0*step(.5,fract(q.x*.11));vec3 cs=mix(vec3(.50,.40,.29),vec3(.42,.24,.17),step(.55,hash(vec2(floor(q.x*.22),8.))))*.62;vec2 w=fract(vec2(q.x*.5,q.y*.36));cs*=1.-.62*step(.3,w.x)*step(w.x,.68)*step(.22,w.y)*step(w.y,.74);
   r=mix(cs,sk,smoothstep(-.08,.08,q.y-roofl));
   vec2 g=q+vec2(noise(q*1.7),noise(q*1.7+5.))*.9;float px=fwidth(q.y)*.5,br=0.;
   for(int n=0;n<4;n++){float f=float(n),sc=1.+f*.75,an=(f-1.5)*.55+.12;vec2 h=vec2(cos(an)*g.x+sin(an)*g.y,g.y)*vec2(.42*sc,.16*sc);float c0=floor(h.x),o=hash(vec2(c0,f+2.)),d=abs(fract(h.x)-.3-.4*o)/(.42*sc),wd=(.10-.022*f)*mix(1.,.35,smoothstep(2.,12.,q.y));br=max(br,smoothstep(wd+px,wd*.4,d)*step(.25,o)*(1.-.14*f));}
   r=mix(r,vec3(.19,.16,.12),br*.72*smoothstep(1.5,3.,q.y));
   rw=mix(.60,.86,pow(1.-max(dot(N,V),0.),2.));r*=mix(.55,1.,occ);}
  c=mix(c,r,rw);}
 else{c*=S*nl*sh+I;if(sp>0.){vec3 R=reflect(-V,N);float F=sp*(.22+.78*pow(1.-max(dot(N,V),0.),4.));vec3 r=ro<.2?env(R):mix(HAZE*.42,SKY*.9,smoothstep(-.4,.7,R.y));c=mix(c,r*(.35+.65*smoothstep(.0,.45,lum(vI))),F*.62);c+=S*sp*(ro<.2?.5*pow(max(dot(R,uSun),0.),240.):.10*pow(max(dot(R,uSun),0.),14.))*sh;}}
 gl_FragColor=vec4(fog(c,vP),1.);}`;
const GVS=/* glsl */`varying vec3 vP,vL;varying vec2 vE;uniform vec2 uO;void main(){vL=position;vE=uO+vec2(position.x,-position.z);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const GFS=CITY_COMMON+SH_GL+/* glsl */`varying vec3 vP,vL;varying vec2 vE;uniform sampler2D uPh,uAo;uniform float uHs,uHas,uM;
float ln2(float x,float w){float f=abs(fract(x)-.5),p=max(fwidth(x),1e-4);return (1.-smoothstep(w-p,w+p,.5-f))*(1.-smoothstep(.35,.9,p));}
void main(){vec2 p=vec2(vL.x,-vL.z);float a=max(abs(p.x),abs(p.y));vec2 q=p/(2.*uHs)+.5;float in_=1.-smoothstep(uHs-22.,uHs-2.,a);vec3 g=texture2D(uAo,vec2(q.x,q.y)).rgb;g*=g*2.;float ao=mix(1.,clamp(lum(g)/.70,0.,1.05),1.-smoothstep(uHs-8.,uHs,a));
 float sh=sunSh(vL,vec3(0.,1.,0.));float f=mix(.40*ao,.40*ao+.60,sh);f=mix(1.,f,uK);float ka=wave(vE)*in_*uHas;vec3 C=vec3(0.);if(ka>0.){C=lin(texture2D(uPh,q).rgb)*mix(1.25,.92,uVis);float px=max(fwidth(p.x),fwidth(p.y)),nr=1.-smoothstep(.03,.12,px);C*=mix(1.,.78+.24*noise(p*9.)+.20*noise(p*31.),nr);if(uM>.5){ // plaça i carrers del mercat: paviment de maó
   vec2 e=vec2(.9667,-.2562),m=vec2(dot(p,e),dot(p,vec2(-e.y,e.x)));vec2 B=vec2(12.88,28.9);float k=step(-B.x-3.2-6.*uVis,m.x)*step(m.x,B.x+9.5+14.*uVis)*step(-B.y-8.5-30.*uVis,m.y)*step(m.y,B.y+19.);
   vec2 q=m/vec2(.22,.11);q.x+=.5*step(1.,mod(q.y,2.));vec2 f=fract(q),w=fwidth(m/vec2(.22,.11));float fa=1.-smoothstep(.3,1.,max(w.x,w.y)),j=max(step(f.x,.05),step(f.y,.09))*fa;
   vec3 P=vec3(.335,.180,.125)*mix(1.,.76+.48*hash(floor(q)),fa)*(.80+.26*noise(m*.7)+.16*noise(m*3.1));P=mix(P,vec3(.23,.17,.13),j*.6);float jy=ln2(m.x/6.4,.012),jx=ln2(m.y/6.4,.012);P=mix(P,vec3(.44,.41,.36),max(jx,jy)*.8);C=mix(C,P*mix(1.25,1.0,uVis),k);}}
 float A=1.-(1.-ka)*f;gl_FragColor=vec4(fog(C*f,vP)*ka,A);if(ka<=0.)gl_FragColor=vec4(0.,0.,0.,A);}`;
export function addEdif(e,[h,b,o],R,enu,CU,TL,aniso){
 const m=h.man,at=(k,T)=>new T(b,o+m[k][0],m[k][1]/T.BYTES_PER_ELEMENT|0),g=new THREE.BufferGeometry();
 const ib=(k,T,st,sz,nz)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(at(k,T),st),sz,0,nz);
 g.setAttribute('position',ib('p',Int16Array,4,3));g.setAttribute('nrm',ib('n',Int8Array,4,3,true));g.setAttribute('uv2',new THREE.BufferAttribute(at('u',Int16Array).slice(0,h.nv*2),2));g.setAttribute('lit',new THREE.BufferAttribute(at('c',Uint8Array),4,true));
 g.setIndex(new THREE.BufferAttribute(h.nv<65536?at('i',Uint16Array).slice(0,h.ni):at('i',Uint32Array),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,h.h*50,0),Math.hypot(h.r,h.h/2)*104);
 // mapa d'ombra fix, una sola passada
 const sl=new THREE.Vector3(.62,.62,.50).normalize(),rad=Math.hypot(h.r,h.h/2)*1.03,lc=new THREE.OrthographicCamera(-rad,rad,rad,-rad,1,4*rad);lc.position.set(0,h.h/2,0).addScaledVector(sl,2*rad);lc.lookAt(0,h.h/2,0);lc.updateMatrixWorld();lc.updateProjectionMatrix();
 const n=2048,rt=new THREE.WebGLRenderTarget(n,n,{depthTexture:new THREE.DepthTexture(n,n,THREE.UnsignedIntType),minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});
 const sc=new THREE.Scene(),dm=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position*.01,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide}));dm.frustumCulled=false;sc.add(dm);const old=R.getRenderTarget();R.setRenderTarget(rt);R.clear();R.render(sc,lc);R.setRenderTarget(old);dm.material.dispose();
 const u={...CU,uSh:{value:rt.depthTexture},uSM:{value:new THREE.Matrix4().multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse)},uK:{value:0},uSz:{value:new THREE.Vector2(1.5/n+.045/rad,1.5/n+.045/rad)},uId:{value:EDS.indexOf(e)},uM:{value:e.id==='mercat'?1:0},uO:{value:new THREE.Vector2(...h.o)},uHs:{value:h.hs},uHas:{value:0},uPh:{value:null},uAo:{value:null}};
 const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:u,side:THREE.DoubleSide}));mesh.position.set(h.o[0],0,-h.o[1]);mesh.frustumCulled=false;
 const ao=new THREE.DataTexture(at('g',Uint8Array).slice(0,h.ng*h.ng*4),h.ng,h.ng);ao.minFilter=ao.magFilter=THREE.LinearFilter;ao.needsUpdate=true;u.uAo.value=ao;
 const pg=new THREE.PlaneGeometry(2*h.hp,2*h.hp);pg.rotateX(-Math.PI/2);const pm=new THREE.Mesh(pg,new THREE.ShaderMaterial({vertexShader:GVS,fragmentShader:GFS,uniforms:u,transparent:true,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8}));pm.position.copy(mesh.position);pm.frustumCulled=false;pm.renderOrder=1;
 enu.add(mesh,pm);Object.assign(e,{o:h.o,H:h.h,r:h.rb||h.r,u,mesh,pm,foto(){if(e.ph)return;e.ph=1;TL.load(`city/o_${e.id}.jpg`,t=>{t.anisotropy=aniso;t.colorSpace=THREE.NoColorSpace;R.initTexture(t);u.uPh.value=t;e.has=1},undefined,()=>{e.ph=0})},
  grow(k,dt,big){const G=1+(big||0)*({torre:.12,disseny:.35}[e.id]??1.1);e.G=G;const q=k-1,s=k<=0?0:1+2.4*q*q*q+1.4*q*q;mesh.visible=pm.visible=k>0;mesh.scale.set(G,Math.max(s,.001)*G,G);pm.scale.set(G,1,G);u.uK.value=k;if(e.has)u.uHas.value=Math.min(1,u.uHas.value+dt*2)}});
}
