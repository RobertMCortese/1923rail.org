from st_route import *;from st_routes import R
MI=dict(Ma=None,Vi=4.88,Po=4.26,Ca=6.2,Ce=3.38,Pi=.885)
print(sorted(n for n in S if n.split()[0] in('Tuxedo','Taylor','Pershing','Sacramento','Union','Kensington','Central','Castle','Eighth','Charter','Martin','Dr','Alpine','Hazelton','Cherokee','Wyandotte','Monterey')))
for k,r in R.items():
    try:P,W=route(r);print(k,(len(P)-1)*5,MI.get(k),[tuple(int(v) for v in w) for w in W])
    except (Exception,SystemExit) as e:print(k,'ERR',repr(e)[:150])
