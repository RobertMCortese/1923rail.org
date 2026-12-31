// Farms and living things: fields and fences, stumps, grazing animals that notice the train,
// and birds put up from the trees by the engine's exhaust.
'use strict';

class Life{
  constructor(world){this.w=world;this.F=[...world.part.fields];const{nx,nz,cell:c}=world.d,L=world.line;this.f=new Uint8Array(nx*nz);this.nx=nx;this.c=c;
    const set=(x,z,i)=>{const a=Math.round(x/c),b=Math.round(z/c);if(a>1&&b>1&&a<nx-2&&b<nz-2)this.f[b*nx+a]=i+1};
    this.F.forEach((F,i)=>{if(F.box){for(let z=F.box[2];z<F.box[3];z+=c)for(let x=F.box[0];x<F.box[1];x+=c)set(x,z,i);return}
      for(let s=F.s[0];s<=F.s[1];s+=3)for(let l=F.l[0];l<=F.l[1]+Math.sin(s/19)*5;l+=3){const p=L.off(s,F.k*l);if(world.s2(world.cd,p[0],p[2])>11)set(p[0],p[2],i)}});this.sites()}
  at(x,z){const a=Math.round(x/this.c),b=Math.round(z/this.c);if(a<0||b<0||a>=this.nx||b*this.nx+a>=this.f.length)return null;const i=this.f[b*this.nx+a];return i?this.F[i-1]:null}
  open(x,z){return[[0,0],[9,0],[-9,0],[0,9],[0,-9]].some(o=>this.at(x+o[0],z+o[1]))}
  build(){this.fences();this.beasts();this.flock();this.crews();this.folk=new Folk(this.w);this.folk.start();this.folk.streets_=new Streets(this.w,this.folk);this.folk.streets_.start()}
  fences(){const W=this.w,L=W.line,R=rng(61),g0=hex('#8d7d68');
    for(const F of this.F){if(!F.s||F.use==='glade'||F.use==='vines')continue;const g=new Geo(),run=[],h0=W.thin.q.field?0:W.thin.panel('field',3.6,-.2,1.4,[[-1.865,-1.735,-.2,1.25,g0],...[.45,.82,1.14].map(y=>[-1.8,1.8,y-.06,y+.06,g0])],256,64);const add=(s,l)=>run.push(L.off(s,F.k*l));
      const edge=l=>{for(let s=F.s[0];s<=F.s[1];s+=3.6)add(s,l)};edge(F.l[0]);for(let l=F.l[0];l<F.l[1];l+=3.6)add(F.s[1],l);
      for(let s=F.s[1];s>=F.s[0];s-=3.6)add(s,F.l[1]);for(let l=F.l[1];l>F.l[0];l-=3.6)add(F.s[0],l);
      let q=null;for(const p of run){const x=p[0],z=p[2];if(W.s2(W.cd,x,z)<7||W.s2(W.rd,x,z)<.8){q=null;continue}const y=W.h(x,z),f=.8+R()*.35,c=g0.map(v=>v*f);g.at(x,y,z,(R()-.5)*.1,R()*3,(R()-.5)*.1).box(.13,1.5,.13,0,.5,0,c).home();
        if(q&&Math.hypot(q[0]-x,q[2]-z)<6){const l=Math.hypot(q[0]-x,q[2]-z),yw=Math.atan2(x-q[0],z-q[2]);for(const h of[.45,.82,1.14])g.at((q[0]+x)/2,(q[1]+y)/2+h+(R()-.5)*.05,(q[2]+z)/2,-Math.atan2(y-q[1],l),yw).box(.06,.12,l+.2,0,0,0,c).home();W.thin.add('field',BABYLON.Matrix.Scaling(l/3.6,1,1).multiply(BABYLON.Matrix.RotationZ(Math.atan2(y-q[1],l))).multiply(BABYLON.Matrix.RotationY(yw-Math.PI/2)).multiply(BABYLON.Matrix.Translation((q[0]+x)/2,(q[1]+y)/2,(q[2]+z)/2)).m,[f,f,f])}q=[x,y,z]}
      if(g.p.length){const m=g.mesh('fence',W.sc,this.railMat??=W.thin.solid('field',(()=>{const m=W.mat('fieldrail');new Surface(m,{d:W.tiles.dapple,a:W.tiles.wood,size:1.6,bump:1.1,shade:.8,up:true});return m})()));W.groups.push({s:(F.s[0]+F.s[1])/2,r:(F.s[1]-F.s[0])/2+110,abs:1,ms:[m]})}}}

