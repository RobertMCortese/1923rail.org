// The year in the valley: which trees are bare, in bloom, green or turning, which hills are green, what lies on the
// drying trays, and the leaves and petals that come down.
'use strict';
const YEAR={
  names:['Spring','Summer','Fall','Winter'],
  // what the day shows: [last day of the year it holds for, words]
  notes:[[50,'Bare orchards, oaks and maples among the evergreens. The hills are green after the winter rains, and vernal ponds lie in the low fields.'],[125,'Orchards in blossom, new leaves on the oaks and maples, and green hills with poppies and mustard. Vernal ponds shrink inside rings of flowers.'],[170,'The hills are turning from green to gold, and the hay is cut.'],[222,'Golden hills. Apricots are cut and laid out in the sun to dry.'],[265,'Golden hills. Prunes ripen on the trees and dry in the sun.'],[304,'Maples, oaks and orchards turn and drop their leaves. Apples are ripe around Watsonville, and the last prunes are drying.'],[334,'The last leaves come down, and the drying yards are empty.'],[366,'Bare orchards, oaks and maples among the evergreens. The first rains are turning the hills green again.']],
  note(d=SKY.day){return this.notes.find(n=>d<=n[0])[1]},
  // how green the grass is, how bright that green is, how many wildflowers, and how pale dry grass has gone
  // [day of the year, those four]; between two days it changes little by little
  grass:[[-31,.5,.84,0,.2],[10,.9,.86,.04,0],[60,1,1,.55,0],[87,1,1.05,1,0],[115,.9,1,.75,0],[140,.45,1,.2,0],[165,.08,1,0,0],[195,0,1,0,0],[255,0,.95,0,.12],[300,.06,.8,0,.35],[334,.5,.84,0,.2],[375,.9,.86,.04,0]],
  drying:[0,1,1,0],hay:[0,1,0,0],bloom:[1,0,0,0],swim:[0,1,0,0],fish:[1,1,1,0],
  // The trees that change, in the order of TURN: black oak, big-leaf maple, buckeye, alder and willow, fruit trees. For each of the four
  // changes (into leaf or blossom, to summer green, to fall color, to bare): the day the first tree starts, the day the last one is done, and
  // how many days one tree takes. Fruit trees blossom first and leaf out as the petals fall; buckeyes brown in July and are bare by October.
  leaf:[[[80,118,14],[112,150,16],[266,312,16],[294,342,18]],[[70,108,14],[105,140,15],[262,306,16],[288,332,18]],[[38,70,12],[185,226,16],[226,284,18],[300,312,6]],[[44,80,12],[84,120,15],[272,322,16],[304,354,18]],[[60,90,9],[84,112,12],[278,320,14],[300,346,16]]],
  ph(i,d=SKY.day){const A=[],B=[];for(const[a,b,n]of this.leaf[i]){A.push((d-a)/n);B.push((b-a-n)/n)}return[A,B]},
  // the same sum as the shaders do, for one tree: 0 bare, 1 spring, 2 summer, 3 fall color, 4 bare again
  tree(i,x,z){const f=v=>v-Math.floor(v),h=f(f(Math.floor(x*2)*.75487766)+f(Math.floor(z*2)*.56984029)),[A,B]=this.ph(i);return A.reduce((s,a,k)=>s+clamp(a-h*B[k],0,1),0)},
  // called whenever the date is set
  on(d){const G=this.grass;let i=0;while(i<G.length-2&&d>G[i+1][0])i++;const t=clamp((d-G[i][0])/(G[i+1][0]-G[i][0]),0,1);this.turf=[1,2,3,4].map(k=>G[i][k]+(G[i+1][k]-G[i][k])*t);
    const g=this.turf[0];this.blade=mix([1-.07*this.turf[3]/.35,1-.12*this.turf[3]/.35,1-.17*this.turf[3]/.35],SKY.season===3?[.47,.7,.4]:[.47,.8,.42],clamp(g*1.05,0,1));this.drying[1]=d>=170?1:0;this.drying[2]=d<=304?1:0}
};

SKY.set({});

