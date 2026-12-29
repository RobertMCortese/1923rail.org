"""Passenger trains through Fremont, Southern Pacific Western Division timetable No. 185, August 19, 1923, pages 12 and 13
(https://archive.org/details/cscrm_2021_02_000935), from the machine-read text of the pages. Writes trains_fremont.txt."""
import re
MI='San Jose 0,Santa Clara 2.6,Agnew 5.7,Alviso 8.3,Drawbridge 10.9,Mallard 11.9,Albrae 13.3,Mowry 14.6,Newark 16.8,Hillard 18.4,Arden 19,Hall 21.2,Alvarado 22.1,Baumberg 24.4,Mount Eden 25.9,Russell 27.2,Robert 29.6,Mulford 31.9,Elmhurst 34'
M2='Newark 0,Mattos 1.8,Centerville 2.9,Niles 5.8'
T="""74|The Padre||bay|Elmhurst 8:30ps,Alvarado 8:48p,Newark 8:56p,Albrae 9:02p,Agnew 9:14p,San Jose 9:22ps
502|Santa Cruz Passenger||bay|Elmhurst 9:17as,Mulford 9:22af,Robert 9:26af,Russell 9:31af,Mount Eden 9:34as,Baumberg f,Alvarado 9:42as,Hall f,Arden 9:47af,Newark 9:55as,Mowry f,Albrae 10:03af,Mallard f,Drawbridge f,Alviso 10:13as,Agnew 10:18as,Santa Clara 10:25as
503|Newark Passenger||bay|San Jose 4:45as,Santa Clara 4:51af,Agnew 4:58as,Alviso 5:03af,Drawbridge f,Mallard f,Albrae 5:10af,Mowry f,Newark 5:20as
73|The Padre||bay|San Jose 7:45as,Santa Clara 7:51a,Agnew 7:55a,Newark 8:12a,Alvarado 8:19a,Elmhurst 8:37as
501|Santa Cruz Passenger||bay|Santa Clara 3:50ps,Agnew 3:57ps,Alviso 4:04ps,Drawbridge f,Mallard f,Albrae 4:13pf,Mowry f,Newark 4:22ps,Arden 4:26pf,Hall f,Alvarado 4:31ps,Baumberg f,Mount Eden 4:36ps,Russell 4:39pf,Robert 4:44pf,Mulford 4:49pf,Elmhurst 4:54ps
557|San Jose Passenger|7|bay|San Jose 8:00ps,Santa Clara 8:08ps,Agnew 8:15ps,Alviso 8:19ps,Drawbridge f,Albrae 8:27pf,Newark 8:33ps,Arden 8:37pf,Alvarado 8:48ps,Mount Eden 8:57ps,Robert 9:06pf,Elmhurst 9:15ps
504|Niles Passenger||niles|Newark 5:20as,Centerville 5:25as,Niles 5:35as"""
mi={'bay':dict((a.rsplit(' ',1)[0],float(a.rsplit(' ',1)[1])) for a in MI.split(',')),'niles':dict((a.rsplit(' ',1)[0],float(a.rsplit(' ',1)[1])) for a in M2.split(','))}
for l in T.split('\n'):
    no,_,_,ln,S=l.split('|');p=None
    for q in S.split(','):
        m=re.match(r'(.*?) (\d+):(\d\d)([ap])',q)
        if not m:assert q.rsplit(' ',1)[0] in mi[ln],q;continue
        t=int(m[2])%12*60+int(m[3])+(720 if m[4]=='p' else 0);k=mi[ln][m[1]]
        if p:v=abs(k-p[0])/(t-p[1])*60;(v<18 or v>52) and print(no,q,round(v),'mph')
        p=(k,t)
open('/work/project/bayarea/fremont/trains_fremont.txt','w').write(f"bay:'{MI}', // counted from San Jose\nniles:'{M2}', // counted from Newark\n{T}\n")
