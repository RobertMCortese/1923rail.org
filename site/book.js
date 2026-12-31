// A book to read aboard. It is a thing in the ride, not a page over it: covers, two stacks of paper and a leaf that bends as it turns.
// The words come from a plain .txt file: one of the free books in books/, or the rider's own, which is kept in this browser and never sent anywhere.
// Size: metres. book.root sits at the middle of the spine, x to the right page, y to the top of the page, -z towards the reader.
'use strict';
const BOOKS=[ // id, title, author, year, color of the cloth, color of the letters
  {id:'sherlock',title:'The Adventures of Sherlock Holmes',by:'Arthur Conan Doyle',year:1892,cloth:'#27324f',ink:'#e3c67a'},
  {id:'callofthewild',title:'The Call of the Wild',by:'Jack London',year:1903,cloth:'#2f4a3c',ink:'#e6dcc0'},
  {id:'purplesage',title:'Riders of the Purple Sage',by:'Zane Grey',year:1912,cloth:'#4d3156',ink:'#e3c67a'},
  {id:'octopus',title:'The Octopus: A Story of California',by:'Frank Norris',year:1901,cloth:'#6b2420',ink:'#e3c67a'},
  {id:'roaringcamp',title:'The Luck of Roaring Camp',by:'Bret Harte',year:1870,cloth:'#5b4422',ink:'#ead9a4'},
  {id:'silverado',title:'The Silverado Squatters',by:'Robert Louis Stevenson',year:1883,cloth:'#3b5a5e',ink:'#ead9a4'},
  {id:'roughingit',title:'Roughing It',by:'Mark Twain',year:1872,cloth:'#2b2724',ink:'#d9b45a'},
  {id:'threemen',title:'Three Men in a Boat',by:'Jerome K. Jerome',year:1889,cloth:'#3d5b34',ink:'#ead9a4'},
  {id:'odyssey',title:'The Odyssey',by:'Homer, translated by Samuel Butler',year:1900,cloth:'#1f4a5c',ink:'#e3c67a'},
  {id:'aurelius',title:'The Thoughts of Marcus Aurelius',by:'Translated by George Long',year:1862,cloth:'#55211f',ink:'#e3c67a'},
  {id:'aesop',title:'Aesop’s Fables',by:'Translated by George Fyler Townsend',year:1867,cloth:'#7a4a1c',ink:'#f0e0b0'},
  {id:'apology',title:'Apology',by:'Plato, translated by Benjamin Jowett',year:1871,cloth:'#40434a',ink:'#e6dcc0'},
];
const BK={W:.15,H:.21,T:.026,O:.004, // page width and height, thickness of the paper, how far the boards stand out
  PW:1000,PH:1400,L:112,R:104,TOP:128,BOT:120, // the page as it is laid out, whatever the picture's size: 1000 units are 150 mm
  SIZE:[29,35,43,54],NX:18,NY:6,PAPER:'#efe5cb',INK:'#2a2119'};
