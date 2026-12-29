from msr_route import S,spts
import numpy as np,json
from shapely.geometry import MultiLineString
from shapely.ops import nearest_points
def L(n):return MultiLineString([l for l in S[n] if len(l)>1])
def corner(a,b,near=None):
    A,B=L(a),L(b);i=A.intersection(B)
    if i.is_empty:p,q=nearest_points(A,B);return [(p.x+q.x)/2,(p.y+q.y)/2]
    P=[(g.x,g.y) if g.geom_type=='Point' else (g.centroid.x,g.centroid.y) for g in (i.geoms if hasattr(i,'geoms') else [i])]
    P=np.array(P);return list(P.mean(0) if near is None else P[np.hypot(*(P-near).T).argmin()])
def park(c,m=9):
    P=np.array([corner(*q) for q in c]);o=P.mean(0);v=P-o;l=np.hypot(*v.T)[:,None]
    return [[round(float(a),1),round(float(b),1)] for a,b in o+v*(l-m*1.4)/l]
Q={'golden gate':[('Fulton','Stanyan'),('Fulton','Great Hwy'),('Lincoln Way','Great Hwy'),('Frederick','Stanyan')],'panhandle':[('Fell','Stanyan'),('Fell','Baker'),('Oak','Baker'),('Oak','Stanyan')],'buena vista':[('Haight','Baker'),('Haight','Buena Vista Ave W'),('Frederick','Buena Vista Ave W'),('Buena Vista Ave E','Duboce')],
'franklin':[('16th','Bryant'),('17th','Bryant'),('17th','Hampshire'),('16th','Hampshire')],'garfield':[('25th','Harrison'),('26th','Harrison'),('26th','Treat'),('25th','Treat')],'columbia':[('Folsom','6th'),('Folsom','7th'),('Harrison','7th'),('Harrison','6th')],'washington':[('Columbus','Union'),('Columbus','Filbert'),('Filbert','Stockton'),('Union','Stockton')],'jackson':[('17th','Arkansas'),('17th','Carolina'),('Mariposa','Carolina'),('Mariposa','Arkansas')],'hamilton':[('Geary Blvd','Steiner'),('Post','Steiner'),('Post','Scott'),('Geary Blvd','Scott')]}
if __name__=='__main__':
    o={}
    for k,v in Q.items():
        try:o[k]=park(v);print(k,o[k])
        except Exception as e:print(k,'ERR',repr(e))
    json.dump(o,open('/tmp/w/net/msr_parks.json','w'))
