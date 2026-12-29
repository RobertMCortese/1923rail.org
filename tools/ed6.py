import os
os.chdir('/work/ride')
F={n:open(n).read() for n in('flora.js','world.js','main.js','train.js')}
def r(n,a,b,c=1):
    assert F[n].count(a)==c,(n,F[n].count(a),a[:80]);F[n]=F[n].replace(a,b)
def cut(n,a,z,b):
    s=F[n];i=s.index(a);j=s.index(z,i);F[n]=s[:i]+b+s[j:]
# ---- flora: shader
r('flora.js','uniform vec4 sizes[24];','uniform vec4 sizes[32];')
r('flora.js','varying float vD;varying float vH;\nvoid main(){vec3 b','varying float vD;varying float vH;varying float vF;\nvoid main(){vec3 b')
r('flora.js','if(d<nearR){gl_Position=vec4(2.,2.,2.,1.);','vF=nearR>0.?clamp((d-nearR+26.)/22.,0.,1.):1.;if(d<nearR-26.){gl_Position=vec4(2.,2.,2.,1.);')
r('flora.js','varying float vD;varying float vH;uniform sampler2D tex;','varying float vD;varying float vH;varying float vF;uniform sampler2D tex;')
r('flora.js','if(t.a<mix(.42,.2,clamp(vD/900.,0.,1.)))discard;','if(t.a<mix(.42,.12,clamp(vD/1100.,0.,1.)))discard;if(vF<1.){vec2 q=floor(mod(gl_FragCoord.xy,4.));float o=mod(q.x*5.+q.y*7.+q.x*q.y*3.,16.)/16.;if(o>=vF)discard;}')
# ---- flora: far groups of trees
r('flora.js',"this.first=NAMES.map(n=>this.kinds.findIndex(k=>k.name===n));","""this.first=NAMES.map(n=>this.kinds.findIndex(k=>k.name===n));
    // stands of trees, each drawn as a single picture on the far hills
    const E=['redwood','redwood','redwood','redwood','redwood','redwood','fir','redwood','redwood','tanoak','bay','tanoak'],D=['fir','fir','redwood','fir','fir','redwood','fir','tanoak','madrone','tanoak','bay'],O=['oak','bay','oak','bay','oak','black','madrone','oak','bay','oak','madrone','oak'];
    this.stands=[[42,41,E],[42,41,E],[42,41,E],[42,37,D],[42,37,D],[38,16,O],[38,16,O],[38,16,O],[24,4.4,Array(22).fill('shrub')]].map(([w,h,p])=>({w,h,p}));""")
cut('flora.js','const shots=this.kinds.map(','rt.renderList=shots;',"""const shots=[],R=rng(19),shot=(k,i,w,h,x,y,z,s)=>{const m=k.m.clone('shot');m.setEnabled(true);m.material=flat;m.applyFog=false;m.scaling.set(.98/w*s,.992/h*s,.98/w*s*.4);m.rotation.y=0;m.position.set(i%8+.5+x/w*.98,-5000+(i/8|0)+.004+y/h,z);m.alwaysSelectAsActiveMesh=true;shots.push(m)};
    this.kinds.forEach((k,i)=>shot(k,i,k.w,k.h,0,0,0,1));
    this.stands.forEach((S,q)=>{const n=S.p.length;S.p.forEach((nm,j)=>{const k=this.kinds[this.first[KIND[nm]]+(nm==='shrub'?0:j%2)],back=1-j/n,room=S.h*(nm==='redwood'||nm==='fir'?.7+R()*.28:Math.min(.98,k.h/S.h*(.8+R()*.35))),s=room/k.h,half=Math.max(0,S.w/2-k.w*s/2);shot(k,this.kinds.length+q,S.w,S.h,((j*.618+R()*.2)%1*2-1)*half,0,back*3+.5,s)})});
    """)
