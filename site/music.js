// Music of the time, now and then, faint, from a real spot that fades as you pass: a brass band or an accordion player at a big station, a band on a park's
// bandstand on a Sunday, a phonograph in a music store, a piano in a café or a picture house, a dance band in a hotel in the evening, songs from the windows of
// San Jose's Italian blocks and of North Beach, a Hawaiian record from a house at dusk.
// The records are 15 discs made from 1909 to 1922, out of copyright in the United States, transferred by the Library of Congress for its National Jukebox.
// They are played from their copies on archive.org, so that this site need not send them: only the first part of a record is fetched, when its spot is near.
// If the archive is slow, down or out of reach, a small copy of the same passage in snd/m/ steps in. Table and small copies: tools/prep_music.py.
// On record: Art Hickman's band played at the St. Francis Hotel (en.wikipedia.org/wiki/Art_Hickman), and "Rose Room" is Hickman's tune. Italians lived west of
// Market Street in San Jose (dh.scu.edu, Little Italies). Guesses: every musician at a station, which tune was heard where, the hours, and the edges of the Italian blocks.
'use strict';
const TUNES={ // short name: [item on archive.org, file, bytes to fetch, seconds to skip, seconds to play, loudness], then who and when
  blaze:['loc-jukebox-127399-blaze-away-march','jukebox-127399_blaze-away-march',360256,.6,44,1.1], // Blaze Away, Arthur Pryor's Band, 1909
  upstreet:['loc-jukebox-131584-up-the-street-march','jukebox-131584_up-the-street-march',726661,1,44,.64], // Up the Street, Arthur Pryor's Band, 1912
  southerner:['loc-jukebox-14230-the-southerner-march','jukebox-14230_the-southerner-march',726444,3,42,.9], // The Southerner, Conway's Band, 1915
  sfmarch:['loc-jukebox-18800-san-francisco-souvenir-march','jukebox-18800_san-francisco-souvenir-march',723460,.8,44,.69], // San Francisco Souvenir March, Pietro Deiro, accordion, 1916
  sirens:['loc-jukebox-12245-sirens-waltz','jukebox-12245_sirens-waltz',723460,.8,44,.7], // Sirens Waltz, Pietro Deiro, accordion, 1915
  three:['loc-jukebox-63256-three-o-clock-in-the-morning','jukebox-63256_three-o-clock-in-the-morning',846661,8.5,44,.62], // Three O'Clock in the Morning, Paul Whiteman, 1922
  stumbling:['loc-jukebox-61693-stumbling','jukebox-61693_stumbling',726666,1,44,.51], // Stumbling, Paul Whiteman, 1922
  roseroom:['loc-jukebox-29018-rose-room','jukebox-29018_rose-room',376257,.6,46,1.08], // Rose Room (Art Hickman), Joseph C. Smith's Orchestra, 1918
  holdme:['loc-jukebox-645173-hold-me','jukebox-645173_hold-me',1436845,2.5,42,.8], // Hold Me, Art Hickman's Orchestra, 1919
  kitten:['loc-jukebox-668708-kitten-on-the-keys','jukebox-668708_kitten-on-the-keys',1452845,3,42,.94], // Kitten on the Keys, Frank Banta and Jack Austin, pianos, 1922
  rag1915:['loc-jukebox-648935-1915-rag','jukebox-648935_1915-rag',1436845,2.5,42,.79], // 1915 Rag, Mike Bernard, piano, 1913
  solemio:['loc-jukebox-16387-o-sole-mio','jukebox-16387_o-sole-mio',982635,3,58,.7], // 'O sole mio, Enrico Caruso, 1916
  napoli:['loc-jukebox-33537-l-addio-a-napoli','jukebox-33537_l-addio-a-napoli',966444,2,58,.72], // Addio a Napoli, Enrico Caruso, 1919
  estudiantina:['loc-jukebox-16628-estudiantina-waltz','jukebox-16628_estudiantina-waltz',726661,1,44,.82], // Estudiantina Waltz, Athenian Mandolin Quartet, 1916
  hawaii:['loc-jukebox-18499-hawaiian-echoes-medley','jukebox-18499_hawaiian-echoes-medley',734656,1.5,44,1.17]}; // Hawaiian Echoes, Louise and Ferera, guitars, 1916
