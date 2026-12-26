// GLSL compartit. Tota la llum ve horneada (dia i focus); aquí s'hi afegeix brillantor, relleu i reflexos.
export const COMMON = /* glsl */`
precision highp float; precision highp int;
#define PI 3.14159265
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}`;

export const HALL_VS = /* glsl */`
attribute vec4 pos4; attribute vec4 nrm; attribute vec4 col; attribute vec4 ld; attribute vec4 ln;
#ifdef UVS
attribute vec2 uv2d;
#endif
uniform float uPS; uniform mat4 uM; uniform mat4 uVP;
varying vec3 vP,vN; varying vec4 vC; varying vec3 vD,vL; varying vec2 vU;
void main(){ vP=(uM*vec4(pos4.xyz*uPS,1.)).xyz; vN=mat3(uM)*nrm.xyz; vC=vec4(col.rgb*col.rgb,col.a); vD=ld.rgb*ld.rgb; vL=ln.rgb*ln.rgb;
#ifdef UVS
 vU=uv2d;
#else
 vU=vec2(0.);
#endif
 gl_Position=uVP*vec4(vP,1.); }`;

export const HALL_FS = COMMON + /* glsl */`
varying vec3 vP,vN; varying vec4 vC; varying vec3 vD,vL; varying vec2 vU;
uniform vec3 uCam; uniform vec2 uSc,uMix; uniform samplerCube uEnv; uniform float uEnvOn,uTime,uEmit;
uniform sampler2D uTex,uNor,uMac,uLD,uLN,uRef; uniform vec2 uRes; uniform vec4 uBall; uniform vec3 uFlat;
vec3 light(vec3 d,vec3 n){return d*uSc.x*uMix.x+n*uSc.y*uMix.y;}
vec3 envS(vec3 R,float r){ // reflex projectat a la caixa de la nau
 vec3 a=(vec3(25.,10.,9.6)-vP)/R,b=(vec3(-20.7,0.,-9.6)-vP)/R;vec3 m=max(a,b);float t=min(min(m.x,m.y),m.z);
 vec3 d=vP+R*t-vec3(1.,3.2,0.);return textureLod(uEnv,d,r*7.).rgb;}
#ifdef FLOOR
// ---- línies de pista com a distàncies analítiques: nítides a qualsevol distància
float aa(float d,float w){return 1.-smoothstep(-w,w,d);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
float rectD(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
void court(vec2 p,out float red,out float blk,out float wh){
 vec2 fw=fwidth(p);float w=max(length(fw)*.5,.0008);vec2 q=abs(p);float H=.025;
 float key=rectD(q,vec2(11.1,0.),vec2(2.9,2.45));red=aa(key,w);
 float cc=length(p);blk=aa(cc-1.8,w);vec2 f=vec2(q.x-8.2,p.y);blk=max(blk,aa(max(length(f)-1.8,q.x-8.2),w));
 float d=abs(rectD(p,vec2(0.),vec2(14.,7.5)))-H;                       // perímetre
 d=min(d,abs(key)-H);d=min(d,abs(cc-1.8)-H);d=min(d,max(abs(p.x)-H,q.y-9.45));
 d=min(d,max(abs(length(f)-1.8)-H,q.x-8.2));
 vec2 b=vec2(q.x-12.425,p.y);float r=length(b);
 float arc=max(abs(r-6.75)-H,-(6.6-q.y));arc=max(abs(r-6.75)-H,q.y-6.6);if(q.x>11.01)arc=max(abs(q.y-6.6)-H,q.x-14.);d=min(d,arc);
 d=min(d,q.x<12.425?abs(r-1.25)-H:max(abs(q.y-1.25)-H,q.x-12.8));      // semicercle sense càrrega
 d=min(d,max(abs(q.x-13.)-H*.8,q.y-8.4));                               // pista transversal
 d=min(d,max(max(abs(q.x-14.)-H,-p.y),abs(p.y)-8.9));d=min(d,max(max(abs(q.x-5.7)-H,p.y+7.5),-8.9-p.y));
 float ys=q.y-2.45;for(int i=0;i<4;i++){float X=14.-(i==0?1.95:i==1?2.95:i==2?3.85:4.75);d=min(d,rectD(vec2(q.x,ys),vec2(X,.05),vec2(i==0?.18:.025,.05)));}
 wh=aa(d,w)*min(1.,.05/max(w,.0125)+.35);
 float k=max(abs(r-6.25)-H*1.15,q.y-6.1);if(q.x>11.06)k=max(abs(q.y-6.1)-H*1.15,q.x-14.);
 k=max(k,-key-.0);blk=max(blk,aa(k,w)*(1.-wh));
}
#endif
void main(){
 vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec3 A=vC.rgb;float ro=vC.a;vec3 L;float F0=.04,sp=1.;
#ifdef LIGHTMAP
 vec2 l;
 #if LIGHTMAP==0
 l=vec2((vP.x+20.7)/45.7,(-vP.z+9.6)/19.2);
 #elif LIGHTMAP==1
 l=vec2((vP.x+20.7)/45.7,vP.y/10.3);
 #else
 l=vec2((-vP.z+9.6)/19.2,vP.y/10.3);
 #endif
 vec3 a=texture2D(uLD,l).rgb,b=texture2D(uLN,l).rgb;L=light(a*a,b*b);
#else
 L=light(vD,vL);
#endif
#ifdef BRICK
 vec2 u=vU;vec3 t=lin(texture2D(uTex,u).rgb);vec3 m=texture2D(uMac,u*vec2(.137,.171)).rgb;vec3 m2=texture2D(uMac,u*vec2(.041,.063)+.37).rgb;
 vec3 tm=lin(textureLod(uTex,u,7.).rgb);t=mix(tm,t,.85);A=t*vec3(1.02,1.06,1.24)*(.96+.10*m2.g);A=mix(A,vec3(.42,.33,.28)*(.6+.6*t.r),smoothstep(.62,.95,m.r)*.08);{float q=lum(L);if(q>.9)L*=(.9+(q-.9)/(1.+(q-.9)*1.6))/q;} /* sota la claraboia: el totxo no es crema */
 vec3 T=abs(N.x)>.5?vec3(0,0,-1):vec3(1,0,0);vec3 n=texture2D(uNor,u).xyz*2.-1.;n.xy*=1.5*exp(-dist*.05);n=normalize(n);
 vec3 Np=normalize(T*n.x+vec3(0,1,0)*n.y+N*n.z);vec3 Ld=normalize(N*.55+vec3(.1,.85,0.));
 L*=clamp(max(dot(Np,Ld),0.)/max(dot(N,Ld),.1),.35,1.8);N=Np;ro=.62;sp=.6;
#endif
#ifdef TEXMAP
 A=lin(texture2D(uTex,vU,-.7).rgb);
#endif
 vec3 emi=vec3(0.);
#ifdef SCORE
 emi=vec3(1.,.10,.04)*max(0.,A.r-max(A.g,A.b)*1.6)*2.4*step(.5,uEmit);
#endif
#ifdef FLOOR
 vec2 p=vec2(vP.x,-vP.z);float red,blk,wh;court(p,red,blk,wh);
 float band=floor(p.y/2.24);vec2 wu=vec2(p.x/4.+hash(vec2(band,3.))*7.,p.y/2.24);vec3 t=lin(texture2D(uTex,wu,-.5).rgb);
 float lt=lum(t);vec3 mac=texture2D(uMac,p*.045).rgb,mc2=texture2D(uMac,p*.21+.4).rgb;
 A=mix(t,vec3(lt)*vec3(1.08,.98,.84),.18);A=(A*.5+vec3(.60,.445,.29)*.5*(.35+.65*clamp(lt/.45,0.,1.3)))*(.96+.18*mac.g)*vec3(.80,.88,.99);
 float gr=.75+.5*smoothstep(.12,.55,lt);
 A=mix(A,vec3(.47,.018,.020)*gr,red);A=mix(A,vec3(.018,.017,.020)*(.6+.8*gr),blk);A=mix(A,vec3(.74,.75,.74)*(.72+.28*gr)*(.85+.2*mc2.g),wh*.95);
 float con=step(16.3,p.x);
 A=mix(A,vec3(.30,.29,.27)*(.7+.5*mc2.g)*(.85+.3*mac.r),con);
 float wear=mc2.r*.5+mac.b*.5;ro=mix(.20+.16*wear+.05*(1.-gr),.8,con);sp=1.;
 // relleu mínim entre llistons
 if(uBall.w>0.){vec2 bd=vP.xz-uBall.xz;float h=max(uBall.y-.0,.12);float r2=dot(bd,bd);L*=1.-.85*pow(.12/h,1.3)*exp(-r2/(.018+h*h*.35));}
#endif
#ifdef FLAT
 L=uFlat*(.62+.38*N.y);
#endif
 float nv=clamp(dot(N,V),0.,1.);float F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-ro*.75);
 vec3 R=reflect(-V,N);vec3 S;
#ifdef FLOOR
 vec2 sc=gl_FragCoord.xy/uRes;float rr=ro*ro*9.;float lod=clamp(1.2+rr*2.4,0.,6.);
 vec2 jit=(texture2D(uMac,p*vec2(.9,14.)).bg-.5)*vec2(.004,.016);
 S=vec3(0.);float ws=0.;for(int i=-3;i<=3;i++){float g=exp(-float(i*i)*.16);S+=g*textureLod(uRef,sc+jit+vec2(0.,float(i)*.011*(1.+rr)),lod).rgb;ws+=g;}S/=ws;
 F=.035+.62*pow(1.-nv,4.2);F*=mix(1.,.12,con);
#else
 S=uEnvOn>.5?envS(R,ro):vec3(0.);
 S*=clamp(lum(L)*3.2,0.,1.)*sp*.7;
#endif
 vec3 C=min(A*L*(1.-F*.6)+S*F+emi,vec3(1.7));
#ifdef EMIT
 float dayc=step(.5,vC.a);float ou=step(25.,vP.x);vec3 ec=mix(vC.rgb,vec3(.80,.86,.92),ou*.62);C=ec*(dayc>.5?uMix.x*mix(2.6,1.25,ou)+.012:uMix.y*13.);
#endif
 gl_FragColor=vec4(C,1.);
#ifdef GLASS
 float f=.05+.9*pow(1.-nv,4.);gl_FragColor=vec4((S*f+vec3(.02)*L)/max(f+vC.a*.35,.02),clamp(f+vC.a*.35,0.,.85));
#endif
}`;

