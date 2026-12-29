// "Real engineer": the cab works as a cab did. Fire makes heat, heat makes steam, the cylinders and the injector use it up, and hills ask for more.
// The sizes are those of a small ten-wheeler of the time (20 by 26 inch cylinders, 190 pounds of steam, about 200 metric tons with three coaches);
// how fast the fire burns down is a little quicker than life, so that there is something to do.
'use strict';
class Engineer{
  constructor(st,snd){const $=i=>document.getElementById(i);this.st=st;this.snd=snd;this.$=$;this.on=false;this.fresh();this.run={n:0,sum:0};
    try{this.hints=localStorage.getItem('ride-hints')!=='0';this.mate=localStorage.getItem('ride-mate')==='1'}catch(e){this.hints=true;this.mate=false}
    $('ebtn').onclick=()=>this.set(!this.on);$('ethr').oninput=()=>{this.reg=$('ethr').value/100};$('erev').oninput=()=>{let v=+$('erev').value;if(Math.abs(v)<9)v=0;this.rev=v/100;$('erev').value=v};$('eind').oninput=()=>{this.ind=$('eind').value/100};
    for(const b of document.querySelectorAll('[data-eb]'))b.onclick=()=>{this.valve=+b.dataset.eb};$('coal').onclick=()=>this.shovel();$('inj').onclick=()=>{this.inj=!this.inj};$('blow').onclick=()=>{this.blow=!this.blow};
    $('ehint').onclick=()=>{this.hints=!this.hints;this.keep('ride-hints',this.hints)};$('emate').onclick=()=>{this.mate=!this.mate;this.keep('ride-mate',this.mate)};$('sclose').onclick=()=>{$('score').hidden=true}}
  keep(k,v){try{localStorage.setItem(k,v?'1':'0')}catch(e){}this.show()}
  // steam in pounds; water, bed of coal, heat of the fire and the tender's water from 0 to 1
  fresh(){this.P=182;this.W=.62;this.bed=.7;this.heat=.45;this.tank=1;this.reg=0;this.rev=.75;this.ind=0;this.valve=0;this.pipe=80;this.main=128;this.cyl=60;this.inj=false;this.blow=false;this.use=0;this.slip=0;this.safety=0;this.trial()}
  trial(){this.worst=0;this.jerks=0;this.slips=0;this.fast=0;this.saved=0;this.done=null}
  get can(){return!this.st.train?.electric}
  set(on){if(on&&!this.can)return;if(on===this.on)return this.show();this.on=on;if(on){this.fresh();if(this.st.train.v>1){this.pipe=110;this.cyl=0;this.reg=.3;this.rev=.5;this.moved=9}this.run={n:0,sum:0};this.st.setAuto(false)}else if(!this.st.auto)this.st.setAuto(true);this.show()}
  // standing still again after a jump to another place, with the brakes set
  stand(){if(!this.on)return;this.reg=0;this.pipe=80;this.cyl=60;this.valve=0;this.trial();this.P=Math.max(this.P,160);this.W=Math.max(this.W,.5);this.sync()}
  sync(){const $=this.$;$('ethr').value=this.reg*100;$('erev').value=this.rev*100;$('eind').value=this.ind*100}
  shovel(){if(this.bed>=1||this.sh>0)return;this.sh=.7;this.bed=Math.min(1,this.bed+.09);this.heat*=.94;this.snd.play?.('bump',.22,{rate:1.7})}
  key(k){if(!this.on)return;if(k==='j')this.shovel();if(k==='k')this.inj=!this.inj;if(k==='l')this.blow=!this.blow;if(k==='n')this.valve=1;if(k==='x'){this.rev=0;this.sync()}}
  // the levers held down on the keyboard, the air, the fire and the water
  drive(dt,keys){const t=this.st.train,v=Math.abs(t.v);t.eng=this;let m=0;
    const h=dt/(this.st.k||1);if(keys.r){this.reg=Math.min(1,this.reg+.4*h);m=1}if(keys.f){this.reg=Math.max(0,this.reg-.7*h);m=1}if(keys.t){this.rev=Math.min(1,this.rev+.45*h);m=1}if(keys.g){this.rev=Math.max(-1,this.rev-.45*h);m=1}if(keys.v){this.ind=Math.min(1,this.ind+.8*h);this.held=1;m=1}else if(this.held){this.ind=Math.max(0,this.ind-1.4*h);if(!this.ind)this.held=0;m=1}
    if(keys.b){this.valve=-1;this.kb=1}else if(this.kb){this.valve=0;this.kb=0}if(m)this.sync();
    if(this.valve<0)this.pipe=Math.max(80,this.pipe-6*dt);if(this.valve>0&&this.main>this.pipe+4&&this.pipe<110){const r=Math.min(6*dt,110-this.pipe);this.pipe+=r;this.main-=r*.55}
    this.pump=this.main<121||this.pump&&this.main<130;if(this.pump&&this.P>40)this.main=Math.min(130,this.main+dt*.55);const want=Math.min(60,(110-this.pipe)*2.1);this.cyl+=clamp(want-this.cyl,-11*dt,16*dt);
    if(this.mate)this.help();this.sh=Math.max(0,(this.sh||0)-dt);
    const draft=clamp(Math.max(this.use/2,this.blow?.35:0),0,1),bed=clamp(this.bed/.45,0,1)*(this.bed>.93?.85:1),go=bed*(.07+.93*Math.pow(draft,.6));this.heat+=(go-this.heat)*(1-Math.exp(-dt/(go>this.heat?22:30)));this.bed=Math.max(0,this.bed-(.0004+.0026*this.heat)*dt);
    const feed=this.inj&&this.tank>0&&this.P>60?1:0,make=this.heat*2.9;this.P+=(make-this.use-feed*.9-(this.blow?.15:0)-.06)/4.4*dt;this.W+=(feed*3.6-this.use-(this.blow?.15:0))/1300*dt;this.tank=clamp(this.tank-feed*3.6/15000*dt+(this.st.filling?dt*.05:0),0,1);
    if(this.P>200){this.P=200;if((this.safety-=dt)<0){this.safety=2.4;this.snd.play?.('vent1',.35)}this.W-=dt*.0004}this.P=Math.max(20,this.P);
    if(this.W>1){this.W=1;this.wet=1}else this.wet=0;if(this.W<.05&&!this.saved){this.saved=1;this.inj=true;this.heat*=.2;this.bed*=.3;this.W=.05;this.note='The water ran too low, so I pulled the fire to save the boiler. Give me water, then coal.';this.noteT=9}this.W=Math.max(.02,this.W);
    if(v>2.5&&v*2.23694>PACE.limit(this.st.at(),t.w.line.curve(t.s))+5)this.fast+=dt;this.judge(dt)}
  // the fireman looks after the fire and the water himself
  help(){const hot=this.use>.8;if(this.bed<(hot?.62:.5))this.shovel();if(this.W<.5)this.inj=true;if(this.W>.72)this.inj=false;this.blow=this.P<172&&this.use<.6}
  // the pull at the drivers, newtons: full pressure for a part of the stroke, then the steam expands; at speed it cannot get through the ports fast enough
  next(dt,v0,g){const c=Math.abs(this.rev)*.85,k=Math.sign(this.rev),v=Math.abs(v0),open=Math.min(1,this.reg*1.2),p=this.P/190*open/(1+Math.pow(v/(7+26*this.reg),2)*c*1.3),fill=c>.02?c*(1+Math.log(1/c)):0;
    let F=110e3*p*fill*(this.wet?.6:1);const grip=99e3;if(F>grip&&v<4){this.slip=1}else if(F<grip*.8)this.slip=0;if(this.slip){F*=.35;if(!this.was)this.slips++}this.was=this.slip;
    this.use=(v+(this.slip?4:0))*.115*(c>.02?c+.07:0)*Math.min(1,p*1.05)*6.5;this.work=clamp(p*fill,0,1);
    const a=F*k/2e5-g*9.81,hold=.022+v*v*.00016+this.cyl/60*.85+this.ind*.22;let n;if(v<.004&&Math.abs(a)<=hold)n=0;else{const s=Math.sign(Math.abs(v0)>.004?v0:a);n=v0+(a-s*hold)*dt;if(v0&&Math.sign(n)!==Math.sign(v0)&&Math.abs(a)<=hold)n=0}
    n=clamp(n,-3,31);const acc=(n-v0)/dt;if(v>.6){this.worst=Math.max(this.worst,Math.abs(acc));if(Math.abs(acc-(this.a0??acc))>.5&&dt>.004)this.jerks++}else if(v0&&!n&&Math.abs(this.a0||0)>.55)this.jerks++;this.a0=acc;this.acc=acc;return n}
  // for the dials, the glass, the levers and the sound
  fill(t){const p=t.press;p.steam=this.P;p.main=this.main;p.pipe=this.pipe;p.cyl=Math.max(this.cyl,this.ind*45);t.throttle=this.rev?this.work:0;t.brake=clamp(this.cyl/60*.85+this.ind*.25,0,1);t.leverAt=this.reg;t.water0=this.W}
  // a score at every stop: on time 40, on the mark 35, smooth 25
  judge(dt){const st=this.st,t=st.train,q=st.cur(),to=st.gap(q),v=Math.abs(t.v);if(v>.5){if(this.done===q){this.done=null;if(st.trip)st.trip.leave();else{const n=st.stops.length;st.next=st.line.loop?(st.next+t.dir+n)%n:clamp(st.next+t.dir,0,n-1)}return}this.left=st.time?.left;this.still=0;this.moved=Math.max(this.moved||0,v);return}this.still=v<.03?(this.still||0)+dt:0;
    if(this.still<1.2||Math.abs(to)>61||this.done===q||!(this.moved>4))return;this.done=q;this.moved=0;const late=-(this.left||0),ft=Math.round(Math.abs(to)*3.2808),T=Math.round(40*(1-clamp((Math.abs(late)-.5)/4.5,0,1))),M=Math.round(35*(1-clamp((ft-6)/120,0,1))),S=Math.round(clamp(25-Math.max(0,this.worst-.75)*30-this.jerks*3-this.slips*3,0,25)),off=Math.min(20,Math.round(this.fast*.4))+(this.saved?20:0),all=Math.max(0,T+M+S-off);
    this.run.n++;this.run.sum+=all;const $=this.$,m=Math.abs(late);$('sname').textContent=`${q.name}: ${all} of 100`;$('slist').textContent='';const row=(a,b,c)=>{const e=document.createElement('p'),x=document.createElement('b');x.textContent=c;e.append(`${a}: ${b} `,x);$('slist').append(e)};
    row('Time',m<.5?'on time':`${m<1.5?'1 minute':Math.round(m)+' minutes'} ${late>0?'late':'early'}`,`${T} of 40`);row('Mark',ft<4?'right on it':`${ft} feet ${to>0?'short':'past'}`,`${M} of 35`);row('Smoothness',S>21?'nobody spilled their coffee':S>12?'a bump or two':'the passengers felt that',`${S} of 25`);if(off)row(this.saved?'Low water and speeding':'Over the speed limit',this.saved?'the fire had to be pulled':`${Math.round(this.fast)} seconds`,`minus ${off}`);
    $('savg').textContent=this.run.n>1?`Average over ${this.run.n} stops: ${Math.round(this.run.sum/this.run.n)}`:'';$('score').hidden=false;clearTimeout(this.sc);this.sc=setTimeout(()=>{$('score').hidden=true},15000);const d=this.done;this.trial();this.done=d}
  // what the fireman calls across the cab: the most pressing thing first
  say(){const st=this.st,t=st.train,q=st.cur(),to=st.gap(q),v=Math.max(0,t.v),D=t.dir,L=t.w.line,at=a=>L.at(clamp(t.s+D*a,0,L.len)).g*D,lim=PACE.limit(st.at(),L.curve(t.s)),mph=v*2.23694,c=Math.abs(this.rev),I=st.time;
    if(this.noteT>0)return this.note;if(this.W<.2&&!this.inj)return this.tank>0?'Water is low. Put the injector on.':'The tender is dry. We have to stop at a water tank.';if(this.slip)return'She is slipping. Ease the throttle.';
    if(v<.15&&to<0&&to>-90&&this.done!==q)return'We ran past. Pull the reverser back and open the throttle a little.';
    if(v<.15||this.done===q){if(I&&I.own&&I.here&&I.left>.4)return`We leave in ${Math.ceil(I.left)} min. ${this.P<175?'Blower on, build up the pressure.':'Pressure is good.'}`;if(this.valve<=0||this.cyl>6)return'Time to go. Release the train brake.';if(this.rev<.6)return'Push the reverser all the way forward to start.';return this.reg<.15?'Open the throttle gently.':'Here we go.'}
    if(t.v<-.05)return'Backing up. Center the reverser and brake when we reach the mark.';
    const need=v*v/(2*.42)+v*4;if(to>0&&to<need*1.5+25&&v>.3){if(this.reg>.05)return`${q.name} ahead. Close the throttle.`;if(to<need&&this.cyl<18&&this.valve>=0)return`Set the train brake for ${q.name}.`;if(v*v/(2*Math.max(to-3,1))>.62)return'Brake harder.';if(this.cyl>25&&v*v/(2*Math.max(to,1))<.22)return'We will stop short. Ease the brake off.';return`${Math.round(to*3.2808/10)*10} feet to the mark.`}
    if(mph>lim+3)return this.reg>.1?`Too fast, ${lim} is the limit here. Reduce throttle.`:`Too fast, ${lim} is the limit here. Set the brake a little.`;if(this.reg>.12&&(this.cyl>8||this.ind>.2))return'Release the brakes before you pull.';
    if(this.P<152){if(this.bed<.5)return'Pressure is dropping. Stoke the boiler with coal.';if(c>.5&&v>4)return'Using too much steam. Bring the reverser toward the middle.';if(this.inj&&this.W>.45)return'Injector off until the pressure comes up.';return this.use<.5&&!this.blow?'Increase the pressure. Put the blower on.':'Reduce throttle and let the pressure build.'}
    if(this.bed<.42)return'Fire is getting thin. Stoke the boiler with coal.';let up=0;for(let a=150;a<=750;a+=100)up+=at(a)/7;const now=at(-40);if(up>.012&&now<.009&&this.P<184)return`Hill ahead, ${(up*100).toFixed(1)}%. Coal on, and increase the pressure.`;
    if(v>7&&c>.55)return'We are rolling. Bring the reverser back to save steam.';if(this.W<.42&&!this.inj)return'Put the injector on, the water is going down.';if(this.W>.86&&this.inj)return'Boiler is full. Injector off.';if(this.P>194)return this.blow?'Decrease the pressure. Blower off.':this.W<.8&&!this.inj?'Pressure is high. Injector on will bring it down.':'Pressure is high. No more coal for now.';if(this.tank<.18)return'The tender is low. Take water at the next tank.';
    if(up<-.011&&now>-.009&&this.reg>.1)return'Downhill ahead. Reduce throttle and be ready with the brake.';if(I&&!I.here&&I.want<-.3&&mph<lim-2)return v<5&&now>.01&&c<.6?'She needs more. Push the reverser forward.':'We are behind. Open the throttle.';if(I&&I.want>.3)return'We are early. Reduce throttle.';return'Good running. Keep her there.'}
  show(){const $=this.$,on=this.on&&this.can;$('ebtn').hidden=!this.can;$('ebtn').setAttribute('aria-pressed',on);document.body.classList.toggle('eng',on);$('eng').hidden=!on;$('ehint').setAttribute('aria-pressed',this.hints);$('emate').setAttribute('aria-pressed',this.mate);$('ecall').hidden=!this.hints;if(!on)$('score').hidden=true;else this.sync();this.tk=0}
  // the dials beside the levers, a few times a second
  tell(dt){if(this.on&&!this.can){this.set(false);return}if(this.$('ebtn').hidden===this.can)this.show();if(!this.on)return;this.noteT=Math.max(0,(this.noteT||0)-dt);if((this.tk-=dt)>0)return;this.tk=.2;const $=this.$,bar=(i,x,ok,txt)=>{const e=$(i);e.firstElementChild.style.width=clamp(x,0,1)*100+'%';e.dataset.k=ok?'':'bad';e.nextElementSibling.textContent=txt};
    bar('mst',this.P/200,this.P>150,Math.round(this.P)+' lb');bar('mwa',this.W,this.W>.3&&this.W<.95,Math.round(this.W*100)+'%');bar('mfi',this.bed,this.bed>.4,this.bed<.25?'out soon':this.bed<.42?'thin':this.bed>.93?'too thick':'good');bar('mte',this.tank,this.tank>.18,Math.round(this.tank*4000/100)*100+' gal');
    for(const b of document.querySelectorAll('[data-eb]'))b.setAttribute('aria-pressed',+b.dataset.eb===this.valve);$('inj').setAttribute('aria-pressed',this.inj);$('blow').setAttribute('aria-pressed',this.blow);$('erevv').textContent=this.rev===0?'center':`${Math.round(Math.abs(this.rev)*100)}% ${this.rev>0?'forward':'back'}`;$('ethrv').textContent=Math.round(this.reg*100)+'%';$('ebv').textContent=Math.round(this.cyl)+' lb';
    if(this.hints){const s=this.say(),n=performance.now();if(s!==this.said&&(n-(this.sayT||0)>1600||!this.said)){this.said=s;this.sayT=n;$('ecall').textContent=s}}
    const h=$('panel').offsetHeight;if(h!==this.ph){this.ph=h;$('eng').style.bottom=h+'px'}}
}
