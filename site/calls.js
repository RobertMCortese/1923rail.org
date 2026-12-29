// The conductor's calls: "Next stop, ..." once the train is under way, the name twice as it comes in, "All aboard!" before it leaves.
// "All aboard!" is a real voice, the ride's maker. The station names are made by a computer. The files hold about 14 stops each; only the coming stop's two clips are
// unpacked and kept, for phones that are short of memory. A stop without a clip stays silent.
class Calls{
  constructor(st,snd){this.st=st;this.snd=snd;this.till=0;this.packs=new Map();fetch('calls.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>this.d=d).catch(()=>{})}
  pack(n){let p=this.packs.get(n);if(!p){p=fetch('call/'+n+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer);p.catch(()=>setTimeout(()=>this.packs.delete(n),9000));this.packs.set(n,p);if(this.packs.size>3)for(const k of this.packs.keys())if(k&&k!==n){this.packs.delete(k);break}}return p}
  get(k,[n,a,len]){const S=this.snd;k='call '+k;if(S.B[k]!==undefined)return;S.B[k]=null;this.pack(n).then(b=>new Promise((y,x)=>S.c.decodeAudioData(b.slice(a,a+len),y,x))).then(b=>{if(S.B[k]===null)S.B[k]={b,at:0,len:b.duration,a:0,z:b.duration}}).catch(()=>{})}
  say(k,out){const S=this.snd,st=this.st,q=S.B['call '+k],t=S.c.currentTime;if(!q)return false;if(t<this.till+.6)return true;
    const v=st.away?'seat':st.view,cab=v==='driver'||v==='front',d=S.dist||0,vol=st.away?.75:v==='seat'?.6:cab?.3:(out?.75:.45)*clamp(1.05-d/(out?150:90),0,1);this.till=t+q.len;if(vol>.01)S.play('call '+k,vol,{low:v==='seat'?9000:cab?2600:out?9000:3200,echo:v==='seat'?.05:.12,to:v==='seat'?undefined:S.train});return true}
  // the stops recorded later have one clip, the name: "Next stop" is put in front of it, or the name is said twice
  async make(k,q,here){const S=this.snd;k='call '+k;if(S.B[k]!==undefined)return;S.B[k]=null;try{
      const cut=([n,a,len])=>this.pack(n).then(b=>new Promise((y,x)=>S.c.decodeAudioData(b.slice(a,a+len),y,x))),n=await cut(q),p=here?n:await cut(this.d.next),gap=here?.55:.06,r=n.sampleRate,at=Math.round((p.duration+gap)*r),b=S.c.createBuffer(1,at+n.length,r),o=b.getChannelData(0);o.set(p.getChannelData(0));o.set(n.getChannelData(0),at);
      if(S.B[k]===null)S.B[k]={b,at:0,len:b.duration,a:0,z:b.duration}}catch(e){}}
  length(k){return(this.snd.B['call '+k]?.len||2.8)+.6} // the train leaves once the call is over
  step(dt){const S=this.snd,st=this.st,T=st.train;if(!this.d||!S.ready||!T||st.busy||!st.run)return;
    const q=st.cur();if(!q)return;const f=this.d.stops[q.name]||this.d.stops[plainStop(q.name)],el=!!T.electric;
    if(this.q!==q){this.old=this.q?.name;this.q=q;this.a=this.b=0;for(const k in S.B)if(/^call (next|here) /.test(k)&&![q.name,this.old].includes(k.slice(10)))delete S.B[k];if(f&&!f[1]){this.make('next '+q.name,f[0]);this.make('here '+q.name,f[0],1)}else if(f){this.get('next '+q.name,f[0]);this.get('here '+q.name,f[1])}}
    this.get('aboard',this.d.aboard);
    const g=st.gap(q),v=T.v,near=el?95:240;if(this.dir!==T.dir){this.dir=T.dir;this.c=0}
    if(f&&!this.b&&v>1&&g>2&&g<near&&v*v<1.2*(g+30)){this.b=this.a=1;this.say('here '+q.name)}
    if(f&&!this.a&&v>2.5&&g>v*9+near&&this.gone>2.5){this.a=1;this.say('next '+q.name)}
    this.gone=v>.3?(this.gone||0)+dt:0;if(v>2)this.c=0;
    if(!this.c&&v<.05&&st.auto&&!st.still&&!st.trip?.held()&&!st.last()&&st.wait>0&&st.wait<this.length('aboard')&&st.riders?.stopHere()){this.c=1;if(this.say('aboard',1))st.wait=Math.max(st.wait,this.length('aboard'))}}
}
