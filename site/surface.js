// Surfaces painted in code: ground, rock, gravel and wood grain with bumps, plus wind,
// the smokestack's blast on branches, moving water, creek rocks and shafts of sunlight.
'use strict';
// How much of the landscape is built. Phones get the lighter version by themselves; the rider can change the trees in the graphics menu.
const MEM=(()=>{const q=new URLSearchParams(location.search),phone=matchMedia('(pointer:coarse)').matches||/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent),get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  // a page that is closed says so; if the last one on this phone never did, it ran out of memory, and this time still less is built
  let lite=phone?1:0;if(q.has('lite'))lite=+q.get('lite');else if(phone){const open=get('ride-open');if(open>Date.now()-9e5){put('ride-light',2);put('ride-graphics',null)}if(get('ride-light')===2)lite=2;const mark=()=>put('ride-open',document.hidden?null:Date.now());mark();setInterval(()=>document.hidden||mark(),6e4);addEventListener('pagehide',()=>put('ride-open',null));document.addEventListener('visibilitychange',mark)}
  const sets=[{low:50,medium:100,high:100,ultra:100},{low:25,medium:40,high:70,ultra:100},{low:20,medium:30,high:70,ultra:100}][lite],g=get('ride-graphics')||{},own=g.mode==='custom'&&g.trees>=10&&g.trees<=100?g.trees:sets[g.mode]||sets[['high','medium','low'][lite]];
  return{lite,sets,trees:q.has('trees')?+q.get('trees'):own}})();
// A second mesh of a model already on the graphics card: it uses the same corners instead of a copy of them.
function twin(src,name,sc,mat){
  const G=src.geometry,m=new BABYLON.Mesh(name,sc),g=new BABYLON.Geometry(BABYLON.Geometry.RandomId(),sc),n=G.getTotalVertices();
  for(const k of G.getVerticesDataKinds()){const b=G.getVertexBuffer(k);if(b.getIsInstanced())continue;g.setVerticesBuffer(new BABYLON.VertexBuffer(sc.getEngine(),b._buffer,k,{stride:b.byteStride,size:b.getSize(),offset:b.byteOffset,type:b.type,normalized:b.normalized,useBytes:true,takeBufferOwnership:true}),n)}
  const ib=G.getIndexBuffer(),r=ib.references;g.setIndexBuffer(ib,n,G.getTotalIndices(),ib.is32Bits);g.applyToMesh(m);ib.references=r+1;
  m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;return m}
// Once a landscape is on the graphics card, the copies the engine keeps in ordinary memory are not needed any more.
function freeCopies(sc){
  for(const m of sc.meshes){const s=m._thinInstanceDataStorage,u=m._userThinInstanceBuffersStorage;if(s?.matrixData&&!s.matrixBuffer?.isUpdatable()){s.matrixData=null;if(u)for(const k in u.data)if(!u.vertexBuffers[k]?.isUpdatable())u.data[k]=null}}
  for(const g of sc.geometries)if(!g.getVerticesDataKinds().some(k=>g.getVertexBuffer(k).isUpdatable())&&g.getIndices()?.length)g.clearCachedData(); // but not of things whose shape changes as the ride goes on
  sc.cleanCachedTextureBuffer()}
const SURF={t:0,sun:null,fogK:0,wind:1,blast:null,push:0,flick:0,grass:1,bump:1,reach:1,far:270};

// one repeating picture: slope in red and green, shade in blue, height in alpha
function tile(sc,name,N,bump,fn){
  const h=new Float32Array(N*N),s=new Float32Array(N*N),out=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=fn(x/N,y/N);h[y*N+x]=r[0];s[y*N+x]=r[1]}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,a=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],b=h[(y+1)%N*N+x]-h[(y+N-1)%N*N+x];
    out[k*4]=clamp(128-a*bump*127,0,255);out[k*4+1]=clamp(128-b*bump*127,0,255);out[k*4+2]=clamp(s[k]*255,0,255);out[k*4+3]=clamp(h[k]*255,1,255)}
  const t=BABYLON.RawTexture.CreateRGBATexture(out,N,N,sc,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.name=name;t.wrapU=t.wrapV=BABYLON.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;return t}
const pn=(u,v,f,g=f,o=0)=>{u*=f;v*=g;const a=Math.floor(u),b=Math.floor(v),m=(q,n)=>((q%n)+n)%n+o;let x=u-a,y=v-b;x=x*x*(3-2*x);y=y*y*(3-2*y); // noise that repeats
  return(hash(m(a,f),m(b,g))*(1-x)+hash(m(a+1,f),m(b,g))*x)*(1-y)+(hash(m(a,f),m(b+1,g))*(1-x)+hash(m(a+1,f),m(b+1,g))*x)*y};
