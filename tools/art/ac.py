import re,os,math,numpy as np
def load(path,skip='',keep='',only=''):
    L=open(path,encoding='latin1').read().split('\n'); i=[0]; mats=[]; O=[]; sk=re.compile(skip,re.I) if skip else None; kp=re.compile(keep,re.I) if keep else None; on=re.compile(only,re.I) if only else None
    n=1
    while L[n].startswith('MATERIAL'):
        m=re.search(r'"(.*?)" rgb (\S+) (\S+) (\S+).*trans\s+(\S+)',L[n]); mats.append((m[1],(float(m[2]),float(m[3]),float(m[4])),float(m[5]))); n+=1
    i[0]=n; it=lambda: L[i[0]].strip()
    def ob(M,hid,par):
        i[0]+=1; name='';loc=np.zeros(3);rot=np.eye(3);tex=None;V=None;S=[];rep=(1,1);off=(0,0)
        while True:
            s=it(); k=s.split(' ',1)[0]; r=s[len(k)+1:]
            if k=='name': name=r.strip('"'); i[0]+=1
            elif k=='loc': loc=np.array([float(x) for x in r.split()]); i[0]+=1
            elif k=='rot': rot=np.array([float(x) for x in r.split()]).reshape(3,3); i[0]+=1
            elif k=='texture':
                t=r.strip('"'); tex=t if t not in('','empty_texture_no_mapping') else None; i[0]+=1
            elif k=='texrep': rep=tuple(float(x) for x in r.split()[:2]); i[0]+=1
            elif k=='texoff': off=tuple(float(x) for x in r.split()[:2]); i[0]+=1
            elif k=='numvert':
                c=int(r); V=np.array([[float(x) for x in l.split()[:3]] for l in L[i[0]+1:i[0]+1+c]]).reshape(-1,3); i[0]+=1+c
            elif k=='numsurf':
                i[0]+=1
                for _ in range(int(r)):
                    fl=int(it().split()[1],16); i[0]+=1; mt=0
                    if it().startswith('mat'): mt=int(it().split()[1]); i[0]+=1
                    c=int(it().split()[1]); R=[l.split() for l in L[i[0]+1:i[0]+1+c]]; i[0]+=1+c
                    if fl&15==0 and c>2: S.append((mt,[int(q[0]) for q in R],[(float(q[1]),float(q[2])) for q in R]))
            elif k=='kids': kids=int(r); i[0]+=1; break
            elif k=='data': i[0]+=2
            else: i[0]+=1
        P=M[0]@rot,M[0]@loc+M[1]; h=hid or bool(sk and sk.search(name) and not(kp and kp.search(name))); pn=par+'/'+name
        if V is not None and len(S) and not h and not(on and not on.search(pn)): v=(P[0]@V.T).T+P[1]; O.append(dict(name=name,path=pn,tex=tex,rep=rep,off=off,v=np.c_[-v[:,0],v[:,2],v[:,1]],s=S))
        for _ in range(kids):
            while not it().startswith('OBJECT'): i[0]+=1
            ob(P,h,pn)
    while not it().startswith('OBJECT'): i[0]+=1
    ob((np.eye(3),np.zeros(3)),False,''); return mats,O