// grass that dries gold in summer and greens after the rain; how grassy each spot is rides along in the vertex colors
class Turf extends BABYLON.MaterialPluginBase{
  constructor(mat){super(mat,'Turf',230,{TURF:false});this._enable(true)}
  getClassName(){return'Turf'}
  isCompatible(){return true}
  prepareDefines(d){d.TURF=true}
  getUniforms(){return plainToo([{name:'tfS',size:4,type:'vec4'}])}
  bindForSubMesh(u){u.updateFloat4('tfS',...YEAR.turf)}
  getCustomCode(type){return type==='fragment'?{CUSTOM_FRAGMENT_DEFINITIONS:'varying float vTf;',CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`{float tf=vTf;if(tf>.01){vec3 c0=max(vColor.rgb,vec3(.02));float L=dot(c0,vec3(.3,.5,.2));vec3 c1=mix(c0,L*vec3(.68,.90,.36)*tfS.y,clamp(tf*tfS.x,0.,1.));c1=mix(c1,c0*vec3(1.05,.99,.9),tf*tfS.w);
      if(tfS.z>.1){vec2 q=vPositionW.xz;float a=sin(q.x*.021+2.*sin(q.y*.017+1.))*sin(q.y*.019+1.7*sin(q.x*.013))+.35*sin(q.x*.11+q.y*.07)*sin(q.y*.13-q.x*.05),b=sin(q.x*.015-q.y*.011+3.)*sin(q.y*.023+2.2*sin(q.x*.009+2.))+.3*sin(q.x*.09-q.y*.12);c1=mix(c1,vec3(.93,.5,.07),smoothstep(.72,1.1,a)*.5*tf*tfS.z);c1=mix(c1,vec3(.86,.78,.1),smoothstep(.6,1.05,b)*.5*tf*tfS.z);}
      baseColor.rgb*=c1/c0;}}`}:{CUSTOM_VERTEX_DEFINITIONS:'varying float vTf;',CUSTOM_VERTEX_MAIN_END:`vTf=0.;
#ifdef VERTEXCOLOR
vTf=1.-color.a;
#endif
`}}
}

