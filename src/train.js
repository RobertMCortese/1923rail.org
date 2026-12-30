// The three dials in the cab: x, y, size, top of the scale, step between numbers, title. A passenger engine of the time had one for steam, a large
// one for air (red hand the main reservoir, 130 pounds; black hand the brake pipe, 110) and a small one (red hand the brake cylinders, black the pipe).
// Figures and hands from the Traveling Engineers' Association examination book: https://gutenberg.org/files/17783/17783-h/17783-h.htm
// A small steam train: engine, tender and three coaches. Each vehicle faces +z, origin at rail height.
'use strict';
const STEP=v=>Math.round(v*512)/1024; // half of v, on a whole step of the graphics card's numbers
const DIALS=[[-.33,3.2,.135,240,40,'STEAM'],[.33,3.2,.135,160,20,'AIR'],[0,3.12,.105,160,40,'BRAKE']],DIAL=(v,m)=>-2.3+4.6*clamp(v/m,0,1);
class Train{
  constructor(world){this.w=world;this.sc=world.sc;this.v=0;this.throttle=0;this.brake=0;this.s=world.part===PARTS[0]?world.depots[0].s+50:112;this.wheel=0;
    const blk=hex('#26292b'),mat=world.mat('train',{specularColor:new BABYLON.Color3(.25,.25,.25),specularPower:50});this.mat=mat;
    this.cars=[];
    const add=(g,len,d)=>{const m=g.mesh('car',this.sc,mat);m.alwaysSelectAsActiveMesh=true;const c={m,len,d};this.cars.push(c);return c};
    const e=this.engine(blk);this.loco=add(e,12.4,3);this.drivers(blk);
    this.tender=add(this.tenderGeo(blk),7.4,2.2);this.letter(this.tender.m,'SOUTHERN PACIFIC',5.6,.62,1.485,2.2,0,'#26292b','#e6dcc0');
    if(world.part.mixed)['box','box','flat','box'].forEach((k,i)=>add(this.freightCar(k,i),11.3,3.3)); // a mixed train: freight cars, then one coach
    this.coaches=(world.part.mixed?[0]:[0,1,2]).map(i=>{const c=add(this.coach(i),18.6,6.2);this.letter(c.m,'SOUTHERN PACIFIC',6.5,.36,1.5,3.6,0,'#2f4636','#e2c06a');return c});
    this.stack=new BABYLON.TransformNode('stack',this.sc);this.stack.parent=this.loco.m;this.stack.position.set(0,4.75,4.15);this.cabLive();
    this.place()}
  get cab(){return{x:1.1,y:3.36,z:-3.427,lamp:[3.75,-4.6]}}
  get nose(){return[3.05,6.55]}
  get beam(){return[0,3.9,5.3]}
  get car(){return{x:1,z0:-7.68,dz:1.64,rows:9,sit:2.66,up:2.95}}
  letter(par,text,w,h,x,y,z,bg,fg){const mt=this.w.label(text+w,w,h,bg,fg),K=World.lettering,k=[text+w,w,h,bg,fg,undefined].join('|'),t=mt.diffuseTexture;if(!K.has(k)){K.set(k,t);const c=t.getContext(),H=Math.round(1024*h/w);c.fillStyle=bg;c.fillRect(0,0,1024,H);c.fillStyle=fg;let q=H*.8;do{c.font=`700 ${q}px Georgia,serif`;q*=.94}while(c.measureText(text).width>960);c.fillText(text,512,H*.54);t.update()}mt.emissiveColor.set(0,0,0);
    mt.backFaceCulling=true;for(const k of[-1,1]){const p=BABYLON.MeshBuilder.CreatePlane('txt',{width:w,height:h},this.sc);p.material=mt;p.parent=par;p.position.set(x*k,y,z);p.rotation.y=k<0?Math.PI/2:-Math.PI/2;p.isPickable=false}}
  engine(k){const g=new Geo(),gr=hex('#55595b'),red=hex('#7d2e23'),brass=hex('#c79a45'),dk=hex('#17191a'),wood=hex('#6b4a30'),cr=hex('#e9e1cb');
    g.cyl(.86,.8,5.9,0,2.72,.75,'z',k,20).cyl(.87,.87,1.3,0,2.72,4.3,'z',gr,20).cyl(.7,.62,.16,0,2.72,5.02,'z',gr,18).cyl(.12,.12,.12,0,2.72,5.14,'z',brass,8);
    for(const z of[-1.6,.2,1.9,3.5])g.cyl(.885,.885,.07,0,2.72,z,'z',brass,20,false);
    g.cyl(.24,.33,1.2,0,4.05,4.15,'y',k,12).cyl(.4,.4,.14,0,4.68,4.15,'y',k,12);                      // smokestack
    g.cyl(.38,.34,.7,0,3.8,2,'y',k,12).blob(.35,.6,0,4.15,2,k,k).cyl(.42,.38,.8,0,3.85,-.3,'y',k,12).blob(.39,.6,0,4.25,-.3,brass,brass); // domes
    g.cyl(.2,.1,.34,0,3.85,3.1,'y',brass,10).box(.6,.05,.08,0,4.08,3.1,k);                              // bell
    g.box(.62,.66,.5,0,3.9,4.85,k).cyl(.25,.25,.06,0,3.92,5.12,'z',hex('#fff3c4'),12);                  // headlamp
    g.box(1.9,.5,9.8,0,1.05,.2,dk).box(2.9,.1,7,0,1.92,1.55,hex('#3a3d3f')).box(1.6,1.42,1.78,0,2.01,-1.89,k);     // frame, footplate, firebox
    for(const x of[-1,1]){g.cyl(.37,.37,1.15,x*1.12,1.05,3.95,'z',k,14).cyl(.2,.2,.95,x*1.1,1.62,3.95,'z',k,10).cyl(.26,.26,1.7,x*1.18,2.25,.6,'z',k,10);g.cyl(.03,.03,6.9,x*.99,3.05,1.2,'z',brass,6,false)}
    g.box(2.7,.35,.25,0,1.02,5.55,red);for(let i=-5;i<=5;i++){const x=i*.24;g.face([[x-.045,.92,5.6],[x+.045,.92,5.6],[x*.72+.045,.16,6.35-Math.abs(i)*.09],[x*.72-.045,.16,6.35-Math.abs(i)*.09]],k,[0,.5,1])}
    g.box(2.2,.1,.1,0,.18,5.9,k);
    // cab, open windows
    const F=-2.55,B=-5.3,cz=(F+B)/2,l=F-B;g.box(2.9,.1,l+.3,0,1.6,cz,wood);
    for(const x of[-1.42,1.42]){g.box(.08,1.12,l,x,2.18,cz,k).box(.08,.34,l,x,4.02,cz,k);for(const z of[F-.03,B+.05])g.box(.05,1.2,.045,x,3.3,z,k);g.box(.2,.07,1.9,x*1.02,2.77,cz,wood)}
    for(const x of[-1,1]){g.box(.56,1.2,.08,x*1.16,2.2,F,k).box(.56,.3,.08,x*1.16,4.05,F,k)}g.box(1.76,.45,.08,0,3.97,F,k);
    for(let i=0;i<6;i++){const a=-1+i/3,b=-1+(i+1)/3,y=q=>4.2+.34*(1-q*q);g.face([[a*1.62,y(a),F+.45],[b*1.62,y(b),F+.45],[b*1.62,y(b),B-.55],[a*1.62,y(a),B-.55]],k,[(a+b),2,0])}
    this.cabFit(g,F,B,k);
    for(const z of[4.7,3.2])for(const x of[-.76,.76])g.cyl(.38,.38,.12,x,.38,z,'x',hex('#3b3e40'),14);
    return g}
  // Everything the crew can touch, all of it bolted to the back of the boiler or to the floor
  cabFit(g,F,B,k){const H=F-.25,iron=hex('#3b4043'),dk=hex('#1b1e20'),brass=hex('#d0a04c'),cop=hex('#b06a3c'),steel=hex('#a4a9ab'),wood=hex('#8a5a34'),paint=hex('#4d6657'),pale=hex('#fffdf2'),cz=(F+B)/2,l=F-B;
    g.cyl(.86,.86,.6,0,2.72,H+.3,'z',iron,40).cyl(.885,.885,.06,0,2.72,H+.05,'z',dk,40).box(1.6,1.12,.05,0,2.16,H+.01,iron); // boiler runs into the cab and ends in a flat plate
    for(let i=0;i<=22;i++){const a=-.12+i/22*3.38;g.cyl(.013,.02,.02,Math.cos(a)*.81,2.72+Math.sin(a)*.81,H-.008,'z',steel,6)}
    for(const x of[-.76,.76])for(let y=1.75;y<2.6;y+=.11)g.cyl(.013,.02,.02,x,y,H-.022,'z',steel,6);
    // fire door: ring, two leaves with a line of firelight between them, hinges and a latch
    const fy=2.2,D=H-.04;g.cyl(.3,.3,.05,0,fy,D,'z',dk,28).cyl(.255,.255,.03,0,fy,D-.035,'z',[1,.45,.12],28);
    for(const e of[-1,1]){const P=[];for(let i=0;i<=12;i++){const a=-Math.PI/2+i/12*Math.PI;P.push([e*(.014+Math.cos(a)*.228),fy+Math.sin(a)*.236,D-.055])}g.face(P,iron,[0,0,-1]);for(const y of[-.11,.11])g.box(.3,.035,.02,e*.2,fy+y,D-.063,dk).cyl(.022,.022,.08,e*.345,fy+y,D-.03,'y',steel,8);g.box(.02,.16,.03,e*.05,fy,D-.075,steel)}
    g.box(.8,.04,.22,0,fy-.36,H-.12,dk);
    // gauges on a brass turret, each with its own pipe
    g.cyl(.035,.035,.62,0,3.47,H-.05,'x',brass,12);for(const x of[-.2,0,.2])g.cyl(.03,.03,.04,x,3.47,H-.1,'z',hex('#8c2f28'),10).cyl(.01,.01,.06,x,3.47,H-.07,'z',brass,6);
    for(const[x,y,r]of DIALS){g.cyl(.011,.011,3.47-y,x*.85,(3.47+y)/2,H-.03,'y',cop,6).cyl(r,r,.09,x,y,H-.045,'z',brass,28).cyl(r*.86,r*.86,.01,x,y,H-.092,'z',pale,28);
      }
    // water glass and try cocks
    for(const e of[-1,1]){const x=e*.6;g.cyl(.013,.013,.3,x,2.86,H-.066,'y',hex('#eef3ee'),8);for(const y of[2.7,3.02])g.box(.045,.05,.09,x,y,H-.045,brass)}
    for(let i=0;i<3;i++)g.cyl(.016,.016,.08,.45,2.66+i*.09,H-.04,'z',brass,8).box(.055,.012,.012,.45,2.66+i*.09,H-.085,brass);
    // throttle: a long lever pivoted on the boiler, reaching across to the driver
    g.cyl(.05,.05,.12,.0,2.86,H-.06,'z',brass,14);
    // reversing lever on its notched quadrant, and the brake stand
    const jx=1.16;g.box(.1,.08,.5,jx,1.69,H-.14,dk);for(let i=0;i<9;i++){const a=-.42+i*.105;g.at(jx+.035,1.7+Math.cos(a)*.62,H-.14+Math.sin(a)*.62,a,0,0).box(.018,.05,.07,0,0,0,steel).home()}
    g.at(jx,1.7,H-.14,.2,0,0).box(.03,.98,.05,0,.49,0,steel).cyl(.024,.024,.15,0,1.03,0,'y',wood,10).box(.012,.16,.02,0,.93,-.05,steel).home();
    g.cyl(.024,.024,.95,.92,2.1,H-.05,'y',cop,10).cyl(.06,.06,.1,.92,2.61,H-.05,'y',brass,16).cyl(.075,.075,.02,.92,1.66,H-.05,'y',dk,14);
    // painted lining, boarded ceiling, seats
    for(const e of[-1,1]){g.box(.012,1.08,l-.06,e*1.374,2.19,cz,paint).box(.012,.32,l-.06,e*1.374,4.02,cz,paint).box(.52,1.14,.012,e*1.16,2.2,F-.048,paint).box(.52,.28,.012,e*1.16,4.05,F-.048,paint);for(let z=B+.3;z<F-.1;z+=.34)g.box(.016,1.08,.02,e*1.366,2.19,z,dk);
      g.box(.5,.1,.55,e*1.08,2.24,-4.3,hex('#6b3a2a')).box(.44,.56,.46,e*1.1,1.92,-4.3,wood).box(.42,.46,.08,e*1.1,2.55,-4.62,hex('#6b3a2a'))}
    g.box(1.76,.4,.012,0,3.97,F-.048,paint);const y=q=>4.15+.34*(1-q*q);for(let i=0;i<12;i++){const a=-.88+i*.1467,b=a+.139;g.face([[a*1.62,y(a),F-.05],[b*1.62,y(b),F-.05],[b*1.62,y(b),B-.5],[a*1.62,y(a),B-.5]],i%2?[.55,.47,.36]:[.5,.42,.32],[0,-1,0])}
    for(let x=-1.3;x<1.4;x+=.2)g.box(.012,.012,l+.2,x,1.654,cz,dk);return g}
  // what moves in the cab: hands of the dials, water in the glasses, the throttle lever and the brake handle
  cabLive(){const H=-2.8,sc=this.sc,root=this.gear=new BABYLON.TransformNode('gear',sc);root.parent=this.loco.m;const steel=hex('#a4a9ab'),wood=hex('#8a5a34'),brass=hex('#d0a04c');
    const S=512,t=new BABYLON.DynamicTexture('dials',{width:S*3,height:S},sc,true),x=t.getContext();x.textAlign='center';x.textBaseline='middle';
    DIALS.forEach(([,,,top,step,name],i)=>{const X=S*(i+.5),Y=S/2,f=(n,b)=>`${b} ${n}px Georgia,serif`;x.fillStyle='#f6f1de';x.fillRect(S*i,0,S,S);x.fillStyle=x.strokeStyle='#1b1a17';for(let v=0;v<=top;v+=step/4){const a=DIAL(v,top),big=v%step===0;x.lineWidth=big?7:3;x.beginPath();x.moveTo(X+Math.sin(a)*238,Y-Math.cos(a)*238);x.lineTo(X+Math.sin(a)*(big?204:220),Y-Math.cos(a)*(big?204:220));x.stroke();if(big){x.font=f(50,700);x.fillText(v,X+Math.sin(a)*164,Y-Math.cos(a)*164)}}
      x.font=f(44,700);x.fillText(name,X,Y+92);x.font=f(27,400);x.fillText('POUNDS',X,Y+134)});t.update();t.anisotropicFilteringLevel=16;
    const fm=this.w.mat('dials',{diffuseTexture:t}),P=(n,p,m)=>{m.parent=p;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;return m};fm.emissiveColor.set(.06,.055,.045);
    DIALS.forEach(([X,Y,R],i)=>{const n=28,pos=[0,0,0],uv=[(i+.5)/3,.5],nor=[0,0,-1],ix=[];for(let k=0;k<=n;k++){const a=k/n*Math.PI*2,q=R*.86;pos.push(Math.sin(a)*q,Math.cos(a)*q,0);uv.push((i+.5+Math.sin(a)*.49)/3,.5+Math.cos(a)*.49);nor.push(0,0,-1);if(k)ix.push(0,k,k+1)}const v=new BABYLON.VertexData();Object.assign(v,{positions:pos,uvs:uv,normals:nor,indices:ix});const m=new BABYLON.Mesh('face',sc);v.applyToMesh(m);m.material=fm;P(0,root,m).position.set(X,Y,H-.0985)});
    const hand=(d,c,l,z)=>{const[X,Y,R]=DIALS[d],m=P(0,root,new Geo().box(.009,R*l,.003,0,R*(l/2-.12),0,hex(c)).cyl(.012,.012,.004,0,0,0,'z',hex('#1b1e20'),10).mesh('hand',sc,this.mat));m.position.set(X,Y,H-z);return m};
    this.hands=[[hand(0,'#1b1a17',.8,.104),240,'steam'],[hand(1,'#b3261c',.62,.104),160,'main'],[hand(1,'#1b1a17',.8,.109),160,'pipe'],[hand(2,'#b3261c',.62,.104),160,'cyl'],[hand(2,'#1b1a17',.8,.109),160,'pipe']];
    this.water=[-.6,.6].map(X=>{const m=P(0,root,new Geo().cyl(.0155,.0155,.27,0,.135,0,'y',hex('#5f8f97'),10).mesh('glass',sc,this.mat));m.position.set(X,2.725,H-.068);return m});
    this.lever=P(0,root,new Geo().box(.68,.04,.022,.33,0,0,steel).cyl(.024,.024,.17,.72,0,0,'x',wood,10).mesh('lever',sc,this.mat));this.lever.position.set(0,2.86,H-.13);
    this.handle=P(0,root,new Geo().box(.03,.022,.22,0,0,-.1,brass).cyl(.02,.02,.07,0,.03,-.2,'y',wood,8).mesh('handle',sc,this.mat));this.handle.position.set(.92,2.68,H-.05);this.press={steam:182,main:130,pipe:110,cyl:0,glass:.55,pump:1}}
  // The fireman keeps the boiler near 190 pounds; working hard pulls it down, and it climbs again when the engine drifts or stands.
  // Setting the brake lets air out of the pipe and into the cylinders; letting it off draws on the reservoir until the pump catches up.
  dials(dt){const p=this.press,to=(k,v,sec)=>p[k]+=(v-p[k])*(1-Math.exp(-dt/sec)),v=Math.abs(this.v),b=this.brake,E=this.eng?.on;
    if(!E){to('steam',192-this.throttle*Math.min(1,v/9+.15)*34,this.throttle>.05?70:45);const want=110-24*b,rise=want>p.pipe+.5&&p.main>p.pipe+6;const was=p.pipe;to('pipe',want,b*24>110-p.pipe?1.6:3.2);if(p.pipe>was)p.main-=(p.pipe-was)*.55;
    if(p.main<121)p.pump=1;else if(p.main>=130)p.pump=0;if(p.pump)p.main=Math.min(130,p.main+dt*.55);to('cyl',b*60,b*60>p.cyl?1.1:2.2)}
    // the glass is at the back of the boiler, so the water stands higher in it going up a grade, and moves when the train gains or loses speed
    const g=this.w.line.at(this.s-this.dir*8).g*this.dir;to('glass',clamp((E?this.water0:.52)+g*(E?5:9)+(this.acc||0)*.28,.08,.96),1.4);const near=dt===0||this.gear.near!==false;if(!near)return;
    const T=this.wheel*4,j=this.throttle*Math.min(1,v)*.006;for(const[m,top,k]of this.hands)m.rotation.z=-DIAL(p[k],top)-(k==='steam'?Math.sin(T)*j:0);for(const m of this.water)m.scaling.y=p.glass;this.lever.rotation.z=.14-(E?this.leverAt:this.throttle)*.3;this.handle.rotation.y=.9-b*1.5}
  drivers(k){this.axles=[];const rim=hex('#4a4e50'),sp=hex('#7d2e23');
    for(const z of[1.75,.05,-1.65]){const g=new Geo();g.cyl(.08,.08,1.5,0,0,0,'x',k,8);for(const x of[-.76,.76]){g.cyl(.74,.74,.13,x,0,0,'x',rim,22,false).cyl(.62,.62,.12,x,0,0,'x',rim,22,false);
        for(let i=0;i<22;i++){const a=i/22*6.2832,b=(i+1)/22*6.2832,X=x+Math.sign(x)*.065;g.face([[X,Math.cos(a)*.62,Math.sin(a)*.62],[X,Math.cos(b)*.62,Math.sin(b)*.62],[X,Math.cos(b)*.74,Math.sin(b)*.74],[X,Math.cos(a)*.74,Math.sin(a)*.74]],rim,[x,0,0])}
        for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.at(x,Math.cos(a)*.34,Math.sin(a)*.34,a,0,0).box(.07,.6,.07,0,0,0,sp).home()}
        g.at(x,-.42,0,0,0,0).box(.13,.26,.6,0,0,0,sp).home().cyl(.12,.12,.2,x,0,0,'x',rim,10)}
      const m=g.mesh('axle',this.sc,this.mat);m.parent=this.loco.m;m.position.set(0,.74,z);m.alwaysSelectAsActiveMesh=true;this.axles.push(m)}
    const st=hex('#a9adaf');this.rods=[-1,1].map(x=>{const g=new Geo().box(.06,.13,3.6,0,0,0,st);for(const z of[-1.7,0,1.7])g.cyl(.12,.12,.12,0,0,z,'x',st,10);const m=g.mesh('rod',this.sc,this.mat);m.parent=this.loco.m;m.alwaysSelectAsActiveMesh=true;
      const h=new Geo().box(.07,.12,2.55,0,0,1.27,st).mesh('main',this.sc,this.mat);h.parent=this.loco.m;h.alwaysSelectAsActiveMesh=true;return{x,m,h}})}
  truck(g,z,r=.42){const k=hex('#2d3032');for(const a of[-.95,.95])for(const x of[-.76,.76])g.cyl(r,r,.12,x,r,z+a,'x',hex('#45494b'),14);for(const x of[-.95,.95])g.box(.12,.24,2.7,x,.55,z,k);g.box(1.9,.3,.5,0,.6,z,k)}
  tenderGeo(k){const g=new Geo();this.truck(g,2);this.truck(g,-2);g.box(2.7,.25,7,0,1.02,0,hex('#1d1f20')).box(2.9,1.65,6.7,0,1.98,0,k).box(2.6,.35,3.2,0,2.95,1.4,k);
    const R=rng(6);for(let i=0;i<26;i++)g.blob(.32+R()*.3,.7,(R()-.5)*2,3.05+R()*.25,.2+R()*2.5,hex('#101112'),hex('#33363a'));g.cyl(.3,.3,.2,0,2.9,-2.2,'y',k,12);return g}
  coach(n){const g=new Geo(),grn=hex('#2f4636'),dk=hex('#24372b'),roof=hex('#3c3f40'),wood=hex('#7a5233'),ceil=hex('#e6dcc2'),red=hex('#7c2f2b'),brass=hex('#c79a45');this.truck(g,6.2);this.truck(g,-6.2);
    const L=16.4;g.box(2.7,.28,17.8,0,1.08,0,hex('#222425')).box(2.8,.06,17.8,0,1.24,0,hex('#5c4632'));for(const e of[-1,1])if(e>0?n>0:n<2)g.box(.95,.03,.52,0,1.262,e*9.08,hex('#33383a')); // steel plates to step from coach to coach
    
    for(const x of[-1.42,1.42]){g.box(.08,.92,L,x,1.7,0,grn).box(.08,.5,L,x,3.55,0,grn).box(.1,.06,L,x*1.02,2.18,0,brass);g.box(.02,.9,L-.1,x*.955,1.7,0,wood).box(.02,.46,L-.1,x*.955,3.55,0,wood);
      for(let i=0;i<=10;i++)g.box(.09,1.16,i%10?.3:.6,x,2.74,-L/2+i*L/10+(i===0?.3:i===10?-.3:0),grn).box(.02,1.16,i%10?.28:.58,x*.955,2.74,-L/2+i*L/10+(i===0?.3:i===10?-.3:0),wood)}
    for(const e of[-1,1]){for(const x of[-.92,.92])g.box(1,2.6,.08,x,2.5,e*L/2,dk);g.box(.86,.5,.08,0,3.6,e*L/2,dk);for(const x of[-1.35,1.35])g.box(.05,1,.05,x,1.75,e*8.8,brass);for(const x of[-.95,.95])g.box(.8,.04,.04,x,2.24,e*8.8,brass);for(const x of[-1.32,1.32])g.box(.06,2.6,.06,x,2.5,e*8.85,dk)}
    const y=q=>3.8+.42*(1-Math.pow(Math.abs(q),2.4));for(let i=0;i<10;i++){const a=-1+i/5,b=-1+(i+1)/5;g.face([[a*1.55,y(a),9],[b*1.55,y(b),9],[b*1.55,y(b),-9],[a*1.55,y(a),-9]],roof,[(a+b)*.7,2,0]);g.face([[a*1.38,y(a)-.07,8.2],[b*1.38,y(b)-.07,8.2],[b*1.38,y(b)-.07,-8.2],[a*1.38,y(a)-.07,-8.2]],ceil,[0,-1,0])}
    g.box(1.3,.42,16.6,0,4.3,0,hex('#4a4336')).box(1.6,.07,17.2,0,4.53,0,roof);
    for(let i=0;i<10;i++){const z=-L/2+.95+i*L/10*.985;for(const x of[-.88,.88])g.box(.95,.16,.5,x,1.7,z+.28,red).box(.95,.78,.13,x,2.06,z,red).box(.06,.9,.16,x-Math.sign(x)*.5,1.98,z,wood).box(.8,.4,.4,x,1.42,z+.25,hex('#3a2a1f'))}
    for(const z of[-5,0,5])g.cyl(.16,.09,.24,0,3.86,z,'y',hex('#fff0c0'),10).cyl(.02,.02,.3,0,4.05,z,'y',brass,5);return g}
  get length(){return this.cars.reduce((a,c)=>a+c.len,0)}
  // s is where the front of the engine stands; dir is 1 when the train runs the way the line is measured, -1 the other way
  place(){let s=this.s;const L=this.w.line,D=this.dir??=1;for(const c of this.cars){const m=s-D*c.len/2,a=this.w.rail(m+D*c.d,D),b=this.w.rail(m-D*c.d,D);c.s=m;c.m.position.set(STEP(a.x+b.x),STEP(a.y+b.y),STEP(a.z+b.z));const dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z;c.m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0);s-=D*c.len}
    const t=this.wheel;for(const a of this.axles)a.rotation.x=t;
    for(const r of this.rods){const q=t+(r.x>0?Math.PI/2:0),y=.74+Math.cos(q)*.3,z=Math.sin(q)*.3;r.m.position.set(r.x*.93,y,.05+z);const Z=3.1,pz=.05+z,xh=Z;r.h.position.set(r.x*1.02,y,pz);r.h.rotation.x=Math.atan2(y-1.05,xh-pz)}}
  step(dt,max){const D=this.dir,g=this.w.line.at(this.s-D*40).g*D,v=this.v,E=this.eng?.on?this.eng:null;
    if(E){this.v=dt?E.next(dt,v,g):v;this.acc=E.acc||0;const ds=this.v*dt;this.s+=D*ds;this.wheel+=ds/.74+(E.slip?dt*9:0);if(this.s>max||this.s<0){this.s=clamp(this.s,0,max);this.v=0}E.fill(this);this.dials(dt);this.place();return}
    const pull=this.throttle*Math.min(.42,3.6/Math.max(v,.1)),drag=.012+v*v*.00016,br=this.brake*1.05;
    let a=pull-g*9.81*.55;const f=drag+br;if(v>0||a>f)a-=f;else if(v<=0&&Math.abs(a)<=f)a=0;else if(v<=0)a=Math.max(0,a);
    this.acc=a;this.v=clamp(v+a*dt,0,31);if(this.v<.02&&this.throttle<.01)this.v=0;const ds=this.v*dt;this.s+=D*ds;this.wheel+=ds/.74;
    if(this.s>max||this.s<0){this.s=clamp(this.s,0,max);this.v=0}this.dials(dt);this.place()}
}
