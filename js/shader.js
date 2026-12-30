// Gökyüzü, deniz, lav, plak ve son görüntü işleme shader'ları
export const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
export const SKY = /* glsl */`
uniform vec3 uTop,uMid,uHor,uSunDir,uSunCol,uCloudCol,uSea;
uniform float uSunSize,uGlow,uCloud,uStars,uEcl,uTime,uFlash;
vec3 sky(vec3 d,int q){
  float h=max(d.y,0.);
  vec3 c=mix(uHor,uMid,smoothstep(0.,.26,h));
  c=mix(c,uTop,smoothstep(.12,.78,h));
  float s=max(dot(d,uSunDir),0.);
  float ang=acos(min(s,1.));
  c+=uSunCol*uGlow*(pow(s,6.)*.05+pow(s,48.)*.13+pow(s,420.)*.35);
  if(q>1&&uStars>0.){
    vec2 g=vec2(atan(d.x,-d.z)*60.,asin(clamp(d.y,-1.,1.))*70.);vec2 id=floor(g);float r=h21(id);
    vec2 o=vec2(h21(id+3.1),h21(id+7.7))*.6+.2;
    float st=smoothstep(.12,.0,length(fract(g)-o))*step(.9,r)*(.5+.5*sin(uTime*(1.+r*3.)+r*90.));
    c+=vec3(.8,.9,1.)*st*uStars*smoothstep(.02,.3,h)*3.;
  }
  float disc=uSunSize>.002?1.-smoothstep(uSunSize*.97,uSunSize*1.04,ang):0.;
  vec3 body=uSunCol*mix(4.5,0.,uEcl);
  if(uEcl>0.){
    vec3 rt=normalize(cross(uSunDir,vec3(0,1,0)));vec3 up=cross(rt,uSunDir);
    float a=atan(dot(d,up),dot(d,rt));
    float k=fbm(vec2(cos(a),sin(a))*3.+uTime*.05,4);
    c+=uSunCol*uEcl*(exp(-max(ang-uSunSize,0.)*(22.-k*16.))*2.2+smoothstep(.02,.0,abs(ang-uSunSize))*5.);
  }
  c=mix(c,body,disc);
  if(uCloud>0.&&d.y>.0){
    vec2 p=d.xz/(d.y+.16)*1.15;p.x+=uTime*.012;
    float n=fbm(p*vec2(1.,1.7),q>1?6:3);
    float m=smoothstep(.62-uCloud*.36,.92-uCloud*.22,n)*smoothstep(.0,.12,d.y);
    float lit=q>1?clamp((n-fbm(p*vec2(1.,1.7)+uSunDir.xz*.16+vec2(0.,.05),4))*3.+.5,0.,1.):.5;
    vec3 cc=mix(uCloudCol*.45,uCloudCol*1.25,lit)+uSunCol*(pow(s,14.)*.4*uGlow)*(1.-m*.5);
    cc+=vec3(1.,.55,.5)*uFlash*n*2.;
    c=mix(c,cc,m*.92);
  }
  c+=vec3(.5,.12,.1)*uFlash*.35;
  if(d.y<0.)c=mix(uHor*.96,uSea,1.-smoothstep(-.3,-.02,d.y));
  return c;
}`;
export const WAVES = /* glsl */`
uniform float uTime;uniform float uWave;
float waves(vec2 p,int n){
  p*=.115;float sh=length(p)*.1,it=0.,f=1.,tm=1.1,w=1.,sv=0.,sw=0.;
  for(int i=0;i<n;i++){vec2 d=vec2(sin(it),cos(it));float x=dot(d,p)*f+uTime*tm+sh;float e=exp(sin(x)-1.);p-=d*e*cos(x)*w*.38;sv+=e*w;sw+=w;w*=.8;f*=1.18;tm*=1.07;it+=1232.399963;}
  return (sv/sw-.45)*uWave;
}`;
export const seaV = WAVES + /* glsl */`
uniform mat4 uRefM;varying vec3 vW;varying vec4 vR;
void main(){vec3 p=position;p.xz+=cameraPosition.xz;float d=length(position.xz);
  p.y=waves(p.xz,8)*smoothstep(900.,120.,d);vW=p;vR=uRefM*vec4(p.x,0.,p.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const seaF = WAVES + NOISE + SKY.replace('uTime,', '') + /* glsl */`