const MUSIC={
  // what is played at each kind of spot, how loud, how far it carries
  K:{band:[['blaze','upstreet','southerner'],1,250],player:[['sfmarch','sirens'],.6,120],store:[['three','stumbling','roseroom'],.5,90],cafe:[['kitten','rag1915'],.45,80],
    hotel:[['roseroom','three','holdme'],.6,115],francis:[['holdme','roseroom'],.6,115],italian:[['solemio','estudiantina','napoli'],.5,95],home:[['hawaii','roseroom'],.36,75]},
  // stations with a musician now and then; the ones with a band on weekends and holidays
  BIG:/^(San Jose|Santa Cruz|San Francisco|Stockton|Palo Alto|San Mateo|Redwood City|Watsonville|Gilroy|Los Gatos|Santa Clara|Hayward|Monterey|Livermore|Hollister|Ferry Building|Third and Townsend|Southern Pacific Depot)\b(?! Junction)/,
  BAND:/^(San Jose|Santa Cruz|San Francisco|Stockton|Monterey)$/,
  // Italian blocks: east, north, radius in metres of the ride's own map
  ITALY:[[9150,25450,520],[-36744,76725,560]],
  sunday:d=>(d-1)%7===6,weekend:d=>(d-1)%7>4||[1,53,150,185,246,315,333,359].includes(d), // January 1, 1923 was a Monday; the rest are holidays
  // is it that spot's turn? The day is cut into stretches of two hours, and each spot plays in some of them
  turn(X,Z,p,a,b,h=SKY.h,d=SKY.day){return h>=a&&h<b&&hash(Math.round(X/3)+d*31+(h/2|0)*977,Math.round(Z/3))<p}};
