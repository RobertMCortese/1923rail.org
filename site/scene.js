// A scene is plain data: a place, a day and hour, a train, camera points, captions. Director mode plays it, saves it, and reads it back from text.
// Pasted text comes from a stranger or an AI. It is only ever read as data: every value that is known here is checked and copied into a new scene,
// everything else is dropped, and nothing in it is run or put into the page as HTML.
// Distances are metres measured from a station along its track: [along, side, height above the rails]. Forward is the order in which a line's stations are listed.
'use strict';
const SCENE={
  MAX:{text:60000,length:120,points:60,captions:40,whistles:20,wishes:20,spots:26,words:240,title:80},
  SHAPES:{wide:[16,9],tall:[9,16],square:[1,1]},
  // plain letters, for comparing the names of stations
  key:t=>String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ \([^)]* car\)$/,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),
  line1:(t,n)=>String(t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n),
  // the scene inside an answer of an AI: the first complete {...}, whatever is written round it
  dig(text){text=String(text);if(text.length>this.MAX.text)throw Error('This text is too long to be a scene.');let bad=null,a=text.indexOf('{');if(a<0)throw Error('There is no scene in this text. A scene starts with { and ends with }.');
    for(let tries=0;a>=0&&tries<20;tries++){let d=0,q=false,z=-1;for(let i=a;i<text.length;i++){const c=text[i];if(q){if(c==='\\')i++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{')d++;else if(c==='}'&&!--d){z=i;break}}
      if(z<0){bad??='The scene is cut off. Copy all of it, up to the last }.';a=text.indexOf('{',a+1);continue}
      try{const o=JSON.parse(text.slice(a,z+1));if(o&&(o.camera||o.place))return o}catch(e){bad??='The scene is not written correctly: '+this.line1(e.message,160)}a=text.indexOf('{',z+1)}
    throw Error(bad||'There is no scene in this text. A scene has a place and camera points.')},
  // the same name, whatever the capitals and spaces
  same:(a,b)=>SCENE.line1(a,60).toLowerCase()===SCENE.line1(b,60).toLowerCase(),
  // when the front of the train comes past a point of the track during the scene, in seconds; null if it does not
  cross(path,a,length){const D=path.D,H=60;if((path.at(0).s-a)*D>.5)return null;for(let i=0;i<=length*H;i++)if((path.at(i/H).s-a)*D>=-.01)return Math.round(i/H*100)/100;return null},
  // whatever is tied to the train coming past a spot moves along when the train is changed. Something that was given a time by hand since then is no longer tied
  retime(S,path){if(!S.cues?.length)return;const r=v=>Math.round(Math.min(S.length,Math.max(0,v))*100)/100,near=(a,b)=>Math.abs(a-b)<.006;
    S.cues=S.cues.filter(c=>{const p=S.spots.find(p=>this.same(p.name,c.spot)),A=c.k==='camera'?S.camera:S.captions,o=c.k==='whistle'?S.whistle.findIndex(w=>near(w,c.t)):A.find(q=>near(c.k==='camera'?q.t:q[c.k],c.t));if(!p||o===undefined||o===-1)return false;
      const x=path?this.cross(path,p.at[0],S.length):null;c.off=x==null;if(c.off)return true;const t=r(x+c.plus);if(near(t,c.t))return true;
      if(c.k==='whistle')S.whistle[o]=t;else if(c.k==='camera'){if(S.camera.some(q=>q!==o&&Math.abs(q.t-t)<.05))return true;o.t=t}
      else if(c.k==='from'){const l=o.to-o.from,tied=S.cues.some(q=>q.k==='to'&&near(q.t,o.to));if(tied&&t>o.to-.1)return true;o.from=t;if(!tied)o.to=r(t+l)}else{if(t<o.from+.1)return true;o.to=t}
      c.t=t;return true});S.camera.sort((a,b)=>a.t-b.t);S.whistle.sort((a,b)=>a-b)},
  // text or object in, {scene, notes} out. places: the ride's stations. Throws an Error that says in words what has to be put right
  // more.motion(scene, station): the train's way through the scene. more.known: {line, s, spots}, the spots marked in the scene the rider has open
  read(o,places,more={}){if(typeof o==='string')o=this.dig(o);const bad=[],notes=[],M=this.MAX,own=(q,k)=>q&&typeof q==='object'&&Object.prototype.hasOwnProperty.call(q,k)?q[k]:undefined,
      num=(v,lo,hi,what,def)=>{if(v===undefined||v===null){if(def!==undefined)return def;bad.push(what+' is missing');return lo}if(typeof v==='string'&&v.trim()&&v.length<20)v=+v;if(typeof v!=='number'||!Number.isFinite(v)){bad.push(what+' must be a number');return lo}if(v<lo||v>hi){notes.push(`${what} was ${+v.toFixed(2)} and is now ${v<lo?lo:hi}`);v=v<lo?lo:hi}return Math.round(v*100)/100},
      list=(v,n,what)=>{if(v==null)return[];if(!Array.isArray(v)){bad.push(what+' must be a list');return[]}if(v.length>n)notes.push(`Only the first ${n} of ${what} were kept`);return v.slice(0,n)},
      spot=(v,what)=>{if(!Array.isArray(v)||v.length!==3){bad.push(what+' must be three numbers: [along, side, height]');return[0,10,3]}return[num(v[0],-3000,3000,what+', along'),num(v[1],-1500,1500,what+', side'),num(v[2],-60,900,what+', height')]};
    if(!o||typeof o!=='object'||Array.isArray(o))throw Error('This is not a scene.');
    const S={kind:'1923rail scene',v:1};if(own(o,'v')!==undefined&&own(o,'v')!==1)notes.push('This scene was made for another version of director mode');S.title=this.line1(own(o,'title')??'',M.title);
    // the place: a station, and the line it is on
    const pl=own(o,'place'),sn=typeof pl==='string'?pl:own(pl,'station'),ln=own(pl,'line');if(typeof sn!=='string'||!sn.trim())bad.push('place needs a station');else{const k=this.key(sn.slice(0,90)),L=typeof ln==='string'?ln.slice(0,60):'';
      let A=places.filter(q=>this.key(q.name)===k);if(!A.length&&k.length>3)A=places.filter(q=>this.key(q.name).startsWith(k));if(!A.length)bad.push(`there is no station called "${this.line1(sn,60)}"`);else{const q=A.find(q=>q.line.id===L)||A.find(q=>this.key(q.line.name)===this.key(L))||A[0];if(L&&q.line.id!==L&&this.key(q.line.name)!==this.key(L))notes.push(`${q.name} is not on the line "${this.line1(L,40)}", so the scene is on ${q.line.name}`);S.place={line:q.line.id,station:q.name};this.q_=q}}
    // marked spots: a name, where the camera was, and what it looked at
    S.spots=[];const named=n=>typeof n==='string'?S.spots.find(p=>this.same(p.name,n)):undefined;
    list(own(o,'spots'),M.spots,'spots').forEach((p,i)=>{const n=this.line1(typeof own(p,'name')==='string'?own(p,'name'):'',60)||`Spot ${i+1}`,l=own(p,'look');if(named(n)||n.toLowerCase()==='train')return notes.push(`Two spots were called ${n}, one was left out`);S.spots.push({name:n,at:spot(own(p,'at'),n+', at'),...(l==null?{}:{look:spot(l,n+', look')})})});
    const K=more.known;if(K&&S.place&&K.line===S.place.line)for(const p of K.spots)if(!named(p.name)&&S.spots.length<M.spots){const d=K.s-this.q_.s,m=v=>[Math.round((v[0]+d)*100)/100,v[1],v[2]];if(Math.abs(p.at[0]+d)<3000)S.spots.push({name:p.name,at:m(p.at),...(p.look?{look:m(p.look)}:{})})}
    const place=(v,what,i)=>{if(typeof v!=='string')return spot(v,what);const p=named(v);if(!p){bad.push(`${what}: there is no spot called "${this.line1(v,60)}"`);return[0,10,3]}return[...p.at]};
    const dm=/^(\d{4})-(\d\d?)-(\d\d?)$/.exec(String(own(o,'date')??'1923-07-14').trim());if(!dm||+dm[2]<1||+dm[2]>12||+dm[3]<1||+dm[3]>new Date(Date.UTC(1923,+dm[2],0)).getUTCDate())bad.push('date must look like 1923-07-14');else{if(dm[1]!=='1923')notes.push('The year is always 1923');S.date=`1923-${dm[2].padStart(2,'0')}-${dm[3].padStart(2,'0')}`}
    const tm=/^(\d\d?):(\d\d)(?::\d\d)?$/.exec(String(own(o,'time')??'15:00').trim());if(!tm||+tm[1]>23||+tm[2]>59)bad.push('time must look like 18:30');else S.time=tm[1].padStart(2,'0')+':'+tm[2];
    S.length=num(own(o,'length'),1,M.length,'length',10);const sh=own(o,'shape');S.shape=typeof sh==='string'&&Object.prototype.hasOwnProperty.call(this.SHAPES,sh)?sh:'wide';
    const along=v=>named(v)?named(v).at[0]:v,tr=own(o,'train');if(tr===null||tr===false)S.train=null;else if(tr!==undefined&&typeof tr!=='object')bad.push('train must be a group of values, or null for no train');else{const T=S.train={start:num(along(own(tr,'start')),-6000,6000,'train start',-150),mph:num(own(tr,'mph'),0,60,'train mph',20),direction:own(tr,'direction')==='back'?'back':'forward'};const st=own(tr,'stop'),w=own(tr,'wait');if(st!==undefined&&st!==null&&st!==false)T.stop=st===true||st==='station'?'station':num(along(st),-6000,6000,'train stop');if(w)T.wait=num(w,0,M.length,'train wait')}
    // a time is a number of seconds, or the moment the train comes past a spot: {"train": "Spot 1", "plus": 2}
    S.cues=[];let path;const time=(v,k,what,def)=>{if(!v||typeof v!=='object')return num(v,0,S.length,what,def);const n=own(v,'train'),p=named(n),plus=num(own(v,'plus'),-M.length,M.length,what+', plus',0);if(!p){bad.push(`${what}: there is no spot called "${this.line1(n??'',60)}"`);return 0}if(!S.train){bad.push(`${what} waits for the train, but there is no train`);return 0}
      if(bad.length||!more.motion)return 0;path??=more.motion(S,this.q_);const x=this.cross(path,p.at[0],S.length);if(x==null){const a=path.at(0).s,b=path.at(S.length).s;bad.push(`${what}: the train does not come past "${p.name}" (along ${Math.round(p.at[0])}) in this scene, it runs from along ${Math.round(a)} to ${Math.round(b)}`);return 0}
      const t=Math.round(Math.min(S.length,Math.max(0,x+plus))*100)/100;S.cues.push({k,t,spot:p.name,plus});return t};
    S.camera=list(own(o,'camera'),M.points,'camera points').map((c,i)=>{const n=`camera point ${i+1}`;if(!c||typeof c!=='object'){bad.push(n+' is not a group of values');return null}const a=own(c,'at'),l=own(c,'look'),A=named(a),q={t:time(own(c,'t'),'camera',n+', t',i?undefined:0),at:place(a,n+', at')};q.look=l==='train'?'train':A&&(l===undefined||named(l)===A)?A.look?[...A.look]:'train':l===undefined?'train':place(l,n+', look');if(own(c,'from')==='train'&&(A||named(l)))bad.push(n+' rides with the train, so it cannot use a spot');q.fov=num(own(c,'fov'),15,75,n+', fov',50);if(own(c,'from')==='train')q.from='train';if(q.look==='train'&&!S.train)bad.push(n+' looks at the train, but there is no train');if(q.from&&!S.train)bad.push(n+' rides with the train, but there is no train');return q}).filter(Boolean).sort((a,b)=>a.t-b.t);
    S.camera=S.camera.filter((c,i,A)=>{if(i&&c.t-A[i-1].t<.05){notes.push(`Two camera points stood at ${c.t} seconds, one was left out`);return false}return true});
    S.captions=list(own(o,'captions'),M.captions,'captions').map((c,i)=>{const n=`caption ${i+1}`,x=own(c,'text');if(typeof x!=='string'){bad.push(n+' needs a text');return null}const a=time(own(c,'from'),'from',n+', from'),b=time(own(c,'to'),'to',n+', to',Math.min(S.length,a+4));return{from:Math.min(a,b),to:Math.max(a,b),text:this.line1(x,M.words)}}).filter(c=>c&&c.text&&c.to-c.from>.05).sort((a,b)=>a.from-b.from);
    S.whistle=list(own(o,'whistle'),M.whistles,'whistles').map((w,i)=>time(w,'whistle',`whistle ${i+1}`)).sort((a,b)=>a-b);
    // things that should happen in the scene and that the ride cannot play yet: kept as plain words, for later
    const wi=list(own(o,'wishes'),M.wishes,'wishes').filter(w=>typeof w==='string').map(w=>this.line1(w,M.words)).filter(Boolean);if(wi.length)S.wishes=wi;
    // a scene kept in this browser has its times worked out already, and beside them what they are tied to
    if(more.kept)for(const c of list(own(o,'cues'),100,'cues')){const k=own(c,'k'),p=named(own(c,'spot'));if(p&&['camera','from','to','whistle'].includes(k))S.cues.push({k,t:num(own(c,'t'),0,S.length,'cue'),spot:p.name,plus:num(own(c,'plus'),-M.length,M.length,'cue',0)})}
    delete this.q_;if(bad.length)throw Error('Please put this right: '+bad.slice(0,8).join('; ')+'.');return{scene:S,notes}},
  write(S){const f=v=>JSON.stringify(v),near=(a,b)=>Math.abs(a-b)<.006,tm=(k,t)=>{const c=S.cues?.find(c=>c.k===k&&!c.off&&near(c.t,t));return c?{train:c.spot,...(c.plus?{plus:c.plus}:{})}:t},
      O={...S,camera:S.camera.map(c=>({...c,t:tm('camera',c.t)})),captions:S.captions.map(c=>({...c,from:tm('from',c.from),to:tm('to',c.to)})),whistle:S.whistle.map(w=>tm('whistle',w))};delete O.cues;if(!S.spots?.length)delete O.spots;
    return'{\n'+Object.entries(O).map(([k,v])=>Array.isArray(v)&&v.length&&typeof v[0]==='object'?`  ${f(k)}: [\n${v.map(c=>'    '+f(c)).join(',\n')}\n  ]`:`  ${f(k)}: ${f(v)}`).join(',\n')+'\n}'},
  // ---- movement. Where the front of the train is at every thirtieth of a second, from `pre` seconds before the scene to its end
  run(T,length,o={}){const pre=o.pre??6,H=30,n=Math.ceil((length+pre)*H)+2,s=new Float32Array(n),v=new Float32Array(n),D=T.direction==='back'?-1:1,top=T.mph/2.23694,up=o.electric?.8:.4,wait=T.wait||0,end=T.stop==null?null:T.stop==='station'?(o.halt||0)*D:T.stop,z=Math.round(pre*H);
    const slow=x=>end==null?1e9:Math.sqrt(Math.max(0,2*.45*(end-x)*D));let V=wait?0:Math.min(top,slow(T.start));
    for(let i=0;i<=z;i++){s[i]=T.start-D*V*(z-i)/H;v[i]=V}
    for(let i=z+1;i<n;i++){const t=(i-z)/H;if(t<=wait)V=0;else V=Math.min(top,V+up/H);if(end!=null){const e=slow(s[i-1]);if(V>e)V=e<.06?0:e}s[i]=s[i-1]+D*V/H;v[i]=V}
    return{D,at(t){const x=Math.min(n-1.001,Math.max(0,(t+pre)*H)),i=Math.floor(x),f=x-i;return{s:s[i]+(s[i+1]-s[i])*f,v:v[i]+(v[i+1]-v[i])*f,a:(v[i+1]-v[i])*H}}}},
  // a smooth way through values y at the times x that never overshoots, so a camera that is told to stay really stays
  // (piecewise cubic Hermite, slopes after Fritsch and Butland)
  ease(x,y,t){const n=x.length;if(n===1||t<=x[0])return y[0];if(t>=x[n-1])return y[n-1];let i=0;while(t>x[i+1])i++;const h=k=>x[k+1]-x[k],d=k=>(y[k+1]-y[k])/h(k),m=k=>{if(k===0)return n>2?this.end(h(0),h(1),d(0),d(1)):d(0);if(k===n-1)return n>2?this.end(h(n-2),h(n-3),d(n-2),d(n-3)):d(n-2);const a=d(k-1),b=d(k);if(a*b<=0)return 0;const p=2*h(k)+h(k-1),q=h(k)+2*h(k-1);return(p+q)/(p/a+q/b)};
    const H=h(i),u=(t-x[i])/H,a=m(i),b=m(i+1),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*y[i]+(u3-2*u2+u)*H*a+(3*u2-2*u3)*y[i+1]+(u3-u2)*H*b},
  end(h0,h1,d0,d1){let m=((2*h0+h1)*d0-h0*d1)/(h0+h1);if(m*d0<=0)return 0;if(d0*d1<=0&&Math.abs(m)>3*Math.abs(d0))m=3*d0;return m},
  // ---- what is copied for an AI. o: {places, here: text about the ground round the scene, now: the scene as it stands}
  guide(o){const by=new Map();for(const q of o.places){const l=by.get(q.line)||[];if(!l.length)by.set(q.line,l);const n=plainStop(q.name);if(l[l.length-1]!==n)l.push(n)}const now=o.now,town=[...by].filter(([l])=>l.town&&l!==o.line);
    return`You are directing a short film scene in 1923 Rail (https://1923rail.org), a 3D ride on the railroads around San Francisco Bay as they were in 1923. I will describe what I want to see. Answer with one scene as a single JSON code block. I paste it into the ride, which plays it. If I ask for changes, answer with the whole scene again.

HOW A SCENE IS WRITTEN
- place: a line id and a station from the list at the end. Everything is measured from that station.
- date (1923 only) and time (24 hours, Pacific Standard Time). They set the sun, the season and the light.
- length: 1 to ${this.MAX.length} seconds. Many video AIs take at most 30.
- shape: "wide" (16:9), "tall" (9:16) or "square".
- Positions are [along, side, height] in metres. along: along the track from the station; positive is forward, toward the stations listed after it, negative is back toward those before it. side: positive is to the right of the track when looking forward, negative is to the left. height: above the rails, not above the ground.
- train: start is where the front of the engine is at 0 seconds (along, in metres), mph is 0 to 60 (about 0.45 metres a second for each mph), direction is "forward" or "back". Optional: wait, seconds it stands still before it pulls out; stop, "station" or an along position where it brakes to a stand. Use null for no train. A steam train is about 75 metres long and 4.5 metres high, a streetcar 14 metres long.
- camera: points in time order, each with t in seconds, at (where the camera is), look ("train", or a position to look at) and fov (vertical angle in degrees: 20 is a long lens, 50 is normal, 70 is wide). The camera moves smoothly from point to point, and stays still between two points with the same values. One point is enough for a fixed camera. There are no cuts inside a scene. "from": "train" makes at and look count from the front of the moving train instead of the station, so the camera rides along; then along is still forward along the track.
- captions: from and to in seconds, and a text of at most ${this.MAX.words} characters. Leave the list empty unless I ask for words.
- whistle: a list of times in seconds.
- spots: places I marked and named, each with name, at (where the camera was) and look (what it was looking at). I may use the names when I tell you what I want. Always keep the whole list in your answer.
  - A spot's name can stand in place of a position. "at": "Spot 1" puts the camera there. "look": "Spot 1" looks at that place; when at and look name the same spot, or look is left out, the camera sees what I saw there.
  - A time (t, from, to, or an entry of whistle) can be the moment the front of the train comes past a spot: {"train": "Spot 1"}, or {"train": "Spot 1", "plus": 2} for 2 seconds after it, minus numbers for before. The train must really come past it: a train going forward has to start at a smaller along than the spot, and get there within the length.
  - The train's start and stop can be a spot's name too. Only the along of the spot counts for the train.
- wishes: optional, a list of short plain sentences. When I ask for something the ride cannot play yet, such as people doing something particular, write it here, one action per line, and tell me that it will not be seen for now.

GOOD SCENES
- Slow camera moves look best: 0.5 to 3 metres a second near the ground.
- Keep the camera at least 4 metres to the side of the track, unless it rides on the train, and between 1.5 and 12 metres above the ground for most shots. Buildings, trees and hills can hide the train, so stay close to the track unless the notes below show open ground.
- Work out when the train reaches the camera: (camera along - start) / speed.
- You can only use what is on this page. People, animals, cars and weather cannot be placed; they come with the ride.

EXAMPLE
${this.write({kind:'1923rail scene',v:1,title:'Evening train at Pacific Grove',place:{line:'monterey',station:'Pacific Grove'},date:'1923-07-14',time:'18:30',length:16,shape:'wide',train:{start:-150,mph:20,direction:'forward'},camera:[{t:0,at:[-20,12,3],look:'train',fov:45},{t:16,at:[-8,9,2],look:'train',fov:50}],captions:[{from:1,to:5,text:'Pacific Grove, July 1923'}],whistle:[2]})}
${o.spots?'\nMY MARKED SPOTS\n'+o.spots+'\n':''}${o.here?'\nTHE PLACE I AM AT NOW\n'+o.here+'\n':''}${now?'\nMY SCENE SO FAR (keep what I do not ask you to change)\n'+this.write(now)+'\n':''}
LINES AND STATIONS (line id: name: stations in forward order)
${[...by].filter(([l])=>!l.town||l===o.line).map(([l,A])=>`${l.id}: ${l.name}: ${A.join(', ')}`).join('\n')}
${town.length?`
CITY STREETCAR AND CABLE CAR LINES (only the first and last stop are listed; use one of those two, or tell me to open director mode on that line and copy these instructions again)
${town.map(([l,A])=>`${l.id}: ${l.name}: ${A[0]} ... ${A[A.length-1]}`).join('\n')}
`:''}
Unless I name another place, use the place I am at now. Here is what I want to see:
`}
};
if(typeof module!=='undefined')module.exports=SCENE;