uniform sampler2D uRef,uShoreT;uniform float uRefOn,uShore,uFog;varying vec3 vW;varying vec4 vR;
void main(){
  vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;
  float e=.06+dist*.0022;float h0=waves(vW.xz,IT),hx=waves(vW.xz+vec2(e,0),IT),hz=waves(vW.xz+vec2(0,e),IT);
  vec3 N=normalize(vec3(h0-hx,e,h0-hz));
  N=normalize(mix(N,vec3(0,1,0),.82*min(1.,sqrt(dist*.0022))));
  vec3 R=reflect(-V,N);R.y=abs(R.y);
  float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);
  vec3 r=min(sky(R,1),vec3(12.));
  vec2 uv=vR.xy/vR.w+N.xz*vec2(.09,.16);
  vec4 o=texture2D(uRef,clamp(uv,.002,.998));r=mix(r,o.rgb,o.a*uRefOn);
  float crest=clamp(h0/max(uWave,.01)+.45,0.,1.);
  vec3 body=uSea*(.55+crest*1.3)+uHor*uSea*pow(max(dot(V,-uSunDir),0.),3.)*crest*2.;
  // Kıyı: turkuaz sığlık ve gidip gelen köpük
  vec2 su=vec2((vW.x+80.)/160.,(vW.z+190.)/80.);
  if(uShore>0.&&su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.){
    float s=texture2D(uShoreT,su).r*uShore;body=mix(body,vec3(.03,.62,.6),smoothstep(.05,.8,s)*.85);
    float ln=sin(s*26.-uTime*1.6+fbm(vW.xz*.35,3)*5.);
    float fo=smoothstep(.72,1.,ln)*smoothstep(.12,.6,s)*smoothstep(.25,.6,vn(vW.xz*1.7+uTime*.2));
    body+=fo*.75;F*=1.-fo*.6;
  }
  vec3 c=mix(body,r,F);
  c+=smoothstep(.8,1.,crest)*fbm(vW.xz*1.3,3)*.16*uHor*smoothstep(160.,10.,dist);
  c=mix(uHor*.96,c,exp(-pow(dist*uFog,1.6)));
  gl_FragColor=vec4(c,1.);
}`;
export const skyV = `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`;
export const skyF = NOISE + SKY + `varying vec3 vD;void main(){gl_FragColor=vec4(min(sky(normalize(vD),2),vec3(24.)),1.);}`;
export const envV = `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

export const lavaV = `varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const lavaF = NOISE + /* glsl */`
uniform float uTime,uFog,uFlash;uniform vec3 uHor;varying vec3 vW,vN;
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float crack(vec2 x){vec2 n=floor(x),f=fract(x),mr,mg;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h22(n+g)-f;if(dot(mr-r,mr-r)>.0001)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
  return md;}