const fbm=(u,v,f,n,o=0)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*pn(u,v,f,f,o+i*37);t+=a;a*=.55;f*=2}return s/t};
const stones=(u,v,n,o)=>{const x=u*n,y=v*n,a=Math.floor(x),b=Math.floor(y);let d1=9,d2=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=((a+i)%n+n)%n+o,q=((b+j)%n+n)%n+o,X=a+i+.15+hash(p,q)*.7-x,Y=b+j+.15+hash(q+91,p)*.7-y,d=Math.hypot(X,Y);if(d<d1){d2=d1;d1=d;id=hash(p+7,q+3)}else if(d<d2)d2=d}return[d1,d2,id]};
function surfaceTiles(sc){
  const T={};
  T.earth=tile(sc,'earth',512,3.4,(u,v)=>{const a=fbm(u,v,5,5),[d,e,id]=stones(u,v,26,11),[p,q,j]=stones(u,v,58,53),peb=id>.86?clamp((e-d)*1.7,0,.55):0,leaf=clamp((q-p)*1.3,0,.5)*(.35+j*.65);const gr=fbm(u,v,64,3,140),tw=Math.abs(pn(u+a*.1,v,40,9,200)-.5)<.035||Math.abs(pn(u,v+a*.1,9,36,230)-.5)<.03?1:0;return[a*.5+peb*.5+leaf*.12+gr*.3+tw*.14,.36+a*.34+(peb>0?.1:0)+(j-.5)*.09+(gr-.5)*.5+tw*.12]});
  T.rock=tile(sc,'rock',512,4.2,(u,v)=>{const w=fbm(u,v,4,3,90),a=fbm(u,v,6,6,20),[d,e]=stones(u+w*.12,v+w*.1,5,7),crack=clamp((e-d)*5,0,1),lay=pn(u+w*.05,v+a*.06,3,22,60);return[a*.55+crack*.28+lay*.17,.42+a*.42+crack*.12+(lay-.5)*.14]});
  T.gravel=tile(sc,'gravel',512,3.2,(u,v)=>{const[d,e,id]=stones(u,v,20,5),[p,q,j]=stones(u,v,44,31),b=clamp((e-d)*1.8,0,1),c=clamp((q-p)*1.6,0,1);return[Math.max(b*.8*(.5+id*.5),c*.35)+fbm(u,v,30,2)*.12,.36+b*(.2+id*.36)+c*.06]});
  T.wood=tile(sc,'wood',512,2.4,(u,v)=>{const w=pn(u,v,3,6,8)*.05,a=pn(u,v+w,5,70,3),b=pn(u,v+w,9,150,40),k=pn(u,v,2,8,70),gap=Math.abs(((v*8)%1)-.5)>.47?1:0;return[clamp(.35+a*.35+b*.3-gap*.5,0,1),.56+a*.26+b*.16+(k-.5)*.16-gap*.3]});
  T.dapple=tile(sc,'dapple',256,1,(u,v)=>{const a=fbm(u,v,7,3,12),b=fbm(u,v,15,2,77),q=clamp((a*.62+b*.38-.52)*7,0,1);return[q,q*q*(3-2*q)]});
  T.ripple=tile(sc,'ripple',256,7,(u,v)=>{const a=fbm(u,v,4,4,5);return[1-Math.abs(a*2-1),a]});
  return T}

const GL_COMMON=`uniform sampler2D sfA;uniform sampler2D sfB;uniform sampler2D sfD;uniform vec4 sfP;uniform vec4 sfQ;uniform vec3 sfSun;
varying vec3 vSfP;varying vec3 vSfN;varying vec3 vSfX;varying vec3 vSfZ;
float sfDapple(vec3 p){vec2 g=p.xz-sfSun.xz/min(sfSun.y,-.2)*p.y;vec2 w=vec2(sin(sfQ.x*.7),cos(sfQ.x*.55))*.012;return clamp(texture2D(sfD,g/17.+w).b*.75+texture2D(sfD,g.yx/7.3-w*1.7).b*.55,0.,1.);}
vec4 sfTri(sampler2D t,vec3 p,vec3 n,vec3 w,vec3 gx,vec3 gy,out vec3 d){vec4 a=vec4(.502),b=a,c=a;if(w.x>.04)a=textureGrad(t,p.zy,gx.zy,gy.zy);if(w.y>.04)b=textureGrad(t,p.xz,gx.xz,gy.xz);if(w.z>.04)c=textureGrad(t,p.xy,gx.xy,gy.xy);
 d=vec3(0.,a.g-.502,a.r-.502)*w.x+vec3(b.r-.502,0.,b.g-.502)*w.y+vec3(c.r-.502,c.g-.502,0.)*w.z;return a*w.x+b*w.y+c*w.z;}`;

// Adds a painted, bumpy surface to an ordinary material.
// Babylon.js switches uniform buffers off for Chrome on a Mac. Without them it reads the declarations below; leaving them out broke every painted surface there
const plainToo=ubo=>{const d=ubo.map(u=>`uniform ${u.type} ${u.name};`).join('');return{ubo,vertex:d,fragment:d}};
class Surface extends BABYLON.MaterialPluginBase{
  constructor(mat,o){super(mat,o.up?'SurfaceUp':o.ground?'SurfaceGround':'Surface',200,{SURFACE:false},(Surface.next=o,true));this.o=o;this._enable(true)}
  getClassName(){return this.name}
  isCompatible(){return true}
  prepareDefines(d){d.SURFACE=true}
  getSamplers(s){s.push('sfA','sfB','sfD')}
  getAttributes(a){if(this.o.ground)a.push('surf')}
  getUniforms(){return plainToo([{name:'sfP',size:4,type:'vec4'},{name:'sfQ',size:4,type:'vec4'},{name:'sfSun',size:3,type:'vec3'}])}
  bindForSubMesh(u){const o=this.o;u.updateFloat4('sfP',o.size,o.bump*(SURF.bump??1),o.shade,o.dapple||0);u.updateFloat4('sfQ',SURF.t,SURF.sun?Math.min(1,SURF.sun.intensity/1.25):1,0,0);const d=SURF.sun?SURF.sun.direction:{x:.6,y:-.7,z:.4};u.updateFloat3('sfSun',d.x,d.y,d.z);
    u.setTexture('sfA',o.a);u.setTexture('sfB',o.b||o.a);u.setTexture('sfD',o.d)}
  getCustomCode(type){const o=this.o||Surface.next,g=o.ground,up=o.up?'vec4 e1;{vec3 q=vSfP/sfP.x;vec4 a=texture2D(sfA,q.yz),b=texture2D(sfA,q.xz),c=texture2D(sfA,q.yx);e1=a*sw.x+b*sw.y+c*sw.z;sd=vec3(0.,a.r-.502,a.g-.502)*sw.x+vec3(b.r-.502,0.,b.g-.502)*sw.y+vec3(c.g-.502,c.r-.502,0.)*sw.z;}':'vec4 e1=sfTri(sfA,vSfP/sfP.x,sn,sw,dFdx(vSfP)/sfP.x,dFdy(vSfP)/sfP.x,sd);';
    if(type==='vertex')return{CUSTOM_VERTEX_DEFINITIONS:`varying vec3 vSfP;varying vec3 vSfN;varying vec3 vSfX;varying vec3 vSfZ;${g?'\nattribute vec2 surf;\nvarying vec2 vSurf;\n':''}`,
      CUSTOM_VERTEX_MAIN_END:`vSfP=positionUpdated;vSfN=normalUpdated;vSfX=normalize(mat3(finalWorld)*vec3(1.,0.,0.));vSfZ=normalize(mat3(finalWorld)*vec3(0.,0.,1.));${g?'vSurf=surf;':''}`};
    if(type!=='fragment')return null;
    return{CUSTOM_FRAGMENT_DEFINITIONS:GL_COMMON.replace('uniform vec4 sfP;uniform vec4 sfQ;uniform vec3 sfSun;','')+(g?'varying vec2 vSurf;':''),
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`{vec3 sn=normalize(vSfN);vec3 sw=pow(abs(sn),vec3(4.));sw/=sw.x+sw.y+sw.z;vec3 sd;float dist=length(vPositionW-vEyePosition.xyz);float fade=clamp(1.-dist/${g?'420.':'160.'},0.,1.);`+(g?
       `vec4 e1=texture2D(sfA,vSfP.xz/sfP.x),e2=texture2D(sfA,(vSfP.zx+vSfP.xz*vec2(.6,-.6))/(sfP.x*5.3)+.37);vec3 rd=vec3(0.);vec4 rk=vec4(.5);vec3 g1=dFdx(vSfP)/5.5,g2=dFdy(vSfP)/5.5;float slo=length(sn.xz)/max(sn.y,.05);if(slo>.3)rk=sfTri(sfB,vSfP/5.5,sn,sw,g1,g2,rd);float big=texture2D(sfA,vSfP.xz/83.).a;
        float steep=smoothstep(.62,1.05,slo+(rk.a-.5)*.5+(big-.5)*.5)*(1.-vSurf.x*.55);
        float sh=mix(mix(e2.b,e1.b,.3+.55*fade),rk.b,steep);baseColor.rgb*=mix(1.,.42+sh*1.0,sfP.z)*(.86+big*.3);baseColor.rgb=mix(baseColor.rgb,baseColor.rgb*vec3(1.05,1.,.93)+.03,steep);
        sd=mix(vec3(e1.r-.502,0.,e1.g-.502)*fade+vec3(e2.g-.502,0.,e2.r-.502)*.4,rd*1.5*(.35+.65*fade),steep);`
       :`${up}baseColor.rgb*=mix(1.,.36+e1.b*1.08,sfP.z*(.35+.65*fade));sd*=fade;`)+
      `vec3 ay=cross(vSfZ,vSfX);vec3 dw=vSfX*sd.x+ay*sd.y+vSfZ*sd.z;normalW=normalize(normalW+(dw-normalW*dot(dw,normalW))*sfP.y);
       float dp=${g?'vSurf.x*clamp(1.5-dist/420.,0.,1.)':'sfP.w'}*sfQ.y;if(dp>.01)baseColor.rgb*=mix(1.,.5+1.15*sfDapple(vPositionW),dp);}`}}}