  // ---- animals: each is a body, a neck and a head, so it can lift its head and look round
  shape(kind){const B=new Skinless(),N=new Skinless(),H=new Skinless(),leg=(x,z,h,r,c,c2)=>{B.tube([[x,h,z,r*1.7],[x,h*.62,z+.02,r*1.15],[x,h*.5,z,r],[x,h*.12,z,r*.8],[x,h*.08,z+.02,r*1.15],[x,0,z+.03,r*1.2]],[c,c,c,c2,c2,c2],7)};
    if(kind==='cow'||kind==='calf'){const h=hex('#8a4a2c'),w=[.86,.82,.74],d=hex('#5e3220');
      B.loft([[-.86,1.08,.1,.12],[-.8,1.06,.26,.3],[-.5,1.03,.34,.38],[0,.98,.37,.42],[.45,1,.33,.4],[.72,1.06,.24,.34],[.85,1.1,.14,.2]],(t,a)=>a<-.55?w:h);
      for(const x of[-.2,.2]){leg(x,-.62,.95,.07,h,w);leg(x,.56,.92,.065,h,w)}B.tube([[0,1.25,-.86,.03],[0,1.1,-.98,.028],[0,.6,-1,.022],[0,.42,-1,.05]],[h,h,h,w],5);
      N.loft([[-.12,0,.17,.27],[.2,.04,.13,.2],[.5,.08,.1,.14]],(t,a)=>a<-.5?w:h);
      H.loft([[-.1,.02,.1,.12],[.06,.03,.125,.14],[.24,-.02,.095,.11],[.4,-.05,.085,.085],[.47,-.06,.05,.05]],(t)=>t>.86?hex('#b98f80'):w);
      for(const e of[-1,1]){H.tube([[e*.1,.07,-.02,.035],[e*.25,.06,-.05,.045],[e*.3,.03,-.05,.01]],[h,h,h],5);H.tube([[e*.07,.13,0,.03],[e*.18,.2,.02,.022],[e*.22,.3,.06,.006]],[[.8,.76,.64],[.7,.64,.5],[.3,.26,.2]],5);H.blob(.022,1,e*.115,.05,.1,[.05,.04,.03],[.08,.06,.05])}
      return{B,N,H,np:[0,1.12,.74],hp:[0,.08,.48],up:-.35,down:1.08,hd:.35,hu:.42,scale:kind==='calf'?.62:1.04}}
    if(kind==='horse'){const h=hex('#6b3d22'),k=hex('#1e1714');
      B.loft([[-.86,1.2,.1,.14],[-.78,1.18,.26,.3],[-.45,1.18,.29,.33],[0,1.13,.29,.34],[.45,1.17,.27,.35],[.72,1.22,.2,.3],[.84,1.26,.12,.18]],()=>h);
      B.tube([[0,1.34,-.84,.035],[0,1.24,-.94,.05],[0,.85,-.98,.055],[0,.5,-.96,.015]],[k,k,k,k],6);
      N.loft([[-.14,-.03,.15,.29],[.22,.03,.1,.21],[.5,.07,.08,.15],[.72,.09,.07,.12]],()=>h);N.tube([[0,.24,-.1,.03],[0,.23,.25,.045],[0,.21,.72,.03]],[k,k,k],5);
      H.loft([[-.1,.02,.085,.12],[.08,.02,.1,.14],[.3,-.02,.07,.1],[.5,-.03,.065,.075],[.56,-.03,.04,.045]],t=>t>.85?k:h);
      for(const e of[-1,1]){H.tube([[e*.05,.12,-.05,.03],[e*.06,.24,-.04,.006]],[h,k],5);H.blob(.022,1,e*.092,.05,.1,[.04,.03,.03],[.06,.05,.05])}
      return{B,N,H,np:[0,1.32,.72],hp:[0,.09,.7],up:-.78,down:.98,hd:.35,hu:1.05,scale:1.03}}
    if(kind==='sheep'){const w=[.84,.79,.68],k=[.2,.17,.15];
      B.loft([[-.5,.62,.1,.12],[-.44,.62,.23,.24],[-.15,.6,.28,.28],[.2,.6,.27,.28],[.42,.64,.2,.23],[.5,.67,.1,.13]],(t,a)=>w.map(v=>v*(.88+.12*Math.sin(t*37+a*9))));
      for(const x of[-.13,.13]){leg(x,-.34,.42,.036,k,k);leg(x,.32,.42,.034,k,k)}B.tube([[0,.68,-.5,.05],[0,.5,-.56,.03]],[w,w],5);
      N.loft([[-.08,0,.12,.15],[.12,.03,.1,.12],[.26,.05,.08,.1]],()=>w);H.loft([[-.07,.02,.07,.08],[.05,.02,.08,.085],[.2,-.03,.05,.055],[.27,-.04,.03,.03]],()=>k);
      for(const e of[-1,1])H.tube([[e*.06,.05,-.02,.025],[e*.16,.02,-.03,.028],[e*.19,0,-.03,.005]],[k,k,k],5);
      return{B,N,H,np:[0,.7,.44],hp:[0,.05,.24],up:-.6,down:1.1,hd:.25,hu:.75,scale:1}}
    const h=hex('#8d7152'),w=[.86,.83,.76],k=hex('#3b2e24'),g=hex('#6f5a43');
    B.loft([[-.52,.8,.06,.09],[-.46,.8,.145,.17],[-.2,.79,.155,.17],[.15,.78,.155,.18],[.4,.81,.13,.175],[.52,.86,.07,.1]],(t,a)=>t<.1&&a<.6?w:a<-.7?w:a>.75?g:h);
    for(const x of[-.09,.09]){leg(x,-.38,.74,.034,h,g);leg(x,.33,.72,.03,h,g)}B.tube([[0,.86,-.5,.035],[0,.74,-.58,.03],[0,.68,-.58,.01]],[g,k,k],5);
    N.loft([[-.08,-.02,.075,.13],[.14,.02,.055,.09],[.34,.05,.045,.065],[.46,.06,.042,.055]],(t,a)=>t>.5&&a<-.6?w:h);
    H.loft([[-.07,.01,.05,.06],[.03,.015,.062,.07],[.14,-.015,.04,.048],[.24,-.03,.028,.03],[.265,-.03,.015,.016]],t=>t>.88?k:t>.7?w:h);
    for(const e of[-1,1]){H.tube([[e*.04,.05,-.03,.018],[e*.12,.12,-.05,.04],[e*.17,.18,-.06,.005]],[g,h,k],5);H.blob(.014,1,e*.057,.03,.05,[.03,.02,.02],[.05,.04,.03]);
      if(kind==='buck'){const a=[.62,.52,.38];H.tube([[e*.03,.07,-.01,.014],[e*.13,.24,-.06,.012],[e*.17,.42,.02,.005]],[a,a,[.85,.8,.68]],5);H.tube([[e*.13,.24,-.06,.011],[e*.22,.36,-.12,.004]],[a,[.85,.8,.68]],5)}}
    return{B,N,H,np:[0,.88,.44],hp:[0,.06,.45],up:-1.02,down:1.12,hd:.3,hu:1.08,scale:kind==='buck'?1.12:1.02}}
  beasts(){const W=this.w,L=W.line,R=rng(88);this.kinds={};this.all=[];const mk=k=>this.kinds[k]??={...(q=>({q,ms:[q.B,q.N,q.H].map((g,i)=>g.mesh(k+i,W.sc,W.hide)),list:[]}))(this.shape(k))};
    W.hide=W.mat('hide');W.hide.specularColor=new BABYLON.Color3(.05,.05,.04);const S=[];
    for(const F of this.F)for(const[k,n]of F.beasts||[]){const K=mk(k),cx=F.s[0]+(F.s[1]-F.s[0])*(.3+R()*.4);for(let i=0,t=0;i<n&&t<400;t++){const herd=R()<.7,s=clamp(herd?cx+(R()-.5)*90:F.s[0]+6+R()*(F.s[1]-F.s[0]-12),F.s[0]+5,F.s[1]-5),l=F.l[0]+4+Math.pow(R(),1.35)*(Math.min(F.l[1],70)-F.l[0]-8),p=L.off(s,F.k*l),x=p[0],z=p[2];
        if(W.s2(W.cd,x,z)<10||!this.at(x,z)||this.all.some(a=>Math.hypot(a.x-x,a.z-z)<(k==='sheep'?1.5:3.2)))continue;const sl=Math.hypot(W.h(x+2,z)-W.h(x-2,z),W.h(x,z+2)-W.h(x,z-2))/4;if(sl>.42)continue;
        const f=.82+R()*.36,a={k,K,x,z,hx:x,hz:z,F,s,l,hs:s,hl:l,gv:0,gp:0,ho:0,ry:R()*6.28,up:0,t:R()*9,look:0,yaw:0,want:0,seed:R()*50,run:0,size:.93+R()*.14,c:[f,f*(.95+R()*.08),f*(.92+R()*.1)],shy:{deer:125,buck:125,horse:85,sheep:48,cow:42,calf:60}[k]*(.75+R()*.5)};
        K.list.push(a);this.all.push(a);i++;W.blot(S,x-.4,z-.3,k==='cow'||k==='horse'?1.05:.62)}}
    if(S.length)W.shadeInst(S);
    for(const K of Object.values(this.kinds)){K.buf=K.ms.map(()=>new Float32Array(K.list.length*16));const C=new Float32Array(K.list.flatMap(a=>[...a.c,1]));K.list.forEach((a,i)=>this.pose(a,i,K));K.ms.forEach((m,j)=>{m.thinInstanceSetBuffer('matrix',K.buf[j],16,false);m.thinInstanceSetBuffer('color',C,4,true);m.alwaysSelectAsActiveMesh=true;m.hasVertexAlpha=false})}}
  pose(a,i,K){const W=this.w,q=K.q,s=q.scale*a.size,gg=clamp((a.gv||0)/5,0,1),hop=(a.gv||0)>.2?gg*Math.abs(Math.sin(a.gp+.5))*.16:a.run>0?Math.abs(Math.sin(a.run*7.2))*.55:0,y=W.h(a.x,a.z)+hop,fx=Math.sin(a.ry),fz=Math.cos(a.ry),sl=Math.atan2(W.h(a.x+fx*.7,a.z+fz*.7)-W.h(a.x-fx*.7,a.z-fz*.7),1.4),M=BABYLON.Matrix,u=a.up*a.up*(3-2*a.up);
    const B=M.Scaling(s,s,s).multiply(M.RotationYawPitchRoll(a.ry,-sl*.8+(a.run>0?Math.cos(a.run*7.2)*.16:0)+gg*Math.cos(a.gp)*.075,0)).multiply(M.Translation(a.x,y,a.z)),chew=(1-u)*Math.sin(SURF.t*2.1+a.seed)*.045,sway=(1-u)*Math.sin(SURF.t*.23+a.seed)*.3;
    const N=M.RotationYawPitchRoll(a.yaw*.55*u+sway,q.down+(q.up-q.down)*u+chew+(1-u)*sl*.8,0).multiply(M.Translation(...q.np)).multiply(B),H=M.RotationYawPitchRoll(a.yaw*.6*u,q.hd+(q.hu-q.hd)*u-chew*2,0).multiply(M.Translation(...q.hp)).multiply(N);
    B.copyToArray(K.buf[0],i*16);N.copyToArray(K.buf[1],i*16);H.copyToArray(K.buf[2],i*16)}