// ------------------------------------------------------------ barri
export const CITY_COMMON = COMMON + /* glsl */`
uniform sampler2D mA,mB,mC,oA,oB,oC;uniform vec3 uCam;uniform float uWave,uTime,uFog;uniform vec2 uCen;uniform vec3 uSun;uniform float uVis,uNit;
vec2 q(vec2 p,float h){return vec2(p.x,p.y)/(2.*h)+.5;} // p = (est,nord)
float inb(vec2 p,float h,float s){vec2 a=abs(p);return 1.-smoothstep(h-s,h,max(a.x,a.y));}
vec3 mapa(vec2 p,float d){vec3 c=texture2D(mA,q(p,4500.)).rgb;float px=max(fwidth(p.x),fwidth(p.y));
 float b=inb(p,1500.,60.)*(1.-smoothstep(1.7,2.7,px));if(b>0.)c=mix(c,texture2D(mB,q(p,1500.)).rgb,b);
 b=inb(p,450.,25.)*(1.-smoothstep(.45,.75,px));if(b>0.)c=mix(c,texture2D(mC,q(p,450.)).rgb,b);return lin(c);}
vec3 orto(vec2 p){vec3 c=texture2D(oA,q(p,4500.)).rgb;float b=inb(p,1500.,120.);if(b>0.)c=mix(c,texture2D(oB,q(p,1500.)).rgb,b);
 b=inb(p,300.,25.);if(b>0.)c=mix(c,texture2D(oC,q(p,300.)).rgb,b);return lin(c);}
float wave(vec2 p){float r=length(p-uCen);return clamp((uWave-r+ (noise(p*.03)-.5)*30.)/70.,0.,1.);}
const vec3 SKY=vec3(.50,.68,.92);const vec3 HAZE=vec3(.78,.84,.90);
vec3 haze(vec3 c,vec3 P){float d=length(P-uCam);float f=(1.-exp(-pow(d*uFog,1.5)));return mix(c,HAZE*1.05,f*.92);}
vec3 nit(vec3 c){return uNit>.001?mix(c,mix(vec3(lum(c)),c,.6)*vec3(.050,.060,.105),uNit):c;}
vec3 fog(vec3 c,vec3 P){return nit(haze(c,P));}`;
export const GROUND_VS=/* glsl */`varying vec3 vP;varying vec2 vE;void main(){vE=vec2(position.x,-position.z);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const GROUND_FS=CITY_COMMON+/* glsl */`varying vec3 vP;varying vec2 vE;uniform vec2 uB[16];uniform float uSel,uTl,uNauK;uniform vec4 uPin;uniform vec2 uN[NN];
float pinR(float y){float a=.300*smoothstep(.785,.815,y)*smoothstep(.945,.905,y),w=(.148+.55*(y-1.13)*(y-1.13))*step(.9,y)*step(y,1.4),h=.248*smoothstep(1.315,1.35,y)*smoothstep(1.505,1.475,y);return max(max(a,w),max(h,.016*step(y,.8)));}
void main(){vec2 p=vE;float k=wave(p);vec3 M=mapa(p,0.);
 // barri del Clot: ombrejat i contorn vermell
 float px=max(fwidth(p.x),fwidth(p.y));float dd=1e9,s=1.;int j=NB-1;for(int i=0;i<NB;i++){vec2 e=uB[j]-uB[i],w=p-uB[i];vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);dd=min(dd,dot(b,b));
  bvec3 c=bvec3(p.y>=uB[i].y,p.y<uB[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;j=i;}
 float D=s*sqrt(dd);float in_=smoothstep(px,-px,D);M=mix(M,M*vec3(1.,.70,.66),in_*.55*uSel);M=mix(M*(1.-.28*uSel*(1.-in_)),M,1.-uSel);M=mix(M,vec3(.72,.015,.02),uSel*(1.-smoothstep(px*1.6,px*3.,abs(D))));
 // planta real de la nau
 if(uNauK>0.&&length(p)<70.){float dn=1e9,sg=1.;int b_=NN-1;for(int i=0;i<NN;i++){vec2 e=uN[b_]-uN[i],w=p-uN[i];vec2 b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);dn=min(dn,dot(b,b));
  bvec3 c=bvec3(p.y>=uN[i].y,p.y<uN[b_].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))sg=-sg;b_=i;}
  float d=sg*sqrt(dn);M=mix(M,vec3(.96),uNauK*(1.-smoothstep(px*3.,px*4.2,d)));M=mix(M,vec3(.76,.0018,.0065)*(.9+.2*lum(M)),uNauK*smoothstep(px*.8,-px*.4,d));}
 // ombra de la xinxeta: silueta real projectada pel sol, més difusa com més amunt
 if(uPin.w>0.){float sc=uPin.w/1.5;vec2 q0=(p-uPin.xy)/sc;if(length(q0)<4.5){vec2 sd=vec2(.62,-.50)/.62,tl=vec2(.235,.972)*uTl;float sh=0.;
  for(int i=0;i<16;i++){float y=.80+.7*(float(i)+.5)/16.,H=y+uPin.z;float w=.012+.075*H;float d=length(q0+sd*H-tl*y);sh=max(sh,1.-smoothstep(pinR(y)-w,pinR(y)+w,d));}
  vec2 a=-sd*uPin.z,b=-sd*(uPin.z+.82)+tl*.82-a;float h=clamp(dot(q0-a,b)/dot(b,b),0.,1.);float w=.012+.06*(h*.8+uPin.z);sh=max(sh,(1.-smoothstep(0.,w+.012,length(q0-a-b*h)))*min(1.,.024/w));
  float ct=exp(-dot(q0,q0)*90.)*exp(-uPin.z*14.);M*=mix(vec3(1.),vec3(.36,.38,.45),sh*.86);M*=1.-.6*ct;}}
 vec3 O=orto(p);O=O*mix(1.25,.92,uVis);float nr=1.-smoothstep(.03,.14,px);if(nr>0.){vec2 g=p*vec2(1.)+.0;float t=noise(g*9.)*.5+noise(g*31.)*.3+noise(g*2.3)*.4;O*=mix(1.,.72+.47*t,nr);
  vec2 tl=abs(fract(mat2(.972,.235,-.235,.972)*p/.6)-.5);O*=1.-.16*nr*smoothstep(.475,.49,max(tl.x,tl.y))*step(.35,lum(O));}
 float edge=k*(1.-k)*4.;vec3 C=mix(M*1.02,O,smoothstep(.0,.6,k));C+=vec3(1.,.55,.3)*pow(edge,3.)*.35*step(.001,uWave);
 float far=smoothstep(3600.,4500.,max(abs(p.x),abs(p.y)));C=mix(C,HAZE,far);
 gl_FragColor=vec4(fog(C,vP),1.);}`;
export const BLD_VS=/* glsl */`attribute vec4 pos4;attribute vec4 uvw;attribute vec4 nrm;varying vec3 vP;varying vec2 vE;varying vec3 vN;varying vec3 vU;varying float vS,vK,vH;
uniform float uWave;uniform vec2 uCen;uniform vec4 uTap;
float hs(float a){return fract(sin(a*91.7)*4375.5);}
void main(){vec3 p=pos4.xyz/32.;vE=p.xy;float r=length(p.xy-uCen);float k=clamp((uWave-r-nrm.w*22.)/80.,0.,1.);if(uTap.w>0.){vec2 c=vec2(pos4.w/32.,uvw.w),d=uCen-uTap.xy;float D=length(d);d/=D;float s=dot(c-uTap.xy,d),l=abs(dot(c-uTap.xy,vec2(-d.y,d.x))),w=9.+(uTap.z+4.)*clamp(s/D,0.,1.);k*=1.-uTap.w*(1.-smoothstep(w,w+9.,l))*(1.-smoothstep(D-uTap.z*.55,D-uTap.z*.35,s));}float m=k-1.;float e=1.+2.2*m*m*m+1.2*m*m;vK=k;vH=p.z;
 vec3 q=vec3(p.x,p.z*e+.02,-p.y);vN=normalize(mat3(modelMatrix)*vec3(nrm.x,nrm.z,-nrm.y));vU=uvw.xyz;vS=nrm.w;vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const BLD_FS=CITY_COMMON+/* glsl */`varying vec3 vP;varying vec2 vE;varying vec3 vN;varying vec3 vU;varying float vS,vK,vH;
void main(){if(vK<=.004)discard;vec3 C;vec3 N=normalize(vN);float dist=length(uCam-vP);float cut=uCam.y>14.?smoothstep(mix(28.,9.,uVis),mix(62.,20.,uVis),dist):1.;if(cut<.999&&cut<hash(floor(gl_FragCoord.xy))+.002)discard;
 if(vU.z<=0.){C=orto(vE)*mix(1.25,.92,uVis);}
 else{float r1=fract(vS*7.13),r2=fract(vS*13.7);
  vec3 base=r1<.24?vec3(.66,.50,.34):r1<.46?vec3(.70,.61,.47):r1<.62?vec3(.50,.27,.18):r1<.78?vec3(.72,.67,.58):r1<.9?vec3(.60,.42,.32):vec3(.55,.50,.44);base*=.82+.3*r2;bool brk=r1>=.46&&r1<.62;
  if(!brk){float nb=1.-smoothstep(150.,280.,length(vE-uCen));base=mix(base,lum(base)*vec3(.96,.93,.88)*.74,.82*nb);} // blocs veïns: mateix to que la foto de fora
  vec2 u=vU.xy;vec2 f=fract(u),id=floor(u);vec2 w=max(fwidth(u),vec2(1e-4));float fade=1.-smoothstep(.22,.6,max(w.x,w.y));
  float h=hash(id+floor(vS*97.)),h2=hash(id.yx*1.7+vS*31.);bool door=r1<.46||r1>.78;float col=step(.42,hash(vec2(floor(id.x*.5),vS)));
  float bw=door?.17+.03*r2:.24,y0=door&&col>.5?.05:.30,y1=.80;
  #define BOX(x0,x1,b0,b1) (smoothstep(x0-w.x,x0+w.x,f.x)*smoothstep(x1+w.x,x1-w.x,f.x)*smoothstep(b0-w.y,b0+w.y,f.y)*smoothstep(b1+w.y,b1-w.y,f.y))
  float win=BOX(.5-bw,.5+bw,y0,y1),fr=BOX(.5-bw-.035,.5+bw+.035,y0-.03,y1+.035);if(vU.z<2.)win=fr=0.;
  float bl=smoothstep(y1-(y1-y0)*h-w.y,y1-(y1-y0)*h+w.y,f.y)*step(.25,h2);
  vec3 bc=r2<.35?vec3(.10,.17,.11):r2<.65?vec3(.42,.30,.17):vec3(.62,.60,.55);bc*=.85+.15*step(.5,fract(f.y*22.))*fade;
  vec3 V=normalize(uCam-vP),R=reflect(-V,N);float fr0=.06+.7*pow(1.-max(dot(N,V),0.),4.);vec3 gl=mix(vec3(.030,.034,.040)+vec3(.10,.085,.06)*h2*h2,mix(vec3(.30,.27,.23),SKY,smoothstep(-.05,.3,R.y))*.8,fr0+.06*h);
  gl*=smoothstep(.0,.02,abs(f.x-.5)-w.x*.3)*.6+.4;gl*=mix(.45,1.,smoothstep(y1+.0,y1-.10,f.y));gl=mix(gl,bc,bl);
  vec3 wal=base*(.90+.16*noise(vec2(u.x*2.,u.y*.5)+vS*9.));if(brk){vec2 bq=vec2(u.x*14.,u.y*42.);bq.x+=.5*step(1.,mod(bq.y,2.));vec2 g=fract(bq);float fa=1.-smoothstep(.2,.6,max(fwidth(bq.x),fwidth(bq.y)));wal*=mix(1.,.86+.3*hash(floor(bq))-.0,fa);wal=mix(wal,vec3(.5,.45,.4),fa*.5*(1.-step(.06,g.x)*step(.14,g.y)));}
  wal*=1.-.14*smoothstep(.5,1.,noise(vec2(u.x*5.,vS*40.)))*smoothstep(.2,1.,f.y);
  C=mix(wal,base*1.12,fr*fade*(brk?.7:.35));C=mix(C,gl,win*fade);C=mix(C,mix(wal,vec3(.17,.17,.17),.34*step(2.,vU.z)),1.-fade);
  // balcons: llosa, barana i ombra a sota
  float ba=(door&&col>.5&&vU.z>3.&&u.y>1.)?1.:0.;float bx=smoothstep(.10-w.x,.10+w.x,f.x)*smoothstep(.90+w.x,.90-w.x,f.x);
  float rail=max(.35*step(f.y,.36),max(BOX(.10,.90,.34,.37),(1.-smoothstep(.12,.30,abs(fract(f.x*26.)-.5)))*step(f.y,.36)*(1.-smoothstep(.015,.05,w.x))));
  C*=1.-ba*bx*fade*.42*smoothstep(.68,.97,f.y);C=mix(C,r2>.6?wal*1.05:vec3(.035,.036,.038),ba*bx*fade*rail*.85*smoothstep(.04-w.y,.04+w.y,f.y));C=mix(C,base*1.05,ba*bx*fade*smoothstep(.05+w.y,.05-w.y,f.y));
  if(u.y<1.&&vU.z>3.){float sh=BOX(.07,.93,.02,.86);vec3 lo=h<.5?vec3(.16,.17,.18)*(.8+.4*step(.5,fract(f.y*18.))):gl*.8+vec3(.02);C=mix(wal*.8,lo,sh*fade);}
  float nl=max(dot(N,uSun),0.);C*=vec3(1.62,1.46,1.22)*nl+vec3(.60,.59,.61)*(.45+.55*smoothstep(0.,14.,vP.y));}
 gl_FragColor=vec4(fog(C,vP),1.);}`;
export const TREE_VS=/* glsl */`attribute vec4 iPos;attribute vec3 iCol;varying vec3 vP,vN,vC;varying vec2 vE;varying float vK,vY;uniform float uWave,uTime;uniform vec2 uCen;
void main(){float r=length(iPos.xy-uCen);float k=clamp((uWave-r)/80.,0.,1.);k=k*k*(3.-2.*k);vK=k;float s=iPos.z,ys=s<1.2?3.4:1.;vec3 p=position;vY=ys>2.?1.:0.;if(vY>.5){float h=clamp(p.y*.5+.5,0.,1.);p=normalize(p)*mix(1.,length(p),.35);p.xz*=mix(1.05,.35,h*h)*(.82+.1*sin(iPos.x*5.));}float a=iPos.w*6.28;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;vN=normalize(mat3(modelMatrix)*normal);
 vec3 q=vec3(iPos.x,0.,-iPos.y)+p*vec3(s,s*.95*ys,s)*k+vec3(sin(uTime*.9+iPos.x)*.05,s*(ys>2.?3.:1.35)*k,0.);vC=iCol;vE=iPos.xy;vec4 w=modelMatrix*vec4(q,1.);vP=w.xyz;vN=mix(vN,normalize(p),.0);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const TREE_FS=CITY_COMMON+/* glsl */`varying vec3 vP,vN,vC;varying float vK,vY;varying vec2 vE;
float n3(vec3 p){return (noise(p.xy+p.z*.37)+noise(p.yz+p.x*.41+7.)+noise(p.zx+p.y*.33+3.))/3.;}
void main(){if(vK<.02)discard;float d=length(uCam-vP);vec3 N=normalize(vN);float cy=step(.5,vY);vec3 fq=mix(vec3(1.),vec3(3.2,1.1,3.2),cy);float a=n3(vP*1.1),b=n3(vP*3.7*fq),c0=n3(vP*11.*fq);float fa=1.-smoothstep(90.,320.,d);
 float edge=1.-abs(dot(N,normalize(uCam-vP)));if(b*.55+c0*.45<mix(.30+.22*edge*edge*fa,.62*pow(edge,5.)*fa,cy)&&d<420.)discard;
 vec3 e=vec3(.09,0.,0.);vec3 g=vec3(n3((vP+e.xyy)*3.7*fq)-b,n3((vP+e.yxy)*3.7*fq)-b,n3((vP+e.yyx)*3.7*fq)-b);N=normalize(N-g*mix(7.,2.2,cy)*fa);
 vec3 c=mix(pow(vC,vec3(2.2))*1.1,vec3(.040,.078,.022),.6)*(.8+.4*fract(vE.x*.37+vE.y*.71));c*=.55+.75*a+.55*(c0-.4)*fa;c*=mix(1.,.72,cy);float oc=mix(smoothstep(.25,.62,b*.6+a*.4),smoothstep(.1,.7,b*.5+c0*.5),cy);
 float nl=max(dot(N,uSun)*.75+.25,0.);c*=(vec3(1.9,1.75,1.25)*nl+vec3(.26,.34,.42)*(.5+.5*N.y))*(.35+.75*oc);gl_FragColor=vec4(fog(c,vP),1.);}`;
export const SOLID_VS=/* glsl */`varying vec3 vP,vN;varying vec2 vU;attribute vec3 color;varying vec3 vC;void main(){vU=uv;vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const NAU_FS=CITY_COMMON+/* glsl */`varying vec3 vP,vN,vC;varying vec2 vU;uniform sampler2D uBr;uniform float uGrow;
void main(){if(uGrow<.004)discard;vec3 N=normalize(vN);float id=vC.r*10.;vec3 c;vec3 V=normalize(uCam-vP);float sh=1.;
 if(id<.5){c=lin(texture2D(uBr,vU).rgb)*vec3(.92,.70,.50)*(.9+.2*noise(vP.xy*.6+vP.zz*.6));if(vP.z>9.6&&vP.x>-21.&&vP.y<3.18)c=mix(vec3(lum(c)),c,.35)*vec3(1.9,1.62,.95);}                                   // totxo
 else if(id<1.5){c=vec3(.115,.118,.125)*(.75+.5*noise(vP.xz*1.7)*noise(vP.xz*.31+4.)*1.6+.1*hash(floor(vP.xz*30.)));}
 else if(id<2.5){float r=smoothstep(.3,.5,abs(fract(vP.x/1.2)-.5));c=mix(vec3(.55,.60,.63),vec3(.80,.84,.86),r);}
 else if(id<3.5){vec3 R=reflect(-V,N);float f=.10+.9*pow(1.-max(dot(N,V),0.),5.);vec3 sky=mix(vec3(.42,.40,.36),SKY*1.1,smoothstep(-.05,.35,R.y));vec3 ins=vec3(.10,.075,.05)*(1.+1.5*smoothstep(2.,5.,vP.y));c=mix(ins,sky,f);gl_FragColor=vec4(fog(c,vP),1.);return;}
 else if(id<4.5)c=vec3(.74,.74,.72)*(.95+.08*noise(vP.zy*vec2(1.,9.)));
 else if(id<5.5)c=vec3(.40,.41,.42);
 else c=vec3(.36,.135,.085)*(.85+.3*hash(floor(vP.xz*2.6)));
 float nl=max(dot(N,uSun),0.);c*=vec3(1.6,1.47,1.26)*nl+vec3(.42,.50,.62)*(.45+.55*smoothstep(0.,7.,vP.y+N.y*5.));gl_FragColor=vec4(fog(c,vP),1.);}`;
export const SKY_FS=CITY_COMMON+/* glsl */`varying vec3 vP;void main(){vec3 d=normalize(vP-uCam);vec3 c=mix(HAZE*1.05,SKY*vec3(.55,.75,1.),pow(clamp(d.y*1.6,0.,1.),.6));c+=vec3(1.,.8,.5)*pow(max(dot(d,uSun),0.),60.)*.5;gl_FragColor=vec4(mix(c,mix(vec3(.030,.034,.055),vec3(.006,.011,.034),clamp(d.y*1.8,0.,1.)),uNit),1.);}`;
export const PIN_VS=/* glsl */`varying vec3 vP,vN,vC,vO,vSl;varying vec2 vU;attribute vec3 color;uniform vec3 uSun;void main(){vU=uv;vC=color;vO=position;mat3 m=mat3(modelMatrix);float k=length(m[0]);vN=normalize(m*normal);vSl=transpose(m)*uSun/k;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const PIN_FS=CITY_COMMON+/* glsl */`varying vec3 vP,vN,vC,vO,vSl;varying vec2 vU;
float pinR(float y){float a=.300*smoothstep(.785,.815,y)*smoothstep(.945,.905,y),w=(.148+.55*(y-1.13)*(y-1.13))*step(.9,y)*step(y,1.4),h=.248*smoothstep(1.315,1.35,y)*smoothstep(1.505,1.475,y);return max(max(a,w),max(h,.016*step(y,.8)));}
// habitació: taula clara a sota, sostre, finestra gran amb travessers i un reflector suau a l'altra banda
vec3 room(vec3 d,float ro){vec3 T=normalize(cross(uSun,vec3(0.,1.,0.))),B=cross(T,uSun);
 vec3 c=mix(vec3(.50,.48,.44),vec3(.16,.165,.18),smoothstep(-.25-ro,.05+ro,d.y));c=mix(c,vec3(.42,.44,.48),smoothstep(.15-ro,1.,d.y));
 float z=dot(d,uSun);vec2 a=vec2(dot(d,T),dot(d,B))/max(z,.05);float e=.025+ro*.7;
 vec2 w=smoothstep(vec2(.36,.50)+e,vec2(.36,.50)-e,abs(a));float bar=max(1.-smoothstep(.012,.03+e*.4,abs(a.x)),1.-smoothstep(.012,.03+e*.4,abs(a.y-.08)));
 c+=vec3(1.,.985,.95)*7.5*w.x*w.y*step(.05,z)*(1.-.85*bar*(1.-min(1.,ro*4.)));
 vec3 F=normalize(vec3(-uSun.x,.35,-uSun.z));c+=vec3(.75,.85,1.)*.9*smoothstep(.80-ro*.5,.95,dot(d,F));return c;}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);if(dot(N,V)<0.)N=-N;float ang=atan(vO.z,vO.x);
 // ombra pròpia: raig cap al sol a través del perfil
 float sh=1.;vec3 o=vO+vec3(normalize(vO.xz+1e-5)*.012,0.).xzy;for(int i=1;i<=14;i++){vec3 q=o+vSl*(.045*float(i));if(q.y>1.5)break;sh=min(sh,smoothstep(-.035,.03+.004*float(i),length(q.xz)-pinR(q.y)));}
 float nl=max(dot(N,uSun),0.);vec3 c;
 if(vC.r<.5){
  // plàstic injectat: petita pell de taronja, línia de motlle i ratlletes d'ús
  vec2 g=vec2(ang*2.4,vO.y*9.);float n1=noise(g*3.1),n2=noise(g*3.1+vec2(.35,0.)),n3=noise(g*3.1+vec2(0.,.35));N=normalize(N+(vec3(n1-n2,n1-n3,n2-n3))*.035);
  float top=smoothstep(1.47,1.49,vO.y);float scr=smoothstep(.82,.97,noise(vec2(vO.x*9.+vO.z*4.,vO.z*150.-vO.x*60.)))*top;
  float seam=1.-smoothstep(.004,.012,abs(vO.z));
  float ro=.035+.12*scr+.05*noise(vO.xz*14.+vO.y*8.);float nv=max(dot(N,V),0.);vec3 R=reflect(-V,N);float f=.042+.958*pow(1.-nv,5.);
  float ao=1.;{float y=vO.y;ao=mix(1.,.34,smoothstep(.90,.97,y)*smoothstep(1.37,1.30,y)*(1.-smoothstep(.17,.30,length(vO.xz))));ao*=mix(1.,.55,smoothstep(.31,.16,length(vO.xz))*step(.9,y)*step(y,.99));ao*=mix(1.,.5,smoothstep(-.2,-.9,N.y)*step(1.2,y));}
  vec3 alb=vec3(.76,.0018,.0065);
  vec3 amb=mix(vec3(.30,.27,.24),vec3(.40,.43,.48),N.y*.5+.5);
  c=alb*(amb*ao*1.05+vec3(1.75,1.66,1.5)*nl*sh);
  c+=vec3(.50,.002,.005)*(.10+.30*pow(clamp(dot(-V,uSun)*.5+.5,0.,1.),2.)+.22*(1.-sh)*nl)*mix(.35,1.,ao)*(.35+.65*(1.-nv)); // llum que travessa el plàstic
  c*=1.-.10*seam;float so=mix(ao,1.,.25);vec3 e=room(R,ro);e=mix(min(e,vec3(1.1)),e,sh);c+=e*f*so*(1.-.25*scr);
 }else{
  // agulla d'acer polit
  N=normalize(N+vec3(0.,(noise(vec2(vO.y*140.,1.))-.5)*.10,0.));vec3 R=reflect(-V,N);float ao=smoothstep(.0,.06,vO.y)*mix(1.,.35,smoothstep(.55,.78,vO.y));c=room(R,.10)*vec3(.80,.81,.83)*mix(.35,1.,ao*(.45+.55*sh))+vec3(.02);c=min(c,vec3(2.2));}
 gl_FragColor=vec4(c,1.);}`;

// ------------------------------------------------------------ postprocés
export const QUAD_VS=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN_FS=`precision highp float;varying vec2 vU;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*px;vec3 s=min(texture2D(t,vU+o).rgb,vec3(12.));c+=s;}c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.8,th*2.2,l);}gl_FragColor=vec4(c,1.);}`;
export const UP_FS=`precision highp float;varying vec2 vU;uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,vU).rgb*4.;c+=(texture2D(t,vU+px*vec2(1,0)).rgb+texture2D(t,vU-px*vec2(1,0)).rgb+texture2D(t,vU+px*vec2(0,1)).rgb+texture2D(t,vU-px*vec2(0,1)).rgb)*2.;c+=texture2D(t,vU+px).rgb+texture2D(t,vU-px).rgb+texture2D(t,vU+px*vec2(1,-1)).rgb+texture2D(t,vU+px*vec2(-1,1)).rgb;gl_FragColor=vec4(c/16.+texture2D(b,vU).rgb,1.);}`;
export const FINAL_FS=COMMON+`varying vec2 vU;uniform sampler2D t,bl;uniform float uExp,uBloom,uFade,uTime,uVig,uCon,uLift;uniform vec3 uWB;uniform vec2 uRes;
uniform sampler2D fD,fN;uniform float uF,uFN,uFY,uFS,uFL;uniform vec2 uTan;uniform mat3 uCR;uniform vec3 uCP;
// foto path-traced de la parada: es projecta segons la direcció de cada píxel
vec4 foto(vec2 v){vec3 d=normalize(uCR*vec3((v*2.-1.)*uTan,-1.));float c=cos(uFY),s=sin(uFY);vec2 h=vec2(d.x*c+d.z*s,d.z*c-d.x*s);
 vec2 a=degrees(vec2(atan(h.y,h.x),asin(clamp(d.y,-1.,1.))))-vec2(0.,uFL);vec2 u=a/vec2(140.,90.)+.5;vec2 e=smoothstep(vec2(70.,45.),vec2(63.,41.),abs(a));float w=e.x*e.y;
 if(uFS>.5){vec3 p=uCP+d*((-9.18-uCP.z)/d.z);if(d.z<0.&&p.x>1.3&&p.x<3.7&&p.y>5.85&&p.y<7.15)w=0.;p=uCP+d*((-20.2-uCP.x)/d.x);if(d.x<0.&&p.z>-8.55&&p.z<-6.25&&p.y>6.35&&p.y<7.55)w=0.;}
 vec3 A=vec3(0.),B=vec3(0.);if(uFN<.999)A=pow(texture2D(fD,u).rgb,vec3(2.2));if(uFN>.001)B=pow(texture2D(fN,u).rgb,vec3(2.2));
 return vec4(pow(A*(1.-uFN)+B*uFN,vec3(1./2.2)),w);}
vec3 neutral(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float D=1.-s;float n=1.-D*D/(p+D-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){vec3 c=texture2D(t,vU).rgb+texture2D(bl,vU).rgb*uBloom;c*=uExp*uWB;c*=1.+uLift*exp(-lum(c)*7.);vec2 q=vU-.5;c*=1.-uVig*dot(q,q)*1.1;c=neutral(c);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),uCon);if(uF>0.){vec4 f=foto(vU);c=mix(c,f.rgb*(1.-.16*dot(q,q)),f.a*uF);}c=mix(c,vec3(.985,.98,.97),uFade);
 float g=hash(gl_FragCoord.xy+fract(uTime)*61.)-.5;c+=g*.016;gl_FragColor=vec4(c,1.);}`;
