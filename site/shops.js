// The shops of 1923: what each one sells, its front, sign, window and awning, and what stands at its door.
// Which trades a town had, and how many of each, follows two directories of 1923 on archive.org:
//   Polk-Husted, San Jose and Santa Clara County, classified section: https://archive.org/details/1923-san-jose-polk-husted-directory-images
//   (about 40 meat markets, 35 garages, 35 shoe stores, 30 restaurants, 25 tailors, 25 drug stores, 20 laundries, 20 jewelers, 15 photographers, 10 bicycle shops, but under 10 dry goods stores)
//   and its pages for Mountain View, a town nearer Hayward's size: https://archive.org/details/mountain-view-city-directory-1923
//   (barbers, bakers, shoemakers, grocers, plumbers, a tailor, jewelers, billiards, bicycles, harness, a picture theatre).
// On record by name: Beran's Boot Store in Hayward, whose manager in 1920 was Edward Frates (City of Hayward, Architectural and Historical Documentation, Appendix D).
// Guesses: which lot held which shop, the wording of the signs, colors, goods in the windows; that Beran's stood on B Street and was still open in 1923.
'use strict';
const SHOPS={
  // trade: [window, share in a village, in a town, in a city, metres to the next one of its kind, [signs], [band, letters], paint of the front, what stands at the door, awning 0..1]
  T:{
    grocery:['grocery',10,9,6,48,['GROCERIES & PROVISIONS','CASH GROCERY','STAPLE & FANCY GROCERIES'],['#1d2c22','#e8d9a8'],'#3b5a47',0,1],
    fruit:['grocery',2,4,4,90,['FRUIT & VEGETABLES'],['#e6dcbd','#2f5a35'],'#5b7a4a',0,1],
    meat:['meat',5,7,6,70,['MEAT MARKET','CITY MARKET - MEATS'],['#efe9da','#8e2a22'],'#e8e4d8','meat',.8],
    fish:['meat',0,1.5,2,160,['FISH & POULTRY'],['#dfe6e3','#234a63'],'#6f8f98','crates',.8],
    bakery:['bakery',4,5,4,80,['BAKERY','HOME BAKERY'],['#f0e3c2','#7a3b1e'],'#a9794a',null,.9],
    creamery:['candy',1,3,3,110,['CREAMERY - BUTTER & EGGS'],['#f1eee2','#2d5577'],'#dfe3dc','cans',.7],
    candy:['candy',2,5,5,90,['CANDIES & ICE CREAM','SODA FOUNTAIN'],['#7c2f45','#f6e6d0'],'#c98a94',null,1],
    eat:['eat',3,6,8,60,['RESTAURANT','LUNCH ROOM','CAFE'],['#5a2119','#f3e2b4'],'#6a4632',null,.5],
    drugs:['drugs',3,4,4,130,['DRUGS','PHARMACY'],['#e9e0c8','#2b2118'],'#6f6353',2,.7],
    hardware:['hardware',4,4,3,120,['HARDWARE & STOVES','HARDWARE'],['#5b1f18','#f1e4c0'],'#7c3329',1,.6],
    drygoods:['cloth',1,2.4,2,200,['DRY GOODS & NOTIONS','DRY GOODS'],['#27364a','#efe6cf'],'#34475f',3,1],
    variety:['cloth',0,2,2,240,['5 - 10 - 15 CENT STORE','VARIETY STORE'],['#a02a22','#f5e7b8'],'#a8392f',null,.6],
    shoes:['shoes',1,4,6,90,['BOOTS & SHOES','SHOES'],['#2a2a2c','#e2c67c'],'#4a3a2e',null,.8],
    cobbler:['shoes',3,4,4,80,['SHOE REPAIRING'],['#d9cba4','#3a2a1c'],'#7a6448',null,.4],
    tailor:['wear',1,3.5,5,90,['TAILOR','MERCHANT TAILOR'],['#2f3b34','#e9ddb8'],'#4d5f52',null,.5],
    clothier:['wear',0,2.5,4,120,['MEN\'S FURNISHINGS','CLOTHIER & HATTER'],['#1f2b3d','#e6d3a0'],'#59483a',null,.8],
    cleaner:['wash',1,3,4,100,['CLEANERS & DYERS'],['#e7e3d3','#3d3f7a'],'#8f9ab0',null,.4],
    laundry:['wash',1,2.5,3,130,['FRENCH LAUNDRY','HAND LAUNDRY'],['#f0ede0','#a0312a'],'#b9b4a4',null,.3],
    millinery:['hats',.6,2.5,3,110,['MILLINERY'],['#e7d3cf','#6a2f4b'],'#a77f8b',null,.9],
    cloaks:['wear',0,1.5,3.5,140,['CLOAKS & SUITS'],['#4b2e4a','#f0dfc0'],'#6d5573',null,.9],
    jeweler:['jewel',.5,3,4,110,['WATCHES & JEWELRY','JEWELER & OPTICIAN'],['#16201f','#d9b45a'],'#2f3a3a','clock',.4],
    furniture:['furn',.6,2.5,3,150,['FURNITURE & CARPETS','NEW & SECOND HAND FURNITURE'],['#6b4a22','#f3e6c4'],'#8b6a3e','furn',.4],
    barber:['barber',4,6,6,75,['BARBER SHOP','BATHS & BARBER SHOP'],['#f3efe4','#1f3f77'],'#e6e2d6','barber',.3],
    billiards:['smoke',2,3,4,120,['BILLIARDS & SOFT DRINKS','BILLIARD PARLOR'],['#23402f','#ead9a0'],'#35543f',null,.3],
    cigars:['smoke',1.5,4,6,80,['CIGARS & TOBACCO','CIGARS - NEWS'],['#7a1f1b','#f2dc9a'],'#6b2f22','news',.5],
    books:['books',.4,2,3,150,['BOOKS & STATIONERY'],['#33402b','#ece2c0'],'#5a6a4a','news',.6],
    photo:['photo',.4,2.5,3,160,['PHOTOGRAPHS - PORTRAITS'],['#d8d2c2','#2c2a28'],'#5c5348',null,.2],
    music:['music',0,1.5,3,170,['PIANOS & PHONOGRAPHS'],['#1c1a1a','#e4c877'],'#4a2f22',null,.4],
    electric:['fixt',.5,3,4,100,['ELECTRICAL SUPPLIES','ELECTRIC FIXTURES - RADIO'],['#f0d98c','#24303c'],'#47637a',null,.4],
    plumber:['fixt',2,3,3,110,['PLUMBING & TINNING'],['#44525a','#eee8d6'],'#6d7b80','stove',.3],
    paint:['paint',.5,2,2.5,150,['PAINTS & WALL PAPER'],['#e6c65a','#26394f'],'#b5863a',null,.4],
    bicycles:['fixt',1,2.5,2.5,160,['BICYCLES & REPAIRS'],['#dfe0d6','#7a2a20'],'#5c7f6d','bikes',.3],
    garage:['garage',4,4.5,3,110,['GARAGE - REPAIRING','AUTO REPAIRING'],['#e9e2cc','#23262a'],'#8b8676','garage',0],
    tires:['tires',1,2.5,4,120,['TIRES & VULCANIZING','AUTO SUPPLIES'],['#f0c63c','#1d1d1f'],'#3e4650','garage',.2],
    harness:['shoes',1.5,1.2,.8,260,['HARNESS & SADDLERY'],['#4a2f1b','#ecd9a8'],'#7b5230','trunk',.4],
    feed:['feed',3,2,1,200,['HAY - GRAIN - FEED','FEED & SEEDS'],['#d8c48a','#3a2c18'],'#8d7a50','sacks',.1],
    florist:['flowers',.3,1.6,2.4,200,['FLORIST'],['#eef0e2','#3d6b3f'],'#6f9272','flowers',.8],
    office:['office',1.5,3,4,100,['REAL ESTATE & INSURANCE'],['#20302b','#e2c877'],'#39463f',null,.3],
    printer:['office',.7,1.5,2,190,['JOB PRINTING'],['#e4dfcf','#1f1f1f'],'#55504a',null,.2],
    undertaker:['office',.3,.9,1,330,['UNDERTAKING PARLORS'],['#2a2730','#cfc7b4'],'#4a4550',null,.2],
    theatre:['theatre',.5,1.3,1.8,380,['MOVING PICTURES'],['#7a1a1a','#ffe39a'],'#c8a24c',null,0]},
  // signs of shops known by name: [sign, trade, east, north, metres]; the nearest shop inside that circle and beside the line carries it
  NAMED:[["BERAN'S BOOT STORE",'shoes',-7770,62790,190]],
  // upper floors: [cell, side walls of the body (0 brick, 1 boards), colors for the paint]
  UP:[['u0',0],['u1',0],['u2',0],['u3',1,['#f1ead9','#d9c79a','#c4d0bf','#aebdc8','#d9b195','#b9a77f','#9fae94']],['u4',1,['#efe6d0','#cdb98f','#b7c4cc','#c98f77','#a9b9a2']],['u5',0,['#e6dcc4','#d8c6a2','#cfc9bd','#dcc0a4']],['u6',0]],
  AW:['#7d8f72','#a5583f','#6d7f91','#8a6d4a','#4f6a55','#7a3a34','#b59a4c','#5a6470'],
  key:s=>'sg_'+s,
  // ---- the painted sheet: 16 windows, one strip for each sign, seven upper floors
  cells(p){const{add,box,tone,boards,brick,stone,sash,glass,text,plaster,WHITE,J,gx,gy,css,ink}=p,T=WHITE;
    const disc=(x,y,r,c,ry=r,S=gx(1)-gx(0))=>{const a=ink();a.fillStyle=c;a.beginPath();a.ellipse(gx(x),gy(y),r*S,ry*S,0,0,6.3);a.fill()},line=(P,c,w)=>{const a=ink();a.strokeStyle=c;a.lineWidth=w*(gx(1)-gx(0));a.beginPath();P.forEach((q,i)=>i?a.lineTo(gx(q[0]),gy(q[1])):a.moveTo(gx(q[0]),gy(q[1])));a.stroke()},pick=L=>L[J(0,L.length)|0];
    const shelf=(l,r,y,c='#8a6f4a')=>{tone(l+.06,y-.05,r-l-.12,.05,c);tone(l+.06,y-.08,r-l-.12,.03,'rgba(0,0,0,.4)')};
    const row=(l,r,y,f,a=.2,b=.32)=>{for(let x=l+.14;x<r-.16;){const w=J(a,b);f(x+w/2,y,w*.86);x+=w}};
    // the paint of the front is grey here and takes its color from the shop
    const panel=(x,y,w,h)=>{box(x,y,w,h,[.78,.78,.78],.55,1);for(let i=0,n=Math.max(1,Math.round(w/.85));i<n;i++){box(x+.07+i*(w-.07)/n,y+.08,(w-.07)/n-.07,h-.16,[.97,.97,.97],.72,1);tone(x+.07+i*(w-.07)/n,y+h-.12,(w-.07)/n-.07,.04,'rgba(0,0,0,.3)')}};
    const door=(x,w,h)=>{box(x-w/2-.1,0,w+.2,h+.55,T,.72);glass(x-w/2,h+.06,w,.4,0);box(x-w/2,.02,w,h,[.8,.8,.8],.5,1);box(x-w/2+.12,.18,w-.24,.6,[.95,.95,.95],.62,1);glass(x-w/2+.13,.95,w-.26,h-1.12,.3);box(x+w/2-.1,.92,.05,.1,[.75,.6,.3],.8)};
    const front=(k,o,f)=>add('w_'+k,8,3.62,0,()=>{const dx=4+(o.off||0),dw=o.dw||1.05,sill=o.sill??.62;box(0,0,8,3.62,T,.6);for(const x of[0,7.66])box(x,0,.34,3.62,T.map(v=>v*.92),.85);
      for(const[l,r]of[[.42,dx-dw/2-.22],[dx+dw/2+.22,7.58]]){if(r-l<.5)continue;panel(l,.06,r-l,sill-.04);glass(l,sill+.08,r-l,2.62-sill-.08,0);f(l,r,sill+.1);if(r-l>2.4&&!o.wide)box((l+r)/2-.03,sill+.08,.06,2.54-sill,T,.7)}
      if(!o.bare)door(dx,dw,2.2);else o.bare(dx);box(0,2.62,8,.18,T,.8);if(o.sky!==0)for(let i=0;i<14;i++)glass(.45+i*7.16/14,2.86,7.16/14-.06,.6,0)});
    const can=(x,y,w)=>{const c=pick(['#a33a2c','#c9a23e','#3f6b4a','#d8d2c0','#35557a','#b5642f']),h=J(.16,.24);tone(x-w/2,y,w,h,c);tone(x-w/2,y+h*.35,w,h*.3,'rgba(245,238,215,.75)')};
    front('grocery',{},(l,r,y)=>{for(const v of[y,y+.62,y+1.2]){row(l,r,v,can,.14,.2);if(v>y)shelf(l,r,v)}const m=(l+r)/2;for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)can(m-.42+i*.12+j*.24,y+i*.2,.2)});
    front('meat',{sill:.5},(l,r,y)=>{tone(l,y,r-l,.34,'rgba(232,232,226,.85)');shelf(l,r,2.3,'#9aa3a5');for(let x=l+.25;x<r-.15;x+=J(.24,.34)){const h=J(.45,.95),c=pick(['#9c4a3c','#b5695a','#7d3a30','#d9b3a0']);line([[x,2.28],[x,2.2]],'#555',.015);disc(x,2.2-h/2,.09,c,h/2);disc(x,2.2-h*.3,.05,'rgba(240,220,205,.6)',h*.2)}row(l,r,y+.12,(x,v,w)=>disc(x,v,w/2,pick(['#a34638','#c07a68','#8c3a30']),.08))});
    front('bakery',{},(l,r,y)=>{for(const v of[y+.05,y+.6,y+1.15]){shelf(l,r,v,'#e6dcc4');row(l,r,v,(x,q,w)=>{const c=pick(['#b9793a','#8f5424','#d6a865','#efe2c6']);if(J(0,1)<.7)disc(x,q+.08,w/2,c,.1);else{tone(x-w*.4,q,w*.8,.16,'#f2e7d3');tone(x-w*.4,q+.12,w*.8,.05,c)}},.26,.4)}});
    front('candy',{},(l,r,y)=>{for(const v of[y,y+.6,y+1.15]){if(v>y)shelf(l,r,v,'#d8d4c8');row(l,r,v,(x,q,w)=>{const h=J(.24,.36);tone(x-w/2,q,w,h,'rgba(225,235,235,.55)');tone(x-w/2+.02,q,w-.04,h*J(.5,.85),pick(['#c94a5a','#e0a33c','#6f9a5a','#e9d9c0','#8a4a2a','#d77fa0']));tone(x-w/2,q+h,w,.04,'#c8c2b4')},.18,.26)}});
    front('eat',{off:-2.4},(l,r,y)=>{tone(l,y,r-l,.92,'rgba(228,220,200,.9)');for(let x=l;x<r;x+=.13)tone(x,y,.035,.92,'rgba(120,105,80,.28)');tone(l,y+.92,r-l,.035,'#c39a4a');if(r-l>3){text('MEALS',(l+r)/2,y+1.35,.36,'#e6cf8a');tone(l+.3,y+1.1,.42,.6,'#f0ead8');for(let i=0;i<5;i++)tone(l+.36,y+1.2+i*.09,.3,.02,'#555')}});
    front('drugs',{},(l,r,y)=>{row(l,r,y,(x,q,w)=>{const c=pick(['#6b4a2a','#e8e4d6','#3f6f7a','#7a9a6a','#b58a3a']);tone(x-w*.35,q,w*.7,J(.2,.42),c)},.12,.2);shelf(l,r,y+.75);row(l,r,y+.75,(x,q,w)=>{tone(x-w*.35,q,w*.7,J(.15,.3),pick(['#e8e4d6','#c9b27a','#8a3a30','#4a6a5a']))},.12,.2);for(const[x,c]of[[l+(r-l)*.27,'#2f8a5a'],[l+(r-l)*.73,'#b8322c']]){disc(x,y+1.42,.2,c,.24);disc(x-.06,y+1.5,.05,'rgba(255,255,255,.6)');tone(x-.05,y+1.62,.1,.2,c);line([[x,2.6],[x,y+1.8]],'#b9964a',.02)}});
    front('hardware',{},(l,r,y)=>{for(let x=l+.2;x<r-.1;x+=J(.2,.3)){const h=J(.7,1.3);line([[x,2.45],[x,2.45-h]],pick(['#b98f55','#8a6a40']),.035);tone(x-.09,2.4-h,.18,.2,pick(['#aab2b4','#5a6064','#8f3a2c']))}row(l,r,y,(x,q,w)=>{const h=J(.18,.34);tone(x-w/2,q,w,h,pick(['#8f979a','#5b6a72','#3a3d3f','#b9bfc0','#5d7fa0']));tone(x-w/2,q+h,w,.03,'#d5d8d6')},.22,.36)});
    front('cloth',{},(l,r,y)=>{for(let x=l+.12;x<r-.5;x+=J(.5,.62)){const c=pick(['#7c3b3f','#d9cfb4','#486283','#8c9a6b','#c98f58','#5b4a63','#c7a9a5','#3f5a56']);ink();for(let i=0;i<8;i++){tone(x+i*.055,y+.35,.055,1.35-i*.02,c);tone(x+i*.055,y+.35,.02,1.35,'rgba(0,0,0,'+(.08+.1*(i%2))+')')}}row(l,r,y,(x,q,w)=>tone(x-w/2,q,w,J(.16,.34),pick(['#c7a9a5','#e2d9c4','#6b7f94','#a05a4a','#8d8a5c'])),.24,.4)});
    front('shoes',{},(l,r,y)=>{for(const v of[y+.05,y+.55,y+1.05,y+1.5]){shelf(l,r,v,'#c9b88e');row(l,r,v,(x,q,w)=>{const c=pick(['#2a1c14','#5a3320','#1c1a1a','#8a5a34','#e6dfd0']);disc(x+w*.12,q+.05,w*.36,c,.05);tone(x-w*.4,q,w*.3,J(.12,.26),c)},.26,.34)}});
    front('wear',{},(l,r,y)=>{for(let x=l+.42;x<r-.25;x+=.82){const c=pick(['#2c3440','#4a4036','#5a5c60','#3b2f2a','#6b3a40','#8a7a5a']);line([[x,y],[x,y+.4]],'#5d4630',.04);const a=ink();a.fillStyle=c;a.beginPath();[[-.24,.4],[.24,.4],[.2,1],[.3,1.35],[.1,1.48],[-.1,1.48],[-.3,1.35],[-.2,1]].forEach((q,i)=>i?a.lineTo(gx(x+q[0]),gy(y+q[1])):a.moveTo(gx(x+q[0]),gy(y+q[1])));a.fill();tone(x-.05,y+1.05,.1,.4,'#ece6d6');tone(x-.015,y+1,.03,.4,pick(['#8a2a2a','#2a4a7a','#1c1c1c']))}});
    front('wash',{off:2.4},(l,r,y)=>{tone(l,y,r-l,.7,'rgba(236,232,220,.8)');tone(l,y+.7,r-l,.03,'#c39a4a');for(let i=0;i<3;i++){const x=l+.4+i*(r-l-.4)/3;if(x>r-.3)break;tone(x,1.75,.4,.02,'#777');tone(x+.02,1.2,.36,.55,pick(['#f0eee6','#d9dde2','#efe7d2']))}});
    front('hats',{},(l,r,y)=>{for(let x=l+.32;x<r-.2;x+=J(.46,.56)){const h=J(.45,1.35),c=pick(['#6a2f4b','#2f3f5a','#c9a35a','#e6d9c4','#7a8a5a','#b5605a']);line([[x,y],[x,y+h]],'#b9964a',.025);disc(x,y+h,.21,c,.05);disc(x,y+h+.07,.12,c,.11);tone(x-.12,y+h+.02,.24,.045,pick(['#2a2226','#e9dfc8','#a23a3a']));disc(x+.12,y+h+.08,.05,pick(['#d98aa0','#e8d070','#f0ece0']))}});
    front('jewel',{off:2.4,sill:.75},(l,r,y)=>{tone(l,y,r-l,.45,'rgba(40,30,60,.85)');for(let i=0;i<(r-l)*16;i++)disc(J(l+.1,r-.1),J(y+.06,y+.4),J(.012,.03),pick(['#f2d984','#eef2f4','#d9b45a']));shelf(l,r,y+.85,'#c9b88e');for(let x=l+.35;x<r-.2;x+=.62){disc(x,y+1.08,.17,'#6b4a2a');disc(x,y+1.08,.12,'#f1ecdc');line([[x,y+1.08],[x,y+1.16]],'#222',.014);line([[x,y+1.08],[x+.06,y+1.06]],'#222',.014)}});
    front('furn',{},(l,r,y)=>{const m=(l+r)/2;for(const x of[l+.55,r-.55]){const c=pick(['#6f4c30','#4a5a4a','#7a3a34']);tone(x-.28,y+.3,.56,.1,c);tone(x-.28,y+.3,.08,.75,c);for(const e of[-.26,.2])tone(x+e,y,.06,.32,'#3f2c1c')}line([[m,y],[m,y+1.1]],'#b9964a',.03);const a=ink();a.fillStyle='#d8b266';a.beginPath();[[-.26,1.05],[.26,1.05],[.12,1.4],[-.12,1.4]].forEach((q,i)=>i?a.lineTo(gx(m+q[0]),gy(y+q[1])):a.moveTo(gx(m+q[0]),gy(y+q[1])));a.fill()});
    front('barber',{off:2.2},(l,r,y)=>{tone(l,y,r-l,.8,'rgba(240,238,230,.92)');for(let x=l;x<r;x+=.16)tone(x,y,.03,.8,'rgba(90,90,110,.22)');tone(l,y+.8,r-l,.03,'#c39a4a');if(r-l>3){text('SHAVE',l+(r-l)*.28,y+1.2,.3,'#e9d79a');text('HAIR CUT',l+(r-l)*.7,y+1.2,.3,'#e9d79a')}});
    front('smoke',{},(l,r,y)=>{tone(l,y,r-l,.62,'rgba(34,66,48,.95)');tone(l,y+.62,r-l,.03,'#c39a4a');text('SMOKES',(l+r)/2,y+.3,.26,'#d9bd6a');row(l,r,y+.75,(x,q,w)=>{tone(x-w/2,q,w,.24,pick(['#a5713a','#8a2f24','#c9a35a','#e0d6bc']));tone(x-w/2+.03,q+.05,w-.06,.1,pick(['#f0e2b0','#3a5a3a','#b03a2a']))},.26,.34);shelf(l,r,y+.75)});
    front('books',{},(l,r,y)=>{for(const v of[y,y+.55,y+1.1]){if(v>y)shelf(l,r,v);row(l,r,v,(x,q,w)=>{const c=pick(['#7a2f2a','#2f4a6a','#c9b27a','#3f5a3f','#e6dfcb','#8a6a3a']);tone(x-w/2,q,w,J(.26,.4),c);tone(x-w/2,q+.18,w,.03,'rgba(240,225,170,.7)')},.05,.24)}});
    front('photo',{off:-2.4},(l,r,y)=>{for(let x=l+.16;x<r-.4;x+=.62)for(const v of[y+.12,y+.95]){const w=.44,h=.62;tone(x,v,w,h,pick(['#8a6a3a','#3a2c20','#b9964a']));tone(x+.05,v+.05,w-.1,h-.1,'#d9d0ba');disc(x+w/2,v+.36,.075,'#8f7f68',.095);disc(x+w/2,v+.16,.13,pick(['#4a4238','#6b6254','#2f2a24']),.11)}});
    front('music',{},(l,r,y)=>{const m=(l+r)/2;tone(m-.62,y,1.24,.95,'#4a2a18');tone(m-.62,y+.5,1.24,.09,'#efe9da');for(let i=0;i<14;i++)tone(m-.58+i*.085,y+.53,.03,.06,'#1c1a1a');tone(m-.56,y+.66,1.12,.22,'#6b4024');const x=l+.5;tone(x-.2,y+.95,.4,.2,'#5a3320');line([[x,y+1.15],[x+.05,y+1.3]],'#c9a35a',.05);disc(x+.1,y+1.45,.24,'#c9a35a',.2);disc(x+.13,y+1.45,.13,'#5a4020',.11)});
    front('fixt',{},(l,r,y)=>{for(let x=l+.3;x<r-.15;x+=J(.4,.55)){const h=J(.2,.6);line([[x,2.6],[x,2.6-h]],'#b9964a',.02);disc(x,2.52-h,.12,pick(['#f4e6b0','#e9efe6','#d9a35a']),.1)}row(l,r,y,(x,q,w)=>{const h=J(.2,.55);tone(x-w/2,q,w,h,pick(['#3a3d3f','#8f979a','#6b4a2a','#e6e2d6','#a5583f']));disc(x,q+h*.6,w*.2,'rgba(240,235,215,.7)')},.3,.46)});
    front('paint',{},(l,r,y)=>{for(let x=l+.12;x<r-.3;x+=.42){tone(x,y+.75,.36,1.05,pick(['#c9d0b8','#e2cfae','#b9c6d0','#d9b9a8','#e6e0cc']));for(let i=0;i<9;i++)disc(x+.09+(i%2)*.18,y+.85+i*.105,.03,pick(['#8a4a4a','#5a7a5a','#6a6a8a']))}for(let i=0;i<3;i++)row(l+i*.1,r-i*.1,y+i*.2,(x,q,w)=>{tone(x-w/2,q,w,.17,'#d9d6cc');tone(x-w/2,q+.04,w,.09,pick(['#b5322a','#2f6a4a','#e0b03a','#2f4f8a','#e8e4d8']))},.18,.2)});
    front('tires',{},(l,r,y)=>{for(let x=l+.42;x<r-.3;x+=.72)for(const v of[y+.36,y+1.12]){disc(x,v,.34,'#1d1d1f');disc(x,v,.23,'#8b8f8c');disc(x,v,.2,'#23282a')}text('GOODS & SERVICE',(l+r)/2,2.4,.16,'#f0d98c')});
    front('flowers',{sill:.45},(l,r,y)=>{for(const v of[y,y+.7])for(let x=l+.22;x<r-.1;x+=J(.24,.34)){const c=pick(['#d9516a','#f0c84a','#f3efe6','#b56ac0','#e88a4a']);tone(x-.08,v,.16,.18,'#a5583f');for(let i=0;i<9;i++)disc(x+J(-.14,.14),v+J(.2,.5),.05,'#4f7a43');for(let i=0;i<8;i++)disc(x+J(-.14,.14),v+J(.28,.56),.04,c)}});
    front('office',{off:-2.4},(l,r,y)=>{tone(l,y,r-l,.75,'rgba(120,96,60,.85)');tone(l,y+.75,r-l,.04,'#c39a4a');for(const x of[l,r-.45])for(let i=0;i<5;i++)tone(x+i*.09,y+.79,.09,1.2,`rgba(214,203,176,${.5+.25*(i%2)})`);if(r-l>3)text('OFFICE',(l+r)/2,y+1.25,.32,'#e2c877')});
    front('feed',{dw:3,sky:0,bare:x=>{box(x-1.5,0,3,2.6,[.1,.09,.08],.3);for(let i=0;i<9;i++)disc(x-1.2+(i%5)*.6,.2+(i/5|0)*.32,.33,pick(['#b9a06a','#c9b27c','#a88f5c']),.18);for(const e of[-1,1])box(x+e*1.62-.12,0,.24,2.7,[.8,.8,.8],.7,1)}},(l,r,y)=>{row(l,r,y,(x,q,w)=>{tone(x-w/2,q,w,J(.3,.7),pick(['#b9a06a','#c9b98c','#8f7a4a']))},.35,.5)});
    front('garage',{dw:3.6,off:1.4,sky:0,bare:x=>{box(x-1.8,0,3.6,2.62,[.09,.09,.1],.3);const c=pick(['#1f2226','#2f3b46']);tone(x-.85,.3,1.7,.6,c);tone(x-.7,.9,1.4,.75,c);tone(x-.58,1.05,1.16,.5,'#6f7f86');for(const e of[-.78,.62]){tone(x+e,.03,.17,.6,'#101010')}for(const e of[-.6,.6])disc(x+e,.72,.12,'#d9d6c4');tone(x-.32,.34,.64,.5,'#8f979a')}},(l,r,y)=>{for(let x=l+.4;x<r-.3;x+=.7){disc(x,y+.36,.32,'#1d1d1f');disc(x,y+.36,.21,'#5a6064')}row(l,r,y+.9,can,.16,.22);shelf(l,r,y+.9)});
    front('theatre',{dw:3.4,sky:0,bare:x=>{box(x-1.7,0,3.4,2.62,[.22,.1,.09],.35);for(const e of[-1.15,1.15]){box(x+e-.42,.05,.84,2.25,[.55,.16,.13],.6);glass(x+e-.3,.8,.6,1.3,0)}box(x-.55,0,1.1,2.3,[.85,.7,.38],.8);glass(x-.4,1,.8,.95,0);tone(x-.12,1.02,.24,.4,'#c99a78');text('10¢',x,2.12,.22,'#7a1a1a')}},(l,r,y)=>{box(l+.15,.55,r-l-.3,1.95,[.7,.55,.25],.75);tone(l+.25,.65,r-l-.5,1.75,pick(['#d9c49a','#c98f58']));const m=(l+r)/2;disc(m,1.75,.3,'#c99a78',.36);tone(m-.42,.85,.84,.55,pick(['#6a2f3f','#2f4a5a']));text('TODAY',m,2.25,.2,'#7a1a1a')});
    // signs, painted a little narrow and stretched to the full front
    for(const k in this.T)for(const s of this.T[k][5].concat(this.NAMED.filter(q=>q[1]===k).map(q=>q[0])))add(this.key(s),6,.74,0,()=>{const[b,f]=this.T[k][6];box(-.2,0,6.4,.74,b,.7);box(-.2,0,6.4,.06,T,.95);box(-.2,.68,6.4,.06,T,.95);const a=ink();a.save();a.translate(gx(3),0);a.scale(.75,1);a.translate(-gx(3),0);text(s,3,.36,.46,f,undefined,7.1);a.restore()});
    // upper floors, from the sign to the top
    const top=(k,wall,o={})=>add(k,8,3.36,0,()=>{wall(0,0,8,3.36);const c=o.trim||T,n=o.n||3;if(!o.win)for(let i=0;i<n;i++)sash(8*(i+.5)/n,.62,o.w||.95,1.55,{c,nx:o.nx||1,tint:0});else o.win(c);
      box(0,2.58,8,.1,c,.8);if(o.dent!==0)for(let x=.1;x<8;x+=.34)box(x,2.68,.17,.14,c.map(v=>v*.9),.9);box(0,2.84,8,.22,c,.75);box(0,3.06,8,.3,c.map(v=>v*.95),.95)});
    const wood=(x,y,w,h)=>boards(x-.2,y,w+.4,h,.16,null);
    top('u0',brick,{n:4});top('u1',(x,y,w,h)=>brick(x,y,w,h,[.7,.55,.38]),{n:3,nx:2,trim:[.6,.5,.38]});
    top('u2',(x,y,w,h)=>brick(x,y,w,h,[.46,.22,.17]),{win:c=>{for(const x of[1.5,2.55,5.45,6.5])sash(x,.62,.85,1.6,{c,nx:1});box(3.5,1,1,.75,c.map(v=>v*.9),.8);text('1908',4,1.38,.32,'#5a4632')}});
    top('u3',wood,{n:4,nx:2});top('u4',(x,y,w,h)=>boards(x-.2,y,w+.4,h,.2,null),{dent:0,win:c=>{for(const x of[2,6])sash(x,.62,1.1,1.55,{c,nx:3});box(3.1,.75,1.8,1.35,c,.7);text('ROOMS',4,1.42,.4,'#3a2c22')}});
    top('u5',(x,y,w,h)=>{box(x,y,w,h,[.92,.92,.92],.5,1);for(let i=0;i<w*h*10;i++)tone(J(x,x+w),J(y,y+h),J(.05,.6),J(.03,.4),J(0,1)<.5?'rgba(110,90,60,.05)':'rgba(255,250,235,.06)')},{n:3,w:1.15,nx:2});
    top('u6',brick,{dent:0,win:c=>{for(const x of[1.45,4,6.55]){box(x-1,.5,2,1.75,c,.7);for(const e of[-.47,.47])sash(x+e,.62,.78,1.5,{c,nx:1,t:.05,hood:0})}}});
    add('base',8,1.55,-1.5,()=>stone(0,-1.5,8,1.55));
    // a brick side wall without painted lettering
    add('sp',14,9.2,-1.5,()=>{stone(0,-1.5,14,1.6);brick(0,0,14,7.8);for(const x of[2.6,7,11.4])sash(x,4.95,.9,1.7,{nx:1});sash(11.4,1.5,.9,1.6,{nx:1})})},
  // ---- who gets which lot. Every shop chooses in turn, in an order that depends only on where it stands. Neighboring landscapes overlap, and their
  // lots can lie a meter or two apart, so shops once given out are remembered: a street does not change its shops while the train rides through
  given:new Map(),
  assign(w,S){if(w.lotRow&&S!==w.lotRow)S=[...S,...w.lotRow];const dx=w.d.dx||0,dz=w.d.dz||0,N=Object.keys(this.T),G=new Map(),gk=(x,z)=>Math.floor(x/60)*65536+Math.floor(z/60);
    for(const h of S){h.gx=Math.round((h.x+dx)/2);h.gz=Math.round((h.z+dz)/2);const k=gk(h.x,h.z);if(!G.has(k))G.set(k,[]);G.get(k).push(h)}
    const by=(h,r,f)=>{const a=Math.floor(h.x/60),b=Math.floor(h.z/60),n=Math.ceil(r/60);for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++)for(const q of G.get(i*65536+j)||[])if(q!==h){const d=Math.hypot(q.x-h.x,q.z-h.z);if(d<r)f(q,d)}};
    const give=(h,t,s)=>{h.t=t;const e=this.T[t],L=e[5],c={};by(h,260,q=>{if(q.t===t)c[q.sign]=1});const o=hash(h.gx+5,h.gz)*L.length|0;h.sign=s||L.map((_,i)=>L[(o+i)%L.length]).find(n=>!c[n])||L[o];
      const u=hash(h.gx,h.gz+9),near={};by(h,13,q=>{if(q.up!=null)near[q.up]=1});let i=u*this.UP.length|0;for(let k=0;k<this.UP.length&&near[i];k++)i=(i+1)%this.UP.length;h.up=i;const U=this.UP[i],P=U[2];h.c=P?hex(P[hash(h.gx+3,h.gz+1)*P.length|0]):[1,1,1];h.v=U[1]?10:/^(grocery|drygoods|hardware)$/.test(t)?7:hash(h.gx,h.gz+4)<.4?8:9;h.aw=hash(h.gx+7,h.gz+2)<e[9]?1+(hash(h.gx+1,h.gz+8)*this.AW.length*2|0):0};
    for(const[s,t,X,Z,r]of this.NAMED){let b=null,m=r;for(const h of S){const d=Math.hypot(h.x+dx-X,h.z+dz-Z);if(d<m&&w.away(h.x,h.z)<45){m=d;b=h}}if(b)give(b,t,s)}
    const K=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8),M=this.given,al=(x,z,ry)=>{let b=null,m=4;const i=Math.floor(x/8),j=Math.floor(z/8);for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)for(const q of M.get(a*65536+c)||[]){const d=Math.hypot(q.X-x,q.Z-z);if(d<m&&Math.cos(q.ry-ry)>.8&&!q.used){m=d;b=q}}return b},U=[];
    for(const h of S){if(h.t)continue;const q=al(h.x+dx,h.z+dz,h.ry);if(q){q.used=1;U.push(q);for(const k of['t','sign','up','c','v','aw'])h[k]=q[k]}}for(const q of U)q.used=0;
    for(const h of[...S].sort((a,b)=>hash(a.gx,a.gz+77)-hash(b.gx,b.gz+77)||a.gx-b.gx||a.gz-b.gz)){if(h.t)continue;let n=0;by(h,150,()=>n++);const c=h.size||(n<9?1:n<45?2:3),D={},W={};by(h,400,(q,d)=>{if(q.t){D[q.t]=Math.min(D[q.t]??1e9,d);const k=this.T[q.t][0];W[k]=Math.min(W[k]??1e9,d)}});
      // first those that keep their distance and show another window than their neighbors; in a pinch, the one whose like is farthest off
      let P=N.filter(t=>this.T[t][c]>0&&!(D[t]<this.T[t][4]*(c>2?.8:1))&&!(W[this.T[t][0]]<20));let t=null;if(P.length){let u=hash(h.gx+11,h.gz+3)*P.reduce((a,t)=>a+this.T[t][c],0);t=P.find(t=>(u-=this.T[t][c])<=0)||P[0]}else t=N.filter(t=>this.T[t][c]>0&&!/theatre|undertaker/.test(t)).sort((a,b)=>(D[b]??1e9)-(D[a]??1e9))[0];give(h,t)}
    for(const h of S){const x=h.x+dx,z=h.z+dz,k=K(x,z);if(al(x,z,h.ry))continue;if(!M.has(k))M.set(k,[]);M.get(k).push({X:x,Z:z,ry:h.ry,t:h.t,sign:h.sign,up:h.up,c:h.c,v:h.v,aw:h.aw})}},
  // ---- the front of one shop, in four pieces that meet edge to edge
  quad(f,q,y0,y1,c){const W=q.w,e=.004,a=[(q.x+W-e)*q.S/q.W,(q.x+e)*q.S/q.W],b=[(q.top+q.h-e)*q.S/q.H,(q.top+e)*q.S/q.H];f.quad([[-4,y0,7],[4,y0,7],[4,y1,7],[-4,y1,7]],[[a[0],b[0]],[a[1],b[0]],[a[1],b[1]],[a[0],b[1]]],[0,0,1],c)},
  face(f,Q,h){const e=this.T[h.t];this.quad(f,Q.base,-1.5,0,[1,1,1]);this.quad(f,Q['w_'+e[0]],0,3.62,hex(e[7]));this.quad(f,Q[this.key(h.sign)],3.62,4.34,[1,1,1]);this.quad(f,Q['u'+h.up],4.34,7.7,h.c)},
  // awning, and what hangs over the sidewalk
  trim(g,h){const t=h.t,k=h.aw;if(k){const c=hex(this.AW[(k-1)>>1]),st=(k-1)&1,n=st?16:4,w=7.6/n;for(let i=0;i<n;i++){const x=-3.8+i*w,co=st&&i%2?[.88,.84,.72]:c;g.face([[x,3.5,7.06],[x+w,3.5,7.06],[x+w,2.75,8.8],[x,2.75,8.8]],co,[0,1,.4]);g.face([[x,2.75,8.8],[x+w,2.75,8.8],[x+w,2.5,8.81],[x,2.5,8.81]],co,[0,0,1])}}
    const ir=hex('#2b2d2f'),gd=hex('#c79a45'),hang=(x,y)=>g.box(.05,.05,1.2,x,y,7.6,ir);
    if(t==='barber'){const x=-1.3;g.box(.1,.1,.34,x,2.42,7.16,ir).box(.1,.1,.34,x,.75,7.16,ir);for(let i=0;i<12;i++)g.cyl(.085,.085,.125,x,.86+i*.125,7.3,'y',[[.93,.92,.88],hex('#b3322c'),[.93,.92,.88],hex('#2c4a86')][i%4],8,false);g.cyl(.11,.11,.08,x,.8,7.3,'y',gd,8).cyl(.11,.11,.08,x,2.38,7.3,'y',gd,8).blob(.1,1,x,2.5,7.3,[.95,.93,.86],[.95,.93,.86])}
    if(t==='jeweler'&&!k){hang(2.9,4.9);g.cyl(.42,.42,.16,2.9,4.4,7.9,'x',gd,16).cyl(.35,.35,.18,2.9,4.4,7.9,'x',[.95,.93,.86],16).box(.2,.26,.03,2.9,4.5,7.9,ir).box(.2,.03,.2,2.9,4.4,7.99,ir)}
    if(t==='cobbler'){hang(2.9,4.95);const c=hex('#6b3f24');g.box(.12,.72,.3,2.9,4.5,7.76,c).box(.12,.24,.66,2.9,4.2,7.96,c).box(.14,.06,.7,2.9,4.06,7.96,ir)}
    if(t==='theatre'){g.box(7,.34,2.5,0,3.3,8.25,hex('#7a1a1a')).box(7.1,.08,2.6,0,3.5,8.25,gd);for(let i=0;i<13;i++)g.blob(.06,1,-3.36+i*.56,3.1,9.44,[1,.93,.7],[1,.93,.7]);for(const e of[-1,1])g.box(.04,1.6,.04,e*3,4.2,8.2,ir)}
    if(t==='undertaker'||t==='office'&&!k)for(const e of[-1,1])g.box(.3,3.6,.22,e*3.83,1.8,7.12,[.86,.83,.74])}
};
// ---- the body of a shop: side walls, roof and cornice are shared by many; the far-off picture shows a sample front
World.prototype.shopKinds=function(){const Q=this.skin.cells,H=7.7;return[['grocery',0,1],['hardware',1,3],['drugs',5,2],['shoes',3,0]].map(([t,up,aw],v)=>{const f=new Skin(),r=new Skin(),g=new Geo(),n=new Skin(),m=new Geo(),sd=v===3?Q.sw:v?Q.sp:Q.sb,tr=v===1?hex('#7a3b2a'):[.88,.85,.76];
  for(const k of[f,n]){for(const e of[-1,1])k.wall(sd,e*4,0,e*Math.PI/2,14);k.wall(sd,0,-7,Math.PI,8)}SHOPS.face(f,Q,{t,sign:SHOPS.T[t][5][0],up,c:v===2?hex('#e6dcc4'):[1,1,1]});r.quad([[-4,H-.6,-7],[4,H-.6,-7],[4,H-.4,7],[-4,H-.4,7]],[[0,0],[3,0],[3,5],[0,5]],[0,1,0],[.38,.36,.34]);
  for(const k of[g,m])k.box(8,.3,.6,0,H-.1,7.15,tr).box(8,.2,.4,0,H-.38,7.1,tr).box(8,.16,.3,0,4.4,7.08,tr);SHOPS.trim(g,{t:'',aw});const K=[f,r,g];K.near=[n,r,m];return K})};
