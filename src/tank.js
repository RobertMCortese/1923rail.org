// Railway water tank: a wooden tub on trestle legs, with a hinged spout that comes down to fill the tender.
'use strict';
class WaterTank{
  constructor(w,q){this.w=w;this.q=q;const L=w.line,k=q.side;this.s=q.s+(q.name==='Los Gatos'&&w.part===PARTS[0]?50:34)-18.6;this.t=0;this.full=0; // beside the tender hatch when the train stands at the platform
    const p=L.at(this.s),lat=6.7,b=L.off(this.s,k*lat),ry=Math.atan2(p.tx,p.tz)+(k>0?0:Math.PI),n=this.n=new BABYLON.TransformNode('tank',w.sc);n.position.set(b[0],p.y,b[2]);n.rotation.y=ry; // +x points away from the track
    const g=new Geo(),dk=hex('#5b3f29'),wd=hex('#83603f'),w2=hex('#765538'),iron=hex('#34393b'),con=hex('#a39c8c'),roof=hex('#5d5248'),r2=hex('#4d443c'),B=8,gy=Math.min(...[[-2,-2],[2,-2],[-2,2],[2,2]].map(o=>w.h(b[0]+o[0],b[2]+o[1])))-p.y;
    for(const x of[-1.5,0,1.5])for(const z of[-1.5,0,1.5]){g.box(.75,.55,.75,x,gy+.1,z,con);g.box(.3,B-.55-gy-.2,.3,x,(B-.55+gy+.2)/2,z,dk)}
    const br=(x0,z0,x1,z1,a,c)=>{const l=Math.hypot(x1-x0,z1-z0),h=c-a,ya=Math.atan2(x1-x0,z1-z0),M=BABYLON.Matrix.RotationX(-Math.atan2(h,l)).multiply(BABYLON.Matrix.RotationY(ya)).multiply(BABYLON.Matrix.Translation((x0+x1)/2,(a+c)/2,(z0+z1)/2));g.m=M;g.box(.09,.22,Math.hypot(l,h),0,0,0,w2);g.m=null};
    for(const e of[-1.66,1.66])for(const u of[-1.5,0]){for(const[a,c]of[[gy+.7,3.7],[3.9,B-.8]]){br(e,u,e,u+1.5,a,c);br(e*1.06,u+1.5,e*1.06,u,a,c);br(u,e,u+1.5,e,a,c);br(u+1.5,e*1.06,u,e*1.06,a,c)}}
    for(const y of[3.8,B-.62])for(const e of[-1.5,0,1.5])g.box(3.6,.26,.26,0,y,e,dk).box(.26,.26,3.6,e,y+.02,0,dk);
    for(let i=-6;i<=6;i++)g.box(4.3,.12,.3,0,B-.42,i*.33,i%2?wd:w2);
    // staves and hoops
    const T=2,H=3.7,y0=B-.34,N=36;for(let i=0;i<N;i++){const a=i/N*6.28319,b2=(i+1)/N*6.28319,c=mix(wd,w2,(i*7%5)/4),r0=T,r1=T*.955;g.face([[Math.cos(a)*r0,y0,Math.sin(a)*r0],[Math.cos(b2)*r0,y0,Math.sin(b2)*r0],[Math.cos(b2)*r1,y0+H,Math.sin(b2)*r1],[Math.cos(a)*r1,y0+H,Math.sin(a)*r1]],c,[Math.cos(a+.08),0,Math.sin(a+.08)])}
    for(const f of[.04,.15,.27,.42,.6,.8,.95])g.cyl(T*(1-.045*f)+.025,T*(1-.045*f)+.022,.075,0,y0+H*f,0,'y',iron,N,false);
    g.cone(2.45,1.35,0,y0+H-.05,0,roof,r2,12).cyl(.06,.02,.7,0,y0+H+1.5,0,'y',iron,6);
    for(let i=0;i<14;i++)g.box(.04,.04,.42,1.99-.1,gy+.9+i*.8,0,iron);for(const z of[-.2,.2])g.box(.05,y0+H-gy-.6,.05,1.99-.1+.02,(y0+H+gy+.6)/2,z,iron); // ladder
    // outlet, pulley frame and the counterweights that balance the spout
    const X=-T-.05,Y=B+.15;g.cyl(.17,.17,.7,X+.2,Y,0,'x',iron,12).box(.5,.3,.6,X+.15,Y,0,iron);for(const z of[-.42,.42]){g.box(.13,3.3,.13,X+.02,Y+1.75,z,dk).at(X-.4,Y+3.2,z,0,0,-.6).box(1.15,.11,.11,0,0,0,dk).home().cyl(.17,.17,.05,X-.75,Y+3.35,z,'z',iron,12);g.box(.34,.7,.3,X+.02,Y+1.15,z*1.75,iron).box(.02,1.6,.02,X+.02,Y+2.3,z*1.75,iron)}g.box(.12,.12,1.6,X-.02,Y+3.35,0,dk);
    const m=this.m=g.mesh('tank',w.sc,w.wood);m.parent=n;
    // the moving spout, a tapered iron pipe with a canvas sleeve
    this.arm=new BABYLON.TransformNode('spout',w.sc);this.arm.parent=n;this.arm.position.set(X-.12,Y,0);const s=new Geo(),pipe=hex('#8b8468');s.cyl(.17,.24,4.3,-2.15,0,0,'x',pipe,14);for(const x of[-.3,-1.6,-2.9,-4.2])s.cyl(.255-(4.3+x)*.018,.255-(4.3+x)*.018,.07,x,0,0,'x',iron,14);s.at(-4.42,-.12,0,0,0,.6).cyl(.2,.17,.55,0,0,0,'x',pipe,12).home().box(.12,.2,.05,-3.4,.28,0,iron);const sm=s.mesh('spout',w.sc,w.solid);sm.parent=this.arm;
    const c=new Geo().cyl(.19,.21,1.15,0,-.57,0,'y',hex('#b9ab88'),12,false);this.sleeve=c.mesh('sleeve',w.sc,w.solid);this.sleeve.parent=n;
    this.water=BABYLON.MeshBuilder.CreateCylinder('pour',{height:1,diameterTop:.2,diameterBottom:.26,tessellation:10},w.sc);const wm=w.mat('pour',{alpha:.62,diffuseColor:new BABYLON.Color3(.72,.86,.9),emissiveColor:new BABYLON.Color3(.12,.17,.18)});this.water.material=wm;this.water.parent=n;this.water.isPickable=false;
    this.chain=BABYLON.MeshBuilder.CreateLines('chain',{points:[V(0,0,0),V(1,0,0)],updatable:true},w.sc);this.chain.color=new BABYLON.Color3(.13,.14,.15);this.chain.parent=n;this.chain.isPickable=false;this.chain.alwaysSelectAsActiveMesh=true;this.X=X;this.Y=Y;this.pose(0);
    w.groups.push({s:this.s,r:1500,ms:[m,sm,this.sleeve]})}
  pose(e){const a=(1-e)*-1.18+e*.42,c=Math.cos(a),s=Math.sin(a);this.arm.rotation.z=a;const ex=this.X-.12-4.6*c,ey=this.Y-4.6*s-.15;this.sleeve.position.set(ex,ey,0);this.sleeve.scaling.y=.45+.55*e;const on=this.pour>0&&e>.98;this.water.setEnabled(on);if(on){const l=ey-1.05-3.05;this.water.position.set(ex,3.05+l/2,0);this.water.scaling.y=l;this.water.scaling.x=this.water.scaling.z=.9+.08*Math.sin(performance.now()/60)}
    const f=3.4;BABYLON.MeshBuilder.CreateLines('chain',{points:[V(this.X-.75,this.Y+3.35,0),V(this.X-.12-f*c+.28*s,this.Y-f*s+.28*c,0)],instance:this.chain});this.e=e}
  // comes down by itself while the train stands with the tender hatch underneath
  step(dt,train){const here=Math.abs(train.s-18.6*train.dir-this.s)<2.2&&train.v<.02;if(!here){this.full=0}if(here&&!this.full)this.t=Math.min(1,this.t+dt/2.4);else this.t=Math.max(0,this.t-dt/(here?2.4:1.1));
    if(this.t>=1&&!this.full){this.pour=(this.pour||0)+dt;if(this.pour>4.6){this.full=1;this.pour=0}}else this.pour=0;const e=this.t*this.t*(3-2*this.t);if(e!==this.e||this.pour)this.pose(e);return this.pour>0}
}