  // some horses run with the train to the end of their field; the rest only look up
  gallop(a,K,train,dt){const L=this.w.line,F=a.F,D=train.dir,T=train.s,on=a.seed%1<.68,end=D>0?F.s[1]-7:F.s[0]+7;if(Math.abs(T-a.s)>330&&!a.go)a.done=0;if(!a.go&&!a.done&&on&&train.v>2.5&&D*(T-a.s)>-45&&D*(T-a.s)<40&&D*(end-a.s)>18){a.go=1;a.ho=.15+a.seed%.9}
    if(!a.go&&a.gv<=0)return false;if(a.ho>0){a.ho-=dt;a.want=1;a.up+=clamp(1-a.up,0,dt*2);return true}const left=D*(end-a.s),vmax=a.go?Math.min(12.5,Math.max(6,train.v*1.04))*(.93+a.seed%.13):0;a.gv+=clamp(Math.min(vmax,Math.sqrt(Math.max(0,2*4.2*(left-1))))-a.gv,-5.5*dt,4*dt);if(left<1.6||D*(T-a.s)>150){a.go=0;a.done=1}if(!a.go&&a.gv<.25)a.gv=0;
    for(const o of K.list){if(o===a||o.F!==F)continue;const ds=D*(o.s-a.s),dl=o.l-a.l;if(ds>-3&&ds<9&&Math.abs(dl)<2.1){a.l+=(dl>0?-1:1)*dt*2.4;if(ds>0&&ds<4&&Math.abs(dl)<1.3)a.gv=Math.min(a.gv,o.gv*.9)}}a.l=clamp(a.l,F.l[0]+2.5,F.l[1]-4);
    a.s=D>0?Math.min(end,a.s+a.gv*dt):Math.max(end,a.s-a.gv*dt);a.gp+=a.gv*dt*(a.gv>4?1.75:3);const p=L.off(a.s,F.k*a.l),y=Math.atan2(p[0]-a.x,p[2]-a.z);if(dt>0&&a.gv>.4){let e=y-a.ry;e=Math.atan2(Math.sin(e),Math.cos(e));a.ry+=clamp(e,-dt*3.5,dt*3.5)}a.x=p[0];a.z=p[2];a.want=1;a.up+=clamp(.78-a.up,-dt,dt*2);a.yaw+=(0-a.yaw)*Math.min(1,dt*3);return true}
  // ---- birds
  birdShape(){const body=new Skinless(),wing=new Skinless();body.loft([[-.17,0,.012,.008],[-.1,.005,.04,.016],[0,0,.05,.05],[.1,.02,.04,.045],[.15,.04,.03,.032],[.19,.035,.01,.01]],(t,a)=>a<-.3?[1.25,1.2,1.15]:[1,1,1]);
    wing.face([[0,0,.05],[.13,.01,.07],[.13,.005,-.07],[0,0,-.06]],[1,1,1],[0,1,0]);wing.face([[.13,.01,.07],[.33,0,-.02],[.24,0,-.09],[.13,.005,-.07]],[.72,.72,.75],[0,1,0]);return[body,wing]}
  flock(){const W=this.w,[body,wing]=this.birdShape();
    this.bm=[body.mesh('bird',W.sc,W.hide),wing.mesh('wing',W.sc,W.hide)];this.birds=Array.from({length:14},()=>({on:0}));this.bb=[new Float32Array(14*16),new Float32Array(28*16)];this.bc=[new Float32Array(14*4).fill(1),new Float32Array(28*4).fill(1)];
    this.bm.forEach((m,i)=>{m.thinInstanceSetBuffer('matrix',this.bb[i],16,false);m.thinInstanceSetBuffer('color',this.bc[i],4,false);m.alwaysSelectAsActiveMesh=true;m.hasVertexAlpha=false;m.setEnabled(false)});this.rest=4;this.R=Math.random}
  startle(p,n,away){SURF.snd?.wings(p[0],p[2]);const R=this.R,jay=R()<.45,col=jay?[.2,.33,.62]:R()<.5?[.5,.52,.58]:[.12,.12,.14];let k=0;for(const b of this.birds){if(b.on||k>=n)continue;k++;const i=this.birds.indexOf(b),a=away+(R()-.5)*1.5;Object.assign(b,{on:7+R()*3,x:p[0]+(R()-.5)*2.4,y:p[1]+(R()-.5)*1.6,z:p[2]+(R()-.5)*2.4,a,turn:(R()-.5)*.35,v:5+R()*3,up:3.2+R()*1.6,ph:R()*6,s:jay?1.05:1.2,wait:k*.13*R()});
      this.bc[0].set([...col,1],i*4);this.bc[1].set([...col,1],i*8);this.bc[1].set([...col,1],i*8+4)}
    if(k){for(const m of this.bm){m.setEnabled(true);m.thinInstanceBufferUpdated('color')}this.flutter=k}}
  update(dt,train,cam,snd){dt=Math.min(dt,.05);this.folk?.update(dt,train,cam,snd);this.w.ranch.update(dt,train,cam);this.work(dt,train,cam,snd);if(this.flutter){const k=Math.hypot(SURF.blast.x-cam.x,SURF.blast.z-cam.z);if(snd?.c&&snd.on&&k<90)for(let i=0;i<8;i++)setTimeout(()=>snd.hit(.05*(1-k/95),1700+Math.random()*900,.05,1.2),i*62+Math.random()*30);this.flutter=0}const W=this.w,P=train.loco.m.position,horn=SURF.horn!=null&&SURF.t-SURF.horn<.6;
    for(const K of Object.values(this.kinds)){let near=false;K.list.forEach((a,i)=>{const d=Math.hypot(a.x-cam.x,a.z-cam.z);if(d>420*SURF.reach){if(a.hx!==a.x&&d>600*SURF.reach){a.x=a.hx;a.z=a.hz;a.run=0;a.gv=0;a.go=0;a.done=0;a.s=a.hs;a.l=a.hl;this.pose(a,i,K);near=true}return}near=true;
        const tr=Math.hypot(a.x-P.x,a.z-P.z),deer=a.k==='deer'||a.k==='buck',see=tr<a.shy;a.t-=dt;
        if(deer&&horn&&tr<95&&a.run<=0&&!a.fled){a.fled=1;a.run=2.6+a.seed%1.8;a.ry=Math.atan2(a.x-P.x,a.z-P.z)+(a.seed%1-.5)*.9}
        if(tr>300)a.fled=0;if(a.k==='horse'&&a.F.s&&this.gallop(a,K,train,dt)){this.pose(a,i,K);return}
        if(a.run>0){a.run-=dt;const st=6.2*dt,nx=a.x+Math.sin(a.ry)*st,nz=a.z+Math.cos(a.ry)*st;if(W.s2(W.cd,nx,nz)>4){a.x=nx;a.z=nz}a.want=1}
        else if(see)a.want=1;else if(a.t<0){a.want=a.want?0:a.seed%1<.6?1:0;a.t=a.want?2+a.seed%3:5+a.seed%9}
        if(see||a.run>0){let y=Math.atan2(P.x-a.x,P.z-a.z)-a.ry;y=Math.atan2(Math.sin(y),Math.cos(y));a.yw=a.run>0?0:clamp(y,-1.45,1.45)}else a.yw=a.want?Math.sin(a.seed+SURF.t*.1):0;
        a.up+=clamp(a.want-a.up,-dt*.9,dt*(deer?2.4:1.1));a.yaw+=((a.yw||0)-a.yaw)*Math.min(1,dt*3);this.pose(a,i,K)});
      K.ms.forEach(m=>{if(m.isEnabled()!==near)m.setEnabled(near);if(near)m.thinInstanceBufferUpdated('matrix')})}
    // a tree the exhaust is shaking may have birds in it
    this.rest-=dt;const b=SURF.blast;if(b&&this.rest<0&&SURF.push>.3&&train.v>1){this.rest=.6;const list=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const N=W.flora.near.get((Math.floor(b.x/50)+i)*1000+Math.floor(b.z/50)+j);if(N)for(const r of N){const k=W.flora.kinds[r[4]],d=Math.hypot(r[0]-b.x,r[2]-b.z);if(k.name!=='shrub'&&d<Math.max(6.5,k.w*r[3]*.5+1.6)&&k.h*r[3]*r[6]+r[1]>b.y+1)list.push([r,k])}}
      if(list.length&&this.R()<.3){const[r,k]=list[this.R()*list.length|0],tall=k.h*r[3]*r[6];this.startle([r[0],r[1]+Math.min(tall*.85,b.y-r[1]+5),r[2]],1+(this.R()*this.R()*5|0),Math.atan2(r[0]-b.x,r[2]-b.z));this.rest=9+this.R()*22}}
    if(this.birds.some(q=>q.on)){const M=BABYLON.Matrix;let any=false;this.birds.forEach((q,i)=>{const z=M.Scaling(0,0,0);if(!q.on){z.copyToArray(this.bb[0],i*16);z.copyToArray(this.bb[1],i*32);z.copyToArray(this.bb[1],i*32+16);return}
        any=true;if(q.wait>0){q.wait-=dt}else{q.on=Math.max(0,q.on-dt);q.a+=q.turn*dt;q.x+=Math.sin(q.a)*q.v*dt;q.z+=Math.cos(q.a)*q.v*dt;q.y+=q.up*dt;q.up=Math.max(.35,q.up-dt*.9);q.v=Math.min(12,q.v+dt*2.4)}
        const far=q.on<1.2?q.on/1.2:1,s=q.s*far*1.15,f=Math.sin(SURF.t*(q.up>1.4?34:23)+q.ph)*.95+.12,B=M.Scaling(s,s,s).multiply(M.RotationYawPitchRoll(q.a,-Math.min(.6,q.up*.16),q.turn)).multiply(M.Translation(q.x,q.y,q.z));B.copyToArray(this.bb[0],i*16);
        M.RotationZ(f).multiply(M.Translation(.035,.03,0)).multiply(B).copyToArray(this.bb[1],i*32);M.Scaling(-1,1,1).multiply(M.RotationZ(-f)).multiply(M.Translation(-.035,.03,0)).multiply(B).copyToArray(this.bb[1],i*32+16)});
      this.bm.forEach(m=>{m.thinInstanceBufferUpdated('matrix');if(!any)m.setEnabled(false)})}}
}
SL.fn(Life.prototype.build,function*(){if(SL.due())yield;(yield*SL.m(this,'fences',[]));if(SL.due())yield;(yield*SL.m(this,'beasts',[]));if(SL.due())yield;(yield*SL.m(this,'flock',[]));if(SL.due())yield;(yield*SL.m(this,'crews',[]));this.folk=new Folk(this.w);(yield*SL.m(this.folk,'start',[]));this.folk.streets_=new Streets(this.w,this.folk);(yield*SL.m(this.folk.streets_,'start',[]))});
SL.fn(Life.prototype.fences,function*(){const W=this.w,L=W.line,R=rng(61),g0=hex('#8d7d68');
    for(const F of this.F){if(SL.due())yield;{if(!F.s||F.use==='glade'||F.use==='vines')continue;const g=new Geo(),run=[],h0=W.thin.q.field?0:W.thin.panel('field',3.6,-.2,1.4,[[-1.865,-1.735,-.2,1.25,g0],...[.45,.82,1.14].map(y=>[-1.8,1.8,y-.06,y+.06,g0])],256,64);const add=(s,l)=>run.push(L.off(s,F.k*l));
      const edge=l=>{for(let s=F.s[0];s<=F.s[1];s+=3.6)add(s,l)};edge(F.l[0]);for(let l=F.l[0];l<F.l[1];l+=3.6){if(SL.due())yield;add(F.s[1],l);}
      for(let s=F.s[1];s>=F.s[0];s-=3.6){if(SL.due())yield;add(s,F.l[1]);}for(let l=F.l[1];l>F.l[0];l-=3.6){if(SL.due())yield;add(F.s[0],l);}
      let q=null;for(const p of run){if(SL.due())yield;{const x=p[0],z=p[2];if(W.s2(W.cd,x,z)<7||W.s2(W.rd,x,z)<.8){q=null;continue}const y=W.h(x,z),f=.8+R()*.35,c=g0.map(v=>v*f);g.at(x,y,z,(R()-.5)*.1,R()*3,(R()-.5)*.1).box(.13,1.5,.13,0,.5,0,c).home();
        if(q&&Math.hypot(q[0]-x,q[2]-z)<6){const l=Math.hypot(q[0]-x,q[2]-z),yw=Math.atan2(x-q[0],z-q[2]);for(const h of[.45,.82,1.14]){if(SL.due())yield;g.at((q[0]+x)/2,(q[1]+y)/2+h+(R()-.5)*.05,(q[2]+z)/2,-Math.atan2(y-q[1],l),yw).box(.06,.12,l+.2,0,0,0,c).home();}W.thin.add('field',BABYLON.Matrix.Scaling(l/3.6,1,1).multiply(BABYLON.Matrix.RotationZ(Math.atan2(y-q[1],l))).multiply(BABYLON.Matrix.RotationY(yw-Math.PI/2)).multiply(BABYLON.Matrix.Translation((q[0]+x)/2,(q[1]+y)/2,(q[2]+z)/2)).m,[f,f,f])}q=[x,y,z]}}
      if(g.p.length){const m=g.mesh('fence',W.sc,this.railMat??=W.thin.solid('field',(()=>{const m=W.mat('fieldrail');new Surface(m,{d:W.tiles.dapple,a:W.tiles.wood,size:1.6,bump:1.1,shade:.8,up:true});return m})()));W.groups.push({s:(F.s[0]+F.s[1])/2,r:(F.s[1]-F.s[0])/2+110,abs:1,ms:[m]})}}}});
