// The little train on the station strip: a steam engine with its tender and a coach, or a trolley car, whichever is being ridden.
'use strict';
const Sprite={W:92,H:36,p:0,t:0,
  // wheels, rods, smoke and sparks move only while the train does. v is the speed in metres a second
  step(v){const n=performance.now(),d=Math.min(.1,(n-(this.t||n))/1000);this.t=n;this.p+=d*Math.min(9,Math.abs(v)*.9);this.on=Math.abs(v)>.3},
  // x, y: the middle of the train on the rail; dir 1 runs to the right
  draw(c,x,y,dir,electric,mixed){c.save();c.translate(x,y);c.scale(dir<0?-1:1,1);c.lineJoin=c.lineCap='round';electric?this.car(c):this.steam(c,mixed);c.restore()},
  shapes(c,L){for(const e of[1,0])for(const[f,...a]of L){c.beginPath();if(a.length===3)c.arc(a[0],a[1],a[2],0,7);else if(a.length===4)c.rect(...a);else{c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath()}if(e){c.lineWidth=2.6;c.strokeStyle='#f6efdc';c.stroke()}else{c.fillStyle=f;c.fill()}}},
  wheel(c,x,r,col){const a=this.p*3.4/r;c.beginPath();c.arc(x,-r,r,0,7);c.fillStyle='#17201d';c.fill();c.lineWidth=1.1;c.strokeStyle=col;c.stroke();c.beginPath();for(const k of[0,Math.PI/2]){c.moveTo(x-Math.cos(a+k)*r,-r-Math.sin(a+k)*r);c.lineTo(x+Math.cos(a+k)*r,-r+Math.sin(a+k)*r)}c.lineWidth=.8;c.stroke();return a},
  steam(c,mx){const k='#2c3338',g='#e9b949',r='#9c3f2c',b='#4b5a4a',bob=this.on?Math.sin(this.p*5)*.3:0;
    if(this.on)for(let i=0;i<4;i++){const u=(this.p*.28+i/4)%1;c.beginPath();c.arc(23-u*44,-19-u*7,1.6+u*3.4,0,7);c.fillStyle=`rgba(236,236,226,${(.75*(1-u)).toFixed(2)})`;c.fill()}
    c.translate(0,bob*.4);
    this.shapes(c,[...mx?[[b,-37,-14,10,9.5],[r,-38,-15.6,12,1.8],['#8a4a34',-25.4,-14.6,11.4,10]]:[[b,-37,-14,23,9.5],[r,-38,-15.6,25,1.8]],[k,-12,-11.5,13,7],[k,3,-15.5,9,11],[r,1.8,-17.2,11.4,1.8],[k,12,-12.6,15,7.4],[k,27,-9,3.4],[k,21.4,-17.6,3,6],[k,20.4,-19,5,2],[g,15.5,-15,2.6,3],[k,1,-5.4,28,2],[r,28,-4,34,-.6,28,-.6]]);
    c.fillStyle='#f4dd9a';for(let i=0;i<(mx?2:5);i++)c.fillRect(-35+i*4.2,-12.2,2.6,3.4);if(mx){c.fillStyle='#5f2f20';c.fillRect(-21.6,-13.6,3.8,8);c.fillStyle='#f4dd9a'}c.fillRect(5.4,-13.4,4,3.6);c.fillStyle=g;c.fillRect(17.4,-12.6,1,7.4);c.fillRect(24.6,-12.6,1,7.4);c.beginPath();c.arc(29.6,-13,1.7,0,7);c.fill();
    c.translate(0,-bob*.4);for(const x of[-34,-29.6,-21,-16.6,-10,-5.6])this.wheel(c,x,2.1,'#cfd3bd');this.wheel(c,26.6,2,'#cfd3bd');let a;for(const x of[6.4,13,19.4])a=this.wheel(c,x,3.4,g);
    const u=Math.cos(a)*1.9,v=Math.sin(a)*1.9;c.beginPath();c.moveTo(6.4+u,-3.4+v);c.lineTo(19.4+u,-3.4+v);c.lineTo(25.5,-4);c.lineWidth=1.2;c.strokeStyle='#f6efdc';c.stroke()},
  car(c){const r='#a8382b',w='#f4dd9a',sway=this.on?Math.sin(this.p*2.2)*.25:0;c.translate(0,sway);
    c.beginPath();c.moveTo(-3,-17.5);c.lineTo(-17,-24);c.lineWidth=1.3;c.strokeStyle='#f6efdc';c.stroke();
    if(this.on&&(this.p*1.7%3)<.22){c.beginPath();c.arc(-17,-24,2.2,0,7);c.fillStyle='#bfe6ff';c.fill()}
    this.shapes(c,[[r,-24,-14,48,9.6],['#e6dcc2',-25.4,-15.6,50.8,2],['#e6dcc2',-19,-17.6,38,2.2],['#2c3338',-15,-4.6,30,1.8]]);
    c.fillStyle=w;for(let i=0;i<9;i++)c.fillRect(-18.4+i*4.2,-12.6,3,4.2);c.fillStyle='#3a1712';c.fillRect(-23,-12.6,2.8,8);c.fillRect(20.2,-12.6,2.8,8);c.fillStyle='#e9b949';c.fillRect(-24,-7,48,.9);c.beginPath();c.arc(24.4,-8.6,1.5,0,7);c.fill();
    c.translate(0,-sway);for(const x of[-17.6,-11.6,11.6,17.6])this.wheel(c,x,2.4,'#cfd3bd')}};