class Music{
  constructor(S){this.S=S;this.on=true;this.B=new Map();this.busy=null;this.miss=0;this.rest=4;this.look=0;this.plays={};try{this.on=localStorage.getItem('ride-music')!=='off'}catch(e){}}
  set(on){this.on=on;if(!on)this.stop(.4);try{localStorage.setItem('ride-music',on?'on':'off')}catch(e){}}
  // ---- fetching. The archive sends whole files, so the reading stops as soon as there is enough
  async part(u,n,ms){const A=new AbortController(),t=setTimeout(()=>A.abort(),ms);try{const r=await fetch(u,{signal:A.signal,credentials:'omit'});if(!r.ok||!r.body)throw Error(r.status);const R=r.body.getReader(),o=new Uint8Array(n);let k=0;while(k<n){const q=await R.read();if(q.done)break;const c=q.value.subarray(0,n-k);o.set(c,k);k+=c.length}A.abort();if(k<n*.98)throw Error('short');return o.subarray(0,k)}finally{clearTimeout(t)}}
  // without the title block and the first frame, which gives the length of the whole record: some browsers trust it and wait for the rest
  bare(b){let i=b[0]===73&&b[1]===68&&b[2]===51?10+(b[6]<<21|b[7]<<14|b[8]<<7|b[9]):0;while(i<b.length-4&&!(b[i]===255&&(b[i+1]&0xfe)===0xfa))i++;const at=i,rate=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320][b[i+2]>>4],hz=[44100,48000,32000][b[i+2]>>2&3];if(!rate||!hz)return b;
    const s=String.fromCharCode(...b.subarray(i,i+60));if(/Xing|Info/.test(s))i+=Math.floor(144000*rate/hz)+(b[i+2]>>1&1);return b.slice(i<b.length?i:at)}
  async sound(b){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,dec=(c,a)=>new Promise((y,n)=>{const p=c.decodeAudioData(a,y,n);p?.catch?.(n)}),a=b.slice().buffer;try{return await dec(new O(1,1,24000),a)}catch(e){return dec(this.S.c,b.slice().buffer)}}
  // one passage, in one channel, eased in and out
  async cut(d,s,n,g){const r=d.sampleRate,k=Math.min(d.length-Math.round(s*r),Math.round(n*r));if(k<r*n*.8)throw Error('short');const b=this.S.c.createBuffer(1,k,r),o=b.getChannelData(0),C=d.numberOfChannels,q=Math.round(s*r);for(let c=0;c<C;c++){const p=d.getChannelData(c);for(let i=0;i<k;i++)o[i]+=p[q+i]*g/C}const i0=r*.9,i1=r*3.5;for(let i=0;i<k;i++)o[i]*=Math.min(1,i/i0,(k-i)/i1);return b}
  async load(k){if(this.busy||this.B.has(k))return;this.busy=k;const[i,f,n,s,l,g]=TUNES[k];let b=null;
    try{if(this.miss<2&&!navigator.connection?.saveData){try{b=await this.cut(await this.sound(this.bare(await this.part(`https://archive.org/cors/${i}/${f}.mp3`,n,14000))),s,l,g);this.from='archive'}catch(e){this.miss++;this.why=String(e)}}
      if(!b){b=await this.cut(await this.sound(new Uint8Array(await(await fetch(`snd/m/${k}.mp3`)).arrayBuffer())),0,l-.1,1);this.from='own'}
      this.B.set(k,b);while(this.B.size>(MEM.lite?2:4)){const o=[...this.B.keys()].find(q=>q!==this.cur?.tune&&q!==k);if(!o)break;this.B.delete(o);delete this.S.B['music '+o]}this.S.B['music '+k]={b,at:0,len:b.duration,a:0,z:b.duration}}catch(e){this.why=String(e);this.rest=30}finally{this.busy=null}}
  // ---- where
  spots(w){if(w.tunes)return w.tunes;const A=w.tunes=[],dx=w.d.dx||0,dz=w.d.dz||0,add=(kind,x,z,y,on,o={})=>{const q={kind,x,z,y,X:x+dx,Z:z+dz,on,...o};A.push(q);return q},T=(q,p,a,b)=>MUSIC.turn(q.X,q.Z,p,a,b);
    for(const h of w.town_?.shops||[]){const n=Math.sin(h.ry),c=Math.cos(h.ry),k=/^music$/.test(h.t)?['store',1,9,18]:h.t==='theatre'?['cafe',.75,13,22.5]:h.t==='eat'&&hash(h.gx??h.x|0,(h.gz??h.z|0)+71)<.35?['cafe',.7,11,22.5]:null;if(k)add(k[0],h.x+n*7.6,h.z+c*7.6,h.y+2.2,q=>!(k[0]==='store'&&MUSIC.sunday(SKY.day))&&T(q,k[1],k[2],k[3]))}
    for(const h of w.hotels||[])add(h.name==='ST. FRANCIS HOTEL'?'francis':'hotel',h.x+Math.sin(h.ry)*(h.d/2+1),h.z+Math.cos(h.ry)*(h.d/2+1),h.y+3,q=>T(q,.8,18.5,23.6));
    // bands on the stands of the parks, and beside the Casino at Santa Cruz in the season
    for(const s of w.sites||[])if(s[0]==='bandstand')add('band',s[1],s[2],w.h(s[1],s[2])+2.4,q=>MUSIC.sunday(SKY.day)&&T(q,1,13,17),{stand:1});
    if(w.siteAt?.casino){const[x,z]=w.siteAt.casino;add('band',x,z,w.h(x,z)+3,q=>SKY.season===1&&T(q,.8,13,17))}
    for(const d of w.depots||[]){if(!MUSIC.BIG.test(d.name)||d.s<20||d.s>w.line.len-20)continue;const p=w.line.off(d.s,d.side*6);if(A.some(q=>q.dep&&Math.hypot(q.x-p[0],q.z-p[2])<260))continue;const y=p[1]+1.4,many=MUSIC.BAND.test(d.name);
      add('player',p[0],p[2],y,q=>!(many&&MUSIC.weekend(SKY.day)&&T(q,.6,10,17))&&T(q,.55,8,20),{dep:d,men:1});if(many)add('band',p[0],p[2],y,q=>MUSIC.weekend(SKY.day)&&T(q,.6,10,17),{dep:d,men:6})}
    return A}
  // a window among the buildings round you: Italian songs in some blocks, a piano or a phonograph in the middle of a city, a record in the evening elsewhere
  windows(w,out){const N=this.S.near_,dx=w.d.dx||0,dz=w.d.dz||0,h=SKY.h;if(h<9||h>22.5)return;for(const o of N.H){if(4*o[3]*o[4]<45)continue;const X=o[0]+dx,Z=o[1]+dz,u=hash(Math.round(X/4)+13,Math.round(Z/4)),it=MUSIC.ITALY.some(q=>Math.hypot(q[0]-X,q[1]-Z)<q[2]);
      let k=null;if(it){if(u<.1)k=['italian',.6,10,22]}else if(N.city>.55){if(u<.035)k=[u<.015?'cafe':u<.027?'store':'italian',.6,10,22.5];if(k?.[0]==='italian')k=null}else if(N.b>10&&u<.05)k=['home',.6,18,22];
      if(k&&MUSIC.turn(X,Z,k[1],k[2],k[3])){const f=o[4]+.6,x=o[0]+Math.sin(o[2])*f,z=o[1]+Math.cos(o[2])*f;out.push({kind:k[0],x,z,y:w.h(x,z)+(u*1000%1<.5?1.9:4.8),X,Z,win:1})}}}
  // ---- the players on a platform: a free piece of ground beside it, looking at the train
  men(q,w){if(q.M)return q.M;const st=this.st,R=st?.riders;if(!R?.folk||R.folk.w!==w)return null;const d=q.dep,L=w.line,n=q.men,k=d.side,busy=R.folk.P,ok=(x,z)=>w.town_.free(x,z,0,[.45,.45])&&w.s2(w.td,x,z)>2.7&&!(w.tanks||[]).some(e=>Math.hypot(e.n.position.x-x,e.n.position.z-z)<5.5)&&!busy.some(p=>Math.hypot(p.x-x,p.z-z)<.95),at=(u,l)=>{const p=L.off(clamp(d.s+u,3,L.len-3),k*l);return[p[0],p[2]]},near={name:d.name,s:d.s+w.part.base},hy=p=>R.ground(near,p[0],p[1]),form=n>1?[[-1.6,0],[-.5,.6],[.6,0],[1.7,.6],[-2.7,.6],[2.8,0]]:[[0,0]];
    let best=null;for(const l of n>1?[4.4,3.9,7.5,9,11]:[4.3,5.2,3.7,6.5,8.5])for(const u of n>1?[14,-14,26.5,-26.5,31,-31,9,-9,38,-38]:[15,-15,20,-20,25,-25,30,-30,10,-10]){const P=form.filter(f=>{const m=Math.abs(u+f[0]);return Math.abs(m-22)>1.1&&!(Math.abs(m-18)<1.2&&l+f[1]>4.2)&&!(d.goods||[]).some(e=>Math.hypot(e[0]-u-f[0],e[1]-l-f[1])<1.15)}).map(f=>at(u+f[0],l+f[1]))
      .filter(p=>ok(...p)).filter((p,i,A)=>Math.abs(hy(p)-hy(A[0]))<.12);if(P.length>(best?.length||0))best=P;if(P.length===n)break}
    q.M=[];if(!best||best.length<Math.min(n,4))return q.M;const s=L.at(d.s),face=Math.atan2(-s.tz*k,s.tx*k);
    best.forEach(([x,z],i)=>{const p=R.person({kind:'m',x,z,y:R.ground(near,x,z),ry:face+(n>1?(i%2?-.12:.12):.15)});p.act='stand';p.wave=false;p.hold=null;p.tone=[1,1,1];p.v=0;p.play=n>1?['horn','horn','horn','horn','tuba','drum'][i]:'accord';if(n>1){p.head=0;p.c1=p.c2=hex('#26304a')}q.M.push(p)});
    q.x=best.reduce((a,p)=>a+p[0],0)/best.length;q.z=best.reduce((a,p)=>a+p[1],0)/best.length;return q.M}
  tools(F){const K=F.K;if(K.accord)return;const G=()=>new Skinless(),br=hex('#c9a04a'),bk=hex('#1f1c1c'),red=hex('#8e2a26'),wh=[.93,.91,.85],add=(n,g,c)=>K[n]=new Crowd(F.w,'folk_'+n,g,c);
    {const g=G();g.box(.09,.34,.17,-.19,0,0,bk).box(.09,.34,.17,.19,0,0,bk).box(.012,.3,.05,-.24,0,.05,wh);for(let i=0;i<7;i++)g.box(.036,.31-(i%2)*.03,.155-(i%2)*.03,-.126+i*.042,0,0,i%2?bk:red);add('accord',g,4)}
    {const g=G();g.cyl(.011,.011,.34,0,0,.2,'z',br,8).cyl(.011,.011,.24,0,-.075,.2,'z',br,8);for(let i=0;i<3;i++)g.cyl(.014,.014,.11,0,-.03,.16+i*.035,'y',br,8);g.tube([[0,0,.33,.013],[0,0,.4,.022],[0,0,.45,.04],[0,0,.48,.064]],[br,br,br,br],12);add('horn',g,12)}
    {const g=G();g.tube([[0,0,.05,.012],[.06,-.1,.14,.02],[.06,-.42,.16,.045],[-.08,-.46,.18,.055],[-.17,-.3,.18,.06],[-.17,.1,.18,.075],[-.17,.32,.19,.12],[-.17,.42,.2,.2]],Array(8).fill(br),12);add('tuba',g,4)}
    {const g=G();g.cyl(.34,.34,.3,0,0,0,'x',red,20).cyl(.35,.35,.03,-.15,0,0,'x',wh,20).cyl(.35,.35,.03,.15,0,0,'x',wh,20);add('drum',g,4)}}
  draw(q,cam){const F=this.st.riders.folk;this.tools(F);const live=this.cur?.q===q,t=SURF.t;for(const p of q.M){if(Math.hypot(p.x-cam.x,p.z-cam.z)>230)continue;const s=p.sc,B=fr(p.x,p.y,p.z,p.ry,s),pt=(x,y,z)=>{const F=limb(B,x,y,z);return[F[9],F[10],F[11]]},beat=live?Math.sin(t*(p.play==='accord'?2.3:5.6)+(p.play==='accord'?0:p.id%3*.3)):0;p.look=Math.sin(t*.4+p.seed)*.18;p.ph=0;
      if(p.play==='accord'){const w=1+(live?.28+.28*beat:0);p.grip={'-1':pt(-.26*w,1.14,.2),1:pt(.26*w,1.14,.2)};const A=limb(B,0,1.16,.24);for(let i=0;i<3;i++)A[i]*=w;F.K.accord.add(A)}
      else if(p.play==='horn'){const y=1.555+(live?.012*beat:0);p.look=0;p.grip={'-1':pt(-.03,y-.05,.3),1:pt(.03,y-.03,.33)};F.K.horn.add(limb(B,0,y,.1,live?.05*beat:.02))}
      else if(p.play==='tuba'){p.look=0;p.grip={'-1':pt(-.16,1.2,.28),1:pt(.08,1.3,.28)};F.K.tuba.add(limb(B,0,1.555,.09))}
      else{p.grip={'-1':pt(-.3,1.05+(live?.12*beat:0),.32),1:pt(.3,1.05-(live?.12*beat:0),.32)};F.K.drum.add(limb(B,0,.98,.42))}
      F.draw(p,t,false)}}
  // ---- every picture
  stop(t=.7){const c=this.cur;if(!c)return;this.cur=null;this.rest=Math.max(this.rest,3);const S=this.S,n=S.c.currentTime;S.V=S.V.filter(q=>q!==c.v);try{c.v.g.gain.cancelScheduledValues(n);c.v.g.gain.setTargetAtTime(0,n,t/3);c.v.s.stop(n+t+.1)}catch(e){}}
  // before the people are drawn
  show(w,cam){this.w=w;const st=this.st;if(!st?.riders?.folk||st.riders.folk.w!==w||!w.tunes)return;for(const q of w.tunes){if(!q.men)continue;const d=Math.hypot(q.x-cam.x,q.z-cam.z);if(d>420)q.here=null;else if(d>250||q.here==null)q.here=q.on(q);if(q.here&&d<260&&this.men(q,w)?.length)this.draw(q,cam)}}
  step(dt,w,q,tunnel){const S=this.S,e=S.ear;if(!S.ready||S.far||!SKY)return;if(this.W!==w){if(this.W)this.stop(.8);this.W=w}
    this.spots(w);const c=this.cur;if(c){const t=S.c.currentTime,d=Math.hypot(c.q.x-e.x,c.q.z-e.z);c.v.vol=c.vol*q;if(t>=c.v.end-.05){this.cur=null;this.rest=14+Math.random()*26}else if(tunnel||!this.on||d>c.v.far*1.25)this.stop()}
    this.rest-=dt;if((this.look-=dt)>0||!this.on||tunnel||this.cur)return;this.look=.5;
    const A=[],sp=Math.hypot(e.v[0],e.v[2]);for(const s of w.tunes){const d=Math.hypot(s.x-e.x,s.z-e.z,e.up);if(d<MUSIC.K[s.kind][2]+60+sp*14&&(s.men?(s.here??s.on(s))&&(s.M?s.M.length>0:d>260||this.men(s,w)?.length!==0):s.on(s)))A.push([d/MUSIC.K[s.kind][2],s])}
    const W=[];if(e.up<90)this.windows(w,W);for(const s of W)A.push([Math.hypot(s.x-e.x,s.z-e.z,e.up)/MUSIC.K[s.kind][2]+.15,s]);if(!A.length)return;A.sort((a,b)=>a[0]-b[0]);
    // what is at hand already is played once more before another record is sent for
    const[f,s]=A[0],[L,vol,far]=MUSIC.K[s.kind];let k=L.find(n=>this.B.has(n)&&(this.plays[n]||0)%2)||L.reduce((a,n)=>(this.plays[n]||0)<(this.plays[a]||0)?n:a);if(!this.B.has(k)){this.load(k);k=L.find(n=>this.B.has(n));if(!k)return}
    if(f>.92||this.rest>0)return;if(S.at('music '+k,s.x,s.z,vol*q,far,{y:s.y,echo:s.kind==='band'?.12:.06})){const v=S.V[S.V.length-1];this.plays[k]=(this.plays[k]||0)+1;this.cur={v,q:s,tune:k,vol};this.last=[s.kind,k,this.from]}}
}
{const S=Sound.prototype,na=S.nature,hu=S.hush;
S.nature=function(tr,tunnel,env){na.call(this,tr,tunnel,env);const loud=clamp(tr.v/13,0,1)*clamp(1.2-(this.dist||0)/220,0,1);(this.music??=new Music(this)).step(env.dt,env.world,(1-loud*.62)*(this.ear.seat?.75:1),tunnel)};
S.hush=function(on){if(on)this.music?.stop(.4);return hu.call(this,on)};
// where the freight, the wagons and the waiting people of a platform are
const F=Folk.prototype,fg=F.freight;F.freight=function(q,...a){return q.goods=fg.call(this,q,...a)};
const R=Riders.prototype,sp=R.step;R.step=function(dt,cam,snap){sp.call(this,dt,cam,snap);const M=SURF.snd?.music;if(M&&!snap){M.st=this.st;M.show(this.st.world,cam)}}}
