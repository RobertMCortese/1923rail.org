// Building fronts painted in code: board siding, brick, shingles, sash windows with old glass.
// Windows are part of the painted wall, so there are no stacked surfaces to flicker.
'use strict';
class Skin extends Geo{ // a Geo whose faces also carry picture coordinates
  constructor(){super();this.t=[]}
  quad(P,uv,n,c=[1,1,1]){const k=P.map((p,i)=>{this.t.push(...uv[i]);return this.vert(p,n,c)});for(let i=2;i<k.length;i++)this.i.push(k[0],k[i-1],k[i]);return this}
  // one wall showing a painted cell; (x,z) is the wall's middle, a its facing (0 = +z); gable adds a point on top
  wall(q,x,z,a,w=q.w,gable=0,c,top){const n=[Math.sin(a),0,Math.cos(a)],r=[-n[2],0,n[0]],y0=q.y0,y1=top??(gable?q.eave:q.y0+q.h),P=(u,y)=>[x+r[0]*u,y,z+r[2]*u],T=(u,y)=>[(q.x+q.w/2+u)*q.S/q.W,(q.top+(q.y0+q.h-y))*q.S/q.H],f=[[-w/2,y0],[w/2,y0],[w/2,y1],...(gable?[[0,y1+gable]]:[]),[-w/2,y1]];
    return this.quad(f.map(e=>P(...e)),f.map(e=>T(...e)),n,c)}
  // a pitched roof with thickness; ridge along z
  pitch(w,h,d,x,y,z,c,hip=0,m=2.4){const a=w/2,b=d/2,sl=Math.hypot(a,h);
    for(const e of[-1,1]){const n=[e*h/sl,a/sl,0],p=[[x+e*a,y,z-e*b],[x+e*a,y,z+e*b],[x,y+h,z+e*(b-hip)],[x,y+h,z-e*(b-hip)]];this.quad(p,[[-b/m,sl/m],[b/m,sl/m],[(b-hip)/m,0],[(hip-b)/m,0]],n,c)}
    if(hip)for(const e of[-1,1]){const s2=Math.hypot(hip,h);this.quad([[x-a,y,z+e*b],[x+a,y,z+e*b],[x,y+h,z+e*(b-hip)]],[[-a/m,s2/m],[a/m,s2/m],[0,0]],[0,hip/s2,e*h/s2],c)}
    return this}
}

