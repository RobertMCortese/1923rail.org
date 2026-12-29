// Pictures of far-off houses, barns, shops and yard things. Each model is photographed once from eight sides at two
// heights, together with which way every surface faces and which parts take the house's own paint, so that a picture
// can still be lit by the sun of the moment and painted any color.
'use strict';
const CARD={N:MEM.lite?1024:2048,el:[.14,.66]}; // sheet size; the two heights to look from, in radians
BABYLON.Effect.ShadersStore.cardInfoVertexShader=`precision highp float;attribute vec3 position;attribute vec3 normal;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;attribute vec4 world2;attribute vec4 world3;uniform mat4 viewProjection;varying vec3 vN;varying vec2 vU;void main(){vN=normal;vU=uv;gl_Position=viewProjection*vec4(world0.xyz*position.x+world1.xyz*position.y+world2.xyz*position.z+world3.xyz,1.);}`;
BABYLON.Effect.ShadersStore.cardInfoFragmentShader=`precision highp float;varying vec3 vN;varying vec2 vU;uniform vec2 mask;uniform sampler2D skin;void main(){vec3 n=normalize(vN);vec2 k=mask;if(mask.x>.5&&texture2D(skin,vU).b>.5)k=vec2(1.);gl_FragColor=vec4(n.xz*.5+.5,k);}`;
BABYLON.Effect.ShadersStore.cardVertexShader=`precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;attribute vec4 world2;attribute vec4 world3;
uniform mat4 viewProjection;uniform vec3 eye;uniform vec2 range;uniform vec4 cardA[32];uniform vec4 cardB[32];
varying vec2 vQ;varying vec2 vO1;varying vec2 vO2;varying float vMix;varying float vSz;varying vec3 vC;varying vec3 vR;varying float vD;varying float vF;varying vec2 vRy;varying vec2 vRt;
void main(){vRt=world0.xz;int k=int(world1.x+.5);vec4 A=cardA[k],B=cardB[k];float sc=world0.w;vec3 c=world0.xyz+vec3(0.,B.x*sc,0.);vec3 e=eye-c;float dist=length(e);vec3 D=e/dist;vF=dist;
 if(dist<range.x||dist>9000.){gl_Position=vec4(2.,2.,2.,1.);vQ=vO1=vO2=vRy=vec2(0.);vMix=vSz=vD=0.;vC=vR=vec3(0.);return;}
 float el=asin(clamp(D.y,-1.,1.));float hi=step(.36,el);float te=hi>.5?${CARD.el[1]}:${CARD.el[0]};
 float az=atan(D.x,D.z);float q=mod((az-world1.y)/6.2831853+2.,1.)*8.;float i0=floor(q+.5);float f=q+.5-i0; // f: 0..1 across this view
 float o=f<.5?-1.:1.;vMix=smoothstep(.40,.5,abs(f-.5))*.5;float i1=mod(i0+o+8.,8.);i0=mod(i0,8.);
 vec3 flatD=vec3(sin(az),0.,cos(az));vec3 T=flatD*cos(te)+vec3(0.,sin(te),0.);vec3 r=normalize(cross(vec3(0.,1.,0.),-T));vec3 u=cross(-T,r);
 vec3 p=c+(r*(uv.x-.5)+u*(uv.y-.5))*A.w*sc;float push=min(B.y*sc,dist*.5);p=mix(p,eye,push/dist);
 vQ=uv;vSz=A.z;vO1=A.xy+vec2((i0+hi*8.)*A.z,0.);vO2=A.xy+vec2((i1+hi*8.)*A.z,0.);vC=world2.rgb;vR=world3.rgb;vRy=vec2(cos(world1.y),sin(world1.y));vec4 P=viewProjection*vec4(p,1.);vD=P.w;gl_Position=P;}`;
