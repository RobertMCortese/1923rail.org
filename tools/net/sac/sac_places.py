"""Parks, grounds and burial grounds of Sacramento in 1923: places.json (planted) and marks.json (kept free of houses and streets)."""
import json,numpy as np
from sac_lib import xz
B=lambda a,b,c,d:[xz(a,b),xz(c,b),xz(c,d),xz(a,d)]
sq=lambda n,v:B((n-8)*123.5+9,v+4,(n-7)*123.5-9,v+110)
f=lambda *p:[[40300+5*x,166300-5*y] for x,y in p]
D=dict(capitol=B(255,524,870,768),plaza=B(133,1043,238,1148),fremont=sq(15,142),winn=sq(27,142),marshall=sq(27,1044),square=sq(9,142),southside=B(-240,-614,-8,-258),
 mckinley=f((972,452),(1042,470),(1020,535),(957,517)),oakpark=f((848,1100),(880,1110),(935,1128),(930,1150),(848,1148)),landpark=f((196,1010),(236,990),(262,1082),(300,1190),(296,1290),(170,1290),(150,1150)),
 citycem=f((262,838),(322,795),(345,812),(322,900),(262,900)),josephcem=f((585,900),(622,905),(603,955),(578,950)),helvetia=f((952,548),(986,556),(977,592),(945,582)),eastlawn=f((1172,778),(1228,800),(1212,842),(1162,828)),
 fair=f((1175,1000),(1215,985),(1262,1005),(1283,1100),(1255,1128),(1210,1112),(1180,1060)))
D['fort']=B(2238,790,2470,896)
M=dict(shops=B(-960,1172,-130,2300))
if __name__=='__main__':json.dump(D,open('/tmp/w/net/sac/places.json','w'));json.dump(M,open('/tmp/w/net/sac/marks.json','w'));print(len(D))