function paintBuildings(sc){
  const lite=MEM.lite,S=lite?32:64,Wm=62,cells={},list=[];
  const add=(k,w,h,y0,fn,eave)=>{list.push(cells[k]={k,w,h,y0,fn,eave})};
  const R=rng(77),J=(a,b)=>a+R()*(b-a);
  const cv=()=>{const c=document.createElement('canvas');return c};
  const A=cv(),B=cv(),M=cv();let a,b,m,o=null; // colour, height, mask(red=takes wall paint, green=glass)
  const gx=x=>(o.x+x)*S,gy=y=>(o.top+o.h-(y-o.y0))*S;
  const css=(c,k=1)=>typeof c==='string'?c:`rgb(${c.map(v=>clamp(v*k,0,1)*255|0).join()})`;
  // rectangle in metres, y measured up from the cell's floor
  const box=(x,y,w,h,c,ht,tint=0,glass=0)=>{const X=gx(x),Y=gy(y+h),W=w*S,H=h*S;if(c){a.fillStyle=css(c);a.fillRect(X,Y,W,H)}if(ht!=null){const g=ht*255|0;b.fillStyle=`rgb(${g},${g},${g})`;b.fillRect(X,Y,W,H)}if(tint!=null){m.fillStyle=`rgb(${tint*255|0},${glass*255|0},0)`;m.fillRect(X,Y,W,H)}};
  const tone=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(gx(x),gy(y+h),w*S,h*S)};
  const grey=v=>[v,v,v];
  const boards=(x,y,w,h,p=.14,col=null)=>{for(let v=y;v<y+h;v+=p){const e=Math.min(p,y+h-v),g=J(.88,.97),c=col?col.map(q=>q*g):grey(g);box(x,v,w,e,c,.5,col?0:1);
      for(let i=0;i<3;i++){const H=e/3;b.fillStyle=`rgb(${[118,132,146][2-i]},0,0)`;b.fillRect(gx(x),gy(v+e-i*H),w*S,H*S)}
      tone(x,v,w,.018,'rgba(20,14,8,.5)');tone(x,v+.018,w,.014,'rgba(20,14,8,.2)');for(let q=x+J(0,4);q<x+w;q+=J(2.4,5))tone(q,v,.012,e,'rgba(20,14,8,.35)')}
    for(let i=0;i<w*5;i++){const q=J(x,x+w),l=J(.3,h*.7),t=J(y+l,y+h);const g=a.createLinearGradient(0,gy(t),0,gy(t-l));g.addColorStop(0,`rgba(70,55,38,${J(.03,.12)})`);g.addColorStop(1,'rgba(70,55,38,0)');a.fillStyle=g;a.fillRect(gx(q),gy(t),J(.02,.12)*S,l*S)}
    const g=a.createLinearGradient(0,gy(y+.9),0,gy(y));g.addColorStop(0,'rgba(92,72,46,0)');g.addColorStop(1,'rgba(92,72,46,.42)');a.fillStyle=g;a.fillRect(gx(x),gy(y+.9),w*S,.9*S)};
  const scales=(x,y,w,h)=>{const p=.17;for(let r=0,v=y+h;v>y-p;v-=p,r++)for(let u=x-(r%2)*p/2;u<x+w;u+=p){const g=J(.8,.96);for(const[k,t]of[[a,css(grey(g*.45))],[b,'rgb(90,0,0)'],[a,css(grey(g))],[b,'rgb(150,0,0)']]){k.fillStyle=t;const n=t.startsWith('rgb(9')||g*.45*255+.5>(+t.slice(4).split(',')[0]);k.beginPath();const e=n?0:.012;k.moveTo(gx(u+e),gy(v+p));k.lineTo(gx(u+p-e),gy(v+p));k.arc(gx(u+p/2),gy(v+p/2-.03+e),(p/2-e)*S,0,Math.PI);k.closePath();k.fill()}}
    m.fillStyle='rgb(255,0,0)';m.fillRect(gx(x),gy(y+h),w*S,h*S)};
  const brick=(x,y,w,h,base=[.56,.27,.19],bw=.215,bh=.075)=>{box(x,y,w,h,[.6,.54,.46],.42);let r=0;for(let v=y;v<y+h;v+=bh,r++)for(let u=x-(r%2)*bw/2;u<x+w;u+=bw){const u0=Math.max(u,x),u1=Math.min(u+bw-.016,x+w);if(u1<=u0)continue;const k=J(.74,1.14)*(R()<.06?.62:1),d=J(-.03,.03);box(u0,v,u1-u0,Math.min(bh-.014,y+h-v),[base[0]*k+d,base[1]*k,base[2]*k],J(.54,.62))}
    for(let i=0;i<w*3;i++){const q=J(x,x+w),l=J(.5,h*.8);const g=a.createLinearGradient(0,gy(y+h),0,gy(y+h-l));g.addColorStop(0,`rgba(28,20,16,${J(.05,.2)})`);g.addColorStop(1,'rgba(28,20,16,0)');a.fillStyle=g;a.fillRect(gx(q),gy(y+h),J(.05,.3)*S,l*S)}};
  const stone=(x,y,w,h)=>{box(x,y,w,h,[.36,.33,.29],.35);for(let v=y,r=0;v<y+h;v+=.3,r++)for(let u=x-J(0,.3);u<x+w;){const l=J(.3,.62),k=J(.75,1.1);const u0=Math.max(x,u);box(u0,v+.012,Math.min(u+l-.025,x+w)-u0,Math.min(.27,y+h-v),[.55*k,.51*k,.45*k],J(.55,.68));u+=l}};
  const speck=(q)=>{for(let i=0;i<q.w*q.h*26;i++){const d=R()<.5;tone(J(0,q.w),J(q.y0,q.y0+q.h),J(.01,.05),J(.01,.05),d?'rgba(0,0,0,.05)':'rgba(255,255,255,.06)')}};
  const WHITE=[.93,.9,.82];
  const glass=(x,y,w,h,cur=.6)=>{const g=a.createLinearGradient(0,gy(y+h),0,gy(y));g.addColorStop(0,'#1d2527');g.addColorStop(.5,'#2b3436');g.addColorStop(1,'#14191a');a.fillStyle=g;a.fillRect(gx(x),gy(y+h),w*S,h*S);box(x,y,w,h,null,.3,0,1);
    if(R()<cur){const c=['rgba(214,203,176,','rgba(196,190,176,','rgba(168,150,112,'][R()*3|0];if(R()<.5){tone(x,y+h-h*J(.25,.6),w,h*.6,c+'.0)');const d=h*J(.25,.6);tone(x,y+h-d,w,d,c+'.72)');tone(x,y+h-d,w,.02,'rgba(60,45,30,.6)')}
      else for(const e of[0,1]){const cw=w*J(.2,.32);for(let i=0;i<5;i++)tone(e?x+w-cw+i*cw/5:x+i*cw/5,y,cw/5,h,c+(.45+.3*(i%2))+')')}}
    a.save();a.beginPath();a.rect(gx(x),gy(y+h),w*S,h*S);a.clip();a.fillStyle='rgba(190,215,225,.09)';a.beginPath();const s=J(.1,.6)*w;a.moveTo(gx(x+s),gy(y+h));a.lineTo(gx(x+s+w*.35),gy(y+h));a.lineTo(gx(x+s-w*.1),gy(y));a.lineTo(gx(x+s-w*.45),gy(y));a.fill();a.restore()};
  // sash window: x is the middle, y the sill; nx panes across, ny up in each sash
  const sash=(x,y,w,h,o2={})=>{const{nx=2,ny=1,t=.13,c=WHITE,hood=1,tint=0,cur}=o2,f=.05,mu=.032;
    tone(x-w/2-t-.05,y-.32,w+2*t+.1,.3,'rgba(40,30,20,.22)');box(x-w/2-t,y-.02,w+2*t,h+t+.02,c,.72,tint);if(hood){box(x-w/2-t-.06,y+h+t,w+2*t+.12,.1,c,.95,tint);tone(x-w/2-t-.02,y+h+t-.05,w+2*t+.04,.05,'rgba(25,18,10,.45)')}
    box(x-w/2-t-.05,y-.11,w+2*t+.1,.1,c,.95,tint);tone(x-w/2-t,y-.16,w+2*t,.05,'rgba(25,18,10,.5)');tone(x-w/2-.02,y-.01,w+.04,h+.02,'rgba(35,26,16,.8)');
    for(const k of[0,1]){const y0=y+k*h/2,H=h/2;box(x-w/2,y0,w,H,c.map(v=>v*(k?.96:.88)),k?.6:.5);glass(x-w/2+f,y0+f*.8,w-2*f,H-f*1.4,cur);
      for(let i=1;i<nx;i++)box(x-w/2+f+(w-2*f)*i/nx-mu/2,y0+f*.8,mu,H-f*1.4,c.map(v=>v*.92),.55);for(let i=1;i<ny;i++)box(x-w/2+f,y0+H*i/ny-mu/2,w-2*f,mu,c.map(v=>v*.92),.55)}
    tone(x-w/2+f,y+h-.09,w-2*f,.05,'rgba(0,0,0,.4)');tone(x-w/2,y+h/2-.025,w,.02,'rgba(0,0,0,.45)')};
  const door=(x,y,w,h,c=[.3,.19,.12],t=.13)=>{box(x-w/2-t,y,w+2*t,h+t+.45,WHITE,.72);box(x-w/2,y+h+.04,w,.36,WHITE,.6);glass(x-w/2+.04,y+h+.07,w-.08,.29,0);box(x-w/2,y,w,h,c,.5);tone(x-w/2,y+h-.05,w,.05,'rgba(0,0,0,.5)');
    const u=w/2-.13;for(const e of[-1,1]){box(x+e*w/4-u/2,y+.18,u,.62,c.map(v=>v*.75),.38);box(x+e*w/4-u/2+.04,y+.22,u-.08,.54,c.map(v=>v*1.12),.56);}
    glass(x-w/2+.13,y+1.02,w-.26,h-1.2,.6);box(x+w/2-.1,y+.92,.05,.08,[.75,.6,.3],.8)};
  const corner=(w,y,h)=>{for(const x of[0,w-.14])box(x,y,.14,h,WHITE,.75);tone(.14,y,.02,h,'rgba(20,14,8,.35)');tone(w-.16,y,.02,h,'rgba(20,14,8,.35)')};
  const vent=(x,y,r)=>{for(const[k,c,q]of[[a,css(WHITE),r+.09],[a,'#3a2f24',r],[b,'rgb(190,0,0)',r+.09],[b,'rgb(70,0,0)',r]]){k.fillStyle=c;k.beginPath();k.arc(gx(x),gy(y),q*S,0,6.3);k.fill()}m.fillStyle='rgb(0,0,0)';m.beginPath();m.arc(gx(x),gy(y),(r+.09)*S,0,6.3);m.fill();for(let v=-r+.06;v<r;v+=.09){const e=Math.sqrt(Math.max(0,r*r-v*v));box(x-e,y+v,2*e,.045,WHITE,.6)}};
  const text=(s,x,y,h,c,font='Georgia,serif',max=99)=>{a.save();a.fillStyle=c;a.textAlign='center';a.textBaseline='middle';let z=h*S;do{a.font=`700 ${z}px ${font}`;z*=.95}while(a.measureText(s).width>max*S);a.fillText(s,gx(x),gy(y));a.restore()};

  // ---- houses: three plans, each with a front, a back and a side
  [[6.5,9,3.6],[7.5,8,5.8],[9,11,3.8]].forEach(([W,D,h],v)=>{const H=h+2.7+2,two=h>5;
    const gable=q=>{scales(0,h,W,2.7);box(0,h-.06,W,.16,WHITE,.8);tone(0,h-.1,W,.04,'rgba(20,14,8,.4)');if(v===1)sash(W/2,h+.45,.75,1.05,{nx:1});else vent(W/2,h+.95,.36)};
    add('hf'+v,W,H,-2,q=>{stone(-.2,-2,W+.4,2.1);boards(-.2,.1,W+.4,h);corner(W,.1,h);gable(q);box(0,.08,W,.14,WHITE,.8);door(two?0+W/2:W/2,.2,.92,2.05,[[.3,.19,.12],[.2,.28,.22],[.36,.16,.12]][v]);
      for(const e of[-1,1]){sash(W/2+e*(W/2-1.45),.95,.95,1.6,{nx:v===2?3:2});if(two)sash(W/2+e*(W/2-1.6),3.65,.9,1.5)}if(two)sash(W/2,3.65,.75,1.5,{nx:1})},h);
    add('hb'+v,W,H,-2,q=>{stone(-.2,-2,W+.4,2.1);boards(-.2,.1,W+.4,h);corner(W,.1,h);gable(q);box(0,.08,W,.14,WHITE,.8);door(W/2-1.1,.2,.85,2,[.4,.34,.26]);sash(W/2+1.35,1.15,.8,1.3);if(two)for(const e of[-1,1])sash(W/2+e*1.7,3.65,.85,1.45)},h);
    add('hs'+v,D,h+2,-2,q=>{stone(-.2,-2,D+.4,2.1);boards(-.2,.1,D+.4,h);corner(D,.1,h);box(0,.08,D,.14,WHITE,.8);box(0,h-.2,D,.2,WHITE,.8);const n=v===2?4:3;for(let i=0;i<n;i++){const x=D*(i+.5)/n;if(!(i===1&&v===0))sash(x,.95,.9,1.55);else sash(x,1.5,.6,.9,{nx:1});if(two)sash(x,3.65,.85,1.45)}})});

  // ---- barn
  const plank=(x,y,w,h)=>{for(let u=x;u<x+w;u+=.24){const g=J(.68,.98);box(u,y,.225,h,grey(g),.55,1);tone(u+.2,y,.04,h,'rgba(10,7,4,.62)');for(let i=0;i<6;i++)tone(u+J(0,.2),y+J(0,h*.6),.012,J(.3,1.4),'rgba(30,22,14,.22)')}const g=a.createLinearGradient(0,gy(y+1.2),0,gy(y));g.addColorStop(0,'rgba(70,58,42,0)');g.addColorStop(1,'rgba(70,58,42,.5)');a.fillStyle=g;a.fillRect(gx(x),gy(y+1.2),w*S,1.2*S)};
  add('bf',9,9.8,-2,q=>{stone(-.2,-2,9.4,2.1);plank(-.2,.1,9.4,7.7);box(2.7,.1,3.6,3.4,[.2,.17,.13],.3);for(const x of[2.7,4.55]){for(let i=0;i<7;i++)box(x+i*.25,.1,.235,3.3,grey(J(.6,.85)),.6,1);box(x,.3,1.75,.18,grey(.95),.85,1);box(x,3,1.75,.18,grey(.95),.85,1);a.strokeStyle='rgb(215,212,204)';a.lineWidth=.15*S;a.beginPath();a.moveTo(gx(x+.05),gy(.45));a.lineTo(gx(x+1.7),gy(3));a.stroke()}box(3.7,4.6,1.6,1.6,[.13,.11,.09],.25);box(3.6,6.2,1.8,.14,grey(.95),.85,1)},4.2);
  add('bs',13,6.2,-2,q=>{stone(-.2,-2,13.4,2.1);plank(-.2,.1,13.4,4.2);for(const x of[2.5,6.5,10.5]){box(x-.5,1.7,1,.8,[.12,.1,.08],.25);box(x-.6,2.5,1.2,.12,grey(.95),.8,1)}});

  // ---- depots: board and batten below, drop siding above, in the railroad's yellow and brown
  const YEL=[.83,.68,.34],BRN=[.42,.27,.16];
  const depot=(L,bay)=>q=>{boards(-.2,-.7,L+.4,bay?4.4:7.2,.2,YEL);box(-.2,-.7,L+.4,.8,BRN,.7);tone(-.2,.08,L+.4,.03,'rgba(0,0,0,.4)');box(-.2,3.2,L+.4,.3,BRN,.8);for(const x of[0,L-.16])box(x,-.7,.16,4.2,BRN,.8);
    const w={c:BRN,cur:.25,nx:2,ny:2};if(bay){for(const e of[-1,1]){for(let x=2.6;x<L/2-1.6;x+=2.5){const X=L/2+e*x;if(x>L/2-5.2&&e>0){if(x+2.5<L/2-1.6)continue;const D=L/2+L/2-3.2;box(D-1.25,0,2.5,2.75,BRN,.8);box(D-1.12,0,2.24,2.62,YEL.map(v=>v*.82),.55);for(let i=0;i<9;i++)tone(D-1.12+i*.25,0,.018,2.62,'rgba(20,12,5,.5)');for(const s of[-1,1]){a.strokeStyle=css(BRN);a.lineWidth=.1*S;a.beginPath();a.moveTo(gx(D),gy(s>0?.1:2.5));a.lineTo(gx(D+1.05),gy(s>0?2.5:.1));a.moveTo(gx(D),gy(s>0?.1:2.5));a.lineTo(gx(D-1.05),gy(s>0?2.5:.1));a.stroke()}}
        else if(Math.round(x/2.5)%2)sash(X,.95,1,1.75,w);else door(X,0,1,2.1,BRN)}}}else sash(L/2,.95,1,1.7,w)};
  add('dl26',26,4.2,-.7,depot(26,1));add('dl17',17,4.2,-.7,depot(17,1));add('de',6,7,-.7,q=>{depot(6,0)(q);box(0,3.2,6,.3,YEL.map(v=>v*.94),.5);sash(3,3.95,1.3,.85,{c:BRN,cur:0,nx:3,ny:2})},3.5);
  add('db',3.2,3.6,-.6,q=>{boards(-.2,-.6,3.6,3.6,.15,YEL);box(0,-.6,3.2,1.25,BRN,.5);for(let x=0;x<3.2;x+=.3)box(x,-.6,.05,1.25,BRN.map(v=>v*1.12),.72);box(0,2.7,3.2,.3,BRN,.8);for(const x of[.55,1.6,2.65])sash(x,.95,.78,1.6,{c:BRN,cur:.1,nx:2,ny:2,t:.08,hood:0})});
  add('de2',1.7,3.6,-.6,q=>{boards(-.2,-.6,2.1,3.6,.15,YEL);box(0,-.6,1.7,1.25,BRN,.5);sash(.85,.95,.7,1.6,{c:BRN,cur:0,nx:1,ny:2,t:.08,hood:0})});
  add('ev',6,2.6,-.7,q=>{boards(-.2,-.7,6.4,2.7,.15,YEL);box(0,-.7,6,.8,BRN,.6);box(0,1.6,6,.3,BRN,.8);box(1,.1,4,1.45,[.16,.12,.09],.2);box(1,.1,4,.12,BRN,.7);for(const x of[1,2.33,3.66,4.92])box(x,.1,.1,1.45,BRN,.8)});

  // ---- Los Gatos storefronts, eight metres wide
  const front=(sign,mat,st)=>q=>{const w=q.w,h=q.y0+q.h,T=st.trim||WHITE;mat(0,-1.5,w,h+1.5);stone(0,-1.5,w,1.55);
    box(0,0,w,3.7,T,.6);for(const x of[0,w/2-.18+(st.off||0),w-.34])box(x,0,.34,3.7,T.map(v=>v*.92),.85);
    const dx=w/2+(st.off||0);for(const[l,r]of[[.42,dx-.75],[dx+.75,w-.42]]){box(l,.08,r-l,.55,st.dark,.55);for(let i=0;i<3;i++)box(l+.1+i*(r-l-.1)/3,.16,(r-l-.1)/3-.12,.38,st.dark.map(v=>v*1.35),.7);glass(l,.72,r-l,1.9,0);const n=st.goods;for(let x=l+.08;x<r-.2;x+=J(.16,.32)){const H=J(.18,.75);tone(x,.74,J(.12,.26),H,`rgba(${n.map(v=>v*J(.5,1.1)|0).join()},.5)`)}
      box((l+r)/2-.03,.72,.06,1.9,T,.7)}
    door(dx,.02,1.05,2.2,st.dark,.1);for(let x=.42;x<w-.42;x+=(w-.84)/14){glass(x+.03,2.85,(w-.84)/14-.06,.62,0)}
    box(0,3.62,w,.72,st.band,.7);box(0,3.6,w,.07,T,.95);box(0,4.3,w,.08,T,.95);text(sign,w/2,3.98,.46,st.ink,undefined,w-.8);
    const n=st.n||4;for(let i=0;i<n;i++){const x=w*(i+.5)/n;if(st.arch){for(const[k,c]of[[a,css(T)],[b,'rgb(200,0,0)']]){k.fillStyle=c;k.beginPath();k.arc(gx(x),gy(6.75),.66*S,Math.PI,0);k.fill()}m.fillStyle='#000';m.beginPath();m.arc(gx(x),gy(6.75),.66*S,Math.PI,0);m.fill()}sash(x,4.95,.95,1.85,{c:T,nx:st.nx||1,hood:!st.arch})}
    box(0,h-1.5,w,.12,T,.8);for(let x=.1;x<w;x+=.3)box(x,h-1.36,.16,.2,T.map(v=>v*.9),.9);tone(0,h-1.16,w,.03,'rgba(0,0,0,.4)');box(0,h-1.13,w,.3,T,.7);for(let x=.35;x<w;x+=1.21)box(x,h-1.13,.2,.75,T,.98);box(0,h-.38,w,.38,T.map(v=>v*.95),.95)};
  const wood=(x,y,w,h)=>boards(x-.2,y,w+.4,h,.16,null),plaster=(x,y,w,h)=>{box(x,y,w,h,[.86,.8,.68],.5);for(let i=0;i<w*h*14;i++)tone(J(x,x+w),J(y,y+h),J(.05,.6),J(.03,.4),R()<.5?'rgba(110,90,60,.045)':'rgba(255,250,235,.06)');};
  add('s0',8,9.2,-1.5,front('GROCERIES & PROVISIONS',brick,{dark:[.17,.24,.19],band:'#1d2c22',ink:'#e8d9a8',goods:[190,120,70],arch:1}));
  add('s1',8,9.2,-1.5,front('HARDWARE',(x,y,w,h)=>brick(x,y,w,h,[.62,.36,.25]),{dark:[.3,.13,.1],band:'#5b1f18',ink:'#f1e4c0',goods:[130,130,120],n:3,nx:2}));
  add('s2',8,9.2,-1.5,front('DRUGS',plaster,{dark:[.2,.18,.15],band:'#e9e0c8',ink:'#2b2118',goods:[90,140,130],arch:1,n:3}));
  add('s3',8,9.2,-1.5,front('DRY GOODS',wood,{dark:[.16,.2,.27],band:'#27364a',ink:'#efe6cf',goods:[170,150,160],n:4,nx:2}));
  add('sb',14,9.2,-1.5,q=>{stone(0,-1.5,14,1.6);brick(0,0,14,7.8);for(const x of[2.6,7,11.4])sash(x,4.95,.9,1.7,{nx:1});a.save();a.globalAlpha=.5;box(3.4,1.1,7.2,2.5,'#cfc4a6',null,null);text('GENERAL',7,2.85,.8,'#33475a');text('MERCHANDISE',7,1.8,.8,'#7a2a20',undefined,6.6);a.restore()});
  add('sw',14,9.2,-1.5,q=>{stone(0,-1.5,14,1.6);boards(-.2,0,14.4,7.8,.16);corner(14,0,7.8);for(const x of[2.6,7,11.4]){sash(x,4.95,.9,1.7);if(x!==7)sash(x,1.2,.9,1.7)}});
  // ---- landmarks, drawn after old photographs
  const cement=(x,y,w,h,c=[.66,.62,.54])=>{box(x,y,w,h,c,.5);for(let i=0;i<w*h*9;i++)tone(J(x,x+w),J(y,y+h),J(.05,.8),J(.03,.5),R()<.5?'rgba(70,60,45,.05)':'rgba(255,250,235,.05)');for(let i=0;i<w*2;i++){const q=J(x,x+w),l=J(.5,h*.6),t=y+h;const g=a.createLinearGradient(0,gy(t),0,gy(t-l));g.addColorStop(0,'rgba(60,50,38,.14)');g.addColorStop(1,'rgba(60,50,38,0)');a.fillStyle=g;a.fillRect(gx(q),gy(t),J(.05,.3)*S,l*S)}};
  const arch=(x,y,w,h,dark=1)=>{const f=[[a,dark?'#231d17':'#fff'],[b,'rgb(60,0,0)'],[m,'#000']];for(const[k,c]of f){k.fillStyle=c;k.beginPath();k.moveTo(gx(x-w/2),gy(y));k.lineTo(gx(x-w/2),gy(y+h-w/2));k.arc(gx(x),gy(y+h-w/2),w/2*S,Math.PI,0);k.lineTo(gx(x+w/2),gy(y));k.closePath();k.fill()}};
  const CR=[.84,.8,.7];
  add('nv',12,15,-1.5,q=>{stone(-.2,-1.5,12.4,1.6);cement(-.2,0,12.4,13.7,[.74,.69,.58]);for(let f=0;f<4;f++){const y=f*3.35;box(-.2,y+3.2,12.4,.18,CR,.85);tone(-.2,y+3.12,12.4,.08,'rgba(30,22,12,.4)');for(let i=0;i<5;i++)sash(1.3+i*2.35,y+.95,1.05,1.85,{c:CR,cur:.5})}});
  add('nm',12,3,0,q=>{box(-.2,-.2,12.4,3.4,[.36,.35,.35],.4);for(let v=0;v<3;v+=.17)for(let u=-(Math.round(v/.17)%2)*.12;u<12;u+=.24)box(u,v,.225,.155,grey(J(.28,.42)),J(.45,.6));for(let i=0;i<5;i++)sash(1.3+i*2.35,.5,1,1.7,{c:CR,cur:.3})});
  add('wn',14,11.5,-1.5,q=>{stone(-.2,-1.5,14.4,1.6);cement(-.2,0,14.4,10.2);for(const y of[3.1,6.6,9.7])box(-.2,y,14.4,.2,[.72,.68,.6],.8);for(const x of[2.2,11.8])arch(x,0,1.7,2.6);for(const y of[1.2,4.5,7.6])for(const x of[2.6,4,10,11.4]){if(y<2&&(x<3||x>11))continue;sash(x,y,.7,1.15,{c:[.55,.5,.42],nx:1,hood:0,cur:0})}arch(7,3.4,1.9,2.9);box(6,7.1,2,2,[.3,.24,.17],.35);for(let i=0;i<8;i++)tone(6+i*.25,7.1,.02,2,'rgba(0,0,0,.4)')});
  add('hl',13,8,-.6,q=>{stone(-.2,-.6,13.4,.7);cement(-.2,.1,13.4,7.6,[.95,.93,.87]);box(-.2,3.7,13.4,.2,WHITE,.8);for(let i=0;i<4;i++){const x=1.65+i*3.23;for(const e of[-.62,.62])sash(x+e,4.55,.92,1.75,{t:.09,cur:.7});arch(x,.1,2.35,3.1);tone(x-1.1,.12,2.2,.7,'rgba(210,205,190,.55)')}});
  add('hc',9.5,11.6,-.6,q=>{stone(-.2,-.6,9.9,.7);cement(-.2,.1,9.9,11,[.95,.93,.87]);for(const x of[1.7,4.75,7.8])arch(x,.1,2.2,3.1);for(const x of[1.5,3.4,6.1,8])sash(x,4.55,.92,1.75,{t:.09});sash(4.4,8.1,.4,1.1,{nx:1});sash(5.1,8.1,.4,1.1,{nx:1});text('HOTEL LYNDON',4.75,7.25,.62,'#4a3326',undefined,6.6)},7.4);
  add('fm',10,9.5,-1.5,q=>{stone(-.2,-1.5,10.4,8);boards(-.2,5.8,10.4,2.4,.18,[.62,.55,.45]);for(const y of[1,3.9])for(const x of[1.9,8.1])sash(x,y,.95,1.45,{c:[.5,.42,.33],cur:0});sash(5,3.9,.95,1.45,{c:[.5,.42,.33],cur:0});door(5,.1,1.3,2.3,[.3,.22,.16])},5.6);
  const store=(w,h,lines,col,ink)=>q=>{stone(-.2,-1,w+.4,1.1);boards(-.2,.1,w+.4,h,.17,col);box(0,.1,.16,h,WHITE,.8);box(w-.16,.1,.16,h,WHITE,.8);const dx=w/2;for(const x of[dx-3.1,dx+3.1]){box(x-1.35,.2,2.7,2.5,WHITE,.7);box(x-1.25,.25,2.5,.55,[.35,.3,.24],.5);glass(x-1.2,.9,1.17,1.7,0);glass(x+.03,.9,1.17,1.7,0)}door(dx,.1,1.2,2.2,[.28,.22,.16]);const y=h-1.15;box(dx-w*.36,y-.95,w*.72,1.75,[.93,.9,.8],.62);lines.forEach((t,i)=>text(t,dx,y+.45-i*.62,i?.4:.58,ink,undefined,w*.68));box(-.05,h-.1,w+.1,.3,WHITE,.95);for(let x=.2;x<w;x+=.6)box(x,h-.35,.14,.25,WHITE,.9)};
  add('al',11,7.4,-1,store(11,6.2,['ALMA STORE','GENERAL MERCHANDISE'],[.8,.74,.6],'#4a3524'));
  add('ws',11,6.6,-1,store(11,5.4,['GENERAL MERCHANDISE','POST OFFICE'],[.88,.85,.78],'#3a3f49'));
  add('wh',13,8.8,-1,q=>{stone(-.2,-1,13.4,1.1);boards(-.2,.1,13.4,7.6,.17,[.92,.9,.84]);box(0,7.4,13,.4,WHITE,.95);tone(0,7.33,13,.07,'rgba(0,0,0,.4)');text('WRIGHTS STATION HOTEL',6.5,6.75,.66,'#3b3a3c',undefined,10.6);for(const x of[1.6,4.2,8.8,11.4]){sash(x,4,.95,1.75);if(x<3||x>10)sash(x,.95,.95,1.75)}door(6.5,3.85,.9,2,[.3,.24,.18]);door(5,.1,1,2.1,[.3,.24,.18]);door(8,.1,1,2.1,[.3,.24,.18]);
    for(const u of[0,13]){for(let i=0;i<520;i++){const e=u?-1:1,x=u+e*R()*R()*3.2,y=.1+R()*(4.6+Math.sin(x*3)*.8);const g=J(.5,1);box(x,y,J(.08,.22),J(.08,.2),[.2*g,.3*g,.13*g],J(.5,.9))}}});
  add('ls',9,10.3,-1,q=>{stone(-.2,-1,9.4,1.1);boards(-.2,.1,9.4,9.4,.17,[.52,.4,.3]);for(const x of[2.2,6.8]){sash(x,4,.95,1.6);sash(x,.95,1.2,1.6)}door(4.5,.1,1.1,2.1,[.24,.19,.15]);box(2.2,2.95,4.6,.62,[.9,.87,.78],.7);text('LAUREL',4.5,3.27,.46,'#3a2c22')},6.2);
  if(typeof EXTRA_CELLS==='function')EXTRA_CELLS({add,box,tone,boards,scales,brick,stone,sash,door,glass,text,corner,plaster,WHITE,J,gx,gy});
  VALLEY_CELLS({add,box,tone,boards,brick,stone,sash,door,glass,text,corner,WHITE});

  // pack the cells onto one sheet, tallest first
  list.sort((p,q)=>q.h-p.h);let X=.25,Y=.25,row=0;const G=.5;for(const q of list){if(X+q.w+.25>Wm){X=.25;Y+=row+G;row=0}q.x=X;q.top=Y;X+=q.w+G;row=Math.max(row,q.h)}
  const W=Wm*S,H=Math.ceil((Y+row+.25)*S);for(const c of[A,B,M]){c.width=W;c.height=H}[a,b,m]=[A,B,M].map(c=>c.getContext('2d',{willReadFrequently:true}));b.fillStyle='rgb(128,0,0)';b.fillRect(0,0,W,H);
  for(const q of list){q.S=S;q.W=W;q.H=H;o=q;for(const k of[a,b,m]){k.save();k.beginPath();k.rect((q.x-.22)*S,(q.top-.22)*S,(q.w+.44)*S,(q.h+.44)*S);k.clip()}q.fn(q);speck(q);for(const k of[a,b,m])k.restore()}
  const h=b.getImageData(0,0,W,H).data,k=m.getImageData(0,0,W,H).data,out=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,l=x?i-4:i,r=x<W-1?i+4:i,u=y?i-W*4:i,d=y<H-1?i+W*4:i;out[i]=clamp(128-(h[r]-h[l])*.8,0,255);out[i+1]=clamp(128-(h[d]-h[u])*.8,0,255);out[i+2]=k[i+1];out[i+3]=k[i]}
  const tex=d=>{const t=BABYLON.RawTexture.CreateRGBATexture(d,W,H,sc,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.wrapU=t.wrapV=0;t.anisotropicFilteringLevel=8;return t};
  const col=tex(new Uint8Array(a.getImageData(0,0,W,H).data.buffer)),info=tex(out);if(location.hash==='#test')window.ride_sheetURL=()=>A.toDataURL();else A.width=1;B.width=M.width=1;
  const shingle=tile(sc,'shingle',512,3,(u,v)=>{const n=16,r=Math.floor(v*n),f=v*n-r,c=u*22+hash(r,5)*7,i=Math.floor(c),e=c-i,id=hash((i%22+22)%22,r+40),gap=e<.06?1:0,len=.86+id*.14;return[f<len?(.35+f*.6)*(1-gap*.7):.1,(.42+id*.42+fbm(u,v,40,2)*.14)*(1-gap*.5)*(f>len?.4:f<.12?.62:1)]});
  return{cells,col,info,shingle}}

