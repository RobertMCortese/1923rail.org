// Running to time: when the train is due at the next station, and whether it has to go faster or slower to make it. The minutes between
// stations are what the trains of July 1923 were given (trains.js); on a planned trip it is that train's own time.
'use strict';
class OnTime{
  constructor(st,places){this.st=st;this.all=places;this.P=places.filter(q=>q.line.loop);this.late=0;this.dw=0;this.x=null;this.D=0;this.n=0;this.at={};for(const d of[1,-1])this.at[d]=this.table(d);this.lines={loop:this.at};for(const l of LINES.slice(1))this.lines[l.id]={1:this.even(l,1),'-1':this.even(l,-1)};for(const l of LINES)if(l.boat)this.boats(l);else if(l.electric)this.cars(l);this.el=document.getElementById('due');this.nd=document.getElementById('dneedle')}
  // minutes counted round the loop in one direction, at the point where the engine stops for each station
  table(d){const P=this.P,L=st=>st.s,X=P.map((q,i)=>i===0&&d>0?112:q.s+34*d),RIDE={over:1,coast:1,main:-1},m=P.slice(1).map(()=>[]);
    for(const t of RAIL.trains){const D=RIDE[t.line];if(!D)continue;const K=[];for(const o of t.S){const n=Planner.nm(o.at),q=P.filter(p=>p.name===n);if(!q.length)continue;const last=K[K.length-1],p=q.length>1?(last&&Math.abs(last.s-q[1].s)<Math.abs(last.s-q[0].s)||!last&&t.line==='over'&&t.S[0].mi<55?q[q.length-1]:q[0]):q[0];if(last&&p.s===last.s){last.t=o.t;continue}K.push({s:p.s,t:o.t})}
      for(let i=1;i<K.length;i++){const a=K[i-1],b=K[i],g=(b.s-a.s)*d;if(g<=0||g>30000||b.t<=a.t)continue;const lo=Math.min(a.s,b.s),hi=Math.max(a.s,b.s);for(let j=0;j<m.length;j++)if(P[j].s>=lo-1&&P[j+1].s<=hi+1)m[j].push((b.t-a.t)*(P[j+1].s-P[j].s)/(hi-lo))}}
    const T=[0];m.forEach((q,j)=>{q.sort((a,b)=>a-b);const w=(P[j+1].s-P[j].s)/60/8.9;T.push(T[j]+(q.length?clamp(q[q.length>>1],w*.42,w*2.2):w))});return{X,T}}
  // a line without a minute-by-minute timetable: the time its speed limits allow, with a little to spare for signal stops
  even(l,d){const P=this.all.filter(q=>q.line===l),X=P.map(q=>q.s+l.stop*d),T=[0];if(l.boat)return{X,T:[0,l.boat.mins]};for(let i=1;i<X.length;i++){let t=.55;for(let s=X[i-1];s<X[i];s+=20)t+=20/(PACE.limit(s)/2.23694)/60*(l.cable?1.03:1.22);T.push(T[i-1]+t)}return{X,T}}
  // The electric cars ran every hour (Railroad Commission decision 11233, November 1922). The minute they left, and the first and last car, are guesses.
  cars(l){const P=this.all.filter(q=>q.line===l);RAIL.trains=RAIL.trains.filter(t=>t.line!==l.id);for(const d of[1,-1]){const T=this.lines[l.id][d].T,all=T[T.length-1],Q=P.map((q,i)=>({at:q.pn,mi:q.s/1609.344,k:'s',guess:1,m:Math.round(d>0?T[i]:all-T[i])}));if(d<0)Q.reverse();
      let off=l.min||0;if(l.meet){const m=LINES.find(q=>q.id===l.meet[0]),j=this.all.filter(q=>q.line===m).findIndex(q=>q.name===l.meet[1]);off=((m.min||0)+Math.round(this.lines[m.id][1].T[j])+4)%60+(d<0?Math.round(all)+6:0)}for(const h of l.hours||[6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23])RAIL.trains.push({no:`${l.id}${d>0?'S':'N'}${h}`,car:1,name:l.by,line:l.id,days:'1234567',S:Q.map(o=>({...o,t:h*60+off+o.m}))})}}
  // the ferries: every sailing of the timetable with its own minutes; estimates are marked
  boats(l){const P=this.all.filter(q=>q.line===l),b=l.boat;RAIL.trains=RAIL.trains.filter(t=>t.line!==l.id);for(const d of[1,-1])for(const[a,z,days,g,h]of d>0?b.out:b.back){const Q=d>0?P:[P[1],P[0]];RAIL.trains.push({no:`${l.id}${d>0?'O':'B'}${a}d${days}`,car:1,boat:b.boat.steamer?'Steamer':'Ferry',name:l.by,line:l.id,days,S:Q.map((q,i)=>({at:q.pn,mi:q.s/1609.344,k:'s',guess:i?h:g,t:i?z:a}))})}}
  when(d,s){const{X,T}=this.lines[this.st.line.id][d];let i=1;while(i<X.length-1&&s>X[i])i++;return T[i-1]+(T[i]-T[i-1])*(s-X[i-1])/(X[i]-X[i-1])}
  // minutes the timetable gives from here to there
  span(d,a,b){const l=this.st.line,T=this.lines[l.id][d].T;let m=(this.when(d,b)-this.when(d,a))*d;const all=T[T.length-1];if(l.loop&&m<-all/2)m+=all;return m}
  step(dt){const st=this.st,t=st.train,s=st.at(),D=t.dir,q=st.cur(),to=st.gap(q);
    if(this.x==null||D!==this.D||Math.abs(s-this.x)>Math.max(60,t.v*dt*3)&&Math.abs(Math.abs(s-this.x)-st.END)>60){this.late=0;this.dw=0}else{const here=t.v<.15&&Math.abs(to)<25;
      if(here){this.dw+=dt;this.late=Math.max(-.4,this.late);if(this.dw>(st.line.electric?20:40))this.late+=dt/60}else{this.dw=0;this.late+=dt/60-this.span(D,this.x,s)}}
    this.x=s;this.D=D;const T=st.trip,own=T&&T.leg&&!T.leg.walk&&/ride|board/.test(T.state)&&SKY.flow>0;
    this.here=t.v<.15&&Math.abs(to)<25;this.left=own?T.stop.t-T.now:Math.max(0,this.span(D,s,q.s+haltAt(q.s)*D))-this.late;this.own=own;
    // the even speed that would bring it in on the minute, never above the limit and easing off for the stop
    const lim=PACE.limit(s)/2.23694,sec=this.left*60-(this.st.line.boat?55:this.st.line.electric?6:14);this.need=Math.min(sec>1?to/sec:99,Math.sqrt(2*.3*Math.max(to,1)),lim);this.over=to/lim+14-this.left*60;
    this.want=this.here?0:clamp((t.v-this.need)/Math.max(this.need,3)/.5,-1,1);if(this.st.line.cable)this.want=Math.min(0,this.want);this.n=(this.n||0)+(this.want-(this.n||0))*Math.min(1,dt*2.2)}
  // the autopilot keeps to the minute as well, without crawling
  pace(v,low=.7){return this.st.line.cable||this.here||this.need==null?v:clamp(this.need*1.05,v*low,v)}
  show(){const st=this.st,q=st.cur(),$=i=>document.getElementById(i);if(this.x==null)return;const n=this.n*62;this.nd.setAttribute('transform',`rotate(${n.toFixed(1)} 50 50)`);
    let a,b,k='';const m=Math.max(0,Math.round(this.left)),clock=SKY.flow?SKY.clock((((SKY.h+this.left/60)%24)+24)%24):m<1?'now':`in ${m} min`,late=this.over>75?Math.round(this.over/60):0;
    if(this.here){a=`At ${plainStop(q.name)}`;b=st.trip?.state==='done'?'Arrived':this.own&&this.left>.3?`Leaves ${clock}`:late>1&&!this.own?'Running late':'Time to leave'}
    else{a=`${plainStop(q.name)}, due ${clock}`;const w=this.want;k=w<-.3?'up':w>.3?'down':'';b=k==='up'?'Speed up':k==='down'?'Slow down':late>=1?'As fast as allowed':'On time';if(late>=1)b+=`, ${late} min late`}
    if($('duea').textContent!==a)$('duea').textContent=a;if($('dueb').textContent!==b)$('dueb').textContent=b;this.el.dataset.k=k}
}
