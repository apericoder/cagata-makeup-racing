// +Z in avanti. Codifica a radice quadrata per riservare precisione alle
// ombre e mantenere le alte luci fino a 8 volte il bianco su RGBA8.
const studioShaders=(()=>{
  const head=`#version 300 es
precision highp float;
uniform vec4 camera;
uniform float flip;
uniform vec2 resolution;
vec3 encodeLight(vec3 c){return sqrt(max(vec3(0.),c*.125));}
vec3 decodeLight(vec3 c){return c*c*8.;}
vec4 project(vec3 p){
  return vec4(camera.x*p.x,camera.y*(flip*p.y-camera.z)+camera.w*p.z,p.z-2.,p.z);
}
`
  const screen=head+`
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
  const lighting=`
const vec3 sun=vec3(-.413,.859,-.303);
vec3 light(vec3 p,vec3 n,vec3 albedo,float rough,float metal){
  // Microfacet GGX, mascheramento di Smith, Fresnel di Schlick.
  vec3 v=normalize(vec3(0.,camera.z*flip,0.)-p);
  vec3 h=normalize(v+sun),r=reflect(-v,n);
  float nl=max(dot(n,sun),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.);
  float a=rough*rough,k=(rough+1.)*(rough+1.)*.125;
  float d=nh*nh*(a*a-1.)+1.;
  float spec=a*a/(12.566*d*d*mix(nl,1.,k)*mix(nv,1.,k));
  vec3 f0=mix(vec3(.045),albedo,metal);
  vec3 f=f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.);
  vec3 diffuse=albedo*(1.-metal);
  vec3 direct=((1.-f)*diffuse*.32+min(spec,12.)*f)*nl*vec3(3.1,2.52,2.25);
  vec3 env=mix(vec3(.16,.047,.09),vec3(.44,.45,.68),smoothstep(-.4,.85,r.y));
  float spread=.025+rough*.29;
  float band=1.-smoothstep(.0,spread,abs(abs(r.x)-.73));
  float halo=1.-smoothstep(.0,spread,abs(r.y-.42));
  env+=vec3(2.5,2.,1.4)*band+vec3(2.8,1.36,.71)*halo;
  vec3 fres=f0+(1.-f0)*pow(1.-nv,5.);
  return direct+diffuse*vec3(.36,.26,.33)+env*fres*(1.-rough*.67);
}
vec3 fog(vec3 c,float z){
  return mix(c,vec3(.81,.39,.27),smoothstep(15.,58.,z));
}`
  const vertex=head+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 axisX;
layout(location=3) in vec3 axisY;
layout(location=4) in vec3 axisZ;
layout(location=5) in vec3 origin;
layout(location=6) in vec3 pigment;
layout(location=7) in vec3 material;
out vec3 pos,N,col,mat;
void main(){
  mat3 basis=mat3(axisX,axisY,axisZ);
  pos=origin+basis*point;
  N=normalize(basis*(normal/vec3(dot(axisX,axisX),dot(axisY,axisY),dot(axisZ,axisZ))));
  col=pigment;mat=material;
  gl_Position=project(pos);
}`
  const object=head+lighting+`
in vec3 pos,N,col,mat;
out vec4 outColor;
void main(){
  vec3 color=light(pos,normalize(N),col,mat.x,mat.y)+col*mat.z;
  outColor=vec4(encodeLight(fog(color,pos.z)),1.);
}`
  const shadeVert=head+`
layout(location=0) in vec3 point;
layout(location=2) in vec3 axisX;
layout(location=4) in vec3 axisZ;
layout(location=5) in vec3 origin;
out vec2 local;
void main(){
  local=point.xz;
  gl_Position=project(origin+point.x*axisX+point.z*axisZ);
}`
  const shadeFrag=head+`
in vec2 local;
out vec4 outColor;
void main(){
  outColor=vec4(0.,0.,0.,.50*(1.-smoothstep(.06,1.,dot(local,local))));
}`
  const floorVert=head+`
layout(location=0) in vec3 point;
layout(location=1) in vec4 road;
out vec3 pos;
out vec4 lane;
void main(){pos=point;lane=road;gl_Position=project(pos);}`
  const floorFrag=head+lighting+`
uniform sampler2D planar,paintMap,detailMap;
uniform vec3 paintColor;
uniform vec3 car,cpu;
uniform float finishLine;
in vec3 pos;
in vec4 lane;
out vec4 outColor;
float shadowAt(vec3 center){
  vec2 q=(pos.xz-center.xz-vec2(.14,.08))/vec2(1.43,1.6);
  return exp(-dot(q,q)*1.6)/(1.+center.y);
}
void main(){
  vec2 uv=lane.xy*.1;
  vec3 base=texture(paintMap,uv).rgb;
  vec4 detail=texture(detailMap,uv);
  vec2 slope=(detail.rg-.5)*.58;
  float rough=detail.b,metal=detail.a;
  float dist=abs(lane.x);
  float edge=smoothstep(4.9,5.1,dist);
  float strip=1.-smoothstep(.06,.12,abs(dist-4.91));
  float sheen=1.-smoothstep(0.,5.,dist);
  vec3 color=mix(base*(.69+.38*sheen),vec3(.73,.316,.207)*(.69+detail.r*.58),edge);
  color*=.97+.08*sin(lane.x*3.+.24*sin(lane.y*1.3));
  float trail=1.-smoothstep(lane.w-.24,lane.w+.1,abs(lane.x-lane.z)+.17*detail.g);
  trail*=smoothstep(.01,.1,lane.w);
  rough=mix(rough,.56,edge);
  metal=mix(metal,.0,edge);
  color=mix(color,mix(vec3(1.,.72,.32),vec3(1.,.94,.76),step(.5,fract(lane.y*.27))),strip);
  color=mix(color,paintColor*(.71+.48*detail.r),trail*.86);
  rough=mix(rough,.17,trail);
  float tyre=abs(abs(lane.x-lane.z)-1.12);
  color*=1.-.41*trail*(1.-smoothstep(.06,.16,tyre));
  if(abs(pos.z-finishLine)<.84&&dist<5.){
    color=vec3(mix(.015,.93,mod(floor(lane.x*1.8)+floor((pos.z-finishLine)*1.8+.5),2.)));
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 lit=light(pos,n,color,rough,metal);
  vec2 at=gl_FragCoord.xy/resolution+slope*rough*.13;
  vec3 bounce=decodeLight(texture(planar,at).rgb);
  float grazing=pow(1.-normalize(vec3(0.,camera.z,0.)-pos).y,3.);
  float reflectivity=(.56+.42*grazing)*(1.-rough)*mix(1.,.71,edge);
  float shade=clamp(shadowAt(car)+shadowAt(cpu),0.,1.);
  lit=lit*(1.-shade*.94)+bounce*reflectivity;
  lit+=strip*vec3(1.,.52,.04)*.55;
  outColor=vec4(encodeLight(fog(lit,pos.z)),1.);
}`
  const scatter=head+`
in vec2 uv;
uniform sampler2D scene,depth;
out vec4 outColor;
float beam(vec3 p,vec3 apex,vec3 axis){
  vec3 d=p-apex;
  float along=dot(d,axis);
  float cone=smoothstep(.958,.997,along*inversesqrt(max(dot(d,d),.0001)));
  return cone/(1.+.017*along*along);
}
void main(){
  vec3 bright=vec3(0.);
  for(int i=0;i<4;i++){
    vec2 d=vec2(i&1,i>>1)-.5;
    vec3 pixel=decodeLight(texture(scene,uv+d*2./resolution).rgb);
    bright+=max(pixel-.91,vec3(0.))*.25;
  }
  // Diffusione lungo il raggio fino alla prima superficie visibile.
  float limit=min(32.,1./max(.001,1.-texture(depth,uv).r));
  vec3 ray=vec3((uv*2.-1.-vec2(0.,camera.w))/camera.xy,1.);
  vec3 sum=vec3(0.);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
  for(int i=0;i<12;i++){
    float z=(float(i)+noise)*limit/12.;
    vec3 p=vec3(0.,camera.z,0.)+z*ray;
    sum+=vec3(1.,.63,.32)*beam(p,vec3(-8.,14.,14.),normalize(vec3(.78,-1.,.12)));
    sum+=vec3(.54,.44,1.)*beam(p,vec3(9.,16.,22.),normalize(vec3(-.65,-1.,-.28)));
  }
  outColor=vec4((bright+sum*(limit/12.)*.038)*.18,1.);
}`
  const blur=head+`
in vec2 uv;
uniform sampler2D source;
uniform vec2 stepUV;
out vec4 outColor;
void main(){
  vec4 c=texture(source,uv)*.227027;
  c+=(texture(source,uv+stepUV*1.384615)+texture(source,uv-stepUV*1.384615))*.316216;
  c+=(texture(source,uv+stepUV*3.230769)+texture(source,uv-stepUV*3.230769))*.070270;
  outColor=c;
}`
  const grade=head+`
in vec2 uv;
uniform sampler2D scene,bloom,face,makeup;
uniform vec4 crop;
out vec4 outColor;
void main(){
  // Il ritratto conserva la risoluzione dello schermo anche quando
  // si riduce la risoluzione della passata 3D.
  vec4 geometry=texture(scene,uv);
  vec3 c=decodeLight(geometry.rgb);
  if(geometry.a<1.){
    vec2 st=(vec2(uv.x,1.-uv.y)-crop.xy)/crop.zw;
    vec4 tint=texture(makeup,st);
    vec3 skin=texture(face,st).rgb;
    skin=mix(skin,tint.rgb*(.43+.57*skin),tint.a);
    float mist=smoothstep(camera.w-.10,camera.w+.12,uv.y*2.-1.);
    vec3 portrait=mix(vec3(.81,.39,.27),skin*skin*.69,mist);
    c=mix(portrait,decodeLight(geometry.rgb/max(geometry.a,.001)),geometry.a);
  }
  c+=texture(bloom,uv).rgb*3.6;
  float luma=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(luma),c,1.035);
  c*=mix(vec3(.93,.93,1.16),vec3(1.06,1.02,.93),smoothstep(.05,.7,luma));
  c*=1.-.42*dot(uv-.5,uv-.5);
  c=max(vec3(.0),c*.85);
  c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
  outColor=vec4(pow(c,vec3(.4545)),1.);
}`
  return {screen,vertex,object,shadeVert,shadeFrag,floorVert,floorFrag,scatter,blur,grade}
})()
