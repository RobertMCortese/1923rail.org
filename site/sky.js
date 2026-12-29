// Time of day: where the sun and moon stand over Los Gatos at each hour and season, what color they make the
// light, the haze and the sky, and the lamps people light when it gets dark.
'use strict';
const SEASONS=['spring','summer','fall','winter'];
// how fast time runs: the clock, the sky and the trains together
const RATE=[0,1,30,6];
const SKY={h:15,season:1,flow:1,night:0,out:1,alt:45,sun:[0,1,0],moon:[0,1,0],dir:null,lit:null,
  // [height of the sun in degrees, haze at the horizon, low sky, middle sky, top, sunlight, its strength, light from the sky, light from the ground, strength, lit cloud, shaded cloud]
  K:[
   [-16,[.045,.058,.095],[.034,.046,.085],[.02,.03,.066],[.009,.014,.038],[1,.5,.25],0,[.42,.54,.9],[.2,.22,.3],.30,[.13,.15,.21],[.045,.055,.085]],
   [-9,[.16,.17,.26],[.1,.13,.24],[.05,.08,.18],[.024,.04,.11],[1,.45,.22],0,[.5,.58,.9],[.26,.26,.32],.36,[.26,.24,.33],[.11,.12,.19]],
   [-4,[.56,.42,.4],[.4,.38,.47],[.18,.26,.43],[.08,.15,.32],[1,.45,.22],0,[.68,.66,.86],[.38,.34,.36],.52,[.86,.5,.42],[.34,.31,.42]],
   [0,[.86,.62,.48],[.7,.6,.58],[.33,.45,.62],[.13,.25,.47],[1,.5,.24],.35,[.76,.72,.84],[.42,.37,.34],.66,[1,.68,.48],[.52,.46,.54]],
   [5,[.89,.76,.62],[.72,.71,.7],[.38,.56,.74],[.15,.34,.58],[1,.66,.38],1,[.76,.78,.86],[.43,.39,.34],.78,[1,.86,.68],[.62,.6,.66]],
   [16,[.85,.86,.82],[.64,.76,.83],[.36,.6,.79],[.16,.41,.66],[1,.83,.6],1.32,[.73,.8,.9],[.42,.4,.34],.88,[1,.96,.88],[.66,.7,.77]],
   [40,[.827,.886,.894],[.612,.769,.863],[.357,.604,.796],[.165,.42,.67],[1,.93,.78],1.4,[.72,.8,.92],[.42,.4,.34],.9,[1,.985,.955],[.66,.72,.79]],
   [75,[.827,.886,.894],[.612,.769,.863],[.34,.59,.79],[.15,.4,.66],[1,.95,.84],1.45,[.72,.8,.92],[.42,.4,.34],.92,[1,.985,.955],[.66,.72,.79]]],
  // the calendar: day 1 is January 1, 1923. Each season's look covers the days it fits here, and its button goes to the middle of them
  day:195,MID:[87,195,300,10],look(d){return d<51||d>334?3:d<126?0:d<266?1:2},
  date(){return new Date(Date.UTC(1923,0,this.day))},
  // Where the sun and moon really stood over Los Gatos on that day and hour (Pacific Standard Time; California had no daylight time in 1923).
  // Low-precision series from the Astronomical Almanac: the sun to about 0.01 degree, the moon to about 0.3 degree.
  star(h){const n=this.day-28125.5+(h+8)/24,r=Math.PI/180;return{n,r,lst:(280.46062+360.98564737*n-121.97)*r,ob:(23.439-4e-7*n)*r}},
  // compass position in the ride's axes (east, up, north) from ecliptic longitude and latitude
  place(L,B,o,par=0){const{ob,lst,r}=o,f=37.23*r,x=Math.cos(B)*Math.cos(L),y=Math.cos(ob)*Math.cos(B)*Math.sin(L)-Math.sin(ob)*Math.sin(B),z=Math.sin(ob)*Math.cos(B)*Math.sin(L)+Math.cos(ob)*Math.sin(B),c=Math.cos(lst),s=Math.sin(lst),m=x*c+y*s,e=y*c-x*s; // m: toward the meridian, e: east
    const v=[e,Math.sin(f)*z+Math.cos(f)*m-par,Math.cos(f)*z-Math.sin(f)*m],l=Math.hypot(...v);return v.map(q=>q/l)},
  sunLon(o){const g=(357.528+.9856003*o.n)*o.r;return(280.46+.9856474*o.n+1.915*Math.sin(g)+.02*Math.sin(2*g))*o.r},
  sunAt(h){const o=this.star(h);return this.place(this.sunLon(o),0,o)},
  moonAt(h){const o=this.star(h),T=o.n/36525,r=o.r,D=(297.85019+445267.111403*T)*r,M=(357.52911+35999.05029*T)*r,Q=(134.96340+477198.867505*T)*r,F=(93.27210+483202.017523*T)*r,Z=(f,A)=>A.reduce((t,[c,d,m,q,e])=>t+c*f(d*D+m*M+q*Q+e*F),0);
    // the largest terms of the moon's motion (J. Meeus, Astronomical Algorithms, chapter 47): good to about a hundredth of a degree
    const L=218.31645+481267.881234*T+Z(Math.sin,[[6.288774,0,0,1,0],[1.274027,2,0,-1,0],[.658314,2,0,0,0],[.213618,0,0,2,0],[-.185116,0,1,0,0],[-.114332,0,0,0,2],[.058793,2,0,-2,0],[.057066,2,-1,-1,0],[.053322,2,0,1,0],[.045758,2,-1,0,0],[-.040923,0,1,-1,0],[-.03472,1,0,0,0],[-.030383,0,1,1,0],[.015327,2,0,0,-2],[-.012528,0,0,1,2],[.01098,0,0,1,-2],[.010675,4,0,-1,0],[.010034,0,0,3,0],[.008548,4,0,-2,0],[-.007888,2,1,-1,0],[-.006766,2,1,0,0],[-.005163,1,0,-1,0]]),
      B=Z(Math.sin,[[5.128122,0,0,0,1],[.280602,0,0,1,1],[.277693,0,0,1,-1],[.173237,2,0,0,-1],[.055413,2,0,-1,1],[.046271,2,0,-1,-1],[.032573,2,0,0,1],[.017198,0,0,2,1],[.009266,2,0,1,-1],[.008822,0,0,2,-1]]),
      P=Math.asin(6378.14/(385000.56+Z(Math.cos,[[-20905.355,0,0,1,0],[-3699.111,2,0,-1,0],[-2955.968,2,0,0,0],[-569.925,0,0,2,0],[48.888,0,1,0,0],[246.158,2,0,-2,0],[-152.138,2,-1,-1,0],[-170.733,2,0,1,0],[-204.586,2,-1,0,0],[-129.62,0,1,-1,0],[108.743,1,0,0,0]])));
    this.age=(((L*o.r-this.sunLon(o))/6.283185)%1+1)%1;return this.place(L*o.r,B*o.r,o,Math.sin(P))},
  phase(){this.moonAt(this.h);const a=this.age;return['New moon','Waxing crescent moon','First quarter moon','Waxing gibbous moon','Full moon','Waning gibbous moon','Last quarter moon','Waning crescent moon'][Math.floor(a*8+.5)%8]},
  // the hour when the sun stands at a given height, morning or evening
  hourAt(deg,eve){let a=eve?12.2:0,b=eve?24:12.2;const t=Math.sin(deg*Math.PI/180);for(let i=0;i<22;i++){const m=(a+b)/2;if(this.sunAt(m)[1]>t===!!eve)a=m;else b=m}return(a+b)/2},
  set(o){if(o.season!=null&&o.season!==this.season&&o.day==null)this.day=this.MID[o.season];const{season,...q}=o;Object.assign(this,q);if(this.h>=24)this.day++;else if(this.h<0)this.day--;this.h=((this.h%24)+24)%24;this.day=((Math.round(this.day)-1)%365+365)%365+1;this.season=this.look(this.day);YEAR?.on?.(this.day);this.calc()},
  calc(){const s=this.sun=this.sunAt(this.h),a=this.alt=Math.asin(s[1])*57.2958,K=this.K;let i=0;while(i<K.length-2&&a>K[i+1][0])i++;const A=K[i],B=K[i+1],t=clamp((a-A[0])/(B[0]-A[0]),0,1),v=n=>Array.isArray(A[n])?mix(A[n],B[n],t):A[n]+(B[n]-A[n])*t;
    this.moon=this.moonAt(this.h);const m=[this.moon[0],Math.max(.3,this.moon[1]),this.moon[2]],l=Math.hypot(...m);this.beam=m.map(q=>q/l);this.full=(1-Math.cos(this.age*6.283185))/2;this.night=clamp((-a-1)/7,0,1);const mi=clamp((-a-5)/6,0,1);
    this.hor=v(1);this.low=v(2);this.mid=v(3);this.top=v(4);this.cl=v(10);this.cs=v(11);
    if(a>-.9){const y=Math.max(s[1],.035),q=Math.hypot(s[0],y,s[2]);this.dir=[-s[0]/q,-y/q,-s[2]/q];this.sunC=v(5);this.sunI=v(6)*clamp((a+.9)/1.6,0,1)}else{this.dir=this.beam.map(q=>-q);this.sunC=[.58,.7,1];this.sunI=.34*mi*Math.pow(this.full,1.4)*clamp(this.moon[1]*7,0,1)}
    // September 10, 1923: the moon crossed most of the sun around one in the afternoon
    const sep=Math.acos(clamp(s[0]*this.moon[0]+s[1]*this.moon[1]+s[2]*this.moon[2],-1,1))*57.2958,bite=a>0?Math.pow(clamp((.535-sep)/.5,0,1),1.6):0;if(bite){this.sunI*=1-.82*bite;for(const k of['hor','low','mid','top','cl','cs'])this[k]=this[k].map(q=>q*(1-.6*bite))}
    this.hemC=v(7);this.gndC=v(8);this.hemI=v(9)*(1-.5*bite);const q=this.hemI*.62+this.sunI*.32;this.lit=[0,1,2].map(c=>clamp((this.hemC[c]/[.72,.8,.92][c]*this.hemI*.62+this.sunC[c]/[1,.93,.78][c]*this.sunI*.32)/1.006,0,1.05));
    // how many people are about
    const h=this.h;this.out=a>4?1:h>12?(h<21?.45:h<23?.14:.05):h<4.5?.04:.3;this.lamps=h>12?(h<22?1:h<23.5?.45:.12):h>4.5?.45:.1},
  apply(sun,hemi,dark){const k=1-dark;sun.direction.set(...this.dir);sun.diffuse.set(...this.sunC);sun.intensity=this.sunI*k*k;hemi.diffuse.set(...this.hemC);hemi.groundColor.set(...this.gndC);hemi.intensity=this.hemI*(k*k*.985+.03);SURF.glow=this.night;SURF.lamps=this.lamps;SURF.lit=this.litC??=new BABYLON.Color3();SURF.lit.set(...this.lit.map(q=>q*(k*k*.97+.03)))},
  turn(){return-(this.star(this.h).lst%6.283185)},
  clock(t=this.h){const m=Math.floor(t*60+.02)%1440,h=m/60|0;return`${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'am':'pm'}`}
};