r('flora.js',"for(let i=0;i<24;i++){const k=this.kinds[i];","const all=[...this.kinds,...this.stands];for(let i=0;i<32;i++){const k=all[i];")
r('flora.js',"fm.setArray4('sizes',sz)}","fm.setArray4('sizes',sz);const sm=this.standMat=fm.clone('stands');sm.setTexture('tex',rt);sm.setArray4('sizes',sz);sm.setFloat('nearR',0);sm.setVector3('focus',V(0,0,0));sm.backFaceCulling=false}")
r('flora.js',"nearR=115}","nearR=125}")
# ---- planting
cut('flora.js',"    for(let j=0;j<gh-1;j++)for(let i=0;i<gw-1;i++){const D=","  undergrowth(){","""    const cell=(x,z)=>{const a=Math.floor(x/Q),b=Math.floor(z/Q),k=a+','+b;let C=cells.get(k);if(!C){const i=Math.round((a+.5)*Q/60),j=Math.round((b+.5)*Q/60),D=i>=0&&j>=0&&i<gw&&j<gh?gd[j*gw+i]:1e9;cells.set(k,C={ind:D<900?[]:null,st:[]})}return C};
    for(let j=0;j<gh-1;j++)for(let i=0;i<gw-1;i++){const D=gd[j*gw+i];if(D>1200)continue;const n=3600/(D<190?33:52);
      for(let k=0;k<n;k++){const x=i*60+R()*60,z=j*60+R()*60;if(x<8||z<8||x>mx+6||z>mz+6)continue;const C=cell(x,z);if(!C.ind)continue;
        let[t,hh,cov]=this.type(x+(R()-.5)*18,z+(R()-.5)*18);const cd=W.s2(W.cd,x,z);if(cd<5.5)continue;if(cd<17&&R()<.6)t=8;
        if(R()>this.cover(t,cov)*W.town(x,z))continue;
        const g=MIX[t];let q=R(),nm=g[0][0];for(const[a,b]of g){if((q-=b)<=0){nm=a;break}}
        const td=W.s2(W.td,x,z),tall=nm==='redwood'||nm==='fir';if(td<(nm==='shrub'?5:tall?6.3:8.4)||W.atDepot(x,z)||isHouse(x,z))continue;
        const base=this.kinds[this.first[KIND[nm]]].h,hm=hh>4?hh:12;let H=tall?clamp(Math.max(hm,22)*(.74+R()*.62),13,58):nm==='shrub'?base*(.9+R()*1.1):nm==='buckeye'?base*(.75+R()*.5):base*clamp((hm/12)*.45+.55,.7,1.35)*(.78+R()*.5);
        if(R()<.1&&nm!=='shrub')H*=.55;const v=this.first[KIND[nm]]+(nm==='shrub'?0:R()<.5?0:1),s=H/this.kinds[v].h,y=W.h(x,z)-.12;
        const rec=[x,y,z,s,v,(.84+R()*.32),.93+R()*.14,R()<.5?1:0,R()*6.28,SHADY[t]?1:0];tally[nm]=(tally[nm]||0)+1;count++;C.ind.push(rec);
        const nk=(x/50|0)*1000+(z/50|0);let N=near.get(nk);if(!N)near.set(nk,N=[]);N.push(rec)}}
    // stands over all the land, seen where single trees are not drawn
    const k0=this.kinds.length;let stands=0;const stand=(x,z,big)=>{const[t,,cov]=this.type(x,z);if(R()>this.cover(t,cov)*W.town(x,z)*1.05)return;
      const v=k0+(t===2?R()*3|0:t===3||t===10?3+(R()*2|0):t===1||(t===0&&R()<.4)?8:5+(R()*3|0)),s=(.8+R()*.4)*big;cell(x,z).st.push([x,W.land(x,z)-1.2,z,s*(v===k0+8?1.35:1),v,.8+R()*.3,(.9+R()*.2)/Math.sqrt(big),R()<.5?1:0]);stands++};
    for(let z=20;z<mz;z+=20)for(let x=20;x<mx;x+=20)stand(x+(R()-.5)*20,z+(R()-.5)*20,1);
    for(let z=-4300;z<mz+3300;z+=40)for(let x=-3900;x<mx+3900;x+=40){if(x>0&&x<mx&&z>0&&z<mz)continue;stand(x+(R()-.5)*38,z+(R()-.5)*38,1.7)}
    this.count=count;this.standCount=stands;
    const board=(C,mat)=>{const M=new Float32Array(C.length*16);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];C.forEach((r,i)=>{M.set([r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]],i*16);for(let q=0;q<3;q++){a[q]=Math.min(a[q],r[q]);b[q]=Math.max(b[q],r[q])}});
      const m=new BABYLON.Mesh('far',this.sc),v=new BABYLON.VertexData();v.positions=[0,0,0,1,0,0,1,1,0,0,1,0];v.uvs=[0,0,1,0,1,1,0,1];v.indices=[0,1,2,0,2,3];v.applyToMesh(m);m.material=mat;m.isPickable=false;m.thinInstanceSetBuffer('matrix',M,16,true);m.freezeWorldMatrix();m.doNotSyncBoundingInfo=true;m.setBoundingInfo(new BABYLON.BoundingInfo(V(a[0]-40,a[1],a[2]-40),V(b[0]+40,b[1]+70,b[2]+40)));m.setEnabled(false);return m};
    for(const[k,C]of cells){const[a,b]=k.split(',').map(Number);this.cells.push({x:(a+.5)*Q,z:(b+.5)*Q,ind:C.ind&&C.ind.length?board(C.ind,this.farMat):null,st:C.st.length?board(C.st,this.standMat):null})}
    this.undergrowth()}
  cover(t,cov){return t===0?.2:t===1?.92:SHADY[t]?Math.max(.92,cov):clamp(cov*.9+.25,.6,.96)}
""")
r('flora.js',"const CELL=512","const SHADY=[0,0,1,1,1,0,0,1,1,0,1,0]; // plant types whose floor is in deep shade\nconst CELL=512")
cut('flora.js',"  type(x,z){","  async models(){","""  type(x,z){if(x<0||z<0||x>5994||z>13794)return this.beyond(x,z);const i=clamp(Math.round(x/12),0,this.nx-1),j=clamp(Math.round(z/12),0,this.nz-1),k=(j*this.nx+i)*4;return[Math.round(this.d[k]/20),this.d[k+1]*.3048,this.d[k+2]/100]}
  beyond(x,z){ // past the edge of the vegetation map: a broad guess from height and side of the ridge
    const y=this.w.land(x,z),n=noise(x/420+7,z/420);if(z>12600&&y<190)return[n>.6?5:0,10,.35];
    const wet=clamp((9000-z)/7000,-.5,.6)+(x<1500?.45:-.25)+(n-.5)*1.1;return wet>.3?[n>.62?3:2,28,.95]:wet>-.05?[n>.5?4:5,13,.85]:n>.52?[1,2,.6]:[n>.3?4:5,12,.8]}
""")
# ---- undergrowth
r('flora.js',"i<2600;i++","i<5200;i++")
r('flora.js',"lat=(R()<.5?-1:1)*(3.9+R()*R()*38)","lat=(R()<.5?-1:1)*(3.9+R()*R()*52)")
r('flora.js',"shady=(t===2||t===3||t===8||t===10);","shady=SHADY[t];if(td>7.5&&R()<(shady?.2:.13)){const o=B[R()*2|0],k=.55+R()*R()*1.5,f=.75+R()*.4;o.M.push(...BABYLON.Matrix.Compose(V(k,k*(.8+R()*.5),k),BABYLON.Quaternion.FromEulerAngles(0,R()*6.28,0),V(x,W.h(x,z)-.15,z)).asArray());o.C.push(f,f,f,1);continue}")
r('flora.js',"if(shady?(R()>.3||td<6):R()>1-cov*.5)continue;","if(shady?(R()>.72||td<4.6):R()>.85)continue;")
r('flora.js',"F={M:[],C:[]},S=[],ms=[];","F={M:[],C:[]},B=[{M:[],C:[]},{M:[],C:[]}],ms=[];")
r('flora.js',"W.inst(m,F.M,F.C);ms.push(m)}","W.inst(m,F.M,F.C);ms.push(m)}B.forEach((q,i)=>{if(q.M.length){const m=bush[i].mesh('bush',this.sc,this.mat);W.inst(m,q.M,q.C);ms.push(m)}});")
r('flora.js',"const fern=new Tree(8).fern()","const bush=[new Tree(9).shrub({cell:5}),new Tree(14).shrub({cell:9})],fern=new Tree(8).fern()")
r('flora.js',"for(const r of N){const n=this.kinds[r[4]].name;if(W.s2(W.td,r[0],r[2])>46&&R()<.55)continue;","for(const r of N){const n=this.kinds[r[4]].name;if(r[9]||W.s2(W.td,r[0],r[2])>90||(W.s2(W.td,r[0],r[2])>46&&R()<.55))continue;")
# ---- per-frame
cut('flora.js',"  update(p,far,look){","  light(cam","""  update(p,far){
    if(!this.f||Math.hypot(p.x-this.f.x,p.z-this.f.z)>6||Math.abs(p.y-this.f.y)>5){this.f={x:p.x,y:p.y,z:p.z};const R=this.nearR+7,B=this.kinds.map(()=>({M:[],C:[]})),a=Math.floor((p.x-R)/50),b=Math.floor((p.x+R)/50),c=Math.floor((p.z-R)/50),d=Math.floor((p.z+R)/50);
      for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const N=this.near.get(i*1000+j);if(N)for(const r of N){const q=Math.hypot(r[0]-p.x,r[2]-p.z);if(q>=R)continue;const k=this.kinds[r[4]];
        if(q<k.w*r[3]*.5+4&&p.y>r[1]+3&&p.y<r[1]+k.h*r[3]*r[6]+4)continue; // the camera would be inside this crown
        const o=B[r[4]],s=r[3],co=Math.cos(r[8])*s,si=Math.sin(r[8])*s;o.M.push(co,0,-si,0,0,s*r[6],0,0,si,0,co,0,r[0],r[1],r[2],1);o.C.push(r[5],r[5],r[5]*.96,1)}}
      B.forEach((q,i)=>{const m=this.kinds[i].m,on=q.M.length>0;m.setEnabled(on);if(on){m.thinInstanceSetBuffer('matrix',new Float32Array(q.M),16,true);m.thinInstanceSetBuffer('color',new Float32Array(q.C),4,true)}})}
    this.farMat.setVector3('focus',V(p.x,0,p.z));
    for(const g of this.cells){const d=Math.hypot(g.x-p.x,g.z-p.z),v=g.ind&&d<far?1:d<9000?2:0;if(g.v!==v){g.v=v;g.ind?.setEnabled(v===1);g.st?.setEnabled(v===2)}}
    for(const g of this.shades){const on=Math.hypot(g.x-p.x,g.z-p.z)<480;if(g.on!==on){g.on=on;g.m.setEnabled(on)}}}
  blocked(p,t){ // how many crowns stand between the camera and the train
    let n=0;const dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z,l=dx*dx+dz*dz||1,L=Math.sqrt(l),seen=new Set();
    for(let u=0;u<=L;u+=20)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(Math.floor((p.x+dx*u/L)/50)+a)*1000+Math.floor((p.z+dz*u/L)/50)+b;if(seen.has(k))continue;seen.add(k);const N=this.near.get(k);if(!N)continue;
      for(const r of N){const s=((r[0]-p.x)*dx+(r[2]-p.z)*dz)/l;if(s<.04||s>.97)continue;const k=this.kinds[r[4]];if(Math.hypot(p.x+dx*s-r[0],p.z+dz*s-r[2])<k.w*r[3]*.42&&p.y+dy*s<r[1]+k.h*r[3]*r[6]*.93)n++}}return n}
""")
cut('flora.js',"  light(cam","\n}","  light(cam,sun,hemi,fog,k){const s=sun.intensity,h=hemi.intensity,up=cam.getDirection(BABYLON.Axis.Y);for(const m of[this.farMat,this.standMat]){m.setVector3('eye',cam.position);m.setVector3('camUp',up);m.setVector3('sunD',sun.direction);m.setColor3('sunC',sun.diffuse.scale(s));m.setColor3('skyC',hemi.diffuse.scale(h));m.setColor3('gndC',hemi.groundColor.scale(h));m.setColor3('fogC',fog);m.setFloat('fogK',k)}}")
# ---- world
r('world.js',"constructor(scene,d,img,plants){","constructor(scene,d,img,plants,far){this.fd=far;")
r('world.js',"this.terrain();","this.terrain();this.horizon();")
r('world.js',"shady=t===2||t===3||t===8||t===10,","shady=SHADY[t],")
r('world.js',"duff=mix(hex('#6d5238'),hex('#5d5a36'),m),litter=mix(hex('#a08e58'),hex('#77743f'),m)","duff=mix(hex('#55492e'),hex('#465530'),m),litter=mix(hex('#8c8448'),hex('#626e38'),m)")
r('world.js',"shady?mix(hex('#2f4529'),hex('#3f5a33'),m):t===1?hex('#6f7146'):mix(hex('#55632f'),hex('#6c7638'),m),(t===0?.1:clamp(cov,.45,.9))*town)","shady?mix(hex('#2a4025'),hex('#38522d'),m):t===1?mix(hex('#5d673c'),hex('#6f7444'),m):mix(hex('#455729'),hex('#596a32'),m),(t===0?.35:.92)*town)")
r('world.js',"R=q.name==='Los Gatos'?800:q.name==='Eva'?70:170;w*=clamp((r-R*.35)/(R*.65),.12,1)","R=q.name==='Los Gatos'?560:q.name==='Eva'?60:125;w*=clamp((r-R*.35)/(R*.65),.3,1)")
r('world.js',"  town(x,z){ //","""  land(x,z){ // height anywhere, using the coarse map past the edge
    if(x>=0&&z>=0&&x<=5994&&z<=13794)return this.h(x,z);const u=clamp((x+9000)/60,0,338.9),v=clamp((z+9000)/60,0,438.9),i=u|0,j=v|0,a=u-i,b=v-j,g=(p,q)=>{const k=(q*340+p)*4;return(this.fd[k]*256+this.fd[k+1])/50-10};return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}
  horizon(){const W=340,Z=440,pos=[],nor=[],col=[],ix=[];for(let j=0;j<Z;j++)for(let i=0;i<W;i++){const x=i*60-9000,z=j*60-9000,y=this.land(x,z),gx=(this.land(x+60,z)-this.land(x-60,z))/120,gz=(this.land(x,z+60)-this.land(x,z-60))/120,l=Math.hypot(gx,1,gz),inn=x>30&&z>30&&x<5960&&z<13760,t=this.flora.beyond(x,z)[0],m=noise(x/90,z/90),
        c=mix(SHADY[t]?mix(hex('#2a4025'),hex('#3b552f'),m):t===1?mix(hex('#5d673c'),hex('#74784a'),m):t===0?mix(hex('#a59c5c'),hex('#7d8446'),m):mix(hex('#455729'),hex('#5e6e35'),m),hex('#8fa6a0'),0);
      pos.push(x,inn?y-60:y-1.5,z);nor.push(-gx/l,1/l,-gz/l);col.push(...c,1);if(i&&j&&!(x>90&&z>90&&x<5960&&z<13760)){const k=j*W+i;ix.push(k-W-1,k-W,k,k-W-1,k,k-1)}}
    const m=new BABYLON.Mesh('horizon',this.sc),v=new BABYLON.VertexData();v.positions=pos;v.normals=nor;v.colors=col;v.indices=ix;v.applyToMesh(m);m.material=this.solid;m.isPickable=false;m.hasVertexAlpha=false;m.freezeWorldMatrix()}
  town(x,z){ //""")
