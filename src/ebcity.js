// The East Bay's cities beside the Key System's streetcars, 1923 (landscapes OA01 and on): downtown Oakland and Berkeley, the shopping corners, the works by the bay, and wooden houses in gardens everywhere else.
// Where houses stood follows the survey of 1915 (tools/net/eb/eb_houses.py). Which building stood on which lot is a guess, by district.
'use strict';
{const{PARKS,LOTS,inP,mid}=World.cab,W0=World.prototype,EB=w=>!!w.part.eb,NET=PARTS.filter(p=>p.eb);
const P1=EBPLACES,O=[-24514,77256],B=[-24338,84790];
for(const k of['lakeside','campus','defremery','bushrod','sanpablo','liveoak','mosswood','lincoln','lafayette','jefferson','cemetery','alvarado','nicholl'])if(P1[k])PARKS.push(P1[k]);if(P1.cemetery)World.cab.graves.push(P1.cemetery);if(P1.idora)LOTS.push(P1.idora);
// shopping corners: [east, north, reach in metres, how full]
const NODES=[[-21910,72960,330,.95],[-22000,72800,260,.9],[-24980,73830,210,.7],[-24978,74140,150,.5],[-23440,73590,110,.35],[-22200,72470,110,.4],[-22860,73440,90,.35],[-21460,74880,170,.6],[-31342,91760,240,.8],[-31345,92500,170,.6],[-34900,91060,260,.9],[-28400,89950,170,.6],[-29500,91480,170,.6],[-31000,94045,220,.8],[-32600,91240,150,.6],[-24777,76720,420,1],[-23519,84411,260,1],[-24389,82838,300,.9],[-23770,80924,220,.8],[-22898,82278,240,.85],[-22858,79757,260,.9],[-25316,80219,260,.85],[-26415,84439,280,.85],[-20501,74321,260,1],[-20233,75009,260,.95],[-27267,77547,260,.8],[-26500,77330,300,.7],[-22968,83116,200,.8],[-24423,85675,180,.8],[-22738,76701,220,.8],[-22651,77803,180,.7],[-21099,79562,120,.6],[-27032,86776,200,.7],[-23626,82350,170,.7],[-25766,81975,170,.65],[-22799,80818,180,.7],[-18292,76136,200,.75],[-19676,76850,240,.85],[-23267,79854,240,.85],[-23957,80012,240,.85],[-24130,78049,320,.95],[-24360,78700,300,.6],[-21385,74905,220,.85],[-24900,79000,260,.6],[-25200,78700,260,.55],[-19200,74900,160,.6],[-24560,83800,300,.6],[61760,94890,330,1],[62150,94990,260,.9],[62480,95120,200,.75],[61590,94640,240,.8],[61480,95250,170,.7],[61340,95790,140,.55],[61590,96580,150,.5],[60850,96400,130,.45],[62640,95830,120,.4],[61990,94020,190,.6],[62120,93520,140,.5],[62830,95130,150,.5],[61200,98000,110,.35],
 // Sacramento: K and J Streets, Oak Park, the corners of the car lines
 [42190,164100,520,1],[41780,164270,420,.95],[42700,163930,330,.8],[43250,163760,260,.6],[44780,160950,230,.95],[44560,161240,170,.6],[44660,163340,120,.4],[44330,162330,110,.35],[44910,163580,120,.4],[43560,163280,110,.35],[45900,163330,100,.3],[42230,162490,130,.45],[41700,163700,260,.6],[43180,164720,130,.4]];
const node=(X,Z)=>{let m=0;for(const[x,z,r,w]of NODES){const d=Math.hypot(X-x,Z-z);if(d<r*1.4)m=Math.max(m,w*clamp((1.4-d/r)/.55,0,1))}return m};
// the middle of Stockton: twelve blocks between the head of the channel and the courthouse, solid as the survey of 1913 draws them
const stc=(X,Z)=>{const x=X-61790,z=Z-94880,u=x*.975+z*.222,v=z*.975-x*.222;return clamp(1.55-Math.hypot(u/(u>0?430:300),v/(v>0?250:270)),0,1)};
// the middle of Sacramento: J and K Streets from the river to Twelfth, thinner to Fifteenth
const sac=(X,Z)=>{const x=X-41997,z=Z-163272,u=x*.9521-z*.3058+190,v=x*.3058+z*.9521-930;return clamp(1.5-Math.hypot(u/(u>0?560:520),v/215),0,1)};
// the middle of Oakland and of Berkeley: 1 at the center, 0 where the houses begin
const core=(X,Z)=>Math.max(clamp(1.5-Math.hypot((X-O[0])*.95,(Z-O[1])*.8)/560,0,1),clamp(1.6-Math.hypot((X-B[0])*1.35,(Z-B[1])*.75)/250,0,1)*.8,clamp(1.45-Math.hypot((X+32560)*.42,Math.max(0,Math.abs(Z-91778)-26)*4.4)/260,0,1)*.78,Z>15e4?sac(X,Z):X>5e4?stc(X,Z):0);
// works and warehouses: the estuary front, the railroad yards of West Oakland, Emeryville and West Berkeley
const WORKS=[[[-34150,91150],[-33300,92350],[-33150,92350],[-33950,91150]],[[-30950,91080],[-30350,91080],[-30350,90600],[-30600,90600]],[[-35600,91560],[-35300,91420],[-34850,91800],[-35300,92500],[-35600,92500]],[[-28200,76800],[-24950,76150],[-23500,75650],[-23450,75950],[-24900,76480],[-25900,76750],[-28200,77250]],[[-27400,79300],[-26000,78900],[-25650,80100],[-25500,81300],[-26300,81500],[-26900,80700]],[[-28300,83000],[-27050,82600],[-27150,84500],[-27450,86200],[-28400,86300]],[[-23400,75750],[-21300,74450],[-20700,73600],[-21500,73400],[-23500,75000]],[[60850,94880],[61380,94960],[61400,94880],[61180,94790],[60850,94780]],[[62640,95330],[62790,94500],[62700,94480],[62440,94520],[62420,94660],[62560,94700],[62500,95300]],[[61000,94330],[61500,94270],[61500,94130],[61000,94180]],
 [[41180,163420],[41290,163760],[41420,163720],[41310,163380]],[[42050,163330],[43800,162770],[43770,162660],[42010,163220]],[[41290,163760],[41480,164400],[41560,164370],[41380,163730]]];
const ri=(X,Z)=>Z>87500&&X<0;
// Sacramento's warehouses along Front Street
{const q=(u,v)=>[41997+.9521*u+.3058*v,163272-.3058*u+.9521*v];WORKS.push([q(-915,-60),q(-790,-60),q(-790,1130),q(-915,1130)])}
const works=(X,Z)=>WORKS.some(P=>inP(P,X,Z));
World.eb={node,core,works};
const pick=(X,Z,u,own)=>{const c=core(X,Z),bk=Z>82000&&X<0;if(ri(X,Z)&&c>.4&&!works(X,Z))return u<.1?6:u<.3?5:u<.55?4:u<.75?3:u<.88?2:0;if(ri(X,Z)&&works(X,Z))return u<.2?4:u<.4?5:u<.7?0:1;if(works(X,Z))return u<.4?6:u<.65?5:u<.85?4:7;
  if(bk)return c>.55?(u<.4?4:u<.7?6:u<.75?13:u<.84?7:3):u<.4?4:u<.7?3:13;
  if(Z>15e4)return c>.6?(u<.05?11:u<.12?14:u<.24?7:u<.5?6:u<.78?5:u<.95?4:3):c>.2?(u<.14?6:u<.38?5:u<.72?4:u<.9?3:13):own?(u<.36?4:u<.62?3:u<.72?6:u<.8?13:2):u<.4?3:u<.74?2:u<.78?13:u<.94?4:6;
  if(X>5e4)return c>.55?(u<.012?11:u<.03?14:u<.1?7:u<.42?6:u<.74?5:u<.93?4:3):c>.2?(u<.16?6:u<.4?5:u<.72?4:u<.9?3:13):own?(u<.36?4:u<.6?3:u<.72?6:u<.8?13:2):u<.4?3:u<.72?2:u<.77?13:u<.93?4:6;
  const by=Math.abs((X-O[0])*.898-(Z-O[1])*.44);if(c>.9)return by<130?(u<.22?10:u<.36?14:u<.46?11:u<.64?7:u<.84?6:u<.93?5:4):u<.05?10:u<.1?14:u<.3?7:u<.55?6:u<.78?5:u<.9?4:3;if(c>.6)return u<.03?10:u<.2?7:u<.45?6:u<.68?5:u<.73?13:u<.9?4:3;
  return own?(u<.4?4:u<.62?3:u<.8?6:u<.85?13:2):u<.4?3:u<.7?2:u<.74?13:u<.92?4:6};
for(const P of NET){const k=P.key;CORES[k]=[];SITES[k]=[];P.pick=pick;P.open=(X,Z)=>core(X,Z)<.25&&!(works(X,Z));
  P.thin=(X,Z,own)=>{const c=core(X,Z);if(works(X,Z))return ri(X,Z)?(own?.86:.97):own?.55:.72;if(c>0)return own&&/^SC/.test(k)?.95:ri(X,Z)?(own?.93:clamp(1.05-c*1.1,.2,1)):clamp(1.02-c*1.5,.03,1);const n=node(X,Z);return own?1-n*.42:n>.8?.86:1};
  P.grazed=function(x,z){const X=x+this.meta.dx,Z=z+this.meta.dz;if(P1.cemetery&&inP(P1.cemetery,X,Z))return .6;if(PARKS.some(P=>inP(P,X,Z)))return X>5e4?.3:1.5;if(core(X,Z)>.25||works(X,Z))return .02;return 1};
  P.beyond=function(x,z,y,n,w){if(y<1.2)return[0,0,-1];const X=x+this.meta.dx,Z=z+this.meta.dz;return y>150?(n>.72?[1,2,.5]:n<.2?[4,8,.8]:[0,3,.1]):[16,0,0]}}
// shops at the corners where people changed cars, one after the other along the line's own street
const cr=W0.coreRows;W0.coreRows=function(){if(!EB(this))return cr?.call(this);const sc=/^SC/.test(this.part.key),ri=sc||this.part.key[1]==='R';let o=ri?null:cr?.call(this);const T=this.town_,L=this.line,S=World.street,{dx,dz}=this.d;for(const e of[-1,1])for(let s=20;s<L.len-20;s+=2.2){const p=L.at(s),n=node(p.x+dx,p.z+dz),c=core(p.x+dx,p.z+dz);if(n<.12&&c<=0||hash(s*7|0,e+5)>(sc&&c>.2?.45:Math.max(n*.8,c>0?.5:0)+.02))continue;const q=L.off(s,S.M(this,s)+e*(S.H(this,s)+World.cab.walk+7.2));if(T.shop(q[0],q[2],Math.atan2(p.x-q[0],p.z-q[2])))s+=6}if(ri)o=cr?.call(this);return o}; // in Richmond the shops choose their lots first, the taller blocks fill what is left
// the houses on the line's own street look at it
const mf=W0.mainFront;W0.mainFront=function(x,z){if(!EB(this))return mf?.call(this,x,z);return this.s2(this.td,x,z)<30};
const dy=W0.dry;W0.dry=function(x,z){const q=dy.call(this,x,z);return EB(this)?q*(this.land(x,z)>110?1:.12):q};
}
// the ducks, coots and gulls of Lake Merritt: anywhere within about a hundred metres of its water
{const hb=Sound.prototype.habitat;Sound.prototype.habitat=function(x,z){const H=hb.call(this,x,z),w=this.w0;if(!w.part.eb&&w.part.key!=='I4')return H;const X=x+w.d.dx,Z=z+w.d.dz;if(X<-24000||X>-22350||Z<76420||Z>78150)return H;let n=0;for(let i=0;i<8;i++){const a=i*.785;if(w.h(clamp(x+Math.cos(a)*95,2,w.X1-2),clamp(z+Math.sin(a)*95,2,w.Z1-2))<.9)n++}if(n){H.wet=Math.max(H.wet,Math.min(1,n/3));H.shore=Math.max(H.shore,.22*n/4)}return H}}