// Wind in the leaves, the engine's blast, bark bumps and sun glowing through foliage.
const SWAY=`vec3 sfSway(vec3 root,float h,float t){float a=min(.42,.0125*h)*smoothstep(0.,7.,h+1.);float p=root.x*.043+root.z*.031;float g=.55+.45*sin(t*.31+p*.6);return vec3(sin(t*1.05+p)*.8+.35*sin(t*2.3+p*3.1),0.,.55*sin(t*.83+p*1.7+1.))*a*g;}`;
// Where a tree that changes stands in its year. A and B hold, for its kind, how far the four changes have come (into leaf, to
// summer green, to fall color, to bare); every tree starts each change on a day of its own, taken from where it grows.
// Gives the look it is leaving (lc), the one it is taking on (ln), counted from winter, and how far along it is (lf).
const LEAFAGE=`
float treeDay(vec2 p){vec2 q=floor(p*2.);return fract(fract(q.x*.75487766)+fract(q.y*.56984029));}
float pick(vec4 K,float i){return i<.5?K.w:i<1.5?K.x:i<2.5?K.y:i<3.5?K.z:K.w;}
#define LEAFAGE(root) float lh=treeDay(root);vec4 lp=clamp(A-lh*B,0.,1.);float ll=lp.x+lp.y+lp.z+lp.w;float lc=min(floor(ll),3.);float lf=ll-lc;float ln=lc+1.;
`;
class Leaves extends BABYLON.MaterialPluginBase{
  constructor(mat,o){super(mat,'Leaves',210,{LEAVES:false,SFLITE:false});this.o=o;this._enable(true)}
  getClassName(){return'Leaves'}
  isCompatible(){return true}
  prepareDefines(d){d.LEAVES=true;d.SFLITE=!!SURF.lite}
  getSamplers(s){s.push('sfD')}
  getAttributes(a){a.push('gauge','wire','post')}
  getUniforms(){return plainToo([{name:'sfQ',size:4,type:'vec4'},{name:'sfSun',size:3,type:'vec3'},{name:'sfBlast',size:4,type:'vec4'},{name:'sfNear',size:4,type:'vec4'},...[0,1,2,3,4].flatMap(i=>['A','B','K'].map(k=>({name:'lf'+k+i,size:4,type:'vec4'})))])}
  bindForSubMesh(u){const s=SURF.sun,b=SURF.blast,d=s?s.direction:{x:.6,y:-.7,z:.4};u.updateFloat4('sfQ',SURF.t,s?Math.min(1,s.intensity/1.25):1,SURF.wind,SURF.flick);u.updateFloat3('sfSun',d.x,d.y,d.z);u.updateFloat4('sfBlast',b?b.x:0,b?b.y:-999,b?b.z:0,SURF.push);u.updateFloat4('sfNear',SURF.fx||0,SURF.fz||0,SURF.nearR||125,300*SURF.grass);YEAR.leaf.forEach((_,i)=>{const[A,B]=YEAR.ph(i),K=TURN.looks[i];u.updateFloat4('lfA'+i,...A);u.updateFloat4('lfB'+i,...B);u.updateFloat4('lfK'+i,K[0],K[1],i===4&&SURF.apples?TURN.apples:K[2],K[3])});u.setTexture('sfD',this.o.d)}
  getCustomCode(type){
    if(type==='vertex')return{CUSTOM_VERTEX_DEFINITIONS:'\nattribute vec4 gauge;\nattribute vec4 wire;\nattribute vec4 post;\nvarying vec4 vPo;\nvarying vec4 vGa;\nvarying vec4 vWi;\nvarying vec2 vLv;\nvarying float vBare;\n'+SWAY+LEAFAGE,CUSTOM_VERTEX_MAIN_END:'vGa=gauge;vPo=post;vWi=vec4(wire.xy,finalWorld[3].xz);vLv=wire.zw;',CUSTOM_VERTEX_UPDATE_WORLDPOS:`vBare=0.;{vec2 leafUv=vec2(uvUpdated.x*.5,uvUpdated.y);
#ifdef VERTEXCOLOR
      // sprays go over to the tree's next look one at a time, and a tree that goes bare loses most of them
      {vec2 cq=floor(uvUpdated*4.);float ce=cq.y*4.+cq.x;vec4 A,B,K;float on=1.;if(ce==6.){A=lfA0;B=lfB0;K=lfK0;}else if(ce==7.){A=lfA1;B=lfB1;K=lfK1;}else if(ce==8.){A=lfA2;B=lfB2;K=lfK2;}else if(ce==9.){A=lfA3;B=lfB3;K=lfK3;}else if(ce==15.){A=lfA4;B=lfB4;K=lfK4;}else on=0.;
       if(on>.5){LEAFAGE(finalWorld[3].xz)float ka=pick(K,lc),kb=pick(K,ln),bw=(ka==K.w?1.-lf:0.)+(kb==K.w?lf:0.);float n=fract(color.a*7.31+lh*3.7)<lf?kb:ka;vBare=step(abs(n-K.w),.1);
        if(color.a<.99&&color.a>1.-.45*bw)worldPos.xyz=finalWorld[3].xyz;leafUv=vec2((mod(n,8.)+uvUpdated.x*4.-cq.x)/8.,(floor(n/8.)+uvUpdated.y*4.-cq.y)/4.);}}
#endif
      vec3 root=finalWorld[3].xyz;float hh=max(0.,worldPos.y-root.y);float leaf=max(step(uvUpdated.y,.749),step(.5,uvUpdated.x));
      worldPos.xyz+=sfSway(root,hh,sfQ.x)*sfQ.z;float q=sfQ.x*3.4+dot(worldPos.xyz,vec3(1.3,1.7,1.1));worldPos.xyz+=leaf*sfQ.z*vec3(sin(q),sin(q*1.27+1.),cos(q*.91))*.035*min(1.,hh);
      vec3 bv=worldPos.xyz-sfBlast.xyz;float up=bv.y;float side=length(bv.xz);float reach=length(worldPos.xz-root.xz);
      if(sfBlast.w>.001&&up>-2.5&&up<17.&&side<8.5){float k=sfBlast.w*smoothstep(8.5,1.2,side)*smoothstep(-2.5,1.,up)*(1.-smoothstep(6.,17.,up))*smoothstep(.5,3.2,reach);
        worldPos.y+=k*(2.6+.45*sin(sfQ.x*17.+worldPos.x*2.)*leaf);worldPos.xz+=bv.xz/max(side,.6)*k*.55+leaf*k*.16*vec2(sin(sfQ.x*23.+q),cos(sfQ.x*19.+q));}uvUpdated=leafUv;}`};
    if(type!=='fragment')return null;
    return{CUSTOM_FRAGMENT_DEFINITIONS:`varying vec4 vPo;varying vec4 vGa;varying vec4 vWi;varying vec2 vLv;varying float vBare;uniform sampler2D sfD;float sfDapple(vec3 p){vec2 g=p.xz-sfSun.xz/min(sfSun.y,-.2)*p.y;vec2 w=vec2(sin(sfQ.x*.7),cos(sfQ.x*.55))*.012;return clamp(texture2D(sfD,g/17.+w).b*.75+texture2D(sfD,g.yx/7.3-w*1.7).b*.55,0.,1.);}`,
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`if(baseColor.a<.4)discard;{float o4=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(vGa.w!=0.){float dn=distance(vWi.zw,sfNear.xy),bw=sfNear.z*.07;if(o4<clamp((dn-sfNear.z+26.)/22.,0.,1.)||(vLv.y>0.&&o4<clamp((dn-vLv.y+bw)/bw,0.,1.))||(vLv.x>0.&&o4>=clamp((dn-vLv.x+bw)/bw,0.,1.)))discard;}else if(o4<clamp((distance(vWi.zw,vEyePosition.xz)-sfNear.w+70.)/62.,0.,1.))discard;
       vec2 gd=vPositionW.xz-vGa.xy;float gs=gd.x*cos(vGa.z)-gd.y*sin(vGa.z),gl=abs(gs),gy=vPositionW.y-vGa.w,rag=texture2D(sfD,vPositionW.xz*.23+vPositionW.y*.31).a;
       if(vPo.w>0.&&vPositionW.y>vPo.z-1.){float pd=distance(vPositionW.xz,vPo.xy),ph=vPositionW.y-vPo.z-vPo.w-rag*.6;if((ph<0.&&pd<1.55+rag*.7)||(ph<2.4&&pd<7.&&dot(vPositionW.xz-vPo.xy,vWi.zw-vPo.xy)<0.))discard;} // trimmed clear of a street lamp
       vec2 rd=vWi.zw-vGa.xy;float rs=rd.x*cos(vGa.z)-rd.y*sin(vGa.z);
       // whatever a cut would leave hanging on the far side of it, away from the trunk, goes too
       if(vGa.w>-999.&&gy<5.3+rag*.6&&gy>-3.&&(gl<2.45+rag*.7||(gl<12.&&gs*rs<0.)))discard;
       if(vGa.w>-999.&&vWi.x!=0.){float sg=sign(vWi.x),wl=gs*sg,wr=rs*sg,aw=abs(vWi.x),wy=vPositionW.y-vWi.y;if(wy>-1.5-rag*.6&&(wr>aw?wl<aw+1.9+rag*.8:wl>.8-rag*.5))discard;}
       if(sfQ.w>0.){vec2 c4=floor(mod(gl_FragCoord.xy,4.));if(length(vPositionW-vEyePosition.xyz)<sfQ.w*(.55+.45*mod(c4.x*5.+c4.y*7.+c4.x*c4.y*3.,16.)/16.))discard;}
       vec3 lum=vec3(.35,.45,.2);vec2 uvq=vMainUV1;float bark=step(.7501,uvq.y)*step(uvq.x,.25);float px=1./2048.;float cd=length(vPositionW-vEyePosition.xyz);
       
#ifndef SFLITE
vec3 p1=dFdx(vPositionW),p2=dFdy(vPositionW);vec2 u1=dFdx(uvq),u2=dFdy(uvq);if(cd<mix(28.,80.,bark)){float l0=dot(textureGrad(diffuseSampler,uvq,u1,u2).rgb,lum),lx=dot(textureGrad(diffuseSampler,uvq+vec2(px*.75,0.),u1,u2).rgb,lum)-l0,ly=dot(textureGrad(diffuseSampler,uvq+vec2(0.,px*1.5),u1,u2).rgb,lum)-l0;vec3 c1=cross(p2,normalW),c2=cross(normalW,p1);vec3 T=c1*u1.x+c2*u2.x,B=c1*u1.y+c2*u2.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));
       normalW=normalize(normalW-(T*lx+B*ly)*m*mix(.9,mix(3.2,.5,step(.125,uvq.x)),bark)*clamp(4.-4.*cd/mix(28.,80.,bark)	,0.,1.));}
#endif
       float dd=sfDapple(vPositionW);baseColor.rgb*=mix(1.,.68+.72*dd,.75*sfQ.y);
       vec3 vd=normalize(vPositionW-vEyePosition.xyz);float glow=pow(max(0.,dot(vd,-sfSun)),5.)*(1.-bark)*sfQ.y;glow*=1.-step(.5,vBare);baseColor.rgb*=1.+glow*vec3(1.5,1.6,.7);}`}}}

