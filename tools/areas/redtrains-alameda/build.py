import json
a=open('/tmp/w/rb/rb.js').read();b=open('/tmp/w/rb/places.js').read()
s=json.load(open('/work/project/bayarea/redtrains/draft/shops.json'))
A=json.load(open('/tmp/w/net/al/shops.json'));A+=[q for q in json.load(open('/tmp/w/net/fb/shops.json')) if all((q[0]-p[0])**2+(q[1]-p[1])**2>200 for p in A)];b=b.replace('__SHOPA__',json.dumps([[round(x),round(z),r] for x,z,r in A],separators=(',',':')))
b+=open('/tmp/w/rb/alameda.js').read()
b=b.replace('__SHOPS__',json.dumps([[round(x),round(z),r] for x,z,r in s],separators=(',',':')))
open('/tmp/w/rb/out/rb.js','w').write(a.replace('//PLACES',b))
