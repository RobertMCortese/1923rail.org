// The bay ferries you can board: courses, docks and times. Loaded before parts.js; the boats and docks themselves are in ferryride.js.
// Times marked printed are from 1923 (Southern Pacific timetable 185 of August 19, Santa Fe timetable 53, the Official Guide of October 1923) or a few weeks later;
// the rest carry guess and show as estimates. Sources and how each gap was filled: notes/ferries_ride.md.
'use strict';
const BOATLINES=(()=>{
  // the Ferry Building: d metres out over the water from the middle of its street side, v metres to the northwest along it
  const FB=(d,v)=>[-35398+.7052*d-.709*v,76086+.709*d+.7052*v],un=(x,z)=>{const l=Math.hypot(x,z);return[x/l,z/l]},SLIP=v=>({p:FB(158,v),i:[-.7052,-.709],kind:'ferryhouse',v}),
    AU=[.9759,-.2181],AP=(s,v)=>[-29790+AU[0]*s+AU[1]*v,76341+AU[1]*s-AU[0]*v],rg=(a,b,m)=>{const o=[];for(let t=a;t<=b+.01;t+=m)o.push(t);return o},
    hm=t=>{const[,h,m,p]=/^(\d+):(\d+)([ap])$/.exec(t);return(h%12+(p==='p'?12:0))*60+ +m},all='1234567';
  // one sailing: [leaves, arrives, days, the leaving time is an estimate, the arriving time is an estimate]
  const P=(t,m,x={})=>t.split(' ').map(q=>{const[a,b]=q.split('-'),d=hm(a);let e=b?hm(b):d+m;if(e<d)e+=1440;return[d,e,x.days||all,x.g||0,x.g||(b||x.sure?0:1)]}),
    fill=(A,times,m)=>{const had=new Set(A.map(q=>q[0]));return[...A,...times.filter(t=>!had.has(t)).map(t=>[t,t+m,all,1,1])].sort((a,b)=>a[0]-b[0])};
  return[
  {id:'boatoakland',name:'Ferry, San Francisco to Oakland Pier',by:'Southern Pacific ferries',a:'Ferry Building (Oakland Pier boat)',b:'Oakland Pier (San Francisco boat)',boat:{L:83,wheel:1,stacks:2,name:'SANTA CLARA'},mins:18,mph:14,on:[['A1',2900],['RB1']],
    A:SLIP(-28),B:{p:[-29790,77698],i:[1,0],kind:'pier'},way:[FB(760,-20),[-32600,77690]],
    out:fill(P('12:20a 1:20a 6:00a 6:40a 7:20a 7:40a 8:00a 8:20a 8:40a 10:20a 10:40a 11:00a 11:40a 1:00p 2:40p 3:20p 3:40p 4:00p 5:00p 5:20p 6:00p 6:20p 7:40p 8:20p 9:00p 11:00p',18,{sure:1}),[...rg(360,1220,20),1300,1340,1420],18),
    back:fill(P('6:52a 7:32a 7:52a 8:12a 8:32a 8:52a 9:12a 9:52a 10:12a 11:12a 11:32a 12:12p 1:52p 2:12p 3:32p 5:12p 5:32p 5:52p 6:12p 6:32p 6:52p 7:12p 9:47p 11:07p',18,{sure:1}),[...rg(372,1152,20),1187,1227,1267,1307,1347],18)},
  {id:'boatkey',name:'Ferry, San Francisco to the Key Route Pier',by:'Key System ferries',a:'Ferry Building (Key Route boat)',b:'Key Route Pier (San Francisco boat)',boat:{L:68.5,name:'SAN LEANDRO'},mins:18,mph:13,on:[['A1',2500],['KY1']],
    A:SLIP(28),B:{p:[-31210.6,78603.1],i:[.45,.893],kind:'pier',g:8},way:[FB(700,40),[-31640,77750]],
    out:fill([...P('7:20a 9:00a 11:20a 1:00p 3:00p 4:40p 8:00p 8:20p',18),...P('5:15p',18,{days:'12345'}),...P('5:45p',18,{days:'6'})],rg(360,1420,20),18),
    back:fill(P('8:37a 11:57a 5:57p 7:57p',18).map(q=>[q[0],q[1],q[2],1,0]),rg(377,1437,20),18)},
  {id:'boatalameda',name:'Ferry, San Francisco to Alameda Pier',by:'Southern Pacific ferries',a:'Ferry Building (Alameda Pier boat)',b:'Alameda Pier (San Francisco boat)',boat:{L:75,wheel:1,stacks:1,name:'ENCINAL'},mins:20,mph:12.5,on:[['A1',2800],['RB4']],
    A:SLIP(-56),B:{p:AP(-76,-14.5),i:AU,kind:'pier'},way:[FB(620,-70),[-32600,76905],AP(-700,-14.5)],out:fill([],rg(375,1425,30),20),back:fill([],rg(375,1425,30),20)},
  {id:'boatsausalito',name:'Ferry, San Francisco to Sausalito',by:'Northwestern Pacific ferries',a:'Ferry Building (Sausalito boat)',b:'Sausalito (San Francisco boat)',boat:{L:84,wheel:1,stacks:1,name:'EUREKA'},mins:35,mph:13.5,on:[['A1']],
    A:SLIP(56),B:{p:[-42600,82640],i:un(-1,.12),kind:'town',sign:'SAUSALITO',land:200,houses:170},way:[FB(700,90),[-35250,78250],[-36700,78850],[-38050,79080],[-39500,80050],[-41600,82500]],
    out:[...P('6:45a 7:15a 7:45a 8:15a 8:45a 9:45a 10:45a 11:45a 12:45p 1:45p 2:45p 3:15p 3:45p 4:15p 4:45p 5:15p 5:45p 6:15p 6:45p 7:15p 7:45p 8:45p 10:15p 11:45p',35),...P('1:00a',35,{days:'71'})].sort((a,b)=>a[0]-b[0]),
    back:fill(P('8:30a 9:00a 10:00a 12:00p 1:00p 3:00p 4:30p 5:30p 6:00p 7:00p 8:30p 10:50p',35),[20,...rg(360,540,30),...rg(600,900,60),...rg(930,1230,30),1290],35)},
  {id:'boathyde',name:'Auto ferry, Hyde Street to Sausalito',by:'Golden Gate Ferry Company',a:'Hyde Street Pier (Sausalito boat)',b:'Sausalito (Hyde Street boat)',boat:{L:63,auto:1,stacks:1,name:'GOLDEN GATE'},mins:25,mph:11.5,on:[['Y3']],
    A:{p:[-37713.5,77694.3],i:un(.1631,-.9866),kind:'town',sign:'GOLDEN GATE FERRY',land:172,auto:1},B:{p:[-42600,82400],i:un(-1,.12),kind:'town',sign:'GOLDEN GATE FERRY',land:200,houses:170,auto:1},way:[[-38030,78750],[-39300,79900],[-41600,82260]],
    out:P('6:30a '+rg(450,1320,30).map(t=>`${(t/60|0)%12||12}:${t%60?'30':'00'}${t<720?'a':'p'}`).join(' ')+' 11:00p',25),back:P('6:00a '+rg(420,1290,30).map(t=>`${(t/60|0)%12||12}:${t%60?'30':'00'}${t<720?'a':'p'}`).join(' ')+' 10:30p',25)},
  {id:'boatrichmond',name:'Ferry, San Francisco to Richmond, Ferry Point',by:'Santa Fe ferries',a:'Ferry Building (Ferry Point boat)',b:'Ferry Point (San Francisco boat)',boat:{L:69,stacks:1,name:'SAN PABLO'},mins:38,mph:14,on:[['A1',6200],['OR3']],
    A:SLIP(84),B:{p:[-34880,89130],i:[1,0],kind:'town',sign:'SANTA FE  FERRY POINT',land:90},way:[FB(700,120),[-35250,78300],[-35620,80100],[-35900,84000],[-35650,88300]],
    out:P('6:30a-7:08a 9:00a-9:37a 5:15p-5:52p 8:00p-8:37p 11:00p-11:37p'),back:P('7:30a-8:15a 9:50a-10:30a 12:05p-12:45p 6:20p-7:00p 9:20p-10:00p')},
  {id:'boatvallejo',name:'Steamer, San Francisco to Vallejo',by:'Monticello Steamship Company',a:'Clay Street Dock (Vallejo boat)',b:'Main Street Dock, Vallejo (San Francisco boat)',boat:{L:70.5,steamer:1,stacks:1,name:'NAPA VALLEY'},mins:100,mph:17.5,on:[['A1',7000],['OR3',24500],['P0']],
    A:{...SLIP(118),kind:'wharf',sign:'MONTICELLO STEAMSHIP CO.'},B:{p:[-23400,109290],i:un(.75,.66),kind:'town',sign:'MONTICELLO STEAMSHIP CO.',land:165,houses:330},way:[FB(800,150),[-35330,78400],[-36500,80300],[-38250,87800],[-39000,93300],[-38200,97700],[-34800,101700],[-29500,104900],[-25000,105900],[-23000,106500],[-22270,107250],[-22500,107680],[-22780,107960],[-23050,108500],[-23520,108960]],
    out:P('7:30a-9:15a 9:45a-11:30a 12:30p-2:30p 3:20p-5:00p 6:00p-8:00p 8:30p-10:15p'),back:P('7:30a-9:05a 9:45a-11:30a 12:30p-2:05p 3:20p-5:00p 6:00p-7:40p 8:30p-10:15p')},
  {id:'boatjunction',name:'Ferry, Vallejo Junction to Vallejo',by:'Southern Pacific ferries',a:'Vallejo Junction (Vallejo boat)',b:'North Vallejo (Vallejo Junction boat)',boat:{L:59,wheel:1,stacks:1,name:'EL CAPITAN'},mins:25,mph:9,on:[['P0']],
    A:{p:[-21635.6,105414.1],i:un(-.1465,-.989),kind:'pier',g:9},B:{p:[-23790,109735],i:un(.5,.866),kind:'town',sign:'SOUTHERN PACIFIC  VALLEJO',land:80,houses:330},way:[[-21720,105950],[-22150,107050],[-22500,107680],[-22780,107960],[-23050,108500],[-23430,109000],[-23800,109400]],
    out:[...P('7:18a-7:55a 6:35p-7:00p',0,{days:'123456'}),...P('9:20a-10:00a 11:15a-11:40a 12:40p-1:05p 2:30p-3:00p 4:58p-5:30p'),...P('6:10p-6:35p 9:00p-9:25p',0,{days:'7'})].sort((a,b)=>a[0]-b[0]),back:[...P('8:05a-8:45a 10:45a-11:10a 12:05p-12:35p 1:45p-2:15p 4:08p-4:40p 5:35p-6:00p'),...P('8:15p-8:45p',0,{days:'7'})]},
  {id:'boatrodeo',name:'Auto ferry, Rodeo to Vallejo',by:'Rodeo-Vallejo Ferry Company',a:'Rodeo Landing (Vallejo boat)',b:'Morrow Cove (Rodeo boat)',boat:{L:46,auto:1,stacks:1,name:'ISSAQUAH'},mins:18,mph:11,on:[['P0']],
    A:{p:[-24834.9,103513.3],i:un(.3663,-.9305),kind:'pier',auto:1},B:{p:[-21720,106780],i:un(.5,.87),kind:'town',sign:'RODEO-VALLEJO FERRY',land:115,auto:1},way:[[-24950,104450],[-23900,105450],[-22300,106000]],
    out:fill([],[390,420,450,...rg(480,1200,20),...rg(1230,1380,30)],18),back:fill([],[370,390,420,450,...rg(480,1200,20),1230,1260,1290,1320,1350],18)},
  {id:'boatquentin',name:'Auto ferry, Richmond to San Quentin',by:'Richmond-San Rafael Ferry',a:'Point Orient (San Quentin boat)',b:'San Quentin (Point Orient boat)',boat:{L:52,auto:1,stacks:1,name:'CITY OF RICHMOND'},mins:35,mph:5.7,on:[['OR3']],
    A:{p:[-38150,94110],i:[1,0],kind:'town',sign:'SAN RAFAEL FERRY',land:75,auto:1},B:{p:[-42900,92230],i:un(-1,.1),kind:'quentin',sign:'RICHMOND FERRY',land:120,auto:1},way:[[-39000,93900],[-40500,92800],[-41900,92250]],
    out:[...P('7:00a 8:30a 10:00a 11:30a 1:00p 2:30p 4:00p 5:30p 7:00p',35),...P('8:30p',35,{days:'7'})],back:[...P('7:45a 9:15a 10:45a 12:15p 1:45p 3:15p 4:45p 6:15p 7:45p',35),...P('9:15p',35,{days:'7'})]}
  ].map((l,i)=>({...l,at:45e5+i*1e5}))})();
