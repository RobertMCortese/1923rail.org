// Tells 1923rail.org that a ride began and how long it lasted (rides.php), so that rides can be counted. Loads before main.js and only looks at the ride, it changes nothing.
// Sent: a random number for this one ride, the seconds the ride was in view, phone, tablet, computer or headset, and the names of the lines ridden. Nothing is stored in the browser, and nothing says who is riding.
// Only on 1923rail.org itself: copies of the ride elsewhere, pages inside other pages and automatic tests send nothing. ride-own is set by admin.html on our own devices.
'use strict';
if(location.hostname==='1923rail.org'&&window.top===window&&!navigator.webdriver&&location.hash!=='#test'&&window.fetch&&window.crypto?.getRandomValues){
  const LOG={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''),secs:0,sent:-1,next:0,was:0,lines:[],vr:false,
    kind(){return this.vr?'headset':!matchMedia('(pointer:coarse)').matches?'computer':Math.min(screen.width,screen.height)<600?'phone':'tablet'},
    send(){const n=Math.round(this.secs);if(n===this.sent)return;this.sent=n;let own=false;try{own=localStorage.getItem('ride-own')==='1'}catch(e){}
      try{fetch('rides.php',{method:'POST',keepalive:true,credentials:'omit',headers:{'content-type':'application/json','x-rail':'1'},body:JSON.stringify({id:this.id,secs:n,kind:this.kind(),lines:this.lines,own})}).catch(()=>{})}catch(e){}},
    // every 5 seconds; a gap (a sleeping laptop, a tab in the background) counts as 10 seconds at most
    look(){const st=window.ride,t=performance.now(),d=Math.min(10,(t-this.was)/1000);this.was=t;if(!st?.run)return;const vr=!!st.vr?.on;if(vr)this.vr=true;if(document.hidden&&!vr)return;
      const l=st.line?.name;if(l&&this.lines.length<40&&!this.lines.includes(l))this.lines.push(l);if(this.sent<0){this.send();this.next=60;return}this.secs+=d;if(this.secs>=this.next){this.next=this.secs<300?300:this.secs+295;this.send()}},
    leave(){if(this.sent>=0){this.look();this.send()}}};
  LOG.was=performance.now();setInterval(()=>LOG.look(),5000);addEventListener('pagehide',()=>LOG.leave());document.addEventListener('visibilitychange',()=>{if(document.hidden&&LOG.sent>=0)LOG.send()});
}