const SKYFOG=`uniform vec3 fogC;uniform float fogK;uniform vec3 eye;uniform vec3 sunD;uniform vec3 day;uniform float t;`;
Object.assign(BABYLON.Effect.ShadersStore,{
creekVertexShader:`precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 color;uniform mat4 viewProjection;varying vec3 vP;varying vec2 vU;varying vec4 vC;varying float vD;
void main(){vP=position;vU=uv;vC=color;vec4 q=viewProjection*vec4(position,1.);vD=q.w;gl_Position=q;}`,
creekFragmentShader:`precision highp float;varying vec3 vP;varying vec2 vU;varying vec4 vC;varying float vD;uniform sampler2D rip;uniform sampler2D dap;${SKYFOG}
void main(){float fast=vC.r,shade=vC.g;vec2 a=vec2(vU.x*.21,(vU.y-t*1.15)*.13),b=vec2(vU.x*.37+.3,(vU.y-t*1.9)*.24),c=vec2(vU.x*.11-t*.01,(vU.y-t*.75)*.06);
 vec4 n1=texture2D(rip,a),n2=texture2D(rip,b),n3=texture2D(rip,c);float near=clamp(1.-vD/260.,0.,1.);vec2 s=((n1.rg-.502)*.9+(n2.rg-.502)*.7+(n3.rg-.502)*.6)*(.35+fast*1.3)*(.25+.75*near);
 vec3 n=normalize(vec3(s.x,1.,s.y)),v=normalize(eye-vP);float fr=.03+.97*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);
 float gap=smoothstep(.0,1.,texture2D(dap,vP.xz/31.+n.xz*.6).b*.6+texture2D(dap,vP.zx/17.-n.zx*.5).b*.4)*.6;vec3 sky=mix(vec3(.55,.68,.76),vec3(.86,.92,.94),clamp(1.-r.y,0.,1.));vec3 wood=mix(vec3(.07,.12,.06),vec3(.16,.22,.1),n3.b);vec3 refl=mix(mix(wood,sky,.45),mix(wood,sky,gap*.55),shade);
 float mid=1.-abs(vC.b*2.-1.);vec3 bed=mix(vec3(.36,.33,.23),vec3(.07,.13,.105),smoothstep(.2,.85,mid));bed*=.72+n1.b*.55;
 vec3 col=mix(bed*(.55+.6*(1.-shade*.5)),refl,clamp(fr*1.1+.04,0.,.85));col+=vec3(1.,.93,.78)*pow(max(dot(r,-sunD),0.),140.)*1.5*mix(1.,gap,shade);
 float foam=smoothstep(.9-fast*.07,1.05-fast*.05,n2.a*.55+n1.a*.5)*(.35+.65*smoothstep(.4,.9,n3.a))*smoothstep(.12,.5,fast)*(.35+.65*near);float lip=smoothstep(.62,.30,mid)*smoothstep(.8,.97,n1.a)*.22*near;col=mix(col,vec3(.86,.9,.88)*(1.-shade*.25),clamp(foam*.8+lip,0.,.85));col*=day;
 float al=clamp(mix(.62,.9,smoothstep(.2,.8,mid))+fr*.4+foam*.4,0.,1.);float f=clamp(exp(-vD*vD*fogK*fogK),0.,1.);gl_FragColor=vec4(mix(fogC,col,f),al*vC.a);}`,
seaVertexShader:`precision highp float;attribute vec3 position;uniform mat4 world;uniform mat4 viewProjection;varying vec3 vP;varying float vD;void main(){vec4 p=world*vec4(position,1.);vP=p.xyz;vec4 q=viewProjection*p;vD=q.w;gl_Position=q;}`,
seaFragmentShader:`precision highp float;varying vec3 vP;varying float vD;uniform sampler2D rip;${SKYFOG}
void main(){float near=clamp(1.-vD/900.,0.,1.);vec2 p=vP.xz;vec4 a=texture2D(rip,p*.031+vec2(t*.012,t*.02)),b=texture2D(rip,p*.011-vec2(t*.006,-t*.011)),c=texture2D(rip,p*.0031+vec2(t*.002));vec2 s=((a.rg-.502)*near+(b.rg-.502)*.8+(c.rg-.502)*.7)*.55;vec3 n=normalize(vec3(s.x,1.,s.y)),v=normalize(eye-vP);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);
 vec3 sky=mix(vec3(.74,.85,.9),vec3(.35,.58,.76),clamp(r.y*1.6,0.,1.));vec3 col=mix(mix(vec3(.05,.23,.3),vec3(.09,.36,.4),b.b),sky,clamp(fr,0.,.9));col+=vec3(1.,.93,.78)*pow(max(dot(r,-sunD),0.),120.)*.9;col=mix(col,vec3(.9,.94,.93),smoothstep(.8,.97,a.a*.5+b.a*.5)*.35*near);float f=clamp(exp(-vD*vD*fogK*fogK),0.,1.);gl_FragColor=vec4(mix(fogC,col*day,f),1.);}`,
shaftVertexShader:`precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;uniform mat4 viewProjection;${SKYFOG}varying vec2 vU;varying float vA;varying float vS;
void main(){vec3 g=world0.xyz;vec3 ax=-sunD;vec3 m=g+ax*world1.x*.5;vec3 v=normalize(eye-m);vec3 r=normalize(cross(ax,v));vec3 p=g+ax*uv.y*world1.x+r*(uv.x-.5)*world0.w;vec4 q=viewProjection*vec4(p,1.);
 float d=distance(eye,m),across=1.-abs(dot(ax,v));float look=max(0.,dot(-v,ax));vA=smoothstep(4.,13.,distance(eye,p))*(1.-smoothstep(110.,190.,d))*smoothstep(.0,.25,across)*(.55+1.5*look*look);vS=world1.y;vU=uv;gl_Position=q;}`,
shaftFragmentShader:`precision highp float;varying vec2 vU;varying float vA;varying float vS;uniform sampler2D dap;${SKYFOG}
void main(){float x=vU.x*2.-1.;float a=exp(-x*x*4.5)*(1.-x*x)*smoothstep(0.,.22,vU.y)*(1.-smoothstep(.55,1.,vU.y));float s=.45+.75*texture2D(dap,vec2(vU.x*.55+vS*7.1+t*.004,vS*3.3+t*.006)).b;float m=.82+.18*sin(t*.4+vS*40.);
 gl_FragColor=vec4(vec3(1.,.9,.66)*a*s*m*vA*day*.21,1.);}`});