BABYLON.Effect.ShadersStore.cardFragmentShader=`precision highp float;varying vec2 vQ;varying vec2 vO1;varying vec2 vO2;varying float vMix;varying float vSz;varying vec3 vC;varying vec3 vR;varying float vD;varying float vF;varying vec2 vRy;varying vec2 vRt;uniform vec2 room;${LITROOM}
uniform sampler2D tex;uniform sampler2D info;uniform vec3 sunD;uniform vec3 sunC;uniform vec3 skyC;uniform vec3 gndC;uniform vec3 fogC;uniform float fogK;uniform vec2 range;uniform vec2 gone;
vec4 get(sampler2D s,vec2 o,vec2 gx,vec2 gy){return textureGrad(s,(o+clamp(vQ,.012,.988)*vSz)/${CARD.N}.,gx,gy);}
void main(){vec2 gx=dFdx(vQ)*vSz/${CARD.N}.,gy=dFdy(vQ)*vSz/${CARD.N}.;float m=max(length(gx),length(gy))*${CARD.N}.,top=vSz/7.;if(m>top){gx*=top/m;gy*=top/m;}
 vec4 a=get(tex,vO1,gx,gy),n=get(info,vO1,gx,gy);if(vMix>.001){a=mix(a,get(tex,vO2,gx,gy),vMix);n=mix(n,get(info,vO2,gx,gy),vMix);}
 float cov=clamp((a.a-.42)/max(fwidth(a.a),.02)+.5,0.,1.)*clamp((vF-range.x)/(range.y-range.x),0.,1.)*(1.-clamp((vF-gone.x)/(gone.y-gone.x),0.,1.));
 if(cov<.05)discard;
 float k=1./max(a.a,.05);vec3 c=min(a.rgb*k,vec3(1.));n=clamp(n*k,0.,1.);c*=mix(vec3(1.),vC,n.b)*mix(vec3(1.),vR,n.a*(1.-n.b));float gl=min(n.a,n.b)*room.x*litHouse(vRt,room.y);
 vec2 h=n.rg*2.-1.;float y=sqrt(max(0.,1.-dot(h,h)));vec3 N=normalize(vec3(h.x*vRy.x+h.y*vRy.y,y,-h.x*vRy.y+h.y*vRy.x));
 vec3 l=min(mix(gndC,skyC,N.y*.5+.5)+sunC*max(0.,dot(N,-sunD)),vec3(1.));float f=clamp(exp(-vD*vD*fogK*fogK),0.,1.);gl_FragColor=vec4(mix(fogC,c*l+vec3(1.,.66,.3)*gl*.7,f),cov);}`;

