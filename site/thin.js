// Fences without shimmer. Close by they are solid pickets, rails and wires. Further off, where a picket is
// thinner than a dot on the screen, each length of fence becomes one flat picture that the graphics card can
// blur smoothly, the way distant trees are pictures of trees.
'use strict';

// drops a fine-grained model past a distance, once its picture has faded in over it. No speckled fade: that shimmers when the camera moves
class ThinFade extends BABYLON.MaterialPluginBase{
  constructor(mat,a,b){super(mat,'ThinFade',220,{THINFADE:false});this.a=a;this.b=b;this._enable(true)}
  getClassName(){return'ThinFade'}
  isCompatible(){return true}
  prepareDefines(d){d.THINFADE=true}
  getUniforms(){return plainToo([{name:'thF',size:2,type:'vec2'}])}
  bindForSubMesh(u){u.updateFloat2('thF',this.a,this.b)}
  getCustomCode(type){return type==='fragment'?{CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`{if(length(vPositionW-vEyePosition.xyz)>thF.y)discard;}`}:null}
}

BABYLON.Effect.ShadersStore.thinVertexShader=`precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;attribute vec4 world2;attribute vec4 world3;
uniform mat4 viewProjection;uniform vec3 eye;varying vec2 vU;varying vec3 vC;varying vec3 vN;varying float vD;varying float vR;
void main(){vec3 p=world0.xyz*position.x+world1.xyz*position.y+world2.xyz*position.z+world3.xyz;vC=vec3(world0.w,world1.w,world2.w);vec3 n=normalize(world2.xyz);vN=n*(dot(n,eye-p)<0.?-1.:1.);vU=uv;vR=distance(eye,p);p=mix(p,eye,min(.16/vR,.5));vec4 q=viewProjection*vec4(p,1.);vD=q.w;gl_Position=q;}`;
BABYLON.Effect.ShadersStore.thinFragmentShader=`precision highp float;varying vec2 vU;varying vec3 vC;varying vec3 vN;varying float vD;varying float vR;uniform sampler2D tex;uniform vec4 range;uniform vec3 sunD;uniform vec3 sunC;uniform vec3 skyC;uniform vec3 gndC;uniform vec3 fogC;uniform float fogK;
void main(){vec4 t=texture2D(tex,vU);float a=t.a*smoothstep(range.x,range.y,vR)*(1.-smoothstep(range.z,range.w,vR));if(a<.004)discard;vec3 l=min(mix(gndC,skyC,.5)+sunC*max(0.,dot(normalize(vN),-sunD)),vec3(1.));float f=clamp(exp(-vD*vD*fogK*fogK),0.,1.);gl_FragColor=vec4(mix(fogC,t.rgb*vC*l,f),a);}`;