void main(){
  vec2 p=vW.xz*.11+fbm(vW.xz*.3,3)*.5;float d=crack(p);
  float heat=smoothstep(.25,.75,fbm(vW.xz*.035+uTime*.02,3));
  float g=smoothstep(.075,.0,d)*heat,g2=exp(-d*9.)*heat;
  float n=fbm(vW.xz*1.4,5);
  vec3 L=normalize(vec3(0.,.35,-1.));float df=max(dot(normalize(vN+vec3(n-.5,0.,vn(vW.zx*2.)-.5)*.9),L),0.);
  vec3 c=vec3(.022,.014,.016)*(.4+n*1.5)+vec3(.5,.09,.03)*df*n*.55+vec3(.6,.3,.3)*uFlash*n*.3;
  float pl=.75+.25*sin(uTime*1.3+vW.x*.2);
  c+=vec3(3.6,.62,.07)*g*pl*2.+vec3(.9,.09,.015)*g2*.6*pl;
  c=mix(uHor*.8,c,exp(-pow(length(cameraPosition-vW)*uFog,1.5)));
  gl_FragColor=vec4(c,1.);}`;

export const plakV = `varying vec2 vU;varying vec3 vW,vN,vT,vB;void main(){vU=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(0,0,1));vT=normalize(mat3(modelMatrix)*vec3(1,0,0));vB=normalize(mat3(modelMatrix)*vec3(0,1,0));gl_Position=projectionMatrix*viewMatrix*w;}`;
export const plakF = NOISE + /* glsl */`
uniform sampler2D uLabel;uniform float uTime,uBeat;uniform vec3 uHor;varying vec2 vU;varying vec3 vW,vN,vT,vB;
void main(){float r=length(vU);vec2 dir=vU/max(r,.001);
  vec3 rad=vT*dir.x+vB*dir.y,tan_=cross(vN,rad),V=normalize(cameraPosition-vW);
  float gr=vn(vec2(r*9.,0.))*.6+vn(vec2(r*34.,3.))*.4;float gap=smoothstep(.06,.0,abs(fract(r/4.1)-.5));
  vec3 c=vec3(.006,.005,.009);
  vec3 L1=normalize(vec3(.75,.6,.4)),L2=normalize(vec3(-.8,.35,.5));
  float a1=dot(tan_,normalize(L1+V)),a2=dot(tan_,normalize(L2+V));
  c+=vec3(1.7,.62,.25)*pow(1.-a1*a1,46.)*(.25+gr)*.8+vec3(1.3,.18,.5)*pow(1.-a2*a2,60.)*(.25+gr)*.8;
  c+=vec3(.05,.02,.04)*gr;c*=1.-gap*.6;
  if(r<9.2){vec3 l=texture2D(uLabel,vU/18.4+.5).rgb;c=l*(.85+uBeat*.5);c*=smoothstep(9.2,9.05,r);}
  if(r<.8)c=vec3(3.,1.4,.5);
  float rim=smoothstep(25.2,26.,r);c+=vec3(3.4,1.2,.4)*rim*(.6+uBeat);
  gl_FragColor=vec4(c,1.);}`;

export const tozV = /* glsl */`
attribute float aR;uniform vec3 uOff,uBox,uSpotP,uSpotD;uniform float uTime,uSize,uTurb,uPx,uSpot;varying float vA;varying float vR;
void main(){vec3 p=position*uBox+uOff*(.6+aR*.8);p+=vec3(sin(uTime*.7+aR*40.),cos(uTime*.5+aR*70.),sin(uTime*.6+aR*90.))*uTurb;
  p=mod(p-cameraPosition+uBox*.5,uBox)-uBox*.5+cameraPosition;
  vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;gl_Position=projectionMatrix*m;
  gl_PointSize=min(uSize*(.4+aR*aR*1.4)*uPx/max(d,.1),uPx*.05);
  vec3 q=p-uSpotP;float c=dot(normalize(q),uSpotD);
  vA=smoothstep(.4,2.5,d)*smoothstep(uBox.z*.5,uBox.z*.3,d)*mix(1.,.10+1.5*smoothstep(.88,.98,c),uSpot);vR=aR;}`;
export const tozF = `uniform vec3 uCol;uniform float uA,uTime,uTw;varying float vA,vR;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,r)*vA*uA*mix(1.,.35+.65*sin(uTime*(2.+vR*5.)+vR*60.),uTw);gl_FragColor=vec4(uCol*a,a);}`;

export const quadV = `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const downF = `uniform sampler2D tex;uniform vec2 px;uniform float first;varying vec2 vU;
vec3 s(vec2 o){vec3 c=min(texture2D(tex,vU+o*px).rgb,vec3(4.5));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l);}return c;}
void main(){vec3 c=s(vec2(0))*.25;c+=(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125;c+=(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625;gl_FragColor=vec4(c,1.);}`;
export const upF = `uniform sampler2D tex,base;uniform vec2 px;uniform float k;varying vec2 vU;
void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(tex,vU+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(texture2D(base,vU).rgb+c/16.*k,1.);}`;
export const sonF = /* glsl */`
uniform sampler2D tex,bloom,rayT;uniform float uTime,uExp,uBloom,uVeil,uRays,uCA,uAsp;uniform vec3 uVeilC;uniform vec2 uSunS;varying vec2 vU;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
  x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
void main(){vec2 q=vU-.5;vec2 ca=q*dot(q,q)*uCA;
  vec3 c=vec3(texture2D(tex,vU-ca).r,texture2D(tex,vU).g,texture2D(tex,vU+ca).b);
  c+=texture2D(bloom,vU).rgb*uBloom;
  if(uRays>.001){vec2 st=(uSunS-vU)/float(RAY)*.92;vec2 p=vU+st*h(gl_FragCoord.xy+fract(uTime));vec3 r=vec3(0);float w=1.;
    for(int i=0;i<RAY;i++){r+=min(texture2D(rayT,clamp(p,.001,.999)).rgb,vec3(4.))*w;w*=.955;p+=st;}
    c+=r/float(RAY)*uRays*.42;}
  c=aces(c*uExp);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  c=mix(c,uVeilC,uVeil);
  float v=length(q*vec2(mix(1.,uAsp,.5),1.));c*=1.-smoothstep(.38,1.05,v)*.62*(1.-uVeil);
  c+=(h(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*.026;
  gl_FragColor=vec4(c,1.);}`;