// Vernal ponds: shallow hollows in the valley grassland that hold the winter rain, ring themselves with flowers as they
// shrink in spring, and are dry pasture by summer. Which fields had them is a guess; the kind of ground is not.
class Vernal{
  constructor(w){this.w=w;this.P=[];this.water=[];if(!w.part.loop)return;const L=w.line,d=w.d,R=rng((w.part.base%9973|0)+17),c=d.cell;
    for(let s=350;s<L.len-350;s+=520+R()*620)for(let t=0;t<26;t++){const s0=s+(R()-.5)*380,k=R()<.5?1:-1,rx=9+R()*11,rz=8+R()*8,m=Math.max(rx,rz),l=m*1.35+12+R()*R()*60,p=L.off(s0,k*l),x=p[0],z=p[2];if(w.inT(s0,90)||x<60||z<60||x>w.X1-60||z>w.Z1-60)continue;
      const T=w.flora.type(x,z)[0],q=w.farm.crop(x,z);if(!(T===12?!q||q.use==='hay'||q.use==='pasture':T===0||T===15)||w.farm.urban(x,z)>.12||w.town(x,z)<.95||w.atDepot(x,z)||w.life?.at?.(x,z))continue;
      if(w.s2(w.cd,x,z)<m+22||w.s2(w.td,x,z)<Math.min(40,m*1.3+9)||this.P.some(o=>Math.hypot(o.x-x,o.z-z)<o.m+m+18)||w.ranch.yards.some(Y=>Math.hypot(Y.x-x,Y.z-z)<Math.max(Y.a,Y.b)*1.5+m+8))continue;
      let lo=1e9,hi=-1e9,ok=1;for(let i=0;i<12;i++)for(const e of[.6,1.15,1.6]){const X=x+Math.cos(i*.524)*rx*e,Z=z+Math.sin(i*.524)*rz*e,y=w.h(X,Z);if(e<1.5){lo=Math.min(lo,y);hi=Math.max(hi,y)}if(w.s2(w.rd,X,Z)<4||w.s2(w.td,X,Z)<8)ok=0}for(let i=0;i<10&&ok;i++){const c=w.farm.crop(x+Math.cos(i*.63)*rx*1.6,z+Math.sin(i*.63)*rz*1.6);if(c&&c.use!=='hay'&&c.use!=='pasture'||ORCH[c?.use])ok=0}if(!ok||hi-lo>.6||d.sea!=null&&lo<3)continue;
      const o={x,z,rx,rz,m,y:lo-.04,s:s0,f:R()*6.28};this.P.push(o);this.dig(o,lo);break}}
  e(o,x,z){const X=(x-o.x)/o.rx,Z=(z-o.z)/o.rz;return Math.hypot(X,Z)*(1+.1*Math.sin(Math.atan2(Z,X)*3+o.f))}
  at(x,z){let e=9;for(const o of this.P)if(Math.abs(x-o.x)<o.m*2.3&&Math.abs(z-o.z)<o.m*2.3)e=Math.min(e,this.e(o,x,z));return e}
  dig(o,lo){const w=this.w,d=w.d,c=d.cell,k=Math.ceil(o.m*1.9/c),a=Math.round(o.x/c),b=Math.round(o.z/c);for(let j=b-k;j<=b+k;j++)for(let i=a-k;i<=a+k;i++){if(i<0||j<0||i>=d.nx||j>=d.nz)continue;const e=this.e(o,i*c,j*c),q=j*d.nx+i;if(e<1.6){const t=clamp((e-1.14)/.46,0,1);w.H[q]=e<1.14?lo-.06-.34*(1-e*e/1.3):lo+(w.H[q]-lo)*t*t*(3-2*t);w.cd[q]=Math.min(w.cd[q],Math.max(0,(e-1)*o.m+5.5))}}}
  fill(creek){const w=this.w,R=rng(41);for(const o of this.P){const P=[],U=[],C=[],I=[],E=[0,.3,.6,.85,1,1.12],N=40;E.forEach((e,j)=>{for(let i=0;i<=N;i++){const a=i/N*6.28319,cx=Math.cos(a)*o.rx,cz=Math.sin(a)*o.rz,q=e/(1+.1*Math.sin(Math.atan2(cz/o.rz,cx/o.rx)*3+o.f));P.push(o.x+cx*q,o.y,o.z+cz*q);U.push(cx*q,cz*q);C.push(0,.25,.5-.42*e/1.12,clamp((1.12-e)/.24,0,1));if(i&&j){const k=j*(N+1)+i;I.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}}});
      const m=new BABYLON.Mesh('vernal',w.sc),d=new BABYLON.VertexData();d.positions=P;d.uvs=U;d.colors=C;d.indices=I;d.applyToMesh(m);m.material=creek.water;m.isPickable=false;m.freezeWorldMatrix();m.alphaIndex=1;this.water.push(m)}this.season()}
  // goldfields on the outside, meadowfoam and blue downingia nearer the water
  flowers(geo){const w=this.w,R=rng(43);for(const o of this.P){const M=[],C=[];for(let i=0;i<900&&M.length<16*420;i++){const a=R()*6.283,e0=1+R()*.42,x=o.x+Math.cos(a)*o.rx*e0,z=o.z+Math.sin(a)*o.rz*e0,e=this.e(o,x,z),y=w.h(x,z);if(y<o.y-.01||e>1.5||w.s2(w.rd,x,z)<1||w.s2(w.td,x,z)<4)continue;const q=e+(R()-.5)*.1,c=q>1.24?[1,.82,.1]:q>1.12?[.97,.96,.88]:[.5,.52,.93],k=.45+R()*.4,f=.88+R()*.2;M.push(...BABYLON.Matrix.Compose(V(k,k*.8,k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,y-.03,z)).asArray());C.push(c[0]*f,c[1]*f,c[2]*f,1)}
      if(M.length){const m=geo.mesh('wildflowers',w.sc,w.solid);w.inst(m,M,C);w.groups.push({s:o.s,r:420,ms:[m],u:1,when:YEAR.bloom})}}}
  season(){for(const m of this.water)m.isVisible=SKY.season===0||SKY.season===3}
  near(x,z){let d=1e9;for(const o of this.P)d=Math.min(d,Math.hypot(x-o.x,z-o.z)-o.m);return d}
}
SL.fn(Vernal.prototype.fill,function*(creek){const w=this.w,R=rng(41);for(const o of this.P){if(SL.due())yield;{const P=[],U=[],C=[],I=[],E=[0,.3,.6,.85,1,1.12],N=40;E.forEach((e,j)=>{for(let i=0;i<=N;i++){const a=i/N*6.28319,cx=Math.cos(a)*o.rx,cz=Math.sin(a)*o.rz,q=e/(1+.1*Math.sin(Math.atan2(cz/o.rz,cx/o.rx)*3+o.f));P.push(o.x+cx*q,o.y,o.z+cz*q);U.push(cx*q,cz*q);C.push(0,.25,.5-.42*e/1.12,clamp((1.12-e)/.24,0,1));if(i&&j){const k=j*(N+1)+i;I.push(k-N-2,k-N-1,k,k-N-2,k,k-1)}}});
      const m=new BABYLON.Mesh('vernal',w.sc),d=new BABYLON.VertexData();d.positions=P;d.uvs=U;d.colors=C;d.indices=I;d.applyToMesh(m);m.material=creek.water;m.isPickable=false;m.freezeWorldMatrix();m.alphaIndex=1;this.water.push(m)}}if(SL.due())yield;this.season()});
