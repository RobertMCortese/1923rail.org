// The Market Street Railway's streetcar lines in San Francisco, 1923, metres from 2000000 on. One entry for a line: its landscapes in order, then its car.
// A landscape with `as` is one that another line already uses, ridden here with this line's own stops. Stops and lengths are in loop.json; buildings in msr.js.
// How often the cars ran is a guess, unless the notes say otherwise (notes_msr.md).
'use strict';
const MSRCITY={electric:1,city:'msr',sea:.1,wet:0,crops:{hay:1},beast:[]};
const MSRLINES=[
 {id:'mission',name:'14 Mission streetcar',dest:'14 MISSION',at:2000000,every:1/8,first:5.9,parts:[
  {key:'A1',msr:1,sfm:1,ferry:1,bare:[[0,168]],wide:[[0,8.2]],streets:[[0,2540]],double:[0,2540],mates:[['1552','14 MISSION'],['1607','12 INGLESIDE']]},
  {key:'R1',as:1,car40:1,wide:[[0,8.2]],streets:[[0,5900]],double:[0,5900],mates:[['1564','14 MISSION'],['1241','40 SAN MATEO']]},
  {key:'R2',as:1,car40:1,wide:[[0,8.2]],streets:[[0,7100]],double:[0,7100],mates:[['1571','14 MISSION'],['1241','40 SAN MATEO']]}]}];
// minutes on foot between a stop and the stops of other lines near it: [from, to, minutes, miles]
const MSRWALK=[['Ferry Building','Ferry Building (14 car)',2,.08],['Ferry Building (K car)','Ferry Building (14 car)',2,.08],['Market Street and California','Ferry Building (14 car)',4,.2],['Fifth and Market','Mission and Fifth (14 car)',3,.11],['Market and Fifth (K car)','Mission and Fifth (14 car)',3,.11],['Powell and Market','Mission and Fifth (14 car)',4,.17],
 ['Mission and 16th Street','Mission and 16th (14 car)',1,.02],['Mission and 24th Street','Mission and 24th (14 car)',1,.02],['Mission and 29th Street','Mission and 29th (14 car)',1,.02],['Mission and Silver Avenue','Mission and Silver (14 car)',1,.02],['Mission and Geneva Avenue','Mission and Geneva (14 car)',1,.02],['Daly City','Daly City (14 car)',1,.02],['Market and Montgomery','Mission and Third',6,.27]];
// speeds: [metres, miles an hour]
const MSRPACE=[[2000000,8],[2000220,13],[2003000,14],[2006390,18],[2012540,12]];