// ---- close by, each shop has its own front. All fronts of a block are one mesh, and so are all awnings
{const ho=Town.prototype.houses;Town.prototype.houses=SL.fn(function(){ho.call(this);const w=this.w,Q=w.skin.cells,M=new Map(),z_=w.part.loop?380:260;if(!this.shops?.length)return;const n={};
  for(const h of this.shops){if(!h.t||MEM.lite&&w.away(h.x,h.z)>430)continue;const k=(h.x/z_|0)+','+(h.z/z_|0);let C=M.get(k);if(!C)M.set(k,C={x:((h.x/z_|0)+.5)*z_,z:((h.z/z_|0)+.5)*z_,f:new Skin(),g:new Geo()});C.f.at(h.x,h.y,h.z,0,h.ry,0);C.g.at(h.x,h.y,h.z,0,h.ry,0);SHOPS.face(C.f,Q,h);SHOPS.trim(C.g,h);n[h.t]=(n[h.t]||0)+1}
  for(const C of M.values())for(const[g,m,s]of[[C.f.home(),this.wallMats[0],'shopfronts'],[C.g.home(),this.wallMats[2],'awnings']]){if(!g.p.length)continue;const e=g.mesh(s,w.sc,m);e.isPickable=false;e.receiveShadows=true;e.freezeWorldMatrix();this.cellOf(e,C.x,C.z,0);this.groups[this.groups.length-1].far=()=>w.cards.near.house+(w.part.loop?340:255)}
  this.shopStat=n},function*(){(yield*SL.f(ho,this,[]));const w=this.w,Q=w.skin.cells,M=new Map(),z_=w.part.loop?380:260;if(!this.shops?.length)return;const n={};
  for(const h of this.shops){if(SL.due())yield;{if(!h.t||MEM.lite&&w.away(h.x,h.z)>430)continue;const k=(h.x/z_|0)+','+(h.z/z_|0);let C=M.get(k);if(!C)M.set(k,C={x:((h.x/z_|0)+.5)*z_,z:((h.z/z_|0)+.5)*z_,f:new Skin(),g:new Geo()});C.f.at(h.x,h.y,h.z,0,h.ry,0);C.g.at(h.x,h.y,h.z,0,h.ry,0);SHOPS.face(C.f,Q,h);SHOPS.trim(C.g,h);n[h.t]=(n[h.t]||0)+1}}
  for(const C of M.values()){if(SL.due())yield;for(const[g,m,s]of[[C.f.home(),this.wallMats[0],'shopfronts'],[C.g.home(),this.wallMats[2],'awnings']]){if(SL.due())yield;{if(!g.p.length)continue;const e=g.mesh(s,w.sc,m);e.isPickable=false;e.receiveShadows=true;e.freezeWorldMatrix();if(SL.due())yield;this.cellOf(e,C.x,C.z,0);this.groups[this.groups.length-1].far=()=>w.cards.near.house+(w.part.loop?340:255)}}}
  this.shopStat=n})}
