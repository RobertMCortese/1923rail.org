// The news butcher: the boy who went through the cars of longer trains selling papers, magazines, books, fruit and candy. The rider can pick a book from his tray (book.js).
// On record: news companies sent such boys through trains from Maine to California, in blue uniforms and caps with a badge, https://john-adcock.blogspot.com/2020/08/notes-on-american-news-company-4.html (about 1888).
// Guesses: that these very trains had one in 1923, his face, his tray and his hours. He works steam trains with several cars on lines of 25 miles or more, by day.
'use strict';
const BUTCH={CAR:18.6,MILES:25,FIRST:40,REST:420,PACE:.8,TALL:.93, // metres from car to car, the shortest line, seconds until he first sets out, seconds between his rounds, his walk, his size
  // the tray hangs from a strap: x to his right, z away from him, y 0 at its floor
  tray(){const g=new Geo(),R=rng(41),w=hex('#a5804e'),d=hex('#7c5c34'),B=['#6a2a26','#27405a','#3f5a34','#8a6a2a','#4a2c44','#7c4a24'].map(hex),M=['#c9b98a','#b5523a','#5f8a8a','#d2a24a'].map(hex);
    g.box(.5,.015,.32,0,0,0,d);for(const e of[-1,1])g.box(.5,.07,.014,0,.035,e*.16,w).box(.014,.07,.32,e*.25,.035,0,w);for(let i=0;i<10;i++)g.box(.004,.066,.004,-.225+i*.05,.035,.169,d);
    let x=-.235;for(let i=0;x<-.03&&i<9;i++){const a=.018+R()*.014,h=.13+R()*.035;g.box(a,h,.11,x+a/2,.01+h/2,.07,B[i%6]).box(a*.7,.008,.002,x+a/2,h*.8,.126,hex('#d8b45a'));x+=a+.002}
    for(let i=0;i<4;i++)g.at(-.14,.014+i*.007,-.075,0,(R()-.5)*.12,0).box(.17,.006,.13,0,0,0,M[i]).home();g.box(.13,.002,.03,-.14,.04,-.045,hex('#6a2a26'));
    for(let i=0;i<8;i++)g.cyl(.028,.028,.045,.03+(i%4)*.056+(i>3?.012:0),.035+(i>3?.0:0),i>3?.03:.09,'y',hex(i%3?'#d98a2b':'#b5402f'),8);
    for(let i=0;i<5;i++)g.box(.036,.05,.05,.03+i*.042,.03,-.085,hex(['#e8e0cc','#c2566a','#e8e0cc','#6f9a8a','#d8b45a'][i]));
    for(const e of[-1,1])g.face([[e*.235,.06,-.15],[e*.255,.06,-.15],[e*.1,.5,-.3],[e*.08,.5,-.3]],hex('#3a2a1f'),[0,.5,1]);return g},
  // a boy's face under a round cap with a badge
  head(){const g=new Skinless(),sk=hex('#d8a883'),hair=hex('#6a4526'),c=hex('#2c3f63');g.stack([[-.02,.05,.05],[.05,.048,.05],[.07,.052,.062,.01],[.1,.066,.08,.012],[.15,.077,.092,.006],[.2,.079,.096],[.25,.066,.082],[.285,.03,.04],[.292,.004,.004]],(i,s)=>i>3&&(s<.05||i>6)?hair:sk,14);
    g.blob(.014,1.3,0,.158,.104,sk,sk);for(const e of[-1,1]){g.blob(.0105,1,e*.03,.178,.09,[.08,.06,.05],[.1,.08,.06]);g.box(.034,.006,.01,e*.031,.199,.091,hair);g.blob(.017,1.5,e*.079,.158,-.002,sk,sk)}g.box(.044,.009,.01,0,.112,.089,hex('#a8604f'));
    g.stack([[.205,.09,.106],[.206,.094,.112],[.262,.092,.11],[.268,.104,.122],[.28,.1,.118],[.284,.003,.003]],c,16);g.box(.125,.01,.06,0,.212,.125,hex('#15171c'));g.box(.052,.03,.006,0,.238,.112,hex('#d8b45a'));return g}};
{const R=Riders.prototype,men=R.men;
R.men=function(dt,cam,t,B){men.call(this,dt,cam,t,B);this.butch(dt,cam,t,B)};
// does this train have one?
R.sells=function(){const st=this.st,T=st.train,l=st.line;if(T.electric||T.kind||T.coaches.length<2||st.world.part.mixed)return false;const k=this.lm??=new Map();let m=k.get(l);if(m===undefined){const S=st.places.filter(q=>q.line===l).map(q=>q.s);k.set(l,m=(Math.max(...S)-Math.min(...S))/1609.34)}return m>=BUTCH.MILES};
// u runs through the whole train, from the front of the first coach to the back of the last
R.uz=function(u){const n=this.st.train.coaches.length,c=clamp(Math.round(u/BUTCH.CAR),0,n-1);return[c,c*BUTCH.CAR-u]};
// the free legroom nearest to him, where he can let somebody by
R.nook=function(u,cu=1e9){const K=this.kind,st=this.st,[c]=this.uz(u);let b=null;for(let r=0;r<K.n;r++)for(const e of[-1,1]){if(this.taken(c,r,e,0)||this.taken(c,r,e,1)||st.view==='seat'&&st.coach===c&&(st.seat===r&&st.sideX===e||Math.abs(st.car.z-(K.z0+r*K.dz+.84))<1&&st.car.x*e>.3))continue;const q=c*BUTCH.CAR-(K.z0+r*K.dz+.84),d=Math.abs(q-u);if((q-u)*(cu-u)>0&&d>Math.abs(cu-u)-.75)continue;if(d<3.4&&(!b||d<b.d))b={d,u:q,x:e*.62}}return b};
R.butch=function(dt,cam,t,B){const st=this.st,T=st.train,F=this.folk,n=T.coaches.length;let p=this.boy;st.offer=0;
  if(!this.sells()){this.boy=null;return}
  if(!p||p.line!==st.line||p.nc!==n||this.cut>0){const o=p&&p.line===st.line?p:null;p=this.boy=this.uniform({});const blue=hex('#2c3f63');p.c1=p.c2=blue;p.sc=BUTCH.TALL;p.head='B';p.line=st.line;p.nc=n;p.u=-8.5;p.x_=.75;p.mode='rest';p.t=o&&o.mode==='rest'?o.t:BUTCH.FIRST;p.asked=o?.asked??-1e9;p.dir=1;p.lr=0;p.go=0}
  const K=F.K;if(!K.headB){const sk=new Crowd(F.w,'folk_headB',BUTCH.head(),2);K.headB=sk;K.tray=new Crowd(F.w,'folk_tray',BUTCH.tray(),2)}
  dt=Math.min(dt||0,.1);this.bt=(this.bt||0)+dt;const day=SKY.h>7&&SKY.h<20.5,me=st.view==='seat'&&!st.cut&&!st.vr?.on,ru=me?st.coach*BUTCH.CAR-st.car.z:1e9,up=me&&st.up,last=(n-1)*BUTCH.CAR+8.5,bk=st.book;
  let v=0,lr=null,tx=0;const to=(u,m)=>{const d=u-p.u;if(Math.abs(d)<.02)return true;const s=Math.min(Math.abs(d),m*dt);p.u+=Math.sign(d)*s;v=m;lr=d>0?Math.PI:0;return Math.abs(d)<=s+1e-6},side=()=>p.x_+=clamp(tx-p.x_,-.7*dt,.7*dt);
  const con=this.crew?.con,cu=con?con.cc*BUTCH.CAR-con.cz:1e9;
  if(p.mode==='rest'){ // on the open platform at the front, on the side away from the station
    tx=-(this.k||1)*.75;side();lr=tx>0?-Math.PI/2:Math.PI/2;if(T.v>3&&day)p.t-=dt;if(p.t<=0&&T.v>3){p.mode='walk';p.dir=1}}
  else if(p.mode==='walk'){const ahead=(cu-p.u)*p.dir,stop=T.v<.6,inn=Math.abs(this.uz(p.u)[1])<7.6;
    if(inn&&(stop||ahead>-.2&&ahead<2.6)){const k=this.nook(p.u,cu);if(!k&&!stop&&(p.tb||0)<this.bt){p.dir=-p.dir;p.tb=this.bt+12}else{p.mode='aside';p.nk=k;p.w=0}}
    else if(!inn&&ahead>0&&ahead<2.4&&T.v>.05){v=0} // he waits in the doorway until the conductor has moved on
    else if(me&&!bk?.up&&!p.met&&this.bt-p.asked>240&&(p.dir>0?ru>=p.u:ru<=p.u)&&Math.abs(ru-p.u)<(up?1.15:.12)){p.mode='offer';p.t=16;p.asked=this.bt;p.met=1}
    else if(up&&Math.abs(st.car.x)<.45&&(ru-p.u)*p.dir>0&&Math.abs(ru-p.u)<1.05){if(p.dir>0)p.dir=-1;else{p.mode='aside';p.nk=this.nook(p.u,cu);p.w=0}}
    else if(p.look_>0){p.look_-=dt;lr=p.face*Math.PI/2}
    else{if(Math.abs(p.x_)>.02&&inn){side();lr=p.x_>0?-Math.PI/2:Math.PI/2;v=.4}
      else{p.x_=Math.abs(this.uz(p.u)[1])<8.2?0:p.x_*.9;const e=to(p.dir>0?last:-8.5,BUTCH.PACE);if(e){if(p.dir>0)p.dir=-1;else{p.mode='rest';p.t=BUTCH.REST;p.met=0}}
        // now and then he shows his tray to somebody in a seat
        if(inn&&this.R()<dt*.3){const[c,z]=this.uz(p.u),q=this.A.find(a=>a.mode==='seat'&&a.c===c&&Math.abs(a.sz-z)<.5);if(q){p.look_=2.5+this.R()*3;p.face=q.e}}}}}
  else if(p.mode==='aside'){const k=p.nk,past=(p.u-cu)*Math.sign(p.cs??=Math.sign(cu-p.u)||1),near=con&&Math.abs(cu-p.u)<3.2;p.w+=dt;if(k){if(Math.abs(k.u-p.u)>.03&&Math.abs(p.x_)<.05)to(k.u,BUTCH.PACE);else{tx=k.x;side();lr=k.x>0?-Math.PI/2:Math.PI/2}}else{tx=.22;side();lr=-Math.PI/2}
    const free=T.v>1.2&&!(near&&past<1.3)&&!(up&&Math.abs(ru-p.u)<1.2&&Math.abs(st.car.x)<.45);if(free||p.w>45&&T.v>1.2){p.mode='walk';p.cs=null}}
  else if(p.mode==='offer'){const busy=bk&&!bk.box.hidden&&bk.from===p;p.t-=busy?0:dt;st.offer=me&&Math.abs(ru-p.u)<2?1:0;lr=up?(ru>p.u?Math.PI:0):Math.sign(st.car.x||1)*Math.PI/2;p.gaze=1;if(!st.offer||p.t<=0||bk?.up||T.v<.6&&!busy){if(T.v<.6&&p.t>4&&!bk?.up){p.met=0;p.asked=-1e9} // cut short by a stop: he asks again
    p.mode='walk';st.offer=0;if(busy&&!st.offer&&!me)bk.picker(false)}}
  // the conductor waits until the boy is out of the aisle, goes by, and turns back where there is no room
  if(con&&dt>0&&T.v>.05&&p.mode!=='rest'){const d=cu-p.u,a=Math.abs(d);if(p.mode==='aside'&&p.nk&&Math.abs(p.x_)>.5){if(a<3.2&&(p.u-cu)*Math.sign(p.cs||1)<1.3){con.pause=0;con.cd=p.cs>0?1:-1}}
    else if(a<2.8){const cz=con.cz*(d>0?-1:1);if(p.mode==='aside'&&p.nk||a>1.3&&p.mode!=='walk')con.pause=Math.max(con.pause,.3);else if(cz<this.kind.inn-.4){con.pause=0;con.cd=d>0?-1:1}else con.pause=Math.max(con.pause,.3)}}
  if(lr!==null)p.lr+=clamp(ang(lr-p.lr),-dt*5,dt*5);p.v=v;p.ph+=v*dt*4.55/p.sc;
  const[c,z]=this.uz(p.u),b=B[c];if(!b)return;p.base=b;p.act='stand';p.c=c;p.lx=p.x_;p.lz=z;p.ly=this.kind.floor;p.look=p.mode==='offer'?Math.sin(t*.8)*.08:v?Math.sin(t*.7)*.45:Math.sin(t*.5)*.25;
  const x=b[9]+b[0]*p.lx+b[6]*z,y=b[11]+b[2]*p.lx+b[8]*z;if(Math.hypot(x-cam.x,y-cam.z)<.42)return;
  const f=limb(b,p.lx,p.ly+.98*p.sc+(v?Math.abs(Math.sin(p.ph))*.012:0),z,0,0,p.lr),at=(X,Y,Z)=>[f[9]+f[0]*X+f[3]*Y+f[6]*Z,f[10]+f[1]*X+f[4]*Y+f[7]*Z,f[11]+f[2]*X+f[5]*Y+f[8]*Z],o=at(0,0,.33);
  p.grip={'-1':at(-.24,.02,.27),1:at(.24,.02,.27)};F.draw(p,t,false);K.tray.add([...f.slice(0,9),...o])}}