r('world.js',"cull(s,cam,far,look){","cull(s,cam,far){");r('world.js',"this.flora.update(cam,far,look)","this.flora.update(cam,far)")
r('world.js',"return this.mat('m'+text,{backFaceCulling:true,","return this.mat('m'+text,{backFaceCulling:true,zOffset:-3,")
r('world.js',"n.translate(BABYLON.Axis.Z,-.05,","n.translate(BABYLON.Axis.Z,-.09,")
r('world.js',"diameter:9000","diameter:20000")
# ---- train lettering
r('train.js',"5.6,.62,1.462,","5.6,.62,1.485,");r('train.js',"6.5,.36,1.475,","6.5,.36,1.5,")
# ---- main
r('main.js',"-3.3);yaw=L1.rotation.y","-3.427);yaw=L1.rotation.y")
r('main.js',"const[d,blob,pb]=","const[d,blob,pb,fb]=");r('main.js',"bytes('plants.png',263000,()=>{})","bytes('plants.png',263000,()=>{}),bytes('far.png',262000,()=>{})")
r('main.js',"plants=await pixels(pb);","plants=await pixels(pb),farLand=await pixels(fb);");r('main.js',"new World(sc,d,img,plants)","new World(sc,d,img,plants,farLand)")
r('main.js',"cam.maxZ=9500","cam.maxZ=22000")
r('main.js',"bird:[2.45,.5]","bird:[2.78,.5]")
r('main.js',"st.far||3200,view==='bird'?train.cars[1].m.position:null);","st.far||2700);")
r('main.js',"a=st.bh+st.yaw,r=st.dist,f=Math.cos(st.pitch);p=V(c.x+Math.sin(a)*r*f,st.by+2.5+Math.sin(st.pitch)*r,c.z+Math.cos(a)*r*f);","""a=st.bh+st.yaw,r=st.dist,place=q=>{const e=Math.min(1.5,st.pitch+q),f=Math.cos(e);return V(c.x+Math.sin(a)*r*f,st.by+2.5+Math.sin(e)*r,c.z+Math.cos(a)*r*f)};
      if(snap||(st.lt=(st.lt||0)-dt)<0){st.lt=.4;st.want=0;if(!inT){let best=99;for(const q of[0,.15,.3,.45,.6,.8]){const n=world.flora.blocked(place(q),c);if(n<best){best=n;st.want=q}if(!n)break}}}
      st.lift=st.lift===undefined||snap?st.want:st.lift+(st.want-st.lift)*Math.min(1,dt*.9);p=place(st.lift);""")
r('main.js',"cam.position.copyFrom(p);","cam.minZ=view==='bird'?1.5:view==='foot'?.25:.16;cam.position.copyFrom(p);")
r('main.js',"st.far=Math.max(1300,(st.far||3200)*.8);world.flora.nearR=Math.max(60,world.flora.nearR*.85);","if(q>=1.4){st.far=Math.max(1500,(st.far||2700)*.85);world.flora.nearR=Math.max(70,world.flora.nearR*.88)}")
r('main.js',"f:.00021","f:.00016")
for n,s in F.items():open(n,'w').write(s)