// The creek: flowing water, boulders and shafts of light in the deep shade
class Creek{
  constructor(w){this.w=w;this.sc=w.sc;this.mats=[];const T=w.tiles;
    const mk=(name,o,s)=>{const m=new BABYLON.ShaderMaterial(name,this.sc,name,{attributes:['position','uv',...(name==='creek'?['color']:[])],uniforms:['viewProjection','fogC','fogK','eye','sunD','day','t'],samplers:s,needAlphaBlending:true,...o});this.mats.push(m);return m};
    this.water=mk('creek',{},['rip','dap']);this.water.setTexture('rip',T.ripple);this.water.setTexture('dap',T.dapple);this.water.backFaceCulling=false;
    this.shaft=mk('shaft',{},['dap']);this.shaft.setTexture('dap',T.dapple);this.shaft.backFaceCulling=false;this.shaft.alphaMode=BABYLON.Constants.ALPHA_ONEONE;this.shaft.disableDepthWrite=true;
    const pond=w.town_.pond(),still=w.town_.still;if(w.part.loop){for(const c of w.streams)this.flow(c);for(const[x,z,y,rx,rz]of w.d.lakes||[]){const o=[];for(let i=-20;i<=20;i++){const e=i/20;o.push([x,y,z+e*rz*1.08,Math.max(.05,rx*1.1*Math.sqrt(1-e*e*.985)/7.6)])}this.flow(o)}w.vernal.fill(this)}else this.flow(still?w.d.creek.map(c=>still.has(c)?[c[0],c[1]-1.6,c[2],c[3]]:c):w.d.creek,1);for(const r of w.town_.rills)this.flow(r,.24);this.flow(pond);{const q=w.town_.d.pool;if(q){const o=[];for(let i=-12;i<=12;i++)o.push([q[0],q[2]-.45,q[1]+i,Math.max(.05,Math.sqrt(148-i*i)/7.6)]);this.flow(o)}}}
  flow(c){const n=c.length,S=50;if(n<2)return;if(c[n-1][1]>c[0][1])c=[...c].reverse(); // the maps list some creeks from the mouth up; water runs down
    let v=0;const run=[0];for(let i=1;i<n;i++)run.push(v+=Math.hypot(c[i][0]-c[i-1][0],c[i][2]-c[i-1][2]));
    const row=i=>{const a=c[Math.max(0,i-1)],b=c[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,lo=c[Math.max(0,i-4)],hi=c[Math.min(n-1,i+4)];return{nx,nz,fast:clamp((lo[1]-hi[1])/48*22+noise(i/7,4)*.75-.35,0,1),sh:SHADY[this.w.flora.type(c[i][0],c[i][2])[0]]?1:.3}};
    for(let a=0;a<n-1;a+=S){const e=Math.min(n-1,a+S),P=[],U=[],C=[],I=[];for(let i=a;i<=e;i++){const r=row(i);for(let k=0;k<5;k++){const o=(k/4*2-1)*7.6*(c[i][3]||1);P.push(c[i][0]+r.nx*o,c[i][1],c[i][2]+r.nz*o);U.push(o,run[i]);C.push(r.fast,r.sh,k/4,1);if(i>a&&k){const q=(i-a)*5+k;I.push(q-6,q-5,q,q-6,q,q-1)}}}
      const m=new BABYLON.Mesh('creek',this.sc),d=new BABYLON.VertexData();if(World.lone()){m.of=this.w;for(let i=a;i<=e;i++)if((c[i][3]||1)>1.8)m.wide=true}d.positions=P;d.uvs=U;d.colors=C;d.indices=I;d.applyToMesh(m);m.material=this.water;m.isPickable=false;m.freezeWorldMatrix();m.alphaIndex=1}}
  rocks(){const w=this.w,R=rng(77),mat=w.mat('boulder');new Surface(mat,{a:w.tiles.rock,d:w.tiles.dapple,size:1.7,bump:2.6,shade:1,dapple:.5});
    const shape=q=>{const m=BABYLON.MeshBuilder.CreateIcoSphere('rock',{radius:1,subdivisions:q===3?2:3,flat:false,updatable:true},this.sc),p=m.getVerticesData('position'),N=m.getVerticesData('normal'),C=[];
      for(let i=0;i<p.length;i+=3){const[x,y,z]=[p[i],p[i+1],p[i+2]],f=.72+.42*noise(x*1.3+q*9+5,y*1.3+z*.9+5)+.2*noise(x*3+z*2+20,y*3+q*5+20),cut=Math.min(1,.86/Math.max(.2,Math.abs(x*.6+y*.5+z*.62)));p[i]*=f*1.15*cut;p[i+1]*=f*.72*cut;p[i+2]*=f*cut;const l=clamp(.62+p[i+1]*.6,.42,1.05);C.push(l,l,l*.97,1)}
      BABYLON.VertexData.ComputeNormals(p,m.getIndices(),N);m.setVerticesData('position',p);m.setVerticesData('normal',N);m.setVerticesData('color',C);m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;m.setEnabled(false);return m};
    const kinds=[0,1,2,3].map(shape),by=new Map(),put=(x,y,z,s,far)=>{(this.stones??=[]).push([x,z,s]);const k=(x/200|0)+','+(z/200|0);let G=by.get(k);if(!G)by.set(k,G={x:(x/200|0)*200+100,z:(z/200|0)*200+100,B:kinds.map(()=>({M:[],C:[]}))});const b=G.B[s<.3?3:R()*3|0],g=.72+R()*.42,t=mix(hex('#8b887d'),hex('#7b7464'),R());
      b.M.push(...BABYLON.Matrix.Compose(V(s*(.8+R()*.5),s*(.7+R()*.5),s*(.8+R()*.5)),BABYLON.Quaternion.FromEulerAngles((R()-.5)*.5,R()*6.28,(R()-.5)*.5),V(x,y,z)).asArray());b.C.push(t[0]*g,t[1]*g,t[2]*g,1)};
    let n=0;for(const c of[...w.streams,...w.town_.rills])for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i],wf=a[3]||1,l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,m=wf<.5?1+(noise(i/6,8)*3|0):wf>1.5?w.part.loop?(noise(i/14,8)>.62?2:0):noise(i/14,8)>.5?6:2:w.part.loop?noise(i/9,8)>.6?2:0:3+(noise(i/6,8)*7|0);
      for(let k=0;k<m;k++){const t=R(),q=R(),o=(R()<.5?-1:1)*(q<.3?R()*3:3+R()*4.2)*wf,s=(wf<.5?.55:1)*(q<.3?.22+R()*.5:R()<.1?.7+R()*.75:.16+R()*R()*.75),x=a[0]+(b[0]-a[0])*t+nx*o,z=a[2]+(b[2]-a[2])*t+nz*o;if(w.s2(w.td,x,z)<4.5)continue;const y=w.h(x,z);put(x,Math.abs(o)<3*wf?Math.max(y+s*.1,a[1]-s*.35):y+s*.12,z,s);n++}}
    // a few outcrops above the line where the hillside is steep
    for(let s=60;s<w.line.len;s+=7){if(w.inT(s,8)||R()<.45)continue;const o=(R()<.5?-1:1)*(4.6+R()*16),p=w.line.off(s,o),y=w.h(p[0],p[2]),sl=Math.hypot(w.h(p[0]+3,p[2])-w.h(p[0]-3,p[2]),w.h(p[0],p[2]+3)-w.h(p[0],p[2]-3))/6;if(sl<.45||w.atDepot(p[0],p[2]))continue;put(p[0],y,p[2],.3+R()*R()*1.5)}
    this.groups=[];for(const G of by.values())G.B.forEach((b,i)=>{if(!b.M.length)return;const m=kinds[i].clone('rocks');m.makeGeometryUnique();m.setEnabled(true);w.inst(m,b.M,b.C);this.groups.push({m,x:G.x,z:G.z,r:i===3?330:620})});this.count=n}
  ocean(){const m=this.seaM=new BABYLON.ShaderMaterial('sea',this.sc,'sea',{attributes:['position'],uniforms:['world','viewProjection','fogC','fogK','eye','sunD','day','t'],samplers:['rip']});m.setTexture('rip',this.w.tiles.ripple);m.backFaceCulling=false;this.mats.push(m);return m}
  shafts(){const w=this.w,R=rng(55),L=w.line,by=new Map();let n=0;const len=w.part.pines?1e9:18; // open pine woods by the sea: no beams
    for(let s=40;s<L.len;s+=3.4){if(w.inT(s,12))continue;const o=(R()<.5?-1:1)*(1+R()*R()*24),p=L.off(s+R()*3,o),t=w.flora.type(p[0],p[2])[0];if(!SHADY[t]||w.town(p[0],p[2])<.95||noise(s/38,3)<.42)continue;const k=s/200|0;let G=by.get(k);if(!G)by.set(k,G={s:k*200+100,M:[]});
      const l=len+R()*9,wd=.7+R()*R()*2.6;for(let j=0;j<2+(R()*2|0);j++)G.M.push(p[0]+(R()-.5)*4,w.h(p[0],p[2])-.4,p[2]+(R()-.5)*4,wd*(.5+R()*.7),l,R(),0,0,0,0,0,0,0,0,0,0),n++}
    for(const G of by.values()){const p=L.at(G.s),m=new BABYLON.Mesh('shafts',this.sc),d=new BABYLON.VertexData();d.positions=[0,0,0,1,0,0,1,1,0,0,1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=this.shaft;m.isPickable=false;m.thinInstanceSetBuffer('matrix',new Float32Array(G.M),16,true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(p.x-160,p.y-60,p.z-160),V(p.x+160,p.y+90,p.z+160)));m.alphaIndex=5;this.groups.push({ray:1,m,x:p.x,z:p.z,r:320})}this.shaftCount=n}
  update(p){for(const g of this.groups){const on=(!g.ray||this.rays!==false)&&Math.hypot(g.x-p.x,g.z-p.z)<g.r*(g.ray?1:SURF.reach);if(g.on!==on){g.on=on;g.m.setEnabled(on)}}}
  light(cam,sun,fog,k){for(const m of this.mats){m.setVector3('eye',cam.position);m.setVector3('sunD',sun.direction);m.setColor3('fogC',fog);m.setFloat('fogK',k);m.setColor3('day',SURF.lit||BABYLON.Color3.White());m.setFloat('t',SURF.t)}}
}
SL.fn(Creek.prototype.rocks,function*(){const w=this.w,R=rng(77),mat=w.mat('boulder');new Surface(mat,{a:w.tiles.rock,d:w.tiles.dapple,size:1.7,bump:2.6,shade:1,dapple:.5});
    const shape=q=>{const m=BABYLON.MeshBuilder.CreateIcoSphere('rock',{radius:1,subdivisions:q===3?2:3,flat:false,updatable:true},this.sc),p=m.getVerticesData('position'),N=m.getVerticesData('normal'),C=[];
      for(let i=0;i<p.length;i+=3){const[x,y,z]=[p[i],p[i+1],p[i+2]],f=.72+.42*noise(x*1.3+q*9+5,y*1.3+z*.9+5)+.2*noise(x*3+z*2+20,y*3+q*5+20),cut=Math.min(1,.86/Math.max(.2,Math.abs(x*.6+y*.5+z*.62)));p[i]*=f*1.15*cut;p[i+1]*=f*.72*cut;p[i+2]*=f*cut;const l=clamp(.62+p[i+1]*.6,.42,1.05);C.push(l,l,l*.97,1)}
      BABYLON.VertexData.ComputeNormals(p,m.getIndices(),N);m.setVerticesData('position',p);m.setVerticesData('normal',N);m.setVerticesData('color',C);m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;m.setEnabled(false);return m};
    const kinds=[0,1,2,3].map(shape),by=new Map(),put=(x,y,z,s,far)=>{(this.stones??=[]).push([x,z,s]);const k=(x/200|0)+','+(z/200|0);let G=by.get(k);if(!G)by.set(k,G={x:(x/200|0)*200+100,z:(z/200|0)*200+100,B:kinds.map(()=>({M:[],C:[]}))});const b=G.B[s<.3?3:R()*3|0],g=.72+R()*.42,t=mix(hex('#8b887d'),hex('#7b7464'),R());
      b.M.push(...BABYLON.Matrix.Compose(V(s*(.8+R()*.5),s*(.7+R()*.5),s*(.8+R()*.5)),BABYLON.Quaternion.FromEulerAngles((R()-.5)*.5,R()*6.28,(R()-.5)*.5),V(x,y,z)).asArray());b.C.push(t[0]*g,t[1]*g,t[2]*g,1)};
    let n=0;for(const c of[...w.streams,...w.town_.rills]){if(SL.due())yield;for(let i=1;i<c.length;i++){if(SL.due())yield;{const a=c[i-1],b=c[i],wf=a[3]||1,l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,m=wf<.5?1+(noise(i/6,8)*3|0):wf>1.5?w.part.loop?(noise(i/14,8)>.62?2:0):noise(i/14,8)>.5?6:2:w.part.loop?noise(i/9,8)>.6?2:0:3+(noise(i/6,8)*7|0);
      for(let k=0;k<m;k++){if(SL.due())yield;{const t=R(),q=R(),o=(R()<.5?-1:1)*(q<.3?R()*3:3+R()*4.2)*wf,s=(wf<.5?.55:1)*(q<.3?.22+R()*.5:R()<.1?.7+R()*.75:.16+R()*R()*.75),x=a[0]+(b[0]-a[0])*t+nx*o,z=a[2]+(b[2]-a[2])*t+nz*o;if(w.s2(w.td,x,z)<4.5)continue;const y=w.h(x,z);put(x,Math.abs(o)<3*wf?Math.max(y+s*.1,a[1]-s*.35):y+s*.12,z,s);n++}}}}}
    // a few outcrops above the line where the hillside is steep
    for(let s=60;s<w.line.len;s+=7){if(SL.due())yield;{if(w.inT(s,8)||R()<.45)continue;const o=(R()<.5?-1:1)*(4.6+R()*16),p=w.line.off(s,o),y=w.h(p[0],p[2]),sl=Math.hypot(w.h(p[0]+3,p[2])-w.h(p[0]-3,p[2]),w.h(p[0],p[2]+3)-w.h(p[0],p[2]-3))/6;if(sl<.45||w.atDepot(p[0],p[2]))continue;put(p[0],y,p[2],.3+R()*R()*1.5)}}
    this.groups=[];for(const G of by.values()){if(SL.due())yield;G.B.forEach((b,i)=>{if(!b.M.length)return;const m=kinds[i].clone('rocks');m.makeGeometryUnique();m.setEnabled(true);w.inst(m,b.M,b.C);this.groups.push({m,x:G.x,z:G.z,r:i===3?330:620})});}this.count=n});
