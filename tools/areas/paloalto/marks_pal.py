import json
g=lambda x,y:[-15700+x,36900-y]
mk=[(g(446,1376),'Stanford University','w:"Stanford_University"',30,"Leland and Jane Stanford opened the university in 1891 in memory of their only son, on the family's stock farm. The sandstone Quad with its arcades was finished just before the 1906 earthquake."),
(g(424,1450),'Memorial Church','w:"Stanford_Memorial_Church"',34,"Jane Stanford built the church in memory of her husband. The 1906 earthquake brought down its spire, and when it reopened in 1913 the spire was left off."),
(g(1240,595),'Stanford Stadium','w:"Stanford_Stadium"',34,"A horseshoe of earth with wooden benches for 60,000 people, built in five months of 1921. California won the first Big Game here, 42 to 7."),
(g(352,772),'Leland Stanford Junior Museum','w:"Cantor_Arts_Center"',30,"The Stanfords built this museum in memory of their son, who died at fifteen. The 1906 earthquake wrecked large parts of it."),
(g(655,1460),'University Library','u:"https://swap.stanford.edu/was/20140911222256mp_/http://histsoc.stanford.edu/pdfST/ST11no2_3.pdf",s:"Stanford Historical Society"',30,"The new library opened on July 14, 1919, built round a tall domed hall."),
([-14697,37330],'Fraternal Hall','w:"Fraternal_Hall_Building"',24,"Built in 1898 for the town's lodges, with shops at street level."),
([-14898,37262],'Community House','u:"https://en.wikipedia.org/wiki/California_Historical_Landmarks_in_Santa_Clara_County",s:"Wikipedia"',20,"Built in 1918 as the Hostess House of the army's Camp Fremont, where soldiers met their families, and moved beside the depot after the war as the town's community house.")]
open('marks_pal.txt','w').write('\n'.join("{grid:%s,n:%s,%s,at:%s,h:%d,t:%s},"%(json.dumps(p),json.dumps(n),w,json.dumps(p),H,json.dumps(t)) for p,n,w,H,t in mk)+'\n')