// where each kind changes from model to picture, in metres
const THIN={picket:[9,15],rail:[12,20],field:[14,24]};
class Thin{
  constructor(w){this.w=w;this.q={};this.mats=[];this.near={}}
  // the solid material for a kind, which fades out where the picture has taken over
  solid(kind,mat){return this.near[kind]??=(new ThinFade(mat,...THIN[kind]),mat)}
  // boxes [x0,x1,y0,y1,colour] painted on a transparent panel w wide, from y0 to y1
  panel(kind,w,y0,y1,boxes,NX=512,NY=128){let t=(World.thinTex??={})[kind];if(!t){const A=new Float32Array(NX*NY),C=new Float32Array(NX*NY*3),mean=[0,0,0];let S=0;
    for(const[a,b,c,d,col]of boxes){const u0=(a/w+.5)*NX,u1=(b/w+.5)*NX,v0=(c-y0)/(y1-y0)*NY,v1=(d-y0)/(y1-y0)*NY;for(let j=Math.max(0,Math.floor(v0));j<Math.min(NY,v1);j++)for(let i=Math.floor(u0);i<u1;i++){const e=(Math.min(i+1,u1)-Math.max(i,u0))*(Math.min(j+1,v1)-Math.max(j,v0));if(e<=0)continue;const k=j*NX+((i%NX)+NX)%NX;A[k]=A[k]*(1-e)+e;for(let c=0;c<3;c++){C[k*3+c]=C[k*3+c]*(1-e)+col[c]*e;mean[c]+=col[c]*e}S+=e}}
    const out=new Uint8Array(NX*NY*4);for(let k=0;k<NX*NY;k++){for(let c=0;c<3;c++)out[k*4+c]=clamp((A[k]>.02?C[k*3+c]/A[k]:mean[c]/S)*255,0,255);out[k*4+3]=clamp(A[k]*255,0,255)}
    t=World.thinTex[kind]=BABYLON.RawTexture.CreateRGBATexture(out,NX,NY,this.w.sc,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.name='thin-'+kind;t.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE;t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=16}
    const m=new BABYLON.ShaderMaterial('thin-'+kind,this.w.sc,'thin',{attributes:['position','uv'],uniforms:['viewProjection','eye','range','sunD','sunC','skyC','gndC','fogC','fogK'],samplers:['tex'],needAlphaBlending:true});m.setTexture('tex',t);m.backFaceCulling=false;m.disableDepthWrite=true;const[a,b]=THIN[kind];m.setVector4('range',new BABYLON.Vector4(a,b-1,620,860));this.mats.push(m);
    this.q[kind]={w,y0,y1,m,cells:new Map()}}
  // one length of fence: the same placing (16 numbers) as its model
  add(kind,M,c=[1,1,1]){const q=this.q[kind],x=M[12],z=M[14],k=Math.floor(x/500)+','+Math.floor(z/500);let A=q.cells.get(k);if(!A)q.cells.set(k,A=[]);A.push(M[0],M[1],M[2],c[0],M[4],M[5],M[6],c[1],M[8],M[9],M[10],c[2],x,M[13],z,1)}
  build(){const w=this.w;this.count=0;for(const kind in this.q){const q=this.q[kind];for(const[k,A]of q.cells){const[a,b]=k.split(',').map(v=>(+v+.5)*500),m=new BABYLON.Mesh('thin-'+kind,w.sc),d=new BABYLON.VertexData(),h=q.w/2;d.positions=[-h,q.y0,0,h,q.y0,0,h,q.y1,0,-h,q.y1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=q.m;m.isPickable=false;m.alphaIndex=1;
      const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<A.length;i+=16)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],A[i+12+c]-4);hi[c]=Math.max(hi[c],A[i+12+c]+4)}m.thinInstanceSetBuffer('matrix',new Float32Array(A),16,true);m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(...lo),V(...hi)));w.town_.groups.push({m,x:a,z:b,r:1220,abs:1});this.count+=A.length/16}q.cells=null}}
  light(cam,sun,hemi,fog,k){const s=sun.intensity,h=hemi.intensity;for(const m of this.mats){m.setVector3('eye',cam.position);m.setVector3('sunD',sun.direction);m.setColor3('sunC',sun.diffuse.scale(s));m.setColor3('skyC',hemi.diffuse.scale(h));m.setColor3('gndC',hemi.groundColor.scale(h));m.setColor3('fogC',fog);m.setFloat('fogK',k)}}
}
SL.fn(Thin.prototype.build,function*(){const w=this.w;this.count=0;for(const kind in this.q){if(SL.due())yield;{const q=this.q[kind];for(const[k,A]of q.cells){if(SL.due())yield;{const[a,b]=k.split(',').map(v=>(+v+.5)*500),m=new BABYLON.Mesh('thin-'+kind,w.sc),d=new BABYLON.VertexData(),h=q.w/2;d.positions=[-h,q.y0,0,h,q.y0,0,h,q.y1,0,-h,q.y1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=q.m;m.isPickable=false;m.alphaIndex=1;
      const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<A.length;i+=16){if(SL.due())yield;for(let c=0;c<3;c++){if(SL.due())yield;{lo[c]=Math.min(lo[c],A[i+12+c]-4);hi[c]=Math.max(hi[c],A[i+12+c]+4)}}}m.thinInstanceSetBuffer('matrix',new Float32Array(A),16,true);m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(...lo),V(...hi)));w.town_.groups.push({m,x:a,z:b,r:1220,abs:1});this.count+=A.length/16}}q.cells=null}}});