SL.fn(Vernal.prototype.flowers,function*(geo){const w=this.w,R=rng(43);for(const o of this.P){if(SL.due())yield;{const M=[],C=[];for(let i=0;i<900&&M.length<16*420;i++){if(SL.due())yield;{const a=R()*6.283,e0=1+R()*.42,x=o.x+Math.cos(a)*o.rx*e0,z=o.z+Math.sin(a)*o.rz*e0,e=this.e(o,x,z),y=w.h(x,z);if(y<o.y-.01||e>1.5||w.s2(w.rd,x,z)<1||w.s2(w.td,x,z)<4)continue;const q=e+(R()-.5)*.1,c=q>1.24?[1,.82,.1]:q>1.12?[.97,.96,.88]:[.5,.52,.93],k=.45+R()*.4,f=.88+R()*.2;M.push(...BABYLON.Matrix.Compose(V(k,k*.8,k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,y-.03,z)).asArray());C.push(c[0]*f,c[1]*f,c[2]*f,1)}}
      if(M.length){const m=geo.mesh('wildflowers',w.sc,w.solid);w.inst(m,M,C);w.groups.push({s:o.s,r:420,ms:[m],u:1,when:YEAR.bloom})}}}});

// leaves coming off the real crowns within about 100 feet of the camera in fall, petals in spring: each one flutters down,
// lies on the ground a while, and is swept up again when the train goes by
class Drift{
  constructor(sc){const t=new BABYLON.DynamicTexture('leaflet',64,sc,true),x=t.getContext();x.fillStyle='rgba(200,200,200,.02)';x.fillRect(0,0,64,64);x.fillStyle='#fff';x.beginPath();x.moveTo(32,2);x.quadraticCurveTo(62,28,32,56);x.quadraticCurveTo(2,28,32,2);x.fill();x.fillRect(30.5,54,3,10);x.strokeStyle='#b9b0a0';x.lineWidth=2;x.beginPath();x.moveTo(32,8);x.lineTo(32,56);for(const y of[22,32,42]){x.moveTo(32,y+6);x.lineTo(20,y-3);x.moveTo(32,y+6);x.lineTo(44,y-3)}x.stroke();t.update();t.hasAlpha=true;
    const m=this.m=new BABYLON.Mesh('leaflets',sc),d=new BABYLON.VertexData();d.positions=[-.5,.06,-.5,0,0,-.5,.5,.06,-.5,-.5,.06,.5,0,0,.5,.5,.06,.5];d.normals=[-.12,1,0,0,1,0,.12,1,0,-.12,1,0,0,1,0,.12,1,0];d.uvs=[0,0,.5,0,1,0,0,1,.5,1,1,1];d.colors=Array(24).fill(1);d.indices=[0,1,4,0,4,3,1,2,5,1,5,4];d.applyToMesh(m);
    const q=new BABYLON.StandardMaterial('leaflets',sc);q.specularColor=new BABYLON.Color3(0,0,0);q.backFaceCulling=false;q.twoSidedLighting=true;q.diffuseTexture=t;q.transparencyMode=1;q.useAlphaFromDiffuseTexture=true;q.alphaCutOff=.4;m.material=q;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;m.doNotSyncBoundingInfo=true;
    const N=this.N=2600;this.M=new Float32Array(N*16);this.C=new Float32Array(N*4).fill(1);this.L=Array.from({length:N},()=>({on:0}));m.thinInstanceSetBuffer('matrix',this.M,16,false);m.thinInstanceSetBuffer('color',this.C,4,false);m.thinInstanceCount=1;m.hasVertexAlpha=false;m.setEnabled(false);this.T=[];this.n=0;this.c=V(0,-1e4,0);this.v=V(0,0,0)}
  // one more leaf from a tree nearby; the first time round some are already part of the way down or on the ground
  shed(i,w,mid){const T=this.T,q=this.L[i];let r=T[Math.random()*T.length|0];for(let n=0;n<6&&Math.random()>r.wt;n++)r=T[Math.random()*T.length|0];const k=r.w*.44*Math.sqrt(Math.random()),a=Math.random()*6.283,U=Math.random;q.x=r.x+Math.cos(a)*k;q.z=r.z+Math.sin(a)*k;q.g=w.h(q.x,q.z)+.025;q.y=r.y+r.h*(.34+U()*.52);q.on=1;q.rest=0;q.vx=q.vy=q.vz=0;q.f=.55+U()*.6;q.ph=U()*6.28;q.w=1.7+U()*1.7;q.ry=U()*6.28;q.sp=(U()-.5)*3;q.sz=r.sz*(.7+U()*.6);
    if(mid){if(U()<.5){q.y=q.g;q.rest=2+U()*16}else q.y=q.g+(q.y-q.g)*U()}const c=r.c[U()<.5?0:1],e=r.c[2],f=U()*.6,b=.82+U()*.3,C=this.C;for(let j=0;j<3;j++)C[i*4+j]=Math.min(1,(c[j]+(e[j]-c[j])*f)*b);this.dirty=1}
  update(dt,w,cam,train){const d=SKY.day,m=this.m,U=Math.random;if(!(d>82&&d<114||d>225&&d<355)||!w.flora.near){if(m.isEnabled())m.setEnabled(false);this.world=null;this.air=0;return}
    if(this.world!==w||this.day!==d){this.world=w;this.day=d;this.n=0;for(const q of this.L)q.on=0}
    if(dt>0){const e=1-Math.exp(-dt*4);this.v.x+=((cam.x-this.c.x)/dt-this.v.x)*e;this.v.z+=((cam.z-this.c.z)/dt-this.v.z)*e;if(Math.hypot(cam.x-this.c.x,cam.z-this.c.z)>30)this.v.set(0,0,0)}this.c.copyFrom(cam);
    if((this.n-=dt)<=0){this.n=.3;const F=w.flora,T=this.T=[],px=cam.x+clamp(this.v.x*.8,-22,22),pz=cam.z+clamp(this.v.z*.8,-22,22),a=Math.floor(px/50),b=Math.floor(pz/50);this.px=px;this.pz=pz;
      for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const r of F.near.get(i*1000+j)||[]){const k=F.kinds[r[4]],sp=TURN.of[k.name];if(sp===undefined||Math.abs(r[1]-cam.y)>40)continue;const g=YEAR.tree(sp,r[0],r[2]),D=d>200?Drift.fall[k.name]:sp===4?Drift.petal:null;
        // most leaves fall while a tree is going bare, a few while its color is up, and petals as it leafs out
        const wt=!D?0:d<200?g>1&&g<2?1:g>.6&&g<=1?.15:0:sp===2?g>2&&g<3?.8:0:g>3&&g<4?1-.5*(g-3):g>2.5&&g<=3?.14:0;if(wt<=0)continue;const W=k.w*r[3];if(Math.hypot(r[0]-px,r[2]-pz)-W*.4<31)T.push({x:r[0],y:r[1],z:r[2],h:k.h*r[3]*r[6],w:W,sz:D[3],c:D,wt})}this.sum=T.reduce((a,t)=>a+t.wt,0)}
    const want=Math.min(this.N,Math.round((this.sum||0)*(d>200?300:110))),A=this.L,M=this.M,cars=train&&train.v>2?train.cars.map(c=>c.m.position):null,wx=.35+.3*Math.sin(SURF.t*.37),wz=.15+.25*Math.sin(SURF.t*.29+1),wash=train?train.v:0;let u=0;
    const L0=train?train.loco.m.rotation.y:0,hx=Math.sin(L0),hz=Math.cos(L0),D0=dt>.1?.1:dt;let births=Math.ceil(dt*900)+(dt?0:1500);
    for(let i=0;i<this.N;i++){const q=A[i];if(q.on&&Math.hypot(q.x-this.px,q.z-this.pz)>40)q.on=0;if(!q.on){if(i<want&&births-->0&&this.T.length)this.shed(i,w,1);else{this.hide(i);continue}}
      if(q.rest>0){q.rest-=D0;if(cars&&w.s2(w.td,q.x,q.z)<6)for(const c of cars)if(Math.abs(q.x-c.x)+Math.abs(q.z-c.z)<12){q.rest=0;const k=Math.min(1,wash/14);q.vx=hx*wash*.3*(.5+U())+(q.x-c.x)*.25*k;q.vz=hz*wash*.3*(.5+U())+(q.z-c.z)*.25*k;q.vy=(1.2+U()*2.4)*k;break}if(q.rest<=0&&!q.vy){if(i<want&&this.T.length)this.shed(i,w,0);else{q.on=0;this.hide(i);continue}}}
      else{q.ph+=q.w*D0;q.ry+=q.sp*D0;const sn=Math.sin(q.ph),co=Math.cos(q.ph),k=Math.exp(-D0*1.6);q.vx*=k;q.vy*=k;q.vz*=k;q.x+=(wx+q.vx+co*Math.cos(q.ry*.3)*1.05)*D0;q.z+=(wz+q.vz+co*Math.sin(q.ry*.3)*1.05)*D0;q.y+=(q.vy-q.f*(.55+.9*Math.abs(sn)))*D0;q.g=w.h(q.x,q.z)+.025;const td=w.s2(w.td,q.x,q.z);if(td<1.9)q.g+=.6;
        if(q.y<=q.g){q.y=q.g;q.vx=q.vy=q.vz=0;q.rest=w.s2(w.cd,q.x,q.z)<5?.6:7+U()*14}else if(td<2.3&&cars===null&&train&&q.y<q.g+4.6&&train.cars.some(c=>Math.abs(q.x-c.m.position.x)+Math.abs(q.z-c.m.position.z)<13)){q.on=0;this.hide(i);continue}}
      const still=q.rest>0,tx=still?.12*Math.sin(q.ph):Math.sin(q.ph)*.95,tz=still?.1*Math.cos(q.ph*3):Math.cos(q.ph*.7)*.8,cy=Math.cos(q.ry),sy=Math.sin(q.ry),cx=Math.cos(tx),sx=Math.sin(tx),cz=Math.cos(tz),sz=Math.sin(tz),z=q.sz,o=i*16;
      M[o]=(cy*cz+sy*sx*sz)*z;M[o+1]=cx*sz*z;M[o+2]=(cy*sx*sz-sy*cz)*z;M[o+4]=(sy*sx*cz-cy*sz)*z;M[o+5]=cx*cz*z;M[o+6]=(sy*sz+cy*sx*cz)*z;M[o+8]=sy*cx*z;M[o+9]=-sx*z;M[o+10]=cy*cx*z;M[o+12]=q.x;M[o+13]=q.y;M[o+14]=q.z;M[o+15]=1;u=i+1}
    this.air=u;m.thinInstanceCount=u||1;if(m.isEnabled()!==u>0)m.setEnabled(u>0);if(u){m.thinInstancePartialBufferUpdate('matrix',u,0);if(this.dirty){m.thinInstancePartialBufferUpdate('color',u,0);this.dirty=0}}}
  hide(i){const o=i*16;if(this.M[o+15]!==0||this.M[o+13]!==-9999){this.M.fill(0,o,o+16);this.M[o+13]=-9999;this.M[o+15]=1}}
}
// two leaf colors and a third they lean toward, and the length of a leaf in metres
Drift.fall={maple:[[.95,.74,.14],[.9,.55,.1],[.7,.4,.12],.23],black:[[.78,.46,.13],[.66,.3,.1],[.45,.27,.14],.17],fruit:[[.93,.68,.16],[.82,.33,.12],[.6,.36,.14],.12],alder:[[.82,.76,.24],[.66,.58,.2],[.5,.4,.16],.11],willow:[[.92,.82,.26],[.8,.7,.2],[.6,.5,.18],.11]};
Drift.fall.buckeye=[[.6,.42,.2],[.5,.33,.16],[.42,.28,.15],.13];
Drift.petal=[[1,.95,.95],[1,.84,.88],[1,.98,.96],.045];

// turns the whole landscape to another season without building it again
World.prototype.toSeason=function(){this.flora.tuftMat?.diffuseColor.set(...YEAR.blade);this.ranch.season();this.vernal.season()};