// which houses have a lamp lit; the same sum is done for the far pictures
const LITROOM=`float litHouse(vec2 r,float many){return step(fract(sin(dot(floor(r*2.+.5),vec2(12.9898,78.233)))*43758.547),.72*many);}`;

// Lays the painted sheet (or repeating shingles) on a wall, with bumps, tree shade and glass that catches the sky.
class Facade extends BABYLON.MaterialPluginBase{
  constructor(mat,o){super(mat,o.roof?'FacadeRoof':'Facade',200,{FACADE:false},(Facade.next=o,true));this.o=o;this._enable(true)}
  getClassName(){return this.name}
  isCompatible(){return true}
  prepareDefinesBeforeAttributes(d){d._needUVs=true}
  prepareDefines(d){d.FACADE=true}
  getSamplers(s){s.push('sfA','sfB','sfD')}
  getUniforms(){return plainToo([{name:'sfP',size:4,type:'vec4'},{name:'sfQ',size:4,type:'vec4'},{name:'sfSun',size:3,type:'vec3'}])}
  bindForSubMesh(u){const o=this.o,d=SURF.sun?SURF.sun.direction:{x:.6,y:-.7,z:.4};u.updateFloat4('sfP',1,o.bump*(SURF.bump??1),1,.35);u.updateFloat4('sfQ',SURF.t,SURF.sun?Math.min(1,SURF.sun.intensity/1.25):1,SURF.glow||0,SURF.lamps??1);u.updateFloat3('sfSun',d.x,d.y,d.z);u.setTexture('sfA',o.a);u.setTexture('sfB',o.b||o.a);u.setTexture('sfD',o.d)}
  getCustomCode(type){const o=this.o||Facade.next;
    if(type==='vertex')return{CUSTOM_VERTEX_DEFINITIONS:'varying vec3 vSfP;varying vec3 vSfN;varying vec3 vSfX;varying vec3 vSfZ;varying vec2 vFu;varying vec2 vRt;',CUSTOM_VERTEX_MAIN_END:'vSfP=positionUpdated;vSfN=normalUpdated;vSfX=vec3(1.);vSfZ=vec3(1.);vFu=uvUpdated;vRt=finalWorld[3].xz;'};
    if(type!=='fragment')return null;
    return{CUSTOM_FRAGMENT_DEFINITIONS:GL_COMMON.replace('uniform vec4 sfP;uniform vec4 sfQ;uniform vec3 sfSun;','')+`varying vec2 vFu;varying vec2 vRt;vec3 sfGlow=vec3(0.);${LITROOM}`,CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:'color.rgb+=sfGlow;',
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`{float dist=length(vPositionW-vEyePosition.xyz);float fade=clamp(1.-dist/220.,0.,1.);vec3 N0=normalize(normalW);vec3 T=normalize(cross(N0,vec3(0.,1.,0.001)));vec3 B=cross(N0,T);`+(o.roof?
       `vec4 e=texture2D(sfB,vFu);baseColor.rgb=vColor.rgb*(.4+e.b*1.05);normalW=normalize(N0+(T*(e.r-.502)+B*(e.g-.502))*sfP.y*fade);`
       :`vec3 pic=texture2D(sfB,vFu).rgb;vec4 e=texture2D(sfA,vFu);baseColor.rgb=pic*mix(vec3(1.),vColor.rgb,e.a);normalW=normalize(N0+(T*(e.r-.502)+B*(e.g-.502))*sfP.y*fade);
        if(e.b>.02){if(sfQ.z>0.){vec2 rt=dot(vRt,vRt)<1.?floor(vPositionW.xz/9.)*9.:vRt;float on=litHouse(rt,sfQ.w)*step(.28,fract(sin(dot(floor(vec2(vPositionW.y/3.3,N0.x*1.7+N0.z*.9)+rt),vec2(41.3,17.7)))*4375.5));sfGlow=vec3(1.,.66,.3)*(.3+.7*dot(pic,vec3(.33)))*e.b*sfQ.z*on*.95;}vec3 vd=normalize(vPositionW-vEyePosition.xyz);vec3 gn=normalize(N0+vec3(sin(vPositionW.x*3.1+vPositionW.y*2.),sin(vPositionW.y*2.7),sin(vPositionW.z*3.3))*.012);vec3 rf=reflect(vd,gn);float fr=.06+.7*pow(1.-clamp(-dot(vd,gn),0.,1.),4.);vec3 sky=mix(vec3(.2,.24,.17),vec3(.72,.85,.95),smoothstep(-.05,.35,rf.y));baseColor.rgb=mix(baseColor.rgb,sky,fr*e.b);
          baseColor.rgb+=e.b*fade*vec3(1.6,1.35,.95)*pow(max(dot(rf,-normalize(sfSun)),0.),160.)*sfQ.y;}`)+
      `float dp=sfP.w*sfQ.y;baseColor.rgb*=mix(1.,.5+1.15*sfDapple(vPositionW),dp);}`}}}