// what lies round the corner from each landing: [stop, stop, minutes on foot, miles]
const BOATWALK=(()=>{const W=[],SF=BOATLINES.map(l=>l.a).filter(n=>/^(Ferry Building|Clay)/.test(n)),far=n=>n[0]==='C'?3:1,mi=n=>n[0]==='C'?.1:.04,
    cars=['Ferry Building',...['C','K','E','D','A',1,2,3,4,5,6,7,8,9,10,11,12,14,17,21,26,32,'Sacramento'].map(n=>`Ferry Building (${n} car)`)];
  for(const b of SF)for(const c of cars)W.push([b,c,far(b)+1,mi(b)+.03]);for(let i=0;i<SF.length;i++)for(let j=0;j<i;j++)W.push([SF[j],SF[i],far(SF[i])+far(SF[j]),.05]);for(const b of SF)W.push([b,'Market Street and California',far(b)+4,.22]);
  W.push(['Oakland Pier (San Francisco boat)','Oakland Pier',2,.07],['Key Route Pier (San Francisco boat)','Key Route Pier',2,.07],['Alameda Pier (San Francisco boat)','Alameda Pier',2,.07],['Vallejo Junction (Vallejo boat)','Vallejo Junction',2,.08],['Rodeo Landing (Vallejo boat)','Rodeo',12,.55],
    ['Hyde Street Pier (Sausalito boat)','Hyde and Beach',4,.19],['Hyde Street Pier (Sausalito boat)','Polk and North Point (19 car)',7,.35],['Sausalito (San Francisco boat)','Sausalito (Hyde Street boat)',4,.16],['Main Street Dock, Vallejo (San Francisco boat)','North Vallejo (Vallejo Junction boat)',8,.38],['Ferry Point (San Francisco boat)','Garrard and Ohio (Key Richmond car)',24,1.2]);return W})();