SL.fn(Life.prototype.beasts,function*(){const W=this.w,L=W.line,R=rng(88);this.kinds={};this.all=[];const mk=k=>this.kinds[k]??={...(q=>({q,ms:[q.B,q.N,q.H].map((g,i)=>g.mesh(k+i,W.sc,W.hide)),list:[]}))(this.shape(k))};
    W.hide=W.mat('hide');W.hide.specularColor=new BABYLON.Color3(.05,.05,.04);const S=[];
    for(const F of this.F){if(SL.due())yield;for(const[k,n]of F.beasts||[]){if(SL.due())yield;{const K=mk(k),cx=F.s[0]+(F.s[1]-F.s[0])*(.3+R()*.4);for(let i=0,t=0;i<n&&t<400;t++){if(SL.due())yield;{const herd=R()<.7,s=clamp(herd?cx+(R()-.5)*90:F.s[0]+6+R()*(F.s[1]-F.s[0]-12),F.s[0]+5,F.s[1]-5),l=F.l[0]+4+Math.pow(R(),1.35)*(Math.min(F.l[1],70)-F.l[0]-8),p=L.off(s,F.k*l),x=p[0],z=p[2];
        if(W.s2(W.cd,x,z)<10||!this.at(x,z)||this.all.some(a=>Math.hypot(a.x-x,a.z-z)<(k==='sheep'?1.5:3.2)))continue;const sl=Math.hypot(W.h(x+2,z)-W.h(x-2,z),W.h(x,z+2)-W.h(x,z-2))/4;if(sl>.42)continue;
        const f=.82+R()*.36,a={k,K,x,z,hx:x,hz:z,F,s,l,hs:s,hl:l,gv:0,gp:0,ho:0,ry:R()*6.28,up:0,t:R()*9,look:0,yaw:0,want:0,seed:R()*50,run:0,size:.93+R()*.14,c:[f,f*(.95+R()*.08),f*(.92+R()*.1)],shy:{deer:125,buck:125,horse:85,sheep:48,cow:42,calf:60}[k]*(.75+R()*.5)};
        K.list.push(a);this.all.push(a);i++;W.blot(S,x-.4,z-.3,k==='cow'||k==='horse'?1.05:.62)}}}}}
    if(S.length)W.shadeInst(S);
    for(const K of Object.values(this.kinds)){if(SL.due())yield;{K.buf=K.ms.map(()=>new Float32Array(K.list.length*16));const C=new Float32Array(K.list.flatMap(a=>[...a.c,1]));K.list.forEach((a,i)=>this.pose(a,i,K));K.ms.forEach((m,j)=>{m.thinInstanceSetBuffer('matrix',K.buf[j],16,false);m.thinInstanceSetBuffer('color',C,4,true);m.alwaysSelectAsActiveMesh=true;m.hasVertexAlpha=false})}}});