// ---- the text: from the bytes of a file to paragraphs
const BookText={
  decode(buf){const u=new Uint8Array(buf);if(u[0]===0xFF&&u[1]===0xFE)return new TextDecoder('utf-16le').decode(u);if(u[0]===0xFE&&u[1]===0xFF)return new TextDecoder('utf-16be').decode(u);
    let z=0;const n=Math.min(u.length,4000);for(let i=0;i<n;i++)if(u[i]===0)z++;if(z>n*.02||u[0]===0x50&&u[1]===0x4B&&u[2]<9||u[0]===0x25&&u[1]===0x50&&u[2]===0x44&&u[3]===0x46)throw Error('binary');
    try{return new TextDecoder('utf-8',{fatal:true}).decode(u)}catch(e){return new TextDecoder('windows-1252').decode(u)}},
  // paragraphs: {t text, h heading, v verse or a table (its lines are kept)}
  parse(s){s=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/[\u0000-\u0008\u000B-\u001F]/g,'');
    const L=s.split('\n'),full=L.filter(l=>l.trim()),blank=L.length-full.length,long=full.filter(l=>l.length>110).length,P=[];
    // one line for each paragraph, or lines broken by hand with an empty line between paragraphs
    const each=long>full.length*.12||blank<full.length*.02&&full.length>20&&full.filter(l=>/[.!?"”’:]\s*$/.test(l)).length>full.length*.6;
    const wide=(()=>{const a=full.map(l=>l.length).sort((x,y)=>x-y);return a[a.length*.85|0]||70})();
    const head=(t,lone)=>t.length<70&&(/^(chapter|book|part|canto|volume|act|scene|letter|stave|section|prologue|epilogue|preface|introduction|contents|the end|finis)\b[^a-z]{0,3}/i.test(t)&&!/[,;]$/.test(t)&&t.split(' ').length<12||/^[IVXLC]+(\.( |$)|$)/.test(t)&&t.length<60||lone&&!/^[“"'‘]/.test(t)&&t===t.toUpperCase()&&/[A-Z]{3}/.test(t));
    const put=b=>{if(!b.length)return;const r=b.map(l=>l.replace(/\s+$/,'')),t=r.map(l=>l.trim()).join(' ').replace(/ {2,}/g,' ').replace(/_([^_]{1,300})_/g,'$1');if(!t)return;
      if(/^[*\s.·_-]+$/.test(t))return P.push({t:'* * *',h:0,c:1});if(b.length<3&&head(t,b.length===1))return P.push({t,h:1});
      const ind=r.filter(l=>/^\s{2,}/.test(l)).length,short=r.slice(0,-1).filter(l=>l.trim().length<wide*.72).length;
      if(b.length>1&&(ind===b.length||short>=(b.length-1)*.7&&b.length>2))return r.forEach((l,i)=>P.push({t:l.trim().replace(/_([^_]+)_/g,'$1'),h:0,v:i===r.length-1?2:1,in:Math.min(6,(/^\s*/.exec(l)[0].length-Math.min(...r.map(q=>/^\s*/.exec(q)[0].length)))/2)}));
      P.push({t,h:0})};
    if(each)for(const l of L)put(l.trim()?[l]:[]);else{let b=[];for(const l of L){if(l.trim())b.push(l);else{put(b);b=[]}}put(b)}
    if(P[0]?.h)for(let i=1;i<5&&P[i]&&!P[i].h&&!P[i].v&&P[i].t.length<64&&/^(by |translated |rendered |a story |and |\()/i.test(P[i].t);i++)P[i].c=1;
    return P.length?P:[{t:'This file is empty.',h:0}]},
  // where the reading starts, past a licence notice at the head of the file
  start(P){const i=P.slice(0,400).findIndex(p=>/^\*\*\* ?START OF/i.test(p.t));return i<0?0:Math.min(i+1,P.length-1)}};
// ---- one book, laid out in pages of a given letter size
class BookPages{
  constructor(P,size,o){this.P=P;this.fs=size;this.lh=Math.round(size*1.36);this.o=o;this.at=[[0,0]];this.end=false;this.w=new Map();this.x=BookPages.pen??=document.createElement('canvas').getContext('2d')}
  font(p){return p?.h?`700 ${Math.round(this.fs*1.16)}px Georgia,"Times New Roman",serif`:`${this.fs}px Georgia,"Times New Roman",serif`}
  width(t,f){const k=(f===this.f0?'':f)+t;let v=this.w.get(k);if(v===undefined){if(this.xf!==f)this.x.font=this.xf=f;v=this.x.measureText(t).width;if(this.w.size>60000)this.w.clear();this.w.set(k,v)}return v}
  // fills one page from [paragraph, letter]; gives its lines and where the next page starts
  lay(from){this.xf=null;const f0=this.f0=this.font(),W=BK.PW-BK.L-BK.R,max=BK.PH-BK.BOT,out=[],lh=this.lh;let[i,c]=from,y=BK.TOP;
    for(;i<this.P.length;i++,c=0){const p=this.P[i],f=p.h?this.font(p):f0,sp=this.width(' ',f);
      if(p.h&&!c){if(out.length&&(y+lh*4.2>max||/^(chapter|book|part|volume|stave)\b/i.test(p.t)&&y>BK.PH*.42))return[out,[i,0]];y+=out.length?lh*1.1:lh*.6}else if(p.c)y+=lh*.2;
      const first=c===0&&!p.h&&!p.c&&!p.v&&i&&!this.P[i-1].h?this.fs*1.15:0;let ind=p.v?this.fs*(1.4+(p.in||0)*.8):first;
      while(c<p.t.length){if(y+lh>max+2)return[out,[i,c]];
        // as many words as fit; a word longer than the line is cut
        let x=0,n=c,W0=[],room=W-ind;while(n<p.t.length){let e=p.t.indexOf(' ',n);if(e<0)e=p.t.length;const dash=p.t.indexOf('—',n+1),glue=dash>0&&dash<e-1&&p.t[dash+1]!=='”';if(glue)e=dash+1;let t=p.t.slice(n,e);if(!t){n=e+1;continue}let w=this.width(t,f);
          if(x+w>room){if(W0.length)break;while(t.length>1&&w>room){t=t.slice(0,-1);w=this.width(t,f)}W0.push([t,0,w]);n+=t.length;x+=w+sp;break}W0.push([t,x,w,glue]);x+=glue?w:w+sp;n=glue?e:e+1}
        const last=n>=p.t.length,free=room-(W0.length&&W0[W0.length-1][3]?x:x-sp);if(p.h||p.c)for(const q of W0)q[1]+=free/2;else if(!last&&!p.v&&W0.length>2&&free<room*.3){const m=W0.slice(0,-1).filter(q=>!q[3]).length;let j=0;if(m&&free/m<this.fs*1.8)for(const q of W0){q[1]+=free*j/m;if(!q[3])j++}}
        out.push({y:y+lh*.76,x:BK.L+ind,f,W:W0});y+=lh;c=Math.min(n,p.t.length);while(p.t[c]===' ')c++;ind=p.v?this.fs*(2.8+(p.in||0)*.8):0}
      if(p.h)y+=lh*.55;else if(p.v===2)y+=lh*.45;else if(p.c)y+=lh*.3}
    return[out,null]}
  // works out where the pages begin, for so many thousandths of a second at a time
  more(ms){if(this.end)return false;const t=performance.now();do{const n=this.lay(this.at[this.at.length-1])[1];if(!n){this.end=true;break}this.at.push(n)}while(performance.now()-t<ms);return!this.end}
  // the page that holds a place in the text
  find([i,c]){while(!this.end){const q=this.at[this.at.length-1];if(q[0]>i||q[0]===i&&q[1]>c)break;this.more(4)}let a=0,b=this.at.length-1;while(a<b){const m=a+b+1>>1,q=this.at[m];if(q[0]<i||q[0]===i&&q[1]<=c)a=m;else b=m-1}return a}
  get n(){return this.at.length}
  words(k){return k<0||k>=this.n?'':this.lay(this.at[k])[0].map(l=>l.W.map(w=>w[0]+(w[3]?'':' ')).join('')).join('').trimEnd()}
  draw(x,k){for(const l of this.lay(this.at[k])[0]){x.font=l.f;for(const w of l.W)x.fillText(w[0],l.x+w[1],l.y)}}
}
// ---- a list of books printed like a catalog, for a headset, where the panels of the web page cannot be seen
class BookList{
  constructor(L){this.L=L;this.end=true;this.k=8}
  get n(){return Math.max(1,Math.ceil(this.L.length/this.k))}more(){return false}find(){return 0}words(k){return this.L.slice(k*this.k,k*this.k+this.k).map(b=>b.title+', '+b.by).join('. ')}
  draw(x,k){const G='Georgia,"Times New Roman",serif';x.textAlign='center';x.font=`700 58px ${G}`;x.fillText(k?'More books':'Books',500,170);if(!this.L.length){x.font=`italic 36px ${G}`;['There are no books here yet.','Add a .txt file on the page of the ride','before you put the headset on.'].forEach((t,i)=>x.fillText(t,500,420+i*56))}x.textAlign='left';this.L.slice(k*this.k,k*this.k+this.k).forEach((b,i)=>{const y=290+i*128;x.font=`700 40px ${G}`;x.fillText(fitText(x,b.title,790),110,y);x.font=`italic 32px ${G}`;x.fillText(fitText(x,b.by||'',790),110,y+44);x.globalAlpha=.3;x.fillRect(110,y+68,790,2);x.globalAlpha=1})}
  hit(k,y){const i=Math.floor((y-235)/128);return i<0||i>=this.k?null:this.L[k*this.k+i]}
}
const fitText=(x,t,w)=>{if(x.measureText(t).width<=w)return t;while(t.length>4&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trimEnd()+'…'};
// ---- the rider's own books: IndexedDB in this browser
const BookBox={
  db(){return this.p??=new Promise((r,x)=>{const q=indexedDB.open('ride-books',1);q.onupgradeneeded=()=>q.result.createObjectStore('b',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)})},
  async do(mode,f){const d=await this.db();return new Promise((r,x)=>{const t=d.transaction('b',mode),q=f(t.objectStore('b'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>x(t.error||q.error)})},
  all(){return this.do('readonly',s=>s.getAll())},put(b){return this.do('readwrite',s=>s.put(b))},del(id){return this.do('readwrite',s=>s.delete(id))}};

class Book{
  constructor(st,cam,snd,keep){this.st=st;this.cam=cam;this.snd=snd;this.sc=st.scene;this.up=0;this.a=0;this.near=1;this.nearA=1;this.foc=1;this.focA=1;this.leafs=[];this.wantN=0;this.p=0;this.own=[];this.mem=new Map();this.held=null;
    try{this.set=JSON.parse(localStorage.getItem('ride-book'))||{}}catch(e){this.set={}}this.set.pos??={};this.set.size=clamp(this.set.size??1,0,3)|0;
    this.make(keep);this.ui();this.boxed=BookBox.all().then(L=>{this.own=L.map(b=>({id:b.id,title:b.title,by:'Your own file',own:1,z:b.text.length}));this.list()}).catch(()=>{this.noBox=1}).then(()=>{this.boxed=null})}
  // ---- the thing itself
  make(keep){const sc=this.sc,{W,H,T,O}=BK,C=BABYLON.Color3,meshes=[],mats=[],nodes=[];
    const node=n=>{const q=new BABYLON.TransformNode(n,sc);nodes.push(q);return q},root=this.root=node('book');root.rotationQuaternion=new BABYLON.Quaternion();this.L=node('bookleft');this.Rt=node('bookright');this.S=node('bookspine');for(const n of[this.L,this.Rt,this.S])n.parent=root;
    const mat=(n,t)=>{const m=new BABYLON.StandardMaterial(n,sc);m.disableLighting=true;m.emissiveColor=new C(1,1,1);m.specularColor=new C(0,0,0);m.fogEnabled=false;if(t)m.diffuseTexture=t;mats.push(m);return m},
      mesh=(n,g,m,par)=>{const q=new BABYLON.Mesh(n,sc),v=new BABYLON.VertexData();v.positions=g.p;v.uvs=g.u;v.colors=g.c;v.indices=[];for(let k=0;k<g.i.length;k+=3)v.indices.push(g.i[k],g.i[k+2],g.i[k+1]);v.applyToMesh(q,!!g.live);q.material=m;q.parent=par;q.isPickable=false;q.alwaysSelectAsActiveMesh=true;q.hasVertexAlpha=false;meshes.push(q);return q};
    // four pictures of pages: the two that lie open, and the two sides of the leaf that turns
    const s=MEM.lite?.82:1.28;this.tw=Math.round(BK.PW*s);this.th=Math.round(BK.PH*s);
    const pic=(n,w,h)=>{const t=new BABYLON.DynamicTexture(n,{width:w,height:h},sc,true,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.anisotropicFilteringLevel=8;t.wrapU=t.wrapV=0;t.aniso=0;return t};
    this.pg=[0,1,2,3].map(i=>({t:pic('page'+i,this.tw,this.th),k:null}));this.pm=this.pg.map((q,i)=>mat('page'+i,q.t));this.ct=pic('cover',512,716);this.cm=mat('cover',this.ct);this.cloth=mat('cloth');this.edge=mat('paperedge',this.edges(sc));
    // a grid over the page that is moved about; colors carry the shading
    const NX=BK.NX,NY=BK.NY,grid=(flip,mir)=>{const p=[],u=[],c=[],i=[];for(let b=0;b<=NY;b++)for(let a=0;a<=NX;a++){p.push(0,(b/NY-.5)*H,0);u.push(mir?1-this.U(a):this.U(a),b/NY);c.push(1,1,1,1)}for(let b=0;b<NY;b++)for(let a=0;a<NX;a++){const k=b*(NX+1)+a,q=[k,k+1,k+NX+2,k,k+NX+2,k+NX+1];if(flip)q.reverse();i.push(...q)}return{p,u,c,i,live:1}};
    this.right=mesh('bookright',grid(1,0),this.pm[1],this.Rt);this.left=mesh('bookleft',grid(0,1),this.pm[0],this.L);
    this.front=mesh('leaffront',grid(1,0),this.pm[2],root);this.back=mesh('leafback',grid(0,1),this.pm[3],root);
    // boards, and the edges of the paper: boxes without the parts nobody sees
    const box=(x0,x1,y0,y1,z0,z1,o={})=>{const p=[],u=[],c=[],i=[],f=(q,l,uv=[[0,0],[1,0],[1,1],[0,1]])=>{const k=p.length/3;q.forEach((v,j)=>{p.push(...v);u.push(...uv[j]);c.push(l,l,l,1)});i.push(k,k+1,k+2,k,k+2,k+3)};
        const A=[x0,y0,z0],B=[x1,y0,z0],D=[x1,y1,z0],E=[x0,y1,z0],a=[x0,y0,z1],b=[x1,y0,z1],d=[x1,y1,z1],e=[x0,y1,z1];if(!o.nofront)f([A,B,D,E],.9);if(!o.noback)f([b,a,e,d],1);f([a,A,E,e],.72,[[0,0],[1,0],[1,1],[0,1]]);f([B,b,d,D],.8);f([E,D,d,e],1,[[0,0],[0,1],[1,1],[1,0]]);f([a,b,B,A],.55,[[1,0],[1,1],[0,1],[0,0]]);return{p,u,c,i}};
    const X=W+O,Y=H/2+O,B=.0026;for(const[par,e]of[[this.L,-1],[this.Rt,1]])mesh('board',box(Math.min(0,e*X),Math.max(0,e*X),-Y,Y,0,B,{noback:e<0}),this.cloth,par);
    {const g=box(-X,0,-Y,Y,0,B,{nofront:1});g.i=g.i.slice(0,6);mesh('frontcover',g,this.cm,this.L)}
    mesh('spine',box(-T/2-B,T/2+B,-Y,Y,0,B),this.cloth,this.S);
    this.block=[-1,1].map(e=>{const g=box(0,1,-H/2,H/2,-1,0,{nofront:1,noback:1});this.blk=g.p.slice();return mesh('block',{...g,live:1},this.edge,e<0?this.L:this.Rt)});
    for(const m of meshes)m.renderingGroupId=2;for(const m of meshes)m.isReady=()=>true;/* pages not yet painted keep no waiting screen up */this.meshes=meshes;this.mats=mats;keep(meshes,nodes,mats);root.setEnabled(false);this.prof=[null,null];this.tint=new C(1,1,1)}
  // the grid lies closer together near the spine, where the paper bends most
  U(a){return Math.pow(a/BK.NX,1.35)}
  edges(sc){const w=32,h=8,d=new Uint8Array(w*h*4),R=rng(77);for(let x=0;x<w;x++){const v=.74+R()*.26;for(let y=0;y<h;y++){const k=(y*w+x)*4;d[k]=236*v;d[k+1]=224*v;d[k+2]=192*v;d[k+3]=255}}const t=BABYLON.RawTexture.CreateRGBATexture(d,w,h,sc,true,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.wrapU=t.wrapV=1;return t}
  // how far the reading has come decides how thick each side is
  get part(){const n=Math.max(1,(this.doc?.n||1)-1),d=this.doc?.end===false?Math.max(n,this.guess||n):n;return clamp(.04+.92*this.p/Math.max(1,d),.04,.96)}
  // the angle of an open page at each step from the spine: up over the hump, then nearly flat
  rest(e,t){const N=BK.NX,o=[];for(let a=0;a<N;a++){const u=(this.U(a)+this.U(a+1))/2,up=1.05*Math.exp(-u*13)*(.35+t/BK.T),down=.16*Math.exp(-((u-.3)**2)/.05);o.push(up-down)}return e>0?o:o.map(v=>Math.PI-v)}
  // from the angles to points: x out, z towards the reader
  lay(A,z0,out){let x=0,z=z0;out[0]=0;out[1]=z0;for(let a=0;a<BK.NX;a++){const d=(this.U(a+1)-this.U(a))*BK.W;x+=Math.cos(A[a])*d;z-=Math.sin(A[a])*d;out[a*2+2]=x;out[a*2+3]=z}return out}
  put(m,rows,face){const N=BK.NX,M=BK.NY,p=this.pb??=new Float32Array((N+1)*(M+1)*3),c=this.cb??=new Float32Array((N+1)*(M+1)*4);
    for(let b=0;b<=M;b++){const r=rows.length>1?rows[b]:rows[0];for(let a=0;a<=N;a++){const k=b*(N+1)+a,x=r[a*2],z=r[a*2+1];p[k*3]=x;p[k*3+1]=(b/M-.5)*BK.H;p[k*3+2]=z;
        const a0=Math.max(0,a-1),a1=Math.min(N,a+1),dx=r[a1*2]-r[a0*2],dz=r[a1*2+1]-r[a0*2+1],l=Math.hypot(dx,dz)||1,nx=dz/l*face,nz=-dx/l*face; // the light comes over the reader's left shoulder
        const s=clamp(.3+.76*Math.max(0,-nx*.42-nz*.9),.34,1.02)*(1-.3*Math.exp(-this.U(a)*24));c[k*4]=s;c[k*4+1]=s*(.985+.015*s);c[k*4+2]=s*(.95+.05*s);c[k*4+3]=1}}
    m.updateVerticesData('position',p);m.updateVerticesData('color',c)}
  // the two halves as they lie; done again when the thickness has changed enough to see
  body(force){const f=this.part;if(!force&&Math.abs(f-(this.f0??-9))<.004)return;this.f0=f;const{W,H,T}=BK;this.t=[T*f,T*(1-f)];
    [-1,1].forEach((e,i)=>{const t=this.t[i],A=this.rest(e,t);let r=this.lay(A,0,[]);const z=r[BK.NX*2+1],lift=-t-z;for(let k=1;k<r.length;k+=2)r[k]+=lift*Math.min(1,(k>>1)/3+.15);this.prof[i]=r;this.put(i?this.right:this.left,[r],e);
      const x1=r[BK.NX*2],m=this.block[i],p=this.bp??=new Float32Array(this.blk.length),q=this.blk;for(let k=0;k<p.length;k+=3){p[k]=q[k]>.5?(e>0?x1:0):e>0?0:x1;p[k+1]=q[k+1];p[k+2]=q[k+2]<-.5?-t*.985:0}m.updateVerticesData('position',p)})}
  // a turning leaf: g from 0 (lying right) to 1 (lying left); the corner that is lifted runs ahead, then the air holds the edge back
  leaf(g,grab){const N=BK.NX,M=BK.NY,R=this.prof[1],L=this.prof[0],rows=this.rows??=Array.from({length:M+1},()=>[]),ang=(r,a)=>Math.atan2(-(r[a*2+3]-r[a*2+1]),r[a*2+2]-r[a*2]);
    // each strip of the paper starts a little later than the last: first the edge leads, at the end it trails
    const S=grab?.5:.42,m=g*g*(3-2*g);for(let b=0;b<=M;b++){const v=1-b/M,A=[];for(let a=0;a<N;a++){const u=(a+.5)/N*(.62+.38*v),k=clamp(g*(1+S)-S*((1-m)*(1-u)+m*u),0,1),e=k*k*(3-2*k),q=ang(R,a);let w=ang(L,a);if(w<0)w+=Math.PI*2;A.push(q+(w-q)*e)}
      const z0=R[1]+(L[1]-R[1])*g-.0006*Math.sin(Math.PI*clamp(g,.02,.98))-.0004;this.lay(A,z0,rows[b])}
    this.put(this.front,rows,1);this.put(this.back,rows,-1)}
  // ---- what is printed
  page(i,k){const q=this.pg[i],key=[this.id,this.set.size,this.held?1:0,k,k<this.doc.n].join();if(q.k===key)return;q.k=key;const t=q.t,x=t.getContext(),s=this.tw/BK.PW;x.setTransform(1,0,0,1,0,0);x.drawImage(this.sheet(),0,0);x.setTransform(s,0,0,s,0,0);x.fillStyle=BK.INK;x.textBaseline='alphabetic';x.textAlign='left';
    if(k>=0&&k<this.doc.n){this.doc.draw(x,k);if(this.doc.at){x.globalAlpha=.72;x.textAlign='center';x.font='italic 25px Georgia,"Times New Roman",serif';x.fillText(fitText(x,k%2?this.info.title:this.info.by&&!this.info.own?this.info.by:this.info.title,700),500,82);x.font='25px Georgia,"Times New Roman",serif';x.fillText(String(k+1),500,BK.PH-62);x.globalAlpha=1}}t.update()}
  sheet(){if(this.sh)return this.sh;const c=this.sh=document.createElement('canvas'),w=c.width=this.tw,h=c.height=this.th,x=c.getContext('2d'),R=rng(19);x.fillStyle=BK.PAPER;x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(120,90,40,.045)':'rgba(255,252,240,.09)';const a=R()*w,b=R()*h;x.fillRect(a,b,1+R()*7,1+R()*2)}for(const[a,b,e,f]of[[0,0,w*.05,0],[w,0,w*.95,0],[0,0,0,h*.035],[0,h,0,h*.965]]){const g=x.createLinearGradient(a,b,e,f);g.addColorStop(0,'rgba(140,100,45,.17)');g.addColorStop(1,'rgba(140,100,45,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}return c}
  cover(){const b=this.info,x=this.ct.getContext(),w=512,h=716,ink=b.ink||'#e3c67a',R=rng(5),G='Georgia,"Times New Roman",serif';x.setTransform(1,0,0,1,0,0);x.fillStyle=b.cloth||'#5a2a24';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){x.fillStyle=`rgba(0,0,0,${.03+R()*.06})`;x.fillRect(0,y,w,1)}for(let i=0;i<w;i+=3){x.fillStyle=`rgba(255,255,255,${.015+R()*.035})`;x.fillRect(i,0,1,h)}
    x.strokeStyle=x.fillStyle=ink;x.lineWidth=5;x.strokeRect(30,30,w-60,h-60);x.lineWidth=1.5;x.strokeRect(42,42,w-84,h-84);x.textAlign='center';x.textBaseline='alphabetic';let fs=60,L;do{fs-=4;x.font=`700 ${fs}px ${G}`;L=[''];for(const t of b.title.split(' ')){const q=(L[L.length-1]+' '+t).trim();if(x.measureText(q).width>w-130&&L[L.length-1])L.push(t);else L[L.length-1]=q}}while(fs>24&&(L.length>4||L.some(l=>x.measureText(l).width>w-120)));
    L.forEach((l,i)=>x.fillText(fitText(x,l,w-110),w/2,175+i*fs*1.18));const y=440;x.beginPath();for(const e of[-1,1]){x.moveTo(w/2,y);x.bezierCurveTo(w/2+e*40,y-34,w/2+e*86,y-22,w/2+e*96,y);x.bezierCurveTo(w/2+e*86,y+22,w/2+e*40,y+34,w/2,y)}x.lineWidth=2.5;x.stroke();x.beginPath();x.arc(w/2,y,9,0,7);x.fill();
    x.font=`italic 30px ${G}`;x.fillText(fitText(x,b.own?'':b.by||'',w-110),w/2,h-100);this.ct.update();this.cloth.base=BABYLON.Color3.FromHexString(b.cloth||'#5a2a24')}
  // the open spread: p is the page on the left, always even
  spread(){this.page(0,this.p);this.page(1,this.p+1);this.body();this.tell()}
  // ---- reading
  get isOpen(){return!!this.up}
  get last(){return Math.max(0,(this.doc?.n||1)-1)&~1}
  async open(b,text){this.busy=b.id;this.say('Opening the book');
    try{let P=this.mem.get(b.id);if(!P){text??=b.own?(await BookBox.all()).find(q=>q.id===b.id)?.text:BookText.decode(await this.fetch(b.id));if(text==null)throw Error('gone');P=BookText.parse(text);this.mem.clear();this.mem.set(b.id,P)}
      if(this.busy!==b.id)return;this.id=b.id;this.info=b;this.P=P;this.set.last=b.id;const at=this.set.pos[b.id]||[BookText.start(P),0];this.flow(at);this.cover();this.save();this.picker(false);this.show();this.say('');return true}
    catch(e){console.warn(e);this.say(b.own?'That file is no longer kept in this browser. Open it again.':'The book did not load. Check your connection and try again.')}finally{this.busy=null}}
  async fetch(id){const r=await fetch('books/'+id+'.gz',{cache:'no-cache'});if(!r.ok)throw Error(id+' '+r.status);const b=new Uint8Array(await r.arrayBuffer());return b[0]===0x1F&&b[1]===0x8B?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.buffer}
  // set the text anew, in the letters asked for, at the same place
  flow(at){const s=this.held?Math.max(2,this.set.size):this.set.size;at=[clamp(at[0]|0,0,this.P.length-1),at[1]|0];this.doc=new BookPages(this.P,BK.SIZE[s]);this.leafs.length=0;this.wantN=0;let len=0,b=0;this.P.forEach((p,i)=>{len+=p.t.length;if(i<at[0])b+=p.t.length});const k=this.doc.find(at);this.guess=b>9000?Math.round(k*len/b):Math.round(len/(BK.SIZE[1]/BK.SIZE[s])**2/1150);this.p=k&~1;this.foc=k&1?1:-1;this.focA=this.foc;for(const q of this.pg)q.k=null;this.f0=null;this.spread();this.chapters()}
  // the list of books printed on the pages themselves
  shelf(){this.id='shelf';this.info={title:'Books',by:'',cloth:'#2f4a3c'};this.P=null;this.doc=new BookList([...this.own,...BOOKS]);this.leafs.length=0;this.p=0;this.foc=-1;for(const q of this.pg)q.k=null;this.f0=null;this.cover();this.spread();this.show()}
  show(){if(!this.doc&&this.boxed)return void this.boxed.then(()=>this.show());if(!this.doc){const b=[...this.own,...BOOKS].find(b=>b.id===this.set.last);if(b)return void this.open(b);return this.held?this.shelf():this.picker(true)}this.up=1;this.near=1;this.bar()}
  hide(){this.up=0;this.wantN=0;this.save();this.bar();this.picker(false)}
  toggle(){if(this.up||!this.$('books').hidden)this.hide();else this.show()}
  // one leaf on, or back; where one page fills the screen, first the other page of the spread
  step(d){if(!this.up||!this.doc)return;if(this.half&&this.foc!==d&&!(d>0&&this.p+1>=this.doc.n&&this.doc.end))return void(this.foc=d,this.tell());this.turn(d)}
  turn(d){if(!this.up||!this.doc)return;d=Math.sign(d);if(this.leafs.length&&this.leafs[0].grab)return;this.wantN=clamp(this.wantN+d,-6,6);this.next()}
  next(){if(this.leafs.length||!this.wantN)return;const d=Math.sign(this.wantN);if(!this.can(d)){this.wantN=0;return}this.wantN-=d;this.lift(d)}
  can(d){if(d<0)return this.p>0;if(!this.doc.end&&this.p+3>=this.doc.n)this.doc.more(12);return this.p+2<this.doc.n}
  // take a leaf up: the pages under it are drawn now
  lift(d){const p=this.p;if(d>0){this.page(2,p+1);this.page(3,p+2);this.page(1,p+3)}else{this.page(2,p-1);this.page(3,p);this.page(0,p-2)}const l={d,g:d>0?0:1,v:0,to:d>0?1:0};this.leafs.push(l);this.sound();return l}
  land(l){this.leafs.length=0;if(l.to===(l.d>0?1:0)){this.p+=2*l.d;if(this.half)this.foc=-l.d;this.f0=this.f0}this.spread();this.save();this.next()}
  // straight to a page: a few leaves run through the fingers, then the page itself
  go(k){if(!this.doc)return;k=clamp(k,0,this.doc.n-1);const p=k&~1;this.foc=k&1?1:-1;if(p===this.p)return this.tell();if(this.leafs.length)this.leafs.length=0;this.wantN=0;const d=p>this.p?1:-1;this.p=p-2*d;if(this.p<0){this.p=p;return this.spread()}const f=this.foc;this.spread();this.lift(d);this.leafs[0].foc=f}
  letters(d){const n=clamp(this.set.size+d,0,3);if(n===this.set.size||!this.P||!this.doc.at)return;const c=this.anc,at=c&&c.p===this.p&&c.f===this.foc&&c.id===this.id?c.at:this.here();this.set.size=n;this.flow(at);this.anc={at,p:this.p,f:this.foc,id:this.id};this.save();this.bar()}
  here(){return this.doc?.at?this.doc.at[clamp(this.p+(this.half&&this.foc>0?1:0),0,this.doc.n-1)]:null}
  save(){const h=this.here();if(h&&this.id!=='shelf')this.set.pos[this.id]=h;try{localStorage.setItem('ride-book',JSON.stringify(this.set))}catch(e){}}
  // ---- the newsstand on the platform, for a rider on foot: walk up to it, or be taken there
  stands(dt){if((this.st_=(this.st_||0)-dt)>0)return;this.st_=.25;const st=this.st,f=st.foot;let b=null,m=st.view==='foot'&&st.run&&!st.cut&&!st.busy?70:0;for(const q of m&&st.world.news||[]){const d=Math.hypot(q.c[0]-f.x,q.c[1]-f.z);if(d<m){m=d;b=q}}this.at_=b;this.atD=m;const n=st.offer&&!this.up&&this.box.hidden;if(n)b=st.riders.boy;const c=this.chip,t=n?'Look at the news butcher’s books':b?m<3.2?'Choose a book at the newsstand':'Go to the newsstand':'';if(c.hidden===!!b)c.hidden=!b;if(c.textContent!==t)c.textContent=t}
  async visit(){const q=this.at_,st=this.st;if(st.offer){this.stand=null;this.from=st.riders.boy;return this.picker(true)}if(!q)return;if(this.atD>=3.2)await st.fade(()=>{st.foot.x=q.c[0];st.foot.z=q.c[1];st.yaw=q.look;st.pitch=-.12});else st.yaw=q.look;this.stand=q.name;this.picker(true)}
  // a real recording, when there is one among the sounds
  sound(){const S=this.snd;if(!S?.B)return;const L=['page0','page1','page2','page3'].filter(n=>S.B[n]);if(L.length)S.play(L[Math.random()*L.length|0],.3,{rate:.94+Math.random()*.12})}
  // ---- held in a hand (a node of a headset's controller), or in front of the camera again
  hold(node,pos,rot){const was=!!this.held;this.held=node||null;const r=this.root;for(const m of this.meshes)m.renderingGroupId=node?0:2;r.parent=node||null;if(node){r.scaling.setAll(1);r.position.copyFrom(pos||BABYLON.Vector3.ZeroReadOnly);BABYLON.Quaternion.FromEulerAnglesToRef(rot?.x||0,rot?.y||0,rot?.z||0,r.rotationQuaternion)}if(was!==!!node){this.bar();if(this.P&&this.doc.at&&this.set.size<2)this.flow(this.here())}}
  // a ray from the world to a place on the open pages, in the units of the book; null beside it
  where(ray){if(!this.root.isEnabled())return null;const m=this.im??=new BABYLON.Matrix();this.root.computeWorldMatrix(true).invertToRef(m);const o=BABYLON.Vector3.TransformCoordinates(ray.origin,m),d=BABYLON.Vector3.TransformNormal(ray.direction,m);if(Math.abs(d.z)<1e-6)return null;const t=(-BK.T*.55-o.z)/d.z;if(t<0)return null;const x=o.x+d.x*t,y=o.y+d.y*t;return{x,y,on:Math.abs(x)<BK.W+BK.O&&Math.abs(y)<BK.H/2+BK.O,z:-BK.T*.55}}
  point(ray,phase){const h=this.up&&this.a>.9?this.where(ray):null;
    if(phase==='down'){if(!h?.on)return null;this.grab={x:h.x,y:h.y,t:performance.now(),far:0}}
    else if(phase==='move'&&this.grab&&h){const G=this.grab,dx=h.x-G.x;G.far=Math.max(G.far,Math.hypot(dx,h.y-G.y));const W=BK.W;
      if(!G.l&&!this.leafs.length&&Math.abs(dx)>.008){const d=G.x>0&&dx<0?1:G.x<0&&dx>0?-1:0;if(d&&this.can(d)){G.l=this.lift(d);G.l.grab=1;G.x0=Math.max(.03,Math.abs(G.x))}}
      if(G.l){const c=clamp(h.x/G.x0,-1,1),g=Math.acos(c)/Math.PI;G.l.v=(g-G.l.want||0);G.l.want=clamp(g,.02,.98)}}
    else if(phase==='up'){const G=this.grab;this.grab=null;if(!G)return null;if(G.l){const l=G.l,g=l.g;l.grab=0;const fast=performance.now()-G.t<350;const far=h?(G.x-h.x)*l.d:0,on=fast||far>BK.W*.3||(l.d>0?g>.38:g<.62);l.to=l.d>0?(on?1:0):(on?0:1)}
      else if(G.far<.012){if(this.doc.hit&&h){const k=this.p+(h.x>0?1:0),b=k<this.doc.n&&this.doc.hit(k,(.5-h.y/BK.H)*BK.PH);if(b){this.open(b);return this.dot(h)}}this.half?this.step(h&&this.half&&h.x*this.foc<BK.W*.33&&this.foc>0||this.foc<0&&h.x<-BK.W*.67?-1:1):this.turn(G.x>0?1:-1)}
      else if(!G.l&&this.half&&h&&Math.abs(h.x-G.x)>.02)this.step(h.x<G.x?1:-1)}
    return h?.on?this.dot(h):null}
  dot(h){return BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(h.x,h.y,h.z),this.root.getWorldMatrix())}
  // ---- every picture
  fits(){const v=this.st.view;return!this.st.cut&&!this.st.busy&&this.st.run&&(this.held||v==='seat'||v==='driver'||v==='foot')}
  frame(dt){this.stands(dt);const on=this.up&&this.fits();if(!on&&this.a<=0){if(this.root.isEnabled())this.root.setEnabled(false);if(!this.up)return}
    if(this.doc?.more&&!this.doc.end&&this.up){const n=this.doc.more(2.5);this.nt=(this.nt||0)+dt;if(!n||this.nt>.6){this.nt=0;this.tell();this.chapters()}}
    this.a=clamp(this.a+(on?dt/.75:-dt/.45),0,1);if(!on&&!this.a)return this.root.setEnabled(false);if(!this.root.isEnabled())this.root.setEnabled(true);
    const e=t=>t*t*(3-2*t),k=1-Math.exp(-dt*9);this.nearA+=(this.near-this.nearA)*k;this.focA+=(this.foc-this.focA)*k;
    // time to change trains, or a train to board: the book goes down by itself
    {const s=this.st.trip?.state;if(s!==this.ts){this.ts=s;if(s&&s!=='ride'&&this.near&&!this.held&&this.up)this.lower()}}
    // the leaf in the air
    const l=this.leafs[0];if(l){if(l.grab)l.g+=((l.want??l.g)-l.g)*(1-Math.exp(-dt*22));else{const s=dt/(this.wantN?.26:.62);l.g+=clamp(l.to-l.g,-s,s)}
      if(!l.grab&&l.g===l.to){const f=l.foc;this.land(l);if(f){this.foc=f;this.tell()}}}
    const L=this.leafs[0];this.front.setEnabled(!!L);this.back.setEnabled(!!L);if(L)this.leaf(L.g,L.grab);
    // the front cover opens as the book comes up
    const o=e(clamp((this.a-.35)/.65,0,1)),phi=(1-o)*Math.PI,T=BK.T;if(phi!==this.phi){this.phi=phi;const c=-T/2,turn=(n,a,x,z)=>{n.rotation.y=a;n.position.x=Math.cos(a)*x+Math.sin(a)*(z-c);n.position.z=c-Math.sin(a)*x+Math.cos(a)*(z-c)};turn(this.L,phi,0,0);turn(this.S,phi/2,0,0)}
    this.light();if(!this.held)this.place(e(clamp(this.a/.8,0,1)),o)}
  // as bright as the day, and never too dark to read: a coach has its lamps lit in tunnels and at night
  light(){const l=SURF.lit,q=l?[l.r,l.g,l.b]:[1,1,1],m=.3*q[0]+.6*q[1]+.1*q[2],w=clamp((.8-m)/.5,0,1),lamp=[.8,.7,.52];const c=this.tint.set(...q.map((v,i)=>clamp(v*.98*(1-w)+lamp[i]*w,0,1)));if(this.last_===c.r+c.g*9+c.b*81+(this.cloth.base?.r||0)*999)return;this.last_=c.r+c.g*9+c.b*81+(this.cloth.base?.r||0)*999;for(const m of this.mats)m.emissiveColor=m===this.cloth?c.multiply(this.cloth.base||BABYLON.Color3.White()):c.clone()}
  // where it is held: between what is rolled out at the top and the bottom of the window. In a narrow window one page fills the width
  room(){const n=performance.now();if(this.rm&&n-this.rmT<400)return this.rm;this.rmT=n;const r=this.st.engine.getRenderingCanvas().getBoundingClientRect(),H=r.height||1,W=r.width||1;let y=H;for(const i of['bbar','panel','eng']){const q=this.$(i).getBoundingClientRect();if(q.height)y=Math.min(y,q.top-r.top)}const top=W<760||H<520?56:14;return this.rm={W,H,y0:top,y1:Math.max(y-10,top+120)}}
  place(rise,open){const c=this.cam,q=this.room(),t=Math.tan(c.fov/2),D=1,ph=2*t*D/q.H,h=q.y1-q.y0; // ph: metres to a pixel, one metre away
    const full=(BK.W+BK.O)*2,asp=q.W/h,half=this.half=asp<1.02,w=half?BK.W*1.05:full,sz=Math.min(h*.985/(BK.H+BK.O*2),q.W*(half?.985:.94)/w),s=sz*ph*(half?1:.985); // sz: pixels to a metre of the book
    const down=(1-this.nearA)*h*.72,cy=(q.y0+q.y1)/2+down+(1-rise)*q.H*1.1,x=half?-this.focA*BK.W*.5*open-(1-open)*BK.W*.5:-(1-open)*BK.W*.5,tilt=(.1+.5*(1-this.nearA)+.5*(1-rise))*(half?.5:1);
    const r=this.root,M=c.computeWorldMatrix(true);r.scaling.setAll(s);const k=1+tilt*.02;r.position.copyFrom(BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(x*s,(q.H/2-cy)*ph,D*k+BK.T*s*.6),M));BABYLON.Quaternion.FromEulerAnglesToRef(c.rotation.x+tilt,c.rotation.y,c.rotation.z,r.rotationQuaternion)}
  // ---- the web page round it: a list to choose from, and a bar while reading
  ui(){const $=this.$=i=>document.getElementById(i),st=this.st,css=document.createElement('style');css.textContent=`
#books{position:fixed;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,calc(100vw - 20px));max-height:calc(100dvh - 24px);overflow:auto;background:#17332af7;border:1.5px solid var(--line);border-radius:8px;padding:14px 18px;overscroll-behavior:contain}#books p{margin:0 0 10px;color:var(--soft)}#books h3{margin:14px 0 8px;font-size:18px}#bsay{min-height:1.35em;color:var(--gold)!important}
.bk{display:flex;gap:10px;margin-bottom:7px}.bk>button:first-child{flex:1;text-align:left;font-weight:500;line-height:1.25;border-left:9px solid var(--cl,#5a2a24)}.bk b{display:block;font-size:18px}.bk span{color:var(--soft)}
#bbar{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(var(--low,190px) + 8px);background:var(--p);border:1.5px solid var(--line);border-radius:8px;padding:6px 10px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 12px);z-index:1}#bbar button{min-height:40px;padding:4px 11px}#bbar select{font:700 15px/1.1 "Zilla Slab",Georgia,serif;min-height:40px;max-width:170px;border:1.5px solid var(--line);border-radius:5px;background:#21463a;color:var(--ink)}#bpage{min-width:118px;text-align:center;font-variant-numeric:tabular-nums}#bslide{width:130px}.bare #bbar{display:none}
#bstand{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:calc(var(--low,190px) + 14px);z-index:1}.bare #bstand,.reading #bstand,body:has(#bbar:not([hidden])) #bstand{display:none}
#btext{position:absolute;left:-9999px;width:600px;height:1px;overflow:hidden}
.reading :is(#walk,#turn,#tip,#panel,#eng,#back,#trip,#tr,#due,#tl>button){display:none!important}#blow_{background:#2c5a4a}.sm #bbar{gap:4px;padding:4px 6px;bottom:calc(var(--low,120px) + 4px);width:calc(100vw - 8px)}.sm #bbar button{padding:4px 8px;font-size:14px}.sm #bbar button{flex:1 1 auto}.sm #bslide,.sm #bchap{order:3;flex:1 1 38%;width:60px;max-width:none}.sm:not(.reading) :is(#bslide,#bchap,#bless,#bmore,#bother){display:none}.sm #bpage{min-width:74px;flex:1;font-size:13px;white-space:nowrap}.sm :is(#bless,#bmore){order:2}.sm #bother{order:2}.sm :is(#blow_,#bclose){order:1}
@media(max-height:480px){#bbar{bottom:calc(var(--low,60px) + 2px)}#bbar button{min-height:36px}.sm.reading #bbar{flex-wrap:nowrap}.sm.reading #bbar :is(#bslide,#bchap){flex:1 1 70px;width:70px;max-width:130px}.sm #bbar button{white-space:nowrap}}`;document.head.append(css);
    const el=(t,o={},...k)=>{const e=document.createElement(t);for(const a in o)a in e&&a!=='list'?e[a]=o[a]:e.setAttribute(a,o[a]);e.append(...k);return e};this.el=el;
    const file=this.file=el('input',{type:'file',accept:'.txt,text/plain',hidden:true});file.onchange=()=>{const f=file.files[0];file.value='';if(f)this.load(f)};
    this.box=el('div',{id:'books',role:'dialog','aria-labelledby':'bkt',hidden:true},el('div',{className:'gh'},el('h2',{id:'bkt',textContent:'A book for the ride'}),el('button',{id:'bkx',textContent:'Close',onclick:()=>this.picker(false)})),el('p',{id:'bksay',textContent:''}),el('button',{id:'bown',className:'gold',textContent:'Open your own .txt file',onclick:()=>file.click()}),el('p',{textContent:'Your file stays on this device. It is not sent anywhere.',style:'margin-top:8px'}),el('p',{id:'bsay',role:'status'}),el('div',{id:'blist'}),file);
    const B=(id,t,f,l)=>el('button',{id,textContent:t,onclick:f,'aria-label':l||t}),slide=el('input',{id:'bslide',type:'range',min:0,max:1,value:0,'aria-label':'Go to a page'});slide.oninput=()=>{this.$('bpage').textContent='Page '+(+slide.value+1)};slide.onchange=()=>this.go(+slide.value);
    const chap=el('select',{id:'bchap','aria-label':'Go to a chapter'});chap.onchange=()=>{const v=chap.value;chap.value='';chap.blur();if(v)this.go(this.doc.find([+v,0]))};
    this.tools=el('div',{id:'bbar',role:'group','aria-label':'Book',hidden:true},B('bprev','‹',()=>this.step(-1),'Page back'),el('span',{id:'bpage'}),B('bnext','›',()=>this.step(1),'Next page'),slide,chap,B('bless','A−',()=>this.letters(-1),'Smaller letters'),B('bmore','A+',()=>this.letters(1),'Larger letters'),B('blow_','Look up',()=>this.lower()),B('bother','Books',()=>this.picker(true),'Choose another book'),B('bclose','Put away',()=>this.hide()));
    this.chip=el('button',{id:'bstand',className:'gold',hidden:true,onclick:()=>this.visit()});document.body.append(this.chip,this.box,this.tools,el('div',{id:'btext','aria-live':'polite'}));this.list();
    const b=this.btn=B('rbook','Read a book',()=>{st.small?.roll();this.toggle();st.engine.getRenderingCanvas().focus()});$('mextra').prepend(b);
    this.box.addEventListener('keydown',e=>{if(e.key==='Escape')this.picker(false);e.stopPropagation()});
    // keys while a book is open: they turn pages before they do anything else
    addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)||!st.run)return;const k=e.key;if(k.toLowerCase()==='i'&&!e.repeat){this.toggle();return}if(!this.up||!this.fits()||!this.near||!this.box.hidden)return;
      const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[k];if(d)this.step(d);else if(k==='Home')this.go(0);else if(k==='End'){while(!this.doc.end)this.doc.more(50);this.go(this.doc.n-1)}else if(k==='+'||k==='=')this.letters(1);else if(k==='-')this.letters(-1);else if(k==='Escape')this.hide();else if(k==='ArrowUp'||k==='ArrowDown')this.lower();else return;e.preventDefault();e.stopImmediatePropagation()},true);
    // the mouse and fingers: on the book they turn its pages, beside it they turn the view
    const cv=st.engine.getRenderingCanvas(),ray=e=>{const r=cv.getBoundingClientRect(),c=this.cam,t=Math.tan(c.fov/2),M=c.computeWorldMatrix(true),x=((e.clientX-r.left)/r.width*2-1)*t*r.width/r.height,y=(1-(e.clientY-r.top)/r.height*2)*t;return new BABYLON.Ray(c.globalPosition.clone(),BABYLON.Vector3.TransformNormal(new BABYLON.Vector3(x,y,1),M).normalize(),9)};let id=null;
    const mine=()=>this.up&&!this.held&&this.a>.9&&this.fits();
    addEventListener('pointerdown',e=>{if(e.target!==cv||!mine()||id!==null)return;if(!this.near){if(this.where(ray(e))?.on){this.lower();e.stopImmediatePropagation()}return}if(e.button)return;if(!this.point(ray(e),'down'))return;id=e.pointerId;try{cv.setPointerCapture(id)}catch(x){}e.stopImmediatePropagation();e.preventDefault()},true);
    addEventListener('pointermove',e=>{if(e.pointerId===id){this.point(ray(e),'move');e.stopImmediatePropagation()}else if(e.target===cv&&e.pointerType==='mouse'&&!e.buttons&&mine()&&this.where(ray(e))?.on){cv.style.cursor='pointer';e.stopImmediatePropagation()}},true);
    for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==id)return;id=null;this.point(ray(e),'up');e.stopImmediatePropagation()},true);
    addEventListener('wheel',e=>{if(e.target!==cv||!mine()||!this.near||!this.where(ray(e))?.on)return;e.preventDefault();e.stopImmediatePropagation();const n=performance.now();if(Math.abs(e.deltaY)<4||n-(this.wt||0)<260)return;this.wt=n;this.step(e.deltaY>0?1:-1)},{capture:true,passive:false});
    addEventListener('pagehide',()=>this.up&&this.save())}
  // hold it lower, to look out of the window, and up again
  lower(){this.near=this.near?0:1;this.bar()}
  picker(o){const w=this.box;if(w.hidden===!o)return;w.hidden=!o;if(o){this.st.shutAll?.();this.list();this.say('');this.$('bksay').textContent=this.from?'On the news butcher’s tray. Every book is free.':this.stand?`On the newsstand at ${this.stand}. Every book is free.`:'Every book is free.';this.$('bown').focus()}else{this.stand=this.from=null;this.st.engine.getRenderingCanvas().focus()}}
  say(t){this.$('bsay').textContent=t}
  list(){const e=this.$('blist'),el=this.el;if(!e)return;e.textContent='';const row=b=>{const p=this.set.pos[b.id],q=el('button',{onclick:()=>this.open(b)},el('b',{textContent:b.title}),el('span',{textContent:b.own?'Your own file'+(p?', started':''):`${b.by}, ${b.year}${p?', started':''}`}));const r=el('div',{className:'bk'},q);r.style.setProperty('--cl',b.cloth||'#5a2a24');if(b.own)r.append(el('button',{textContent:'Remove','aria-label':'Remove '+b.title,onclick:()=>this.drop(b)}));return r};
    if(this.own.length)e.append(el('h3',{textContent:'Yours'}),...this.own.map(row));if(BOOKS.length)e.append(el('h3',{textContent:'Free books'}),...BOOKS.map(row))}
  // the rider's own file
  async load(f){if(f.size>12e6)return this.say('That file is very large for a book. The limit is 12 MB.');let text;try{text=BookText.decode(await f.arrayBuffer())}catch(e){return this.say('That is not a plain text file. Save the book as .txt and try again.')}if(!text.trim())return this.say('That file is empty.');
    const m=/^\s*Title:\s*(.+)$/m.exec(text.slice(0,4000)),title=(m?m[1]:f.name.replace(/\.[^.]*$/,'').replace(/[_]+/g,' ')).trim().slice(0,90)||'My book',id='own-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40)+'-'+text.length,C=['#27405a','#4a2c44','#3c4a2a','#6a3b1e','#2f4a3c'],b={id,title,by:'Your own file',own:1,cloth:C[text.length%5]};
    try{await BookBox.put({id,title,text,added:Date.now()});navigator.storage?.persist?.().catch?.(()=>{})}catch(e){this.noBox=1}this.own=this.own.filter(q=>q.id!==id);this.own.unshift(b);this.list();const ok=await this.open(b,text);if(ok&&this.noBox)this.note('This browser cannot keep the file. Open it again next time.')}
  async drop(b){try{await BookBox.del(b.id)}catch(e){}this.own=this.own.filter(q=>q.id!==b.id);delete this.set.pos[b.id];this.mem.delete(b.id);if(this.id===b.id){this.hide();this.doc=null;this.id=null;this.box.hidden=false}if(this.set.last===b.id)delete this.set.last;this.save();this.list()}
  note(t){const e=this.$('tip');e.textContent=t;e.classList.remove('off');clearTimeout(this.st.tt);this.st.tt=setTimeout(()=>e.classList.add('off'),6000)}
  chapters(){const e=this.$('bchap');if(!e||!this.P)return void(e&&(e.hidden=true));const k=this.id+this.P.length;if(e.k===k)return;e.k=k;const C=[];this.P.forEach((p,i)=>{if(p.h&&(i===0||!this.P[i-1].h||/^(chapter|book|part)\b/i.test(p.t)))C.push([i,this.P[i+1]?.h&&p.t.length<18?p.t+' '+this.P[i+1].t:p.t])});e.hidden=C.length<3;e.textContent='';e.append(this.el('option',{value:'',textContent:'Chapters'}),...C.slice(0,400).map(([i,t])=>this.el('option',{value:i,textContent:t.slice(0,60)})))}
  bar(){const o=!!this.up&&!this.held;this.tools.hidden=!o;const rd=o&&!!this.near;document.body.classList.toggle('reading',rd);this.sharp(rd);this.btn.textContent=this.up?'Put the book away':'Read a book';this.btn.setAttribute('aria-pressed',!!this.up);this.$('blow_').textContent=this.near?'Look up':'Read on';const t=!!this.doc?.at;this.$('bless').disabled=!t||this.set.size<1;this.$('bmore').disabled=!t||this.set.size>2;this.rm=null;this.tell()}
  // letters want a full picture: where the graphics settings draw fewer dots than the screen has, a computer draws them all while a page is being read
  sharp(on){const E=this.st.engine,l=E.getHardwareScalingLevel(),f=1/Math.min(devicePixelRatio||1,1.5);if(MEM.lite)return;if(on&&l>f*1.01){this.lv=l;E.setHardwareScalingLevel(f)}else if(!on&&this.lv){if(Math.abs(l-f)<.01)E.setHardwareScalingLevel(this.lv);this.lv=0}}
  // page numbers, and the words for a screen reader
  tell(){if(!this.doc||!this.up||this.held)return;const d=this.doc,k=this.p+(this.half&&this.foc>0?1:0),n=d.end?d.n:Math.max(d.n,this.guess||0),s=this.$('bslide');this.$('bpage').textContent=this.st.small?.on?`${k+1} / ${n}`:(this.half||k+1>=d.n?`Page ${k+1}`:`Pages ${k+1}–${k+2}`)+` of ${d.end?'':'about '}${n}`;s.max=Math.max(1,d.n-1);if(document.activeElement!==s||!this.leafs.length)s.value=k;const w=this.id+k+this.half;if(w!==this.said){this.said=w;this.$('btext').textContent=this.half?d.words(k):d.words(k)+' '+d.words(k+1)}}
}