// ---- at the door
{const mo=TRADE.models;TRADE.models=function(){const k=mo.call(this),G=()=>new Geo(),ir=hex('#26282a'),dk=hex('#5d4630'),wd=hex('#a3855c'),rb=hex('#1f1f21'),red=hex('#a5322a'),wh=[.93,.91,.85],br=hex('#c79a45');
  const tire=(g,x,y,z,ax)=>{const P=(a,r,t)=>ax==='y'?[x+Math.cos(a)*r,y+t,z+Math.sin(a)*r]:[x+Math.cos(a)*r,y+Math.sin(a)*r,z+t],n=12;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,m=(a+b)/2,o=ax==='y'?[Math.cos(m),0,Math.sin(m)]:[Math.cos(m),Math.sin(m),0],u=ax==='y'?[0,1,0]:[0,0,1];g.face([P(a,.36,-.05),P(b,.36,-.05),P(b,.36,.05),P(a,.36,.05)],rb,o);for(const e of[-1,1])g.face([P(a,.36,e*.05),P(b,.36,e*.05),P(b,.25,e*.05),P(a,.25,e*.05)],rb.map(v=>v*1.5),u.map(v=>v*e))}};
  {const g=G();for(let i=0;i<5;i++)tire(g,(i%2)*.03,.055+i*.105,0,'y');g.at(.62,0,-.1,-.16,0,0);tire(g,0,.37,0,'z');k.tires=g.home()}
  // a curbside gasoline pump of the kind cranked by hand
  {const g=G();g.box(.55,.12,.45,0,.06,0,[.6,.59,.55]).box(.44,1.35,.34,0,.78,0,red).box(.5,.08,.4,0,1.48,0,red.map(v=>v*.8)).cyl(.17,.17,.05,0,1.05,.19,'z',wh,16).cyl(.04,.04,.4,0,1.7,0,'y',br,8).blob(.17,1,0,1.98,0,[.96,.94,.86],[.99,.97,.9]);g.box(.05,.05,.3,.27,.95,.02,ir).cyl(.025,.025,.9,-.27,.85,.08,'y',ir,6).box(.05,.2,.05,-.27,1.33,.08,br);k.pump=g}
  {const g=G(),c=hex('#8a5f3a');for(const[x,s]of[[-.45,1],[.35,-1]]){g.box(.42,.04,.42,x,.45,0,c);for(const a of[-.18,.18])for(const b of[-.18,.18])g.box(.035,.45,.035,x+a,.22,b,c);for(const a of[-.18,.18])g.box(.035,.55,.035,x+a,.72,-.19,c);for(const y of[.62,.78,.94])g.box(.4,.06,.02,x,y,-.19,c)}k.chairs=g}
  {const g=G();g.box(.72,.62,.56,0,.55,0,ir).box(.8,.05,.64,0,.88,0,ir.map(v=>v*1.6)).box(.34,.26,.02,-.14,.55,.29,hex('#8f979a')).box(.16,.2,.02,.22,.62,.29,hex('#8f979a')).cyl(.08,.08,.8,.18,1.3,-.16,'y',ir,10);for(const x of[-.3,.3])for(const z of[-.2,.2])g.box(.05,.26,.05,x,.13,z,hex('#8f979a'));for(const x of[-.18,.14])g.cyl(.1,.1,.02,x,.915,.08,'y',[.2,.2,.21],10);k.stove=g}
  {const g=G(),R=rng(31),C=['#d9516a','#f0c84a','#f3efe6','#b56ac0','#e88a4a'].map(hex);g.box(1.5,.05,.34,0,.3,.14,dk).box(1.5,.05,.34,0,.62,-.16,dk);for(const x of[-.7,.7])g.box(.05,.62,.3,x,.31,-.16,dk).box(.05,.3,.3,x,.15,.14,dk);for(let i=0;i<8;i++){const x=-.56+(i%4)*.37,q=i>3,y=q?.65:.33,z=q?-.16:.14;g.cyl(.08,.11,.2,x,y+.1,z,'y',hex('#8f979a'),8);g.blob(.14,.8,x,y+.3,z,hex('#4a6f3f'),hex('#5f8a4c'));for(let j=0;j<7;j++){const a=j*.9,c=C[(i*3+(j>5))%5];TRADE.bead(g,x+Math.cos(a)*.1,y+.38+R()*.06,z+Math.sin(a)*.09,.042,c)}}k.flowers=g}
  {const g=G();g.box(.62,.9,.04,0,.5,.12,dk).box(.54,.74,.02,0,.54,.145,[.13,.14,.13]).box(.62,.9,.04,0,.5,-.12,dk);for(let i=0;i<4;i++)g.box(.4-(i%2)*.1,.03,.004,-.02,.8-i*.13,.158,wh);k.board=g}
  return k};
 Object.assign(TRADE.caps,{tires:60,pump:40,chairs:50,stove:40,flowers:40,board:80});
 const co=Folk.prototype.counter;Folk.prototype.counter=function(kind,at,y,ry,z0,half,r,rich){if(typeof kind==='number')return co.call(this,kind,at,y,ry,z0,half,r,rich);const e=r()<.5?-1:1,put=(n,u,o,a=0)=>{const p=at(u,z0+o);this.still(n,p[0],y(p),p[1],ry+a)};
   if(kind==='barber'){if(r()<.7)put('bench',1.9,.34)}else if(kind==='news'){put('news',e*1.5,.24);if(r()<.4)put('bench',-e*2.2,.34)}else if(kind==='meat'){if(r()<.5)put('board',e*1.3,.5)}
   else if(kind==='crates'){put('boxes',e*2,.42);put('barrel',-e*1.9,.4)}else if(kind==='cans'){put('cans',e*2.1,.42);if(r()<.6)put('eggs',-e*2.1,.4)}else if(kind==='furn'){put('chairs',e*1.9,.45);if(r()<.7)put('rock',-e*1.6,.5);if(r()<.4)put('rock',-e*2.6,.5)}
   else if(kind==='stove'){put('stove',e*1.7,.45);if(r()<.6)put('tubs',-e*1.8,.42)}else if(kind==='bikes'){for(const u of[1.4,2.1,2.8])if(r()<.75)put('bike',e*u,.75,.25)}
   else if(kind==='garage'){put('tires',2.9,.42);if(r()<.7)put('pump',1.5,.5)}else if(kind==='trunk'){put('trunk',e*1.7,.36);if(r()<.6)put('bags',-e*1.9,.4)}
   else if(kind==='sacks'){put('sacks',-2.9,.42);put('sacks',2.9,.42);if(r()<.5)put('barrow',-2.2,.8,.3)}else if(kind==='flowers'){put('flowers',e*1.8,.36);if(r()<.6)put('flowers',-e*1.8,.36)}
   else if(r()<.3)put('board',e*1.35,.5);if(r()<.05)put('bike',-e*(half+.3),1.55,Math.PI/2)}}