SL.fn(Life.prototype.flock,function*(){const W=this.w,[body,wing]=this.birdShape();
    this.bm=[body.mesh('bird',W.sc,W.hide),wing.mesh('wing',W.sc,W.hide)];this.birds=Array.from({length:14},()=>({on:0}));this.bb=[new Float32Array(14*16),new Float32Array(28*16)];this.bc=[(yield*SL.m(new Float32Array(14*4),'fill',[1])),(yield*SL.m(new Float32Array(28*4),'fill',[1]))];
    this.bm.forEach((m,i)=>{m.thinInstanceSetBuffer('matrix',this.bb[i],16,false);m.thinInstanceSetBuffer('color',this.bc[i],4,false);m.alwaysSelectAsActiveMesh=true;m.hasVertexAlpha=false;m.setEnabled(false)});this.rest=4;this.R=Math.random});
// smooth rounded shapes
class Skinless extends Geo{
  ring(rows,seg){let pr=null;for(const r of rows){const k=[];for(let j=0;j<=seg;j++)k.push(this.vert(...r(j/seg*6.28319)));if(pr)for(let j=0;j<seg;j++)this.i.push(pr[j],pr[j+1],k[j+1],pr[j],k[j+1],k[j]);pr=k}return this}
  // rounded body along z: [z, y, half width, half height]
  loft(S,col,seg=12){const Q=[];const n=S.length-1,m=n*3;for(let i=0;i<=m;i++){const u=i/3,k=Math.min(n-1,Math.floor(u)),t=u-k,a=S[Math.max(0,k-1)],b=S[k],c=S[k+1],d=S[Math.min(n,k+2)];Q.push(b.map((_,e)=>Math.max(e>1?.004:-9,b[e]+.5*t*(c[e]-a[e]+t*(2*a[e]-5*b[e]+4*c[e]-d[e]+t*(3*(b[e]-c[e])+d[e]-a[e]))))))}
    return this.ring(Q.map((q,i)=>a=>{const p=Q[Math.max(0,i-1)],r=Q[Math.min(m,i+1)],c=Math.cos(a),s=Math.sin(a),dz=(r[0]-p[0])||.01,sl=-(((r[2]-p[2])*Math.abs(c)+(r[3]-p[3])*Math.abs(s))/dz),l=Math.hypot(c,s,sl);return[[c*q[2],q[1]+s*q[3],q[0]],[c/l,s/l,sl/l],col(i/m,s)]}),seg)}
  tube(P,cols,seg=6){return this.ring(P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1,e=d.map(v=>v/l),h=Math.abs(e[2])>.8?[1,0,0]:[0,0,1];let s=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]];const m=Math.hypot(...s);s=s.map(v=>v/m);const w=[e[1]*s[2]-e[2]*s[1],e[2]*s[0]-e[0]*s[2],e[0]*s[1]-e[1]*s[0]];return t=>{const n=[0,1,2].map(q=>s[q]*Math.cos(t)+w[q]*Math.sin(t));return[[0,1,2].map(q=>p[q]+n[q]*p[3]),n,cols[i]]}}),seg)}
}