Object.assign(BABYLON.Effect.ShadersStore,{
skyVertexShader:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 vP;void main(){vP=position;gl_Position=worldViewProjection*vec4(position,1.);}`,
skyFragmentShader:`precision highp float;varying vec3 vP;uniform sampler2D tex;uniform vec3 sunV;uniform vec3 moonV;uniform vec3 hor;uniform vec3 low;uniform vec3 mid;uniform vec3 top;uniform vec3 clA;uniform vec3 clB;uniform float t;uniform float night;uniform float cover;uniform float turn;uniform float full;
float n(vec2 p){vec2 w=vec2(texture2D(tex,p*.045+.37).b,texture2D(tex,p.yx*.05).b)-.5;float big=texture2D(tex,p*.05+.13).b;return texture2D(tex,p*.115+w*.05).b*.62+texture2D(tex,p*.31-w*.05+t*.0004).b*.27+texture2D(tex,p*.83+t*.0011).b*.14+(big-.5)*.42;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float stars(vec3 d,float N,float cut){vec3 q=d*N,c=floor(q);float b=0.;for(int i=0;i<8;i++){vec3 g=c+vec3(mod(float(i),2.),mod(floor(float(i)*.5),2.),floor(float(i)*.25))+step(.5,q-c)-1.;float r=h3(g);if(r<cut)continue;vec3 s=normalize(g+.5+(vec3(h3(g+7.),h3(g+13.),h3(g+29.))-.5)*.7);float a=length(cross(d,s));float w=max(.00055,fwidth(d.x)+fwidth(d.y));float m=(r-cut)/(1.-cut);b+=(.12+m*m*m*1.1)*exp(-a*a/(w*w)*1.4)*(.82+.18*sin(t*(2.+r*5.)+r*90.));}return b;}
void main(){vec3 d=normalize(vP);float e=asin(clamp(d.y,-1.,1.))*57.2958;float s=max(dot(d,sunV),0.);float mo=max(dot(d,moonV),0.);
 float tw=clamp(1.-abs(sunV.y+.03)*4.5,0.,1.);float side=dot(normalize(d.xz+1e-5),normalize(sunV.xz+1e-5))*.5+.5; // toward the low sun the sky burns, behind it stays blue
 vec3 h2=mix(hor,mix(hor,low,.75)*vec3(.9,.95,1.08),tw*(1.-side)*.8);h2+=vec3(.32,.1,-.05)*tw*pow(side,5.);
 vec3 c=mix(h2,low+vec3(.2,.07,-.03)*tw*pow(side,4.),smoothstep(0.,12.6,e));c=mix(c,mid,smoothstep(8.,38.,e));c=mix(c,top,smoothstep(30.,90.,e));if(e<0.)c=mix(h2,hor,clamp(-e*.5,0.,1.));
 float up=smoothstep(-.1,.02,sunV.y);c+=vec3(1.,.86-tw*.3,.62-tw*.38)*(pow(s,6.)*.1+pow(s,60.)*.22)*up;c=mix(c,vec3(1.,.985-tw*.12,.93-tw*.4),smoothstep(.99955,.9998,s)*smoothstep(-.6,.4,e)*(1.-(dot(moonV,sunV)>.99995?smoothstep(.99958,.99975,dot(d,normalize(sunV+(moonV-sunV)*4.2))):0.))); // in an eclipse the moon takes its bite
 if(night>0.&&e>0.){vec3 d0=d;{vec3 ax=vec3(0.,.6046,.7965);float ca=cos(turn),sa=sin(turn);d=d*ca+cross(ax,d)*sa+ax*dot(ax,d)*(1.-ca);} // the stars wheel round the pole
  float hz=smoothstep(1.,16.,e)*night*night*(1.-smoothstep(.99982,.99987,mo));float band=exp(-pow(dot(d,normalize(vec3(.62,.35,-.7))),2.)*22.);c+=vec3(.9,.95,1.05)*(stars(d,58.,.93)+stars(d,130.,.95+.03*(1.-band))*.5)*hz;c+=vec3(.05,.055,.075)*band*texture2D(tex,d.xz*.7).b*hz;d=d0;}
 float md=smoothstep(.99982,.99987,mo);vec3 mq=d-moonV;float ma=texture2D(tex,vec2(dot(mq,normalize(cross(moonV,vec3(0.,1.,0.)))),mq.y)*13.+.4).b;float mr=smoothstep(12.,0.,e);vec3 mn=normalize(mq/.0173-moonV*sqrt(max(0.,1.-dot(mq,mq)/.0003)));float ml=smoothstep(-.03,.16,dot(mn,sunV));c=mix(c,mix(vec3(.96,.95,.88),vec3(1.,.8,.55),mr)*(.72+.34*smoothstep(.3,.62,ma)),md*ml*smoothstep(-.2,.5,e)*mix(.5,1.,night)); // lit on the side that faces the sunc+=vec3(.3,.36,.5)*(pow(mo,900.)*.55+pow(mo,40.)*.16)*night*full*smoothstep(-6.,3.,moonV.y*57.3);
 if(e>.3){float k=1./(d.y+.075);vec2 p=d.xz*k*1.55+vec2(t*.0032,t*.0012);vec3 L=mix(sunV,moonV,step(.5,night));vec2 q=normalize(L.xz+1e-4)*(.16+.05*k);
  float a=n(p),b=n(p+q),lo=cover,m=smoothstep(lo,lo+.2,a);float thick=smoothstep(lo+.05,lo+.42,a);float lit=clamp(.62+(a-b)*2.6,0.,1.);
  vec3 cl=mix(clB,clA,lit);cl=mix(cl,clB*1.05,thick*.55*(1.-lit*.6));cl+=clA*vec3(1.,.9,.7)*pow(s,10.)*.35*(1.-thick)*up;cl+=vec3(.3,.34,.44)*pow(mo,14.)*(1.-thick)*night*full;
  // thin high streaks behind them
  float ci=texture2D(tex,d.xz*k*vec2(.045,.2)+vec2(t*.00015,.4)).b;c=mix(c,clA*vec3(.95,.985,1.02),smoothstep(.55,.95,ci)*.38*smoothstep(6.,24.,e)*(1.-night*.7));
  float hz=smoothstep(.3,9.,e);cl=mix(mix(hor,clA,.15),cl,hz*.75+.25*smoothstep(8.,30.,e));c=mix(c,cl,m*.94*smoothstep(.3,4.5,e));}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
// soft halos round lamps, and the pool of light under them
glowVertexShader:`precision highp float;attribute vec3 position;attribute vec2 uv;attribute vec4 world0;attribute vec4 world1;uniform mat4 world;uniform mat4 viewProjection;uniform vec3 eye;varying vec2 vU;varying vec3 vC;varying float vA;
void main(){vec3 b=(world*vec4(world0.xyz,1.)).xyz;float s=world0.w,d=distance(eye,b);vec3 p;if(world1.w>.5)p=b+vec3(uv.x-.5,0.,uv.y-.5)*2.*s;else{vec3 v=normalize(eye-b),r=normalize(cross(vec3(0.,1.,0.),v)),u=cross(v,r);s*=1.+d*.004;p=b+(r*(uv.x-.5)+u*(uv.y-.5))*2.*s+v*min(.25,d*.3);}
 vU=uv*2.-1.;vC=world1.rgb;vA=world1.w>.5?1.:smoothstep(.5,3.,d);gl_Position=viewProjection*vec4(p,1.);if(world1.w>.5)gl_Position.z-=.0004*gl_Position.w/max(1.,d*.05);}`,
glowFragmentShader:`precision highp float;varying vec2 vU;varying vec3 vC;varying float vA;uniform float power;void main(){float r=length(vU);if(r>1.)discard;float a=pow(1.-r,2.)*.55+exp(-r*r*60.)*.9;gl_FragColor=vec4(vC*a*power*vA,1.);}`});

class Lamps{
  constructor(w){this.w=w;this.sc=w.sc;const m=this.m=new BABYLON.ShaderMaterial('glow',w.sc,'glow',{attributes:['position','uv'],uniforms:['world','viewProjection','eye','power'],needAlphaBlending:true});m.backFaceCulling=false;m.alphaMode=BABYLON.Constants.ALPHA_ONEONE;m.disableDepthWrite=true;this.all=[]}
  // rows of [x, y, z, size, r, g, b, flat]
  mesh(L,parent){const m=new BABYLON.Mesh('glow',this.sc),d=new BABYLON.VertexData(),A=[];d.positions=[0,0,0,1,0,0,1,1,0,0,1,0];d.uvs=[0,0,1,0,1,1,0,1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);for(const q of L)A.push(...q.slice(0,4),...q.slice(4,8),0,0,0,0,0,0,0,0);m.thinInstanceSetBuffer('matrix',new Float32Array(A),16,true);m.material=this.m;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;m.alphaIndex=7;m.parent=parent||null;m.setEnabled(false);this.all.push(m);return m}
  // oil lamps on posts along each platform
  stations(){const w=this.w;if(w.part.electric)return;const L=w.line,g=new Geo(),P=[],k=hex('#2f3330'),W=[1,.66,.3];for(const q of w.depots){if(BARE.has(q.name))continue;const e=w.part.small.includes(q.name)?4.6:q.name==='Los Gatos'?15.4:10.9;for(const o of[-e-9,-e,e,e+9]){const p=L.off(q.s+o,q.side*5.35);if(!w.town_.free(p[0],p[2],0,[.25,.25])||w.s2(w.rd,p[0],p[2])<1.5)continue;w.town_.claim(p[0],p[2],0,[.22,.22],'lamp');const y=Math.max(L.at(q.s+o).y+.1,w.h(p[0],p[2]));
      g.cyl(.05,.04,2.6,p[0],y+1.3,p[2],'y',k,7).cyl(.09,.09,.3,p[0],y+.15,p[2],'y',k,8).cyl(.13,.17,.32,p[0],y+2.78,p[2],'y',hex('#efe2b8'),6).cone(.22,.2,p[0],y+2.94,p[2],k,k,6);P.push([p[0],y+2.78,p[2],1.5,...W,0],[p[0],y+.06,p[2],4.6,...W.map(v=>v*.34),1])}}
    if(P.length){const m=g.mesh('lampposts',this.sc,w.solid);m.freezeWorldMatrix();this.mesh(P)}}
  train(t){const A=[[0,t.beam[1]+.02,t.beam[2],2.2,1,.8,.5,0]];this.mesh(A,t.loco.m);if(t.bulbs){this.mesh(t.bulbs.map(b=>[...b,1.5,.75,.55,.3,0]),t.loco.m);return}for(const c of t.coaches){const Q=[];for(let i=0;i<8;i++)Q.push([0,3.1,-7+i*2,1.7,.62,.4,.17,0]);this.mesh(Q,c.m)}}
  update(cam,on){const p=on;for(const m of this.all)if(m.isEnabled()!==p>.02)m.setEnabled(p>.02);this.m.setVector3('eye',cam.position);this.m.setFloat('power',Math.min(1,p))}
}
SL.fn(Lamps.prototype.stations,function*(){const w=this.w;if(w.part.electric)return;const L=w.line,g=new Geo(),P=[],k=hex('#2f3330'),W=[1,.66,.3];for(const q of w.depots){if(SL.due())yield;{if(BARE.has(q.name))continue;const e=w.part.small.includes(q.name)?4.6:q.name==='Los Gatos'?15.4:10.9;for(const o of[-e-9,-e,e,e+9]){if(SL.due())yield;{const p=L.off(q.s+o,q.side*5.35);if(!w.town_.free(p[0],p[2],0,[.25,.25])||w.s2(w.rd,p[0],p[2])<1.5)continue;w.town_.claim(p[0],p[2],0,[.22,.22],'lamp');const y=Math.max(L.at(q.s+o).y+.1,w.h(p[0],p[2]));
      g.cyl(.05,.04,2.6,p[0],y+1.3,p[2],'y',k,7).cyl(.09,.09,.3,p[0],y+.15,p[2],'y',k,8).cyl(.13,.17,.32,p[0],y+2.78,p[2],'y',hex('#efe2b8'),6).cone(.22,.2,p[0],y+2.94,p[2],k,k,6);P.push([p[0],y+2.78,p[2],1.5,...W,0],[p[0],y+.06,p[2],4.6,...W.map(v=>v*.34),1])}}}}
    if(P.length){const m=g.mesh('lampposts',this.sc,w.solid);m.freezeWorldMatrix();if(SL.due())yield;this.mesh(P)}});
SKY.calc();
