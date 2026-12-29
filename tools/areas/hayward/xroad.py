import pickle,numpy as np,sys,shapely
R=pickle.load(open('/tmp/w/net/hay/named.pkl','rb'))
def X(a,b,near,r=2500):
    A=[shapely.LineString(p) for s,p in R if s==a and len(p)>1 and np.hypot(*(p[0]-near))<r];B=[shapely.LineString(p) for s,p in R if s==b and len(p)>1 and np.hypot(*(p[0]-near))<r]
    if not A or not B:return a,b,None
    m=min(((x.distance(y),x,y) for x in A for y in B),key=lambda v:v[0]);p=shapely.ops.nearest_points(m[1],m[2])[0];return a,b,round(m[0]),round(p.x),round(p.y)
if __name__=='__main__':
    import shapely.ops
    D=(-2300,54600);H=(-8200,62600)
    S=np.load('/tmp/w/net/hay/line.npz')['S'];L=shapely.LineString(S)
    print(sorted({s for s,p in R if np.hypot(*(p[0]-D))<900}));print(sorted({s for s,p in R if np.hypot(*(p[0]-H))<700}))
    for q in(('H St','10th St',D),('I St','10th St',D),('G St','10th St',D),('G St','6th St',D),('Decoto Rd','10th St',D),('Decoto Rd','Mission Blvd',D),('B St','Main St',H),('B St','Watkins St',H),('C St','Watkins St',H),('B St','Mission Blvd',H),('A St','Mission Blvd',H),('B St','Filbert St',H),('C St','Grand St',H),('B St','Grand St',H),('A St','Grand St',H)):print(X(*q))
