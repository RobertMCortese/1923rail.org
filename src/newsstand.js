// Newsstands on the platforms of the larger stations: papers, magazines and books, and a man behind the counter. On foot the rider picks a book here (book.js).
// Many bigger stations had one. None of these is on record: which station had a stand, where it stood and how it looked are guesses.
// On the companies that ran stands and sent boys through the trains: https://john-adcock.blogspot.com/2020/08/notes-on-american-news-company-4.html
'use strict';
const NEWS={
  AT:/^(Los Gatos|Santa Cruz|Watsonville|Watsonville Junction|Gilroy|San Jose|Santa Clara|Palo Alto|Redwood City|San Mateo|San Francisco|Hayward|Hollister|Monterey|Livermore|Tracy|Stockton|Richmond|Port Costa|Sixteenth Street Station|Berkeley Depot)$/,
  // the stand, looking along +z; 2.2 m long, 1.2 m deep
  make(sc,mat,seed){const g=new Geo(),R=rng(seed),grn=hex('#2f4a3a'),dk=hex('#22362b'),wood=hex('#8a6440'),lt=hex('#b48a5a'),B=['#6a2a26','#27405a','#3f5a34','#8a6a2a','#4a2c44','#2c4a4a','#7c4a24','#55221f','#a58a4c','#30343c'].map(hex),M=['#c9b98a','#b5523a','#d8cfae','#5f8a8a','#d2a24a','#8f3a3a','#e4dcc4','#6a7f9a'].map(hex),ink=hex('#4a453c'),pap=[.88,.86,.78],pick=a=>a[R()*a.length|0];
    // back wall with three shelves of books, the sides and a little roof
    g.box(2.2,2.1,.05,0,1.05,-.56,grn);for(const e of[-1,1])g.box(.05,2.1,.5,e*1.08,1.05,-.33,grn).box(.07,2.36,.07,e*1.07,1.18,.5,dk);for(const y of[1.12,1.46,1.8])g.box(2.1,.03,.2,0,y,-.44,wood);
    for(const y of[1.135,1.475])for(let x=-1.02;x<1;){const w=.022+R()*.028,h=.17+R()*.08,k=R();if(k<.08){x+=.05;continue}if(k<.14&&x<.8){g.box(.15,.21,.02,x+.08,y+.105,-.4,pick(B));x+=.18;continue}g.box(w,h,.13,x+w/2,y+h/2,-.44,pick(B));g.box(w*.7,.012,.002,x+w/2,y+h*.78,-.374,hex('#d8b45a'));x+=w+.003}
    for(let x=-.98;x<.95;x+=.2)g.box(.17,.23,.012,x+.08,1.93,-.42,pick(M)).box(.15,.05,.002,x+.08,2,-.413,pick(B));
    g.face([[-1.2,2.42,-.62],[1.2,2.42,-.62],[1.2,2.3,.72],[-1.2,2.3,.72]],dk,[0,1,.1]);g.face([[-1.2,2.38,-.62],[1.2,2.38,-.62],[1.2,2.26,.72],[-1.2,2.26,.72]],hex('#c8bfa4'),[0,-1,0]);g.box(2.4,.05,.03,0,2.28,.72,dk).box(2.4,.05,.03,0,2.4,-.62,dk);for(const e of[-1,1])g.box(.03,.05,1.34,e*1.2,2.34,.05,dk);
    // the counter: a sloping rack of magazines in front, books and stacks of newspapers on top
    g.box(2.1,.86,.36,0,.43,.3,grn).box(2.2,.04,.46,0,.88,.3,lt);for(const x of[-.7,0,.7])g.box(.6,.3,.01,x,.24,.484,dk);
    for(let i=0;i<9;i++){const x=-.94+i*.235;g.at(x,.6,.53,.42,0,0).box(.19,.26,.008,0,0,0,pick(M)).box(.17,.06,.002,0,.08,.006,pick(B)).box(.12,.09,.002,0,-.04,.006,pick(B)).home()}g.box(2.1,.03,.09,0,.46,.55,wood);
    for(const x of[-.86,-.5]){const n=6+R()*8|0;for(let i=0;i<n;i++)g.box(.3,.011,.21,x+(R()-.5)*.012,.906+i*.012,.33,i%2?pap:[.8,.78,.7]);const y=.906+n*.012;g.box(.26,.002,.03,x,y,.27,ink);for(const c of[-.09,0,.09])g.box(.07,.002,.1,x+c,y,.36,[.62,.6,.54])}
    for(let i=0;i<4;i++){const h=2+R()*3|0;for(let j=0;j<h;j++)g.at(-.12+i*.24,.915+j*.032,.33,0,(R()-.5)*.25,0).box(.14,.028,.2,0,0,0,pick(B)).box(.13,.02,.202,.004,0,0,pap).home()}
    g.cyl(.07,.07,.1,.96,.95,.3,'y',hex('#8f9aa0'),12);const m=g.mesh('newsstand',sc,mat);return m}};
{const F=Folk.prototype,fg=F.freight;
F.freight=function(q,small,big){const out=fg.call(this,q,small,big);if(!small&&!this.w.part.electric&&NEWS.AT.test(q.name))this.newsstand(q,out);return out};
// a clear piece of platform: not at the building, a name board, a bench, a tank or the freight
F.newsstand=function(q,out){const w=this.w,L=this.L,k=q.side,l=q.name==='Los Gatos'?26:17,at=u=>{const s=q.s+u,p=L.off(s,k*4.72),P=L.at(s);return{u,s,x:p[0],z:p[2],y:P.y+.12,ry:Math.atan2(-P.tz*k,P.tx*k)}};
  for(const u of[17.6,-17.6,18.6,-18.6,26.9,-26.9,28.2,-28.2,24.6,-24.6,31.4,-31.4,32.6,-32.6]){const m=Math.abs(u),o=at(u);if(o.s<6||o.s>L.len-6||m<l/2+2.4||Math.abs(m-l/2-5)<2.95||Math.abs(m-22)<2.25||out.some(e=>Math.abs(e[0]-u)<1.95)||(w.tanks||[]).some(e=>Math.hypot(e.n.position.x-o.x,e.n.position.z-o.z)<5.2))continue;
    if(!w.town_.free(o.x,o.z,o.ry,[1.15,.62])||w.s2(w.rd,o.x,o.z)<2.4)continue;
    // the ground must not stand higher than the platform here
    if(w.h(o.x,o.z)>o.y+.1)continue;
    const g=NEWS.make(w.sc,w.hide,(q.s*13|0)+5);g.position.set(o.x,o.y,o.z);g.rotation.y=o.ry;g.freezeWorldMatrix();w.town_.claim(o.x,o.z,o.ry,[1.15,.62]);
    const c=Math.cos(o.ry),n=Math.sin(o.ry),pt=(a,b)=>[o.x+a*c+b*n,o.z-a*n+b*c],sg=BABYLON.MeshBuilder.CreatePlane('sign',{width:2,height:.27},w.sc);sg.material=w.label('BOOKS  -  NEWS  -  MAGAZINES',2,.27,'#1f3329','#ecd08a');const f=pt(0,.745);sg.position.set(f[0],o.y+2.45,f[1]);sg.rotation.y=o.ry+Math.PI;sg.isPickable=false;sg.freezeWorldMatrix();
    const h=pt(.35,-.12),man=this.spawn({kind:'m',x:h[0],z:h[1],y:o.y,ry:o.ry,act:'stand',stop:q});man.head=1;man.wave=false;man.hold=null;man.news=1;
    for(const a of[-1.2,0,1.2])out.push([u+a,4.7],[u+a,3.5]);
    const t=pt(-.35,1.55);(w.news??=[]).push(Object.assign(o,{name:q.name,c:[t[0],t[1]],look:o.ry+Math.PI}));return}
  (w.noNews??=[]).push(q.name)}}
