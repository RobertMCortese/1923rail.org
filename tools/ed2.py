exec(open('/work/ed.py').read().split("sub('world.js'")[0])
sub('world.js',[
("const s=q.s+58,b=","const s=q.s+(q.name==='Wrights'?-62:58),b="),
("new BABYLON.Color3(.28,.44,.44)","new BABYLON.Color3(.17,.29,.27)"),
("      f.box(19,.5,16,","      for(const x of[-1,1]){const A=[];for(let i=0;i<=5;i++){const t=Math.PI/2*i/5;A.push([x*2.68*Math.cos(t),3.4+2.28*Math.sin(t),.1])}for(let i=0;i<5;i++)f.face([A[i],A[i+1],[x*3,6.1,.1]],trim,[0,0,-1]);f.face([A[0],[x*3,3.4,.1],[x*3,6.1,.1]],trim,[0,0,-1]);f.face([A[5],[0,6.1,.1],[x*3,6.1,.1]],trim,[0,0,-1])}\n      f.box(19,.5,16,"),
])
sub('train.js',[
("g.box(.07,1.2,.07,x,3.3,z,k)","g.box(.05,1.2,.045,x,3.3,z,k)"),
("i%10?.42:.6","i%10?.3:.6"),("i%10?.4:.58","i%10?.28:.58"),
])
sub('main.js',[
("W(L1,1.14,3.36+bob,-3.02)","W(L1,1.1,3.36+bob,-3.3)"),
(".9*st.sideX,2.62+bob,-8.2+.95+st.seat*1.615+.34","1*st.sideX,2.66+bob,-8.2+(st.seat+.5)*1.64-.3"),
("lamp.intensity=on?1.2:0;","lamp.intensity=on?.08+1.15*dark:0;"),
("hemi.intensity=.8;","hemi.intensity=.9;"),(".8*(k*k*.985+.03)",".9*(k*k*.985+.03)"),
])
sub('index.html',[
("min-height:44px;padding:6px 13px;","min-height:44px;padding:6px 11px;"),
("gap:4px 16px","gap:2px 14px"),("min-width:236px","min-width:206px"),("#speed small{display:block;font-size:15px","#speed small{display:block;font-size:14px;line-height:1.25"),
("input[type=range]{width:128px","input[type=range]{width:96px"),("#vhi{min-width:4em}","#vhi{min-width:3.6em}"),
('id="cruiseBox">Speed <input id="cruise"','id="cruiseBox"><input id="cruise" aria-label="Cruising speed"'),
("height:44px;max-width:1080px;margin:0 34px","height:40px;max-width:1080px;margin:0 34px"),
("padding:22px 2px 0;min-height:44px","padding:20px 2px 0;min-height:40px"),
])
s=open('index.html').read().replace('.g{display:flex;gap:7px','.g{display:flex;gap:5px');open('index.html','w').write(s)
