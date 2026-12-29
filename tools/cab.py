p='ride/train.js';s=open(p).read()
a="box(1.6,1.2,2.6,0,1.9,-2.3,k);     // frame";assert a in s
s=s.replace(a,"box(1.6,1.42,1.78,0,2.01,-1.89,k);     // frame")
i=s.index("    g.cyl(.62,.62,.12,0,2.66,F-.5");j=s.index("    for(const z of[4.7,3.2])",i)
s=s[:i]+"    this.cabFit(g,F,B,k);\n"+s[j:]
m="  drivers(k){"
new='''  // Everything the crew can touch, all of it bolted to the back of the boiler or to the floor
  cabFit(g,F,B,k){const H=F-.25,iron=hex('#3b4043'),dk=hex('#1b1e20'),brass=hex('#d0a04c'),cop=hex('#b06a3c'),steel=hex('#a4a9ab'),wood=hex('#8a5a34'),paint=hex('#4d6657'),pale=hex('#fffdf2'),cz=(F+B)/2,l=F-B;
    g.cyl(.86,.86,.6,0,2.72,H+.3,'z',iron,40).cyl(.885,.885,.06,0,2.72,H+.05,'z',dk,40).box(1.6,1.12,.05,0,2.16,H+.01,iron); // boiler runs into the cab and ends in a flat plate
    for(let i=0;i<=22;i++){const a=-.12+i/22*3.38;g.cyl(.013,.02,.02,Math.cos(a)*.81,2.72+Math.sin(a)*.81,H-.008,'z',steel,6)}
    for(const x of[-.76,.76])for(let y=1.75;y<2.6;y+=.11)g.cyl(.013,.02,.02,x,y,H-.022,'z',steel,6);
    // fire door: ring, two leaves with a line of firelight between them, hinges and a latch
    const fy=2.2,D=H-.04;g.cyl(.3,.3,.05,0,fy,D,'z',dk,28).cyl(.255,.255,.03,0,fy,D-.035,'z',[1,.45,.12],28);
    for(const e of[-1,1]){const P=[];for(let i=0;i<=12;i++){const a=-Math.PI/2+i/12*Math.PI;P.push([e*(.014+Math.cos(a)*.228),fy+Math.sin(a)*.236,D-.055])}g.face(P,iron,[0,0,-1]);for(const y of[-.11,.11])g.box(.3,.035,.02,e*.2,fy+y,D-.063,dk).cyl(.022,.022,.08,e*.345,fy+y,D-.03,'y',steel,8);g.box(.02,.16,.03,e*.05,fy,D-.075,steel)}
    g.box(.8,.04,.22,0,fy-.36,H-.12,dk);
    // gauges on a brass turret, each with its own pipe
    g.cyl(.035,.035,.62,0,3.47,H-.05,'x',brass,12);for(const x of[-.2,0,.2])g.cyl(.03,.03,.04,x,3.47,H-.1,'z',hex('#8c2f28'),10).cyl(.01,.01,.06,x,3.47,H-.07,'z',brass,6);
    for(const[x,y,r,q]of[[-.33,3.2,.135,.7],[.33,3.2,.135,-.5],[0,3.12,.105,1.6]]){g.cyl(.011,.011,3.47-y,x*.85,(3.47+y)/2,H-.03,'y',cop,6).cyl(r,r,.09,x,y,H-.045,'z',brass,28).cyl(r*.86,r*.86,.01,x,y,H-.092,'z',pale,28);
      for(let i=0;i<=10;i++){const a=-2.3+i*.46;g.at(x+Math.sin(a)*r*.72,y+Math.cos(a)*r*.72,H-.099,0,0,-a).box(i%5?.004:.008,r*.16,.003,0,0,0,dk).home()}
      g.at(x,y,H-.103,0,0,q).box(.009,r*.66,.004,0,r*.22,0,hex('#a3261d')).home().cyl(.013,.013,.012,x,y,H-.104,'z',dk,10)}
    // water glass and try cocks
    for(const e of[-1,1]){const x=e*.6;g.cyl(.014,.014,.3,x,2.86,H-.07,'y',e<0?hex('#cfe3e2'):hex('#d9ecec'),8);for(const y of[2.7,3.02])g.box(.045,.05,.09,x,y,H-.045,brass)}
    for(let i=0;i<3;i++)g.cyl(.016,.016,.08,.45,2.66+i*.09,H-.04,'z',brass,8).box(.055,.012,.012,.45,2.66+i*.09,H-.085,brass);
    // throttle: a long lever pivoted on the boiler, reaching across to the driver
    g.cyl(.05,.05,.12,.0,2.86,H-.06,'z',brass,14).at(0,2.86,H-.13,0,0,.05).box(.68,.04,.022,.33,0,0,steel).cyl(.024,.024,.17,.72,0,0,'x',wood,10).home();
    // reversing lever on its notched quadrant, and the brake stand
    const jx=1.16;g.box(.1,.08,.5,jx,1.69,H-.14,dk);for(let i=0;i<9;i++){const a=-.42+i*.105;g.at(jx+.035,1.7+Math.cos(a)*.62,H-.14+Math.sin(a)*.62,a,0,0).box(.018,.05,.07,0,0,0,steel).home()}
    g.at(jx,1.7,H-.14,.2,0,0).box(.03,.98,.05,0,.49,0,steel).cyl(.024,.024,.15,0,1.03,0,'y',wood,10).box(.012,.16,.02,0,.93,-.05,steel).home();
    g.cyl(.024,.024,.95,.92,2.1,H-.05,'y',cop,10).cyl(.06,.06,.1,.92,2.61,H-.05,'y',brass,16).cyl(.075,.075,.02,.92,1.66,H-.05,'y',dk,14).at(.92,2.68,H-.05,0,.6,0).box(.03,.022,.22,0,0,-.1,brass).cyl(.02,.02,.07,0,.03,-.2,'y',wood,8).home();
    // painted lining, boarded ceiling, seats
    for(const e of[-1,1]){g.box(.012,1.08,l-.06,e*1.374,2.19,cz,paint).box(.012,.32,l-.06,e*1.374,4.02,cz,paint).box(.52,1.14,.012,e*1.16,2.2,F-.048,paint).box(.52,.28,.012,e*1.16,4.05,F-.048,paint);for(let z=B+.3;z<F-.1;z+=.34)g.box(.016,1.08,.02,e*1.366,2.19,z,dk);
      g.box(.5,.1,.55,e*1.08,2.24,-4.3,hex('#6b3a2a')).box(.44,.56,.46,e*1.1,1.92,-4.3,wood).box(.42,.46,.08,e*1.1,2.55,-4.62,hex('#6b3a2a'))}
    g.box(1.76,.4,.012,0,3.97,F-.048,paint);const y=q=>4.15+.34*(1-q*q);for(let i=0;i<12;i++){const a=-.88+i*.1467,b=a+.139;g.face([[a*1.62,y(a),F-.05],[b*1.62,y(b),F-.05],[b*1.62,y(b),B-.5],[a*1.62,y(a),B-.5]],i%2?[.55,.47,.36]:[.5,.42,.32],[0,-1,0])}
    for(let x=-1.3;x<1.4;x+=.2)g.box(.012,.012,l+.2,x,1.654,cz,dk);return g}
'''
s=s.replace(m,new+m,1);open(p,'w').write(s)