// ---- two-man crews felling redwoods by hand
Object.assign(Life.prototype,{
  sites(){const W=this.w,L=W.line;this.crew=[];for(const[a,b]of W.part.crews){let best=1e9,pick=null;for(let s=a;s<b;s+=8)for(const k of[1,-1])for(const l of[12.5,15,18]){const p=L.off(s,k*l),q=L.at(s),h=W.h(p[0],p[2]),sl=Math.hypot(W.h(p[0]+3,p[2])-W.h(p[0]-3,p[2]),W.h(p[0],p[2]+3)-W.h(p[0],p[2]-3))/6;if(W.s2(W.cd,p[0],p[2])<15||this.at(p[0],p[2])||W.inBridge(s,14))continue;const c=sl*9+Math.abs(h-q.y-1.2)+(k<0?.6:0)+Math.abs(l-15)*.1;if(c<best){best=c;pick={s,k,l,x:p[0],z:p[2],y:h}}}
      if(!pick)continue;const i=this.F.push({use:'work'})-1,c=this.c;pick.ry=Math.atan2(L.at(pick.s).x-pick.x,L.at(pick.s).z-pick.z);for(let u=0;u<pick.l+7;u+=3)for(let v=-10;v<=10;v+=3){if(u<pick.l-8&&Math.abs(v)>7)continue;const p=L.off(pick.s+v,pick.k*u);const A=Math.round(p[0]/c),B=Math.round(p[2]/c);if(!this.f[B*this.nx+A])this.f[B*this.nx+A]=i+1}
      this.crew.push(pick)}},
  man(o){if(typeof CROWDFILM!=='undefined'&&FILM.on)return CROWDFILM.logger(o);const lo=new Skinless(),up=new Skinless(),sk=hex(o.skin),bt=hex('#3a2618'),tr=hex(o.trousers),sh=hex(o.shirt),ht=hex(o.hat),sus=hex('#2a2320');
    for(const[x,z]of[[-.13,.3],[.14,-.24]]){lo.tube([[x*.7,.92,z*.12,.1],[x,.52,z*.75,.085],[x,.3,z,.078],[x,.28,z,.09]],[tr,tr,tr,tr],9);lo.tube([[x,.34,z,.06],[x,.12,z,.058],[x,.05,z+.02,.062],[x,.03,z+.13,.055],[x,.03,z+.2,.03]],[bt,bt,bt,bt,bt],8)}lo.loft([[-.11,.9,.12,.08],[0,.92,.17,.12],[.11,.9,.12,.08]],()=>tr);
    const st=(t,a)=>o.stripe&&Math.sin(a*26)>.2?sh.map(v=>v*1.5):sh; // torso stands up along y
    up.tube([[0,-.06,0,.13],[0,.04,.005,.155],[0,.25,.02,.175],[0,.42,.015,.185],[0,.52,0,.13],[0,.56,0,.06]],[tr,sh,sh,sh,sh,sh],14);
    for(const e of[-1,1])up.tube([[e*.075,.02,.158,.014],[e*.085,.26,.19,.014],[e*.1,.45,.165,.014],[e*.09,.54,.03,.014],[e*.06,.3,-.17,.014],[e*.03,.05,-.155,.014]],Array(6).fill(sus),4);
    up.tube([[0,.52,.01,.055],[0,.62,.02,.052]],[sk,sk],8);up.loft([[-.09,.72,.05,.07],[-.03,.72,.082,.115],[.05,.71,.078,.115],[.1,.69,.045,.075]],(t,a)=>a<-.45&&t>.5&&o.beard?hex(o.hair):sk);up.blob(.02,1.2,0,.7,.115,sk,sk);up.box(.085,.022,.02,0,.672,.108,hex(o.hair));for(const e of[-1,1]){up.blob(.011,1,e*.032,.728,.098,[.05,.04,.03],[.08,.06,.05]);up.blob(.02,1.4,e*.084,.7,0,sk,sk)}
    up.tube([[0,.76,0,.175],[0,.772,0,.17],[0,.775,0,.1],[0,.85,-.005,.092],[0,.88,-.005,.07],[0,.885,-.005,.002]],[ht,ht,sus,ht,ht,ht.map(v=>v*.85)],14);
    const ua=new Skinless(),fa=new Skinless();ua.tube([[0,0,0,.062],[0,0,.15,.056],[0,0,.29,.05]],[sh,sh,sh],8);fa.tube([[0,0,0,.05],[0,0,.1,.05],[0,0,.13,.04],[0,0,.24,.034],[0,0,.3,.045],[0,0,.34,.03]],[sh,sh,sk,sk,sk,sk],8);return[lo,up,ua,fa]},
  crews:SL.fn({crews(){const W=this.w,sc=W.sc,wood=hex('#6b4a30'),pale=hex('#c9855a'),steel=hex('#8b9095'),bark=hex('#6a4636'),kits=[{skin:'#c98f6c',trousers:'#4a4034',shirt:'#7b2d26',hat:'#4d4436',hair:'#3b2a1c'},{skin:'#bb8361',trousers:'#3c4656',shirt:'#5d6b78',hat:'#8a7a5c',hair:'#6b4b2a',stripe:1,beard:1}],proto=kits.map(k=>this.man(k).map((g,i)=>{const m=g.mesh('logger'+i,sc,W.hide);m.setEnabled(false);return m}));
    const M=BABYLON.Matrix;this.crew.forEach((c,n)=>{const g=new Geo(),y=W.h(c.x,c.z),nd=c.node=new BABYLON.TransformNode('crew',sc);nd.position.set(c.x,y,c.z);nd.rotation.y=c.ry;const R=.97,Y=.98;c.R=R;
      // the notch faces the track, the saw works in from behind, a cut log lies to one side
      g.cyl(R*.98,R*.98,.05,0,Y,-.02,'y',hex('#1c130e'),20,false);g.at(0,0,.06).cyl(R*1.1,R*1.04,.2,0,.64,0,'y',pale,20,false).home();
      const lx=n%2?4.6:-4.6;g.at(lx,W.h(...(([a,b])=>[c.x+a*Math.cos(c.ry)+b*Math.sin(c.ry),c.z-a*Math.sin(c.ry)+b*Math.cos(c.ry)])([lx,-2]))-y+.62,-2,0,.35,0).cyl(.7,.62,4.6,0,0,0,'z',bark,16,false);for(const e of[-1,1])g.cyl(e<0?.66:.58,e<0?.66:.58,.03,0,0,e*2.3,'z',pale,16).cyl(.3,.3,.04,0,0,e*2.305,'z',pale.map(v=>v*.8),12);g.home();
      g.at(1.15,.42,1.05,.2,.5,.5).cyl(.02,.02,.9,0,0,0,'y',hex('#b08a58'),6).box(.03,.14,.24,0,.42,.05,steel).home();for(let i=0;i<26;i++){const a=(i*2.4)%6.28,r=.2+(i%7)*.1;g.at(Math.cos(a)*r*1.4,.03,-R-.15-Math.abs(Math.sin(a))*r,0,a,0).box(.16,.03,.05,0,0,0,pale).home()}
      const base=g.mesh('crewkit',sc,W.solid);base.parent=nd;
      const s=new Geo(),len=3.5;s.box(len,.13,.012,0,0,0,steel);for(let i=0;i<46;i++)s.box(.03,.05,.014,-len/2+.1+i*(len-.2)/45,-.08,0,i%5?steel:[.35,.37,.4]);for(const e of[-1,1])s.cyl(.02,.02,.36,e*(len/2-.03),.13,0,'y',wood,8);c.saw=s.mesh('saw',sc,W.hide);c.saw.parent=nd;c.saw.rotation.x=Math.PI/2;c.saw.position.set(0,Y,-.5);
      c.men=[-1,1].map((e,i)=>({e,m:proto[i].flatMap((p,j)=>(j<2?[0]:[0,1]).map(()=>{const q=p.clone('man');q.parent=nd;q.setEnabled(true);return q})),wave:0}));c.ph=n*2;c.meshes=nd.getChildMeshes();c.meshes.forEach(m=>{m.alwaysSelectAsActiveMesh=false});nd.setEnabled(false);c.on=false});
    const tree=W.flora.first[0],k=W.flora.kinds[tree];for(const c of this.crew){const r=[c.x,W.h(c.x,c.z)-.05,c.z,.85,tree,1.02,1,0,1.3,1],nk=(c.x/50|0)*1000+(c.z/50|0),near=W.flora.near;if(!near.has(nk))near.set(nk,[]);near.get(nk).push(r)}}}.crews,function*(){const W=this.w,sc=W.sc,wood=hex('#6b4a30'),pale=hex('#c9855a'),steel=hex('#8b9095'),bark=hex('#6a4636'),kits=[{skin:'#c98f6c',trousers:'#4a4034',shirt:'#7b2d26',hat:'#4d4436',hair:'#3b2a1c'},{skin:'#bb8361',trousers:'#3c4656',shirt:'#5d6b78',hat:'#8a7a5c',hair:'#6b4b2a',stripe:1,beard:1}],proto=kits.map(k=>this.man(k).map((g,i)=>{const m=g.mesh('logger'+i,sc,W.hide);m.setEnabled(false);return m}));
    const M=BABYLON.Matrix;this.crew.forEach((c,n)=>{const g=new Geo(),y=W.h(c.x,c.z),nd=c.node=new BABYLON.TransformNode('crew',sc);nd.position.set(c.x,y,c.z);nd.rotation.y=c.ry;const R=.97,Y=.98;c.R=R;
      // the notch faces the track, the saw works in from behind, a cut log lies to one side
      g.cyl(R*.98,R*.98,.05,0,Y,-.02,'y',hex('#1c130e'),20,false);g.at(0,0,.06).cyl(R*1.1,R*1.04,.2,0,.64,0,'y',pale,20,false).home();
      const lx=n%2?4.6:-4.6;g.at(lx,W.h(...(([a,b])=>[c.x+a*Math.cos(c.ry)+b*Math.sin(c.ry),c.z-a*Math.sin(c.ry)+b*Math.cos(c.ry)])([lx,-2]))-y+.62,-2,0,.35,0).cyl(.7,.62,4.6,0,0,0,'z',bark,16,false);for(const e of[-1,1])g.cyl(e<0?.66:.58,e<0?.66:.58,.03,0,0,e*2.3,'z',pale,16).cyl(.3,.3,.04,0,0,e*2.305,'z',pale.map(v=>v*.8),12);g.home();
      g.at(1.15,.42,1.05,.2,.5,.5).cyl(.02,.02,.9,0,0,0,'y',hex('#b08a58'),6).box(.03,.14,.24,0,.42,.05,steel).home();for(let i=0;i<26;i++){const a=(i*2.4)%6.28,r=.2+(i%7)*.1;g.at(Math.cos(a)*r*1.4,.03,-R-.15-Math.abs(Math.sin(a))*r,0,a,0).box(.16,.03,.05,0,0,0,pale).home()}
      const base=g.mesh('crewkit',sc,W.solid);base.parent=nd;
      const s=new Geo(),len=3.5;s.box(len,.13,.012,0,0,0,steel);for(let i=0;i<46;i++)s.box(.03,.05,.014,-len/2+.1+i*(len-.2)/45,-.08,0,i%5?steel:[.35,.37,.4]);for(const e of[-1,1])s.cyl(.02,.02,.36,e*(len/2-.03),.13,0,'y',wood,8);c.saw=s.mesh('saw',sc,W.hide);c.saw.parent=nd;c.saw.rotation.x=Math.PI/2;c.saw.position.set(0,Y,-.5);
      c.men=[-1,1].map((e,i)=>({e,m:proto[i].flatMap((p,j)=>(j<2?[0]:[0,1]).map(()=>{const q=p.clone('man');q.parent=nd;q.setEnabled(true);return q})),wave:0}));c.ph=n*2;c.meshes=nd.getChildMeshes();c.meshes.forEach(m=>{m.alwaysSelectAsActiveMesh=false});nd.setEnabled(false);c.on=false});
    const tree=W.flora.first[0],k=W.flora.kinds[tree];for(const c of this.crew){if(SL.due())yield;{const r=[c.x,W.h(c.x,c.z)-.05,c.z,.85,tree,1.02,1,0,1.3,1],nk=(c.x/50|0)*1000+(c.z/50|0),near=W.flora.near;if(!near.has(nk))near.set(nk,[]);near.get(nk).push(r)}}}),
  work(dt,train,cam,snd){const P=train.loco.m.position,V3=(a,b,c)=>new BABYLON.Vector3(a,b,c);for(const c of this.crew){const d=Math.hypot(c.x-cam.x,c.z-cam.z),on=d<330*SURF.reach&&SKY.alt>0;if(c.on!==on){c.on=on;c.node.setEnabled(on)}if(!on)continue;
      const tr=Math.hypot(c.x-P.x,c.z-P.z);if(SURF.horn!=null&&SURF.t-SURF.horn<1&&tr<170)c.stop=5.5;c.stop=(c.stop||0)-dt;const wv=c.stop>0,sp=wv?0:1;c.go=(c.go??1)+(sp-(c.go??1))*Math.min(1,dt*4);const p0=c.ph;c.ph+=dt*4.1*c.go;const x=Math.sin(c.ph)*.3;c.saw.position.x=x;
      if(snd?.c&&snd.on&&d<75&&c.go>.6&&Math.cos(p0)*Math.cos(c.ph)<0)snd.hit(.05*(1-d/75),Math.cos(c.ph)>0?1500:1150,.52,1.6);
      for(const q of c.men){const e=q.e,[lo,up,ul,ur,fl,fr]=q.m,hand=x+e*1.72,lean=clamp(-(x*e)*1.05+.34,0,.7),wav=q.wave+=((wv&&e>0?1:0)-q.wave)*Math.min(1,dt*3.5);lo.position.set(e*2.32,0,-.5);lo.rotation.y=-e*Math.PI/2;
        const hip=V3(e*2.32,.92,-.5);up.position.copyFrom(hip);up.rotation.set(lean*(1-wav*.8),-e*Math.PI/2+(wv?e*.9*(q.wave>.1?1:.5):0),0);up.computeWorldMatrix(true);const T=BABYLON.Matrix.RotationYawPitchRoll(up.rotation.y,up.rotation.x,0).multiply(BABYLON.Matrix.Translation(hip.x,hip.y,hip.z));
        [[ul,fl,-1],[ur,fr,1]].forEach(([u,f,s])=>{const S=BABYLON.Vector3.TransformCoordinates(V3(s*.2,.45,0),T);let H=V3(hand,.98+(s>0?.05:-.05)+.12,-.5+(s*e)*.03);if(s>0&&wav>.02){const w=BABYLON.Vector3.TransformCoordinates(V3(.42+Math.sin(SURF.t*7)*.13,.98,.12),T);H=BABYLON.Vector3.Lerp(H,w,wav)}
          const D=H.subtract(S),l=Math.min(D.length(),.6),dir=D.normalize(),a=.3,b=.31,k=(l*l+a*a-b*b)/(2*l),o=Math.sqrt(Math.max(0,a*a-k*k)),side=BABYLON.Vector3.TransformNormal(V3(s*.75,-.65,-.2),T),pn=side.subtract(dir.scale(BABYLON.Vector3.Dot(side,dir))).normalize(),E=S.add(dir.scale(k)).add(pn.scale(o));
          const aim=(m,A,B)=>{const v=B.subtract(A);m.position.copyFrom(A);m.rotation.set(-Math.atan2(v.y,Math.hypot(v.x,v.z)),Math.atan2(v.x,v.z),0)};aim(u,S,E);aim(f,E,H)})}}}
});