class Cards{
  constructor(w){this.w=w;this.sc=w.sc;this.cells={house:new Map(),prop:new Map()};this.count=0;this.near={house:560,prop:240}}
  static ID={};
  // models: [name, kind, [walls, roof, trim]]; a yard thing has only trim, which is then painted with the first color
  async bake(models){const w=this.w,sc=this.sc;if(!World.cards){
      const N=CARD.N,rts=['cards','cardinfo'].map(n=>{const t=new BABYLON.RenderTargetTexture(n,N,sc,{generateMipMaps:true,type:BABYLON.Constants.TEXTURETYPE_UNSIGNED_BYTE,samplingMode:BABYLON.Texture.TRILINEAR_SAMPLINGMODE});t.clearColor=new BABYLON.Color4(0,0,0,0);t.anisotropicFilteringLevel=2;t.samples=4;return t});
      const cam=new BABYLON.FreeCamera('cardcam',V(0,-7000,-60),sc);cam.mode=BABYLON.Camera.ORTHOGRAPHIC_CAMERA;cam.orthoLeft=0;cam.orthoRight=16;cam.orthoBottom=0;cam.orthoTop=16;cam.minZ=.1;cam.maxZ=130;cam.rotation.set(0,0,0);
      const even=BABYLON.RawTexture.CreateRGBATexture(new Uint8Array([85,85,85,85]),1,1,sc,false,false),flat=(n,o)=>{const m=w.mat(n,{emissiveColor:new BABYLON.Color3(1,1,1),fogEnabled:false});if(o)new Facade(m,o);return m},P=w.skin;
      const mats=[flat('cardwall',{a:P.info,b:P.col,d:even,bump:0}),flat('cardroof',{roof:true,a:P.shingle,b:P.shingle,d:even,bump:0}),flat('cardtrim')],GL=[1,0],im=[[1,0],[0,1],[0,0],GL].map(v=>{const m=new BABYLON.ShaderMaterial('cardInfo',sc,'cardInfo',{attributes:['position','normal','uv'],uniforms:['viewProjection','mask'],samplers:['skin']});m.setTexture('skin',v===GL?even:P.info);m.setVector2('mask',new BABYLON.Vector2(...v));m.backFaceCulling=false;return m});
      const A=[],B=[],all=[[],[]],by=[[],[],[]],MX=BABYLON.Matrix;const PT=models.filter(m=>m[1]==='house').length+Math.ceil(models.filter(m=>m[1]!=='house').length/2)*.5>16?1/3:.5;let row=0,col=0,r2=0;
      for(const[name,kind,src]of models){const parts=src.map(g=>g&&Object.assign(new Geo(),{p:g.p.map((v,i)=>i%3===1?Math.max(v,-.35):v),n:g.n,c:g.c,i:g.i,t:g.t})),id=A.length/4;Cards.ID[name]=id;let R=0,y0=1e9,y1=-1e9;for(const g of parts)if(g)for(let i=0;i<g.p.length;i+=3){R=Math.max(R,Math.hypot(g.p[i],g.p[i+2]));if(g.p[i+1]>-.6||kind==='prop')y0=Math.min(y0,Math.max(-.6,g.p[i+1]));y1=Math.max(y1,g.p[i+1])}
        const h=y1-y0,hc=(y0+y1)/2,S=Math.max(2*R,...CARD.el.map(e=>h*Math.cos(e)+2*R*Math.sin(e)))*1.03,t=kind==='house'?1:PT,ox=kind==='house'?0:col*8,oy=kind==='house'?row:r2+row; // tile corner, in big tiles
        A.push(ox*N/16,oy*N/16,t*N/16,S);B.push(hc,R*1.02,0,0);const M=[];for(let e=0;e<2;e++)for(let a=0;a<8;a++){const k=t*.985/S;M.push(...MX.Translation(0,-hc,0).multiply(MX.RotationY(Math.PI-a*Math.PI/4)).multiply(MX.RotationX(-CARD.el[e])).multiply(MX.Scaling(k,k,k)).multiply(MX.Translation(ox+(a+e*8+.5)*t,-7000+oy+.5*t,0)).asArray())}
        parts.forEach((g,i)=>{if(!g||!g.p.length)return;for(let q=0;q<2;q++){const m=g.mesh('card',sc,q?im[kind==='prop'?3:i]:mats[kind==='prop'?2:i]);m.thinInstanceSetBuffer('matrix',new Float32Array(M),16,true);m.alwaysSelectAsActiveMesh=true;m.applyFog=false;all[q].push(m);if(!q)by[kind==='prop'?2:i].push(m)}});
        if(kind==='house'){row++;r2=0}else{col++;if(col>1){col=0;r2+=PT}}}
      if(row+r2+(col?PT:0)>16.01)console.error('Too many card pictures');
      // the drawing programs may still be building in the background, so look at each kind of picture until it is there
      const nap=t=>SL.wait(new Promise(r=>setTimeout(r,t))),shoot=async(rt,L,min)=>{rt.renderList=L;rt.activeCamera=cam;for(let n=0;n<400;n++){rt.render();const d=await SL.wait(rt.readPixels(0,3));let a=0;for(let i=0;i<d.length;i+=4)a+=d[i]+d[i+1]+d[i+2]>12?1:0;if(a/(d.length/4)>min)return a/(d.length/4);await nap(25)}console.error('The house pictures came out empty');return 0};
      for(const L of by)await shoot(rts[0],L,.004);this.painted=[await shoot(rts[0],all[0],.05),await shoot(rts[1],all[1],.05)];rts.forEach(t=>t.renderList=[]);all.flat().forEach(m=>m.dispose());for(const m of[...mats,...im])m.dispose(true,false);cam.dispose();World.cards={rts,A,B}}
    const C=World.cards,mk=n=>{const m=new BABYLON.ShaderMaterial('card-'+n,this.sc,'card',{attributes:['position','uv'],uniforms:['viewProjection','eye','cardA','cardB','range','sunD','sunC','skyC','gndC','fogC','fogK','gone','room'],samplers:['tex','info']});m.setVector2('gone',n==='house'?new BABYLON.Vector2(5200,7600):new BABYLON.Vector2(380,560));m.setTexture('tex',C.rts[0]);m.setTexture('info',C.rts[1]);const pad=a=>[...a,...Array(128-a.length).fill(0)];m.setArray4('cardA',pad(C.A));m.setArray4('cardB',pad(C.B));m.backFaceCulling=false;return m};this.mats={house:mk('house'),prop:mk('prop')}}
  // the solid versions fade out where the pictures take over
  solid(kind,mat){const f=new ThinFade(mat,1,2);(this.fades??=[]).push([kind,f]);return mat}
  add(kind,name,x,y,z,ry,c,rf=[1,1,1],s=1){const Q=kind==='house'?800:500,k=Math.floor(x/Q)+','+Math.floor(z/Q)+(name==='hay'?',hay':''),m=this.cells[kind];if(!m.has(k))m.set(k,[]);m.get(k).push([name,x,y,z,ry,c,rf,s])}
  build(){this.meshes=[];for(const kind in this.cells){const Q=kind==='house'?800:500;for(const[k,L]of this.cells[kind]){const A=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const[n,x,y,z,ry,c,rf,s]of L){A.push(x,y,z,s,Cards.ID[n],ry,0,0,...c,0,...rf,1);[x,y,z].forEach((v,i)=>{lo[i]=Math.min(lo[i],v-14);hi[i]=Math.max(hi[i],v+16)})}
      const m=new BABYLON.Mesh('card-'+kind,this.sc),d=new BABYLON.VertexData();d.positions=[0,0,0,1,0,0,1,1,0,0,1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=this.mats[kind];m.isPickable=false;const B=new Float32Array(A);m.thinInstanceSetBuffer('matrix',B,16,true);m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(...lo),V(...hi)));this.meshes.push([kind,m,B]);
      // smooth edges: how much of a dot the picture covers decides how many of its samples are filled
      const gl=this.sc.getEngine()._gl;m.onBeforeDrawObservable.add(()=>{gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false)});m.onAfterRenderObservable.add(()=>{gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true)});
      const hay=/hay/.test(k),[a,b]=k.split(',').slice(0,2).map(v=>(+v+.5)*Q),half=Q*.71+12;this.w.town_.groups.push({m,x:a,z:b,when:hay?YEAR.hay:0,far:()=>kind==='house'?7700+half:565+half});this.count+=L.length}}this.cells=null;this.fit()}
  // where models give way to pictures follows the slider for people, animals and houses
  fit(){const l=SURF.far??270,q=this.near={house:clamp(180+l*.15,220,330),prop:clamp(60+l*.05,75,115)};if(this.at===l||!this.meshes)return;this.at=l;for(const[k,f]of this.fades||[]){f.a=q[k];f.b=q[k]+(k==='house'?70:37)}for(const k in this.mats)this.mats[k].setVector2('range',new BABYLON.Vector2(q[k]-(k==='house'?8:3),q[k]+(k==='house'?52:31)))}
  light(cam,sun,hemi,fog,k){this.fit();const s=sun.intensity,h=hemi.intensity;for(const m of Object.values(this.mats)){m.setVector3('eye',cam.position);m.setVector3('sunD',sun.direction);m.setColor3('sunC',sun.diffuse.scale(s));m.setColor3('skyC',hemi.diffuse.scale(h));m.setColor3('gndC',hemi.groundColor.scale(h));m.setColor3('fogC',fog);m.setFloat('fogK',k);m.setVector2('room',new BABYLON.Vector2(SURF.glow||0,SURF.lamps??1))}}
}
SL.fn(Cards.prototype.build,function*(){this.meshes=[];for(const kind in this.cells){if(SL.due())yield;{const Q=kind==='house'?800:500;for(const[k,L]of this.cells[kind]){if(SL.due())yield;{const A=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const[n,x,y,z,ry,c,rf,s]of L){if(SL.due())yield;{A.push(x,y,z,s,Cards.ID[n],ry,0,0,...c,0,...rf,1);[x,y,z].forEach((v,i)=>{lo[i]=Math.min(lo[i],v-14);hi[i]=Math.max(hi[i],v+16)})}}
      const m=new BABYLON.Mesh('card-'+kind,this.sc),d=new BABYLON.VertexData();d.positions=[0,0,0,1,0,0,1,1,0,0,1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=this.mats[kind];m.isPickable=false;const B=new Float32Array(A);m.thinInstanceSetBuffer('matrix',B,16,true);m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(...lo),V(...hi)));this.meshes.push([kind,m,B]);
      // smooth edges: how much of a dot the picture covers decides how many of its samples are filled
      const gl=this.sc.getEngine()._gl;m.onBeforeDrawObservable.add(()=>{gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false)});m.onAfterRenderObservable.add(()=>{gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true)});
      const hay=/hay/.test(k),[a,b]=k.split(',').slice(0,2).map(v=>(+v+.5)*Q),half=Q*.71+12;this.w.town_.groups.push({m,x:a,z:b,when:hay?YEAR.hay:0,far:()=>kind==='house'?7700+half:565+half});this.count+=L.length}}}}this.cells=null;if(SL.due())yield;this.fit()});