SL.fn(Creek.prototype.shafts,function*(){const w=this.w,R=rng(55),L=w.line,by=new Map();let n=0;const len=w.part.pines?1e9:18; // open pine woods by the sea: no beams
    for(let s=40;s<L.len;s+=3.4){if(SL.due())yield;{if(w.inT(s,12))continue;const o=(R()<.5?-1:1)*(1+R()*R()*24),p=L.off(s+R()*3,o),t=w.flora.type(p[0],p[2])[0];if(!SHADY[t]||w.town(p[0],p[2])<.95||noise(s/38,3)<.42)continue;const k=s/200|0;let G=by.get(k);if(!G)by.set(k,G={s:k*200+100,M:[]});
      const l=len+R()*9,wd=.7+R()*R()*2.6;for(let j=0;j<2+(R()*2|0);j++){if(SL.due())yield;G.M.push(p[0]+(R()-.5)*4,w.h(p[0],p[2])-.4,p[2]+(R()-.5)*4,wd*(.5+R()*.7),l,R(),0,0,0,0,0,0,0,0,0,0),n++}}}
    for(const G of by.values()){if(SL.due())yield;{const p=L.at(G.s),m=new BABYLON.Mesh('shafts',this.sc),d=new BABYLON.VertexData();d.positions=[0,0,0,1,0,0,1,1,0,0,1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=this.shaft;m.isPickable=false;m.thinInstanceSetBuffer('matrix',new Float32Array(G.M),16,true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(p.x-160,p.y-60,p.z-160),V(p.x+160,p.y+90,p.z+160)));m.alphaIndex=5;this.groups.push({ray:1,m,x:p.x,z:p.z,r:320})}}this.shaftCount=n});
