"""Builds shapes in code: Sc is a small scene kit (box, lathe, cyl, tube, ball, put). Usage: python3 scene.py radar,space   then: python3 draw.py radar st"""
import numpy as np,json,math,random
import os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('models',exist_ok=True)
G='models/';lin=lambda h:[float((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5))]
def rz(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def ry(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rx(a):c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
class Sc:
    def __init__(s):s.V=[];s.N=[];s.U=[];s.M=[];s.T=[];s.ix={}
    def mat(s,m):
        t=m if isinstance(m,str) and m[0]=='{' else json.dumps(m if isinstance(m,dict) else dict(cols=[lin(c) for c in (m if isinstance(m,(list,tuple)) else [m])],camo=9))
        if t not in s.ix:s.ix[t]=len(s.T);s.T.append(t)
        return s.ix[t]
    def tri(s,V,N,m,U=None):V=np.asarray(V,float).reshape(-1,3);N=np.asarray(N,float).reshape(-1,3);s.V.append(V);s.N.append(N);s.U.append(np.zeros((len(V),2)) if U is None else U);s.M.append(np.full(len(V)//3,s.mat(m)) if not isinstance(m,np.ndarray) else m)
    def flat(s,T,m):T=np.asarray(T,float).reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;s.tri(T,np.repeat(n,3,0),m)
    def box(s,x,y,z,w,d,h,m,a=0,R=None):
        p=np.array([(i,j,k) for k in(0,1) for j in(-.5,.5) for i in(-.5,.5)])*[w,d,h];p=p@(rz(a) if R is None else R).T+[x,y,z];T=[]
        for q in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):T+=[p[[q[0],q[1],q[2]]],p[[q[0],q[2],q[3]]]]
        s.flat(T,m)
    def lathe(s,o,ax,prof,m,n=40,a0=0,a1=2*math.pi):
        """prof (distance along ax, radius)"""
        ax=np.array(ax,float);ax/=np.linalg.norm(ax);u=np.cross(ax,[0,0,1.] if abs(ax[2])<.9 else [1.,0,0]);u/=np.linalg.norm(u);w=np.cross(ax,u);t=np.linspace(a0,a1,n+1);C=np.outer(np.cos(t),u)+np.outer(np.sin(t),w);o=np.array(o,float)
        for (d0,r0),(d1,r1) in zip(prof[:-1],prof[1:]):
            A=o+ax*d0+C*r0;B=o+ax*d1+C*r1;L=math.hypot(d1-d0,r1-r0)+1e-9;N=(C*(d1-d0)-ax*(r1-r0))/L;T=np.stack([A[:-1],B[:-1],B[1:],A[:-1],B[1:],A[1:]],1);Q=np.stack([N[:-1],N[:-1],N[1:],N[:-1],N[1:],N[1:]],1);s.tri(T,Q,m)
    def cyl(s,x,y,z,r,h,m,n=40,cap=None):s.lathe((x,y,z),(0,0,1),[(0,r),(h,r)],m,n);s.lathe((x,y,z),(0,0,1),[(h,r),(h,0)],cap or m,n)
    def tube(s,a,b,r,m,n=10):a=np.array(a,float);b=np.array(b,float);s.lathe(a,b-a,[(0,0),(0,r),(np.linalg.norm(b-a),r),(np.linalg.norm(b-a),0)],m,n)
    def ball(s,x,y,z,r,m,n=28,z0=-1):p=[(math.sin(t)*r,math.cos(t)*r) for t in np.linspace(math.asin(z0),math.pi/2,n//2)];s.lathe((x,y,z),(0,0,1),p,m,n)
    def put(s,k,x,y,z,sc=1,a=0,R=None,paint=None):
        if not os.path.exists(G+k+'-m.npz'):return print('left out, no model:',k)
        D=np.load(G+k+'-m.npz');V=D['V'].astype(float);R=rz(a) if R is None else R;V=V-[0,0,V[:,2].min()];s.V.append(V@R.T*sc+[x,y,z]);s.N.append(D['N']@R.T);s.U.append(D['U']);ts=[]
        for t in D['T']:
            t=json.loads(t)
            if paint and not t.get('glass'):t['paint']=[lin(paint[0]),lin(paint[1])];t['k']=.85
            ts.append(json.dumps(t))
        s.M.append(np.array([s.mat(t) for t in ts])[D['M']])
    def save(s,k):np.savez(G+k+'-m.npz',V=np.concatenate(s.V).astype(np.float32),N=np.concatenate(s.N).astype(np.float32),U=np.concatenate(s.U).astype(np.float32),M=np.concatenate(s.M).astype(np.int16),T=np.array(s.T));print(k,sum(map(len,s.V))//3)
CON=['#8b8b84','#7f807a','#94938b'];ASP=['#43474a','#3c4043','#4b4f51'];GRS=['#4c5a3c','#455236','#54623f'];WHT=['#d2d3cd','#c6c8c1'];GRY=['#8d959b','#828a90'];OLV=['#66724a','#5b6741'];DK='#23282b';STL=['#6f777d','#646c72'];YL='#d8b23f';RD='#b8452f';LINE='#e4e6e2';GLS={'glass':True,'cols':[[.01,.013,.016]]}
def tree(s,x,y,r=2.2,z=0):
    s.tube((x,y,z),(x,y,z+r*1.1),r*.13,'#4a3a29',8);R=random
    for i in range(7):a=i*2.4;d=r*.42*(i>0);s.ball(x+math.cos(a)*d,y+math.sin(a)*d,z+r*(1.25+.35*R.random()+(.45 if i==0 else 0)),r*(.52+.18*R.random()),['#3f5530','#4c6539','#36492a'],14)
def trees(s,x,y,n,sp,seed,r=2.1):
    random.seed(seed)
    for _ in range(n):tree(s,x+random.uniform(-sp,sp),y+random.uniform(-1.2,1.2),r*random.uniform(.75,1.25))
def vent(s,x,y,z,w=2.2,n=1):
    for i in range(n):q=x+i*w*1.25;s.box(q,y,z,w,w,w*.55,GRY);s.lathe((q,y,z+w*.55),(0,0,1),[(0,w*.42),(w*.09,w*.42),(w*.09,w*.36),(-.02,w*.36),(.02,0)],DK,20);[s.box(q,y,z+w*.6,w*.72,w*.05,.05,STL,k*math.pi/3) for k in range(3)]
def hall(s,x,y,w,d,h,m,ribs=10,roof=None,door=True,units=2):
    s.box(x,y,0,w,d,h,m);s.box(x,y,h,w+.6,d+.6,.45,STL);s.box(x,y,h+.12,w-.5,d-.5,.4,roof or m)
    for i in range(1,ribs):s.box(x-w/2+w*i/ribs,y,h+.5,.16,d-.8,.16,STL)
    s.box(x,y,h+.5,w-.6,.5,.3,STL);random.seed(int(x*7+y*3+w));[vent(s,x+w*random.uniform(-.38,.3),y+d*random.choice((-.26,.26)),h+.5,min(2.4,d*.17)) for _ in range(units)]
    for i in range(int(w//3.4)):s.box(x-w/2+1.9+i*3.4,y-d/2-.04,h*.55,2.1,.1,h*.2,GLS)
    if door:s.box(x,y-d/2-.06,0,w*.34,.14,h*.45,DK)
def arch(s,x,y,w,d,m):
    r=w/2;n=26;t=np.linspace(0,math.pi,n+1)
    for y0,y1,q in((y-d/2,y+d/2,0),):
        A=np.c_[x+np.cos(t)*r,np.full(n+1,y0),np.sin(t)*r*.8];B=A+[0,y1-y0,0];N=np.c_[np.cos(t),0*t,np.sin(t)];s.tri(np.stack([A[:-1],A[1:],B[1:],A[:-1],B[1:],B[:-1]],1),np.stack([N[:-1],N[1:],N[1:],N[:-1],N[1:],N[:-1]],1),m)
        for e,c in((y0+.4,DK),(y1,m)):C=A.copy();C[:,1]=e;o=np.array([x,e,0]);s.flat(np.stack([np.tile(o,(n,1)),C[:-1],C[1:]],1),c)
    for i in range(1,5):
        q=y-d/2+d*i/5;P=np.c_[x+np.cos(t)*(r+.12),np.full(n+1,q),np.sin(t)*r*.8+.12];[s.tube(P[j],P[j+1],.13,STL,5) for j in range(0,n)]
def tank_(s,x,y,r,h,m=WHT):
    s.cyl(x,y,0,r,h,m,48);s.lathe((x,y,h),(0,0,1),[(0,r),(r*.18,0)],m,48);s.lathe((x,y,h-.1),(0,0,1),[(0,r+.12),(.3,r+.12),(.3,r-.1)],STL,48);s.box(x,y,h+r*.17,1,1,.4,STL)
    for i in range(7):a=-2.3+i*.22;s.box(x+math.cos(a)*(r+.45),y+math.sin(a)*(r+.45),h*i/7,.9,.9,.18,STL,a)
def mast(s,x,y,h=11):
    s.tube((x,y,0),(x,y,h),.16,STL,8);s.box(x,y,h,2.4,.5,.35,GRY);[s.box(x+i,y-.35,h-.05,.6,.35,.4,LINE) for i in(-.8,0,.8)]
def lat(s,x,y,z,w0,w1,h,n,m,r=.12):
    c=lambda k,z_:[(x+i*(w0+(w1-w0)*z_)/2,y+j*(w0+(w1-w0)*z_)/2,z+h*z_) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))][k%4]
    for q in range(n):
        a,b=q/n,(q+1)/n
        for k in range(4):s.tube(c(k,a),c(k,b),r*1.3,m,6);s.tube(c(k,a),c(k+1,b),r*.8,m,5);s.tube(c(k+1,a),c(k,b),r*.8,m,5);s.tube(c(k,b),c(k+1,b),r*.8,m,5)
def fence(s,x0,y0,x1,y1):
    for a,b in(((x0,y0),(x1,y0)),((x1,y0),(x1,y1)),((x1,y1),(x0,y1)),((x0,y1),(x0,y0))):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(2,int(L/5));s.tube((*a,2),(*b,2),.07,STL,4);[s.tube((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,0),(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,2.2),.1,STL,5) for i in range(n)]
def factories():
    for k in ('armorworks','airworks','missileworks','hub'):
        s=Sc();s.box(0,0,-.55,70,44,.5,CON);fence(s,-34,-21,34,21)
        s.box(0,-14,0,68,9,.08,ASP)
        for i in range(-5,6):s.box(i*6,-14,.1,3,.32,.05,LINE)
        hall(s,23,10,19,17,7,GRY,units=3);mast(s,30,-9,16)
        if k=='airworks':
            arch(s,-12,4,39,29,WHT)
            hall(s,15,0,13,16,15,GRY,roof=WHT)
            s.box(15,0,15,15,17,3,GLS)
            s.box(15,0,18,16,18,.8,STL)
            for x in (-24,-12,0):s.box(x,-10.8,0,9,.5,6,STL)
            mast(s,-32,-11,15)
            for x in (-20,2):s.box(x,-15,.18,.4,11,.05,YL)
        elif k=='hub':
            for x in (-24,-9,6):
                for y in (-2,12):tank_(s,x,y,6,9 if y<0 else 13)
            for y in (-10,-8):s.tube((-30,y,2),(27,y,2),.48,YL)
        elif k=='armorworks':
            hall(s,-10,5,45,25,11,OLV,16,GRY,False,6)
            for x in (-24,-10,4):
                s.box(x,-7.7,0,10,.5,6,DK)
                for z in range(1,6):s.box(x,-8,z,10,.3,.16,STL)
            for x in (-26,-12,2):s.box(x,5,11.6,7,18,2.5,GLS)
            for x in (-27,5):s.box(x,-13,0,1.4,2,12,YL)
            s.box(-11,-13,12,35,2,2,YL)
            for x in (16,23):
                s.cyl(x,-3,0,2,22,STL)
                for z in (14,18):s.cyl(x,-3,z,2.1,2,RD)
        else:
            hall(s,-18,6,27,25,13,GRY,units=4)
            for x in (0,8):
                s.cyl(x,6,0,3.2,21,WHT);s.cyl(x,6,18,3.25,2,RD)
                s.lathe((x,6,21),(0,0,1),[(0,3.2),(3,0)],GRY)
            lat(s,18,-6,0,7,4,29,6,STL)
            s.box(18,-6,28,8,7,3,RD)
            for z in (8,16,24):s.box(18,-6,z,8,8,.75,GRY)
        for i in range(4):s.box(17+i*4,-5,0,3.6,7,3,(RD,GRY,OLV,YL)[i])
        s.save(k)

def proposals():
    for k in ('rail-foundry','assembly-court'):
        s=Sc()
        s.box(0,0,-.55,70,48,.5,CON)
        if k=='rail-foundry':
            for x in (-19,1):
                hall(s,x,6,18,29,12,OLV,roof=STL)
                for y in (-2,7,16):s.box(x,y,12.6,14,2,2,GLS)
            for x in (-30,29):s.box(x,-14,0,2,5,16,YL)
            s.box(0,-14,15,62,4,3,YL)
            for y in (-17,-13):s.box(0,y,.1,69,.4,.3,STL)
            for y in (0,10):tank_(s,23,y,5,11)
        else:
            for x in (-21,16):
                arch(s,x,2,22,32,WHT)
                for y in (-13,-4,5,14):s.box(x,y,8,7,1,1,GRY)
            hall(s,-2,14,13,13,17,GRY,roof=STL)
            s.box(-2,14,17,15,15,3,GLS)
            s.box(-2,14,20,16,16,.6,WHT)
            for y in (-16,-10,-4,2):s.box(-2,y,0,.4,4,.1,YL)
        s.save(k)

def logistics():
    for k in ('steel','farm','dockyard'):
        s=Sc()
        s.box(0,0,-.8,85,58,.65,GRS if k=='farm' else CON)
        if k=='steel':
            hall(s,-11,3,44,28,12,STL,13,GRY,False,4)
            for x in (4,13,22):
                s.cyl(x,13,0,2.1,22,GRY);s.cyl(x,13,18,2.2,2,RD)
            for y in (-10,0,10):tank_(s,30,y,4.7,7)
            s.tube((-33,-17,2),(34,-17,2),.6,YL)
        elif k=='farm':
            for j in range(12):
                s.box(-7,-22+j*4,0,56,1.9,.26,['#79884b','#68823d'][j%2])
            hall(s,29,1,16,19,6,OLV,5,RD,True,0)
            for y in (-13,13):tank_(s,29,y,5,11)
        else:
            s.box(0,0,-.14,44,15,.2,ASP);s.box(0,9,.03,51,2,1.5,STL)
            s.box(0,-9,.03,51,2,1.5,STL);s.box(-22,0,.03,2,17,1.5,STL)
            hall(s,2,19,42,14,9,GRY)
            for x in (-30,29):lat(s,x,-11,0,4,1.6,20,5,YL)
            s.tube((-30,-11,20),(-15,-2,20),.4,YL)
        s.save(k)

def fleets():
    for k in ('destroyer','submarine'):
        s=Sc()
        if k=='submarine':
            s.lathe((-58,0,0),(1,0,0),[(0,0),(12,4),(30,6),(90,6),(108,5),(116,0)],['#232e37','#2a3943'],56)
            s.box(8,0,4,18,4,8,DK);s.cyl(10,0,12,.5,5,STL)
            s.box(-44,0,0,8,24,.75,DK);s.box(4,0,8,5,17,.75,DK)
        else:
            s.lathe((-63,0,0),(1,0,0),[(0,0),(3,7),(28,10),(80,10),(110,8),(126,0)],GRY,16)
            s.box(0,0,5,70,12,3,ASP);s.box(5,0,8,42,11,7,GRY);s.box(19,0,15,16,10,5,STL)
            s.box(22,0,18,12,10,2,GLS);mast(s,15,0,32)
            for x in (-30,-24,-18):s.box(x,0,8,4,9,.5,STL)
            s.box(38,0,4,8,6,6,GRY);s.tube((39,0,9),(54,0,11),.65,STL)
        s.save(k)

def airport():
    s=Sc();s.box(0,0,-1,156,100,.9,GRS);s.box(0,-36,-.12,152,17,.2,ASP);s.box(0,-17,-.12,152,8,.19,ASP)
    for x in(-68,-24,24,68):s.box(x,-26,-.13,9,14,.2,ASP)
    for i in range(11):s.box(-46+i*9.2,-36,.09,5,.55,.03,LINE)
    for e in(-1,1):
        for i in range(8):s.box(e*70,-42.6+i*1.9,.09,7,.95,.03,LINE)
        [s.box(e*56,-36+j,.09,8,1.1,.03,LINE) for j in(-4.4,4.4)]
        random.seed(e+4);[s.box(e*random.uniform(34,60),-36+random.uniform(-3.2,3.2),.085,random.uniform(7,20),.35,.02,'#2b2e30') for _ in range(22)]
    for y in(-28.1,-43.9):s.box(0,y,.09,150,.3,.03,LINE);[s.box(-74+i*7.4,y+(.8 if y>-30 else -.8),0,.4,.4,.35,YL) for i in range(21)]
    s.box(0,-17,.08,150,.35,.03,YL);[s.box(x,-24,.08,.35,14,.03,YL) for x in(-68,-24,24,68)]
    s.box(14,4,-.14,114,34,.21,CON)
    for i in range(1,19):s.box(-43+i*6,4,.07,.12,34,.02,'#686963')
    for i in range(1,6):s.box(14,-13+i*5.7,.07,114,.12,.02,'#686963')
    for i,(x,k) in enumerate(((-30,'f22'),(-14,'f22'),(2,'f22'),(17,'f16'),(29,'f16'))):s.box(x,-2,.08,.3,17,.02,YL);s.put(k,x,1,.4,.92,-math.pi/2,paint=(('#8d979f','#7e8890') if k=='f16' else ('#747f88','#66717a')));[s.box(x+q,9,.4,.7,1.6,1.1,OLV) for q in(-6.2,)]
    s.put('c130',53,1,.5,1.0,-math.pi/2,paint=('#a0a8ad','#949ca1'))
    for x,k in((-30,0),(-9,1),(12,2)):arch(s,x,31,19,20,['#8a8671','#7d7a66']);s.box(x,20.4,.02,15,1.2,.06,YL)
    hall(s,45,32,42,18,10,GRY,14,WHT,True,5);s.box(45,22.4,0,30,.6,8.5,DK);[s.box(31+i*5.6,22,0,5.3,.35,8.4,STL) for i in range(6)]
    # tower
    s.box(-55,26,0,16,12,5,WHT);s.box(-55,26,5,15,11,.5,STL);vent(s,-60,28,5.5,2.2,2);s.lathe((-53,25,5),(0,0,1),[(0,2.6),(15,2.1),(15,4.1),(16,4.4)],CON,8);s.lathe((-53,25,21),(0,0,1),[(0,4.2),(3.3,5)],GLS,8);s.lathe((-53,25,24.3),(0,0,1),[(0,5.3),(.7,5.3),(1.1,0)],GRY,8);s.tube((-53,25,25),(-53,25,32),.14,STL);s.ball(-51,26.5,26,1.1,WHT,18);[s.tube((-55+i,24,25),(-55+i,24,28.4),.07,DK,5) for i in range(3)]
    for i in range(3):tank_(s,-69,8+i*11,4.3,6.5)
    s.tube((-64,4,.7),(-64,34,.7),.28,RD);s.box(-55,8,-.1,11,20,.2,ASP);[s.put('mtvr',-55+(i%2)*4.6-2,2+i*4,.1,1.0,math.pi/2) for i in range(3)]
    for x in(-44,-1,40,72):mast(s,x,21 if x<70 else -10)
    s.put('mtvr',36,-9,.1,1,0);s.put('mtvr',62,16,.1,1,math.pi/2);fence(s,-77,-48,77,48);trees(s,-40,46,5,8,1);trees(s,8,46.5,6,10,2);trees(s,66,46,4,7,3);trees(s,-73,-6,2,2,5);s.save('air')
def dome(s,x,y,z,r):
    p=(1+5**.5)/2;v=[(-1,p,0),(1,p,0),(-1,-p,0),(1,-p,0),(0,-1,p),(0,1,p),(0,-1,-p),(0,1,-p),(p,0,-1),(p,0,1),(-p,0,-1),(-p,0,1)];v=[np.array(q)/math.sqrt(1+p*p) for q in v];F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)];T=[[v[a] for a in f] for f in F]
    for _ in range(2):
        N=[]
        for a,b,c in T:m=[(a+b),(b+c),(c+a)];m=[q/np.linalg.norm(q) for q in m];N+=[[a,m[0],m[2]],[m[0],b,m[1]],[m[2],m[1],c],m]
        T=N
    o=np.array([x,y,z]);T=[t for t in T if min(q[2] for q in t)>-.62];random.seed(4);cs=['#d6d8d3','#cbcec8','#dfe1dc','#c3c7c1']
    s.ball(x,y,z,r*.985,WHT,60,-.62)
    for t in T:c=sum(t)/3;s.flat([[o+r*(c+(q-c)*.955) for q in t]],[random.choice(cs)])
def radar():
    s=Sc();s.box(0,0,-1,88,62,.9,GRS);s.box(2,-1,-.12,76,50,.2,ASP);[s.box(-34+i*8,-24,.09,4,.4,.03,LINE) for i in range(9)]
    s.lathe((4,2,0),(0,0,1),[(0,17.5),(.5,17.5),(.5,14)],CON,60);s.lathe((4,2,0),(0,0,1),[(0,13),(7,13),(7,14),(7.8,14),(7.8,10)],CON,24);[s.box(4+math.cos(a)*13.1,2+math.sin(a)*13.1,2.6,.25,2.2,2.2,GLS,a) for a in np.linspace(0,2*math.pi,18)[:-1]];dome(s,4,2,15.4,14)
    hall(s,-25,13,20,12,5,OLV,8,OLV,True,3);hall(s,-26,-12,17,10,4.4,WHT,6,GRY,True,3);s.box(-15,8,.2,6,2,2.6,GRY);[s.tube((-22+i*1.2,-7,1.2),(-9,-2+i*.6,1.2),.24,STL) for i in range(3)]
    for i in range(3):s.box(-30+i*6,-20.6,.1,4.6,2.2,2.4,STL);s.tube((-31+i*6,-20.6,2.4),(-31+i*6,-20.6,4.2),.22,DK)
    # rotating search antenna
    x,y=31,-12;lat(s,x,y,0,6,3.4,14,5,GRY,.15);s.cyl(x,y,14,1.7,1.4,STL);R=rz(.55);n=16;P=lambda u,v:np.array([x,y,18.6])+R@np.array([1.1*(u*u)*1.6-.6+v*v*.6,u*9.5,v*3]);U=np.linspace(-1,1,n+1);W=np.linspace(-1,1,6)
    for i in range(n):
        for j in range(5):q=[P(U[i],W[j]),P(U[i+1],W[j]),P(U[i+1],W[j+1]),P(U[i],W[j+1])];s.flat([[q[0],q[1],q[2]],[q[0],q[2],q[3]]],WHT)
        s.tube(P(U[i],-1),P(U[i],1),.12,STL,5)
    for v in(-1,0,1):[s.tube(P(U[i],v),P(U[i+1],v),.14,STL,5) for i in range(n)]
    f=np.array([x,y,18.4])+R@np.array([7,0,0]);[s.tube(P(u,v),f,.12,STL,5) for u,v in((-.6,-1),(.6,-1),(-.6,1),(.6,1))];s.box(*f,1,1,1,RD,.55);s.box(x,y,15.3,2,3,2,STL,.55)
    lat(s,33,17,0,4,.8,22,8,RD,.11);[s.lathe((33,17,z),(math.cos(a),math.sin(a),0),[(0.6,.2),(1.3,1.3),(1.4,1.3),(1,.1)],WHT,20) for z,a in((13,0),(16,2.4),(18,4))]
    s.box(20,-20,-.08,30,8,.16,CON);s.put('mtvr',14,-20,.1,1,0);s.put('mtvr',24,-20,.1,1,math.pi);s.put('mtvr',-14,-20,.1,1,.1);fence(s,-41,-28,43,28);trees(s,-20,28.8,6,10,7);trees(s,18,29,5,7,8);trees(s,-42,2,3,1.5,9);trees(s,41,2,2,1.5,10);s.save('radar')
def space():
    s=Sc();s.box(0,0,-1,100,76,.9,GRS);s.box(2,2,-.12,86,58,.2,CON);[s.box(-41+i*7.2,2,.09,.12,58,.02,'#686963') for i in range(1,12)];[s.box(2,-27+i*7.2,.09,86,.12,.02,'#686963') for i in range(1,8)]
    x,y=14,4;s.lathe((x,y,0),(0,0,1),[(0,19),(.5,18.6),(.5,0)],ASP,60);s.lathe((x,y,.52),(0,0,1),[(0,17),(.04,17),(.04,16.4)],YL,60);s.box(x,y-22,-.02,9,28,.16,'#1b1e20');s.box(x-5,y-22,0,.9,28,1.4,CON);s.box(x+5,y-22,0,.9,28,1.4,CON);s.lathe((x,y,.5),(0,0,1),[(0,9),(3.4,8),(3.4,3)],CON,8)
    # launcher: two stages, four boosters
    c=x;s.lathe((c,y,4),(0,0,1),[(0,2.2),(.4,3.3),(20,3.3),(20.6,3.45),(22,3.45),(22,3.2),(34,3.2),(35,3.9),(42,3.9),(45.5,3.0),(48,1.7),(49.4,.5),(49.8,0)],WHT,56);s.lathe((c,y,4),(0,0,1),[(20.5,3.5),(22,3.5)],DK,56);s.lathe((c,y,4),(0,0,1),[(33.2,3.26),(34.2,3.5)],DK,56);[s.lathe((c,y,4),(0,0,1),[(z,3.34),(z+.18,3.34)],STL,56) for z in(5,10,15)];s.lathe((c,y,4),(0,0,1),[(26,3.25),(28,3.25)],'#3c6c94',56);[s.tube((c+math.cos(a)*3.35,y+math.sin(a)*3.35,5),(c+math.cos(a)*3.35,y+math.sin(a)*3.35,37),.16,STL,6) for a in(-2,-1.1,.6)]
    for a in(math.pi/4+k*math.pi/2 for k in range(4)):
        X,Y=c+math.cos(a)*5.1,y+math.sin(a)*5.1;s.lathe((X,Y,4),(0,0,1),[(-1.6,1.4),(0,.8),(.3,1.75),(17,1.75),(20,.95),(21.4,0)],WHT,36);[s.lathe((X,Y,4),(0,0,1),[(z,1.79),(z+.16,1.79)],STL,36) for z in(4,9,14)];s.lathe((X,Y,4),(0,0,1),[(-1.7,1.45),(-.1,.8)],DK,30);s.box(X,Y,8,1.2,1.2,.5,STL,a)
    lat(s,x-11.5,y,.4,6,6,56,14,RD,.17);[s.box(x-11.5,y,.4+z,6.2,6.2,.2,STL) for z in range(8,56,8)];s.box(x-13,y,.4,2,2.4,54,GRY)
    for z in(14,27,38,47):[s.tube((x-8.5,y+q,z),(x-3.2,y+q,z),.2,RD) for q in(-1,1)];s.box(x-6,y,z-.1,5.6,2,.25,STL)
    s.tube((x-11.5,y,56),(x-11.5,y,68),.15,STL);lat(s,x-11.5,y+4,56,.9,.9,1,1,RD,.1)
    for X,Y in((37,26),(37,-20),(-9,27)):lat(s,X,Y,0,3.4,.7,58,14,GRY,.11);s.tube((X,Y,58),(X,Y,66),.1,LINE)
    for i,(X,Y) in enumerate(((-34,-6),(-34,-19),(-20,-19))):[s.tube((X+math.cos(a)*4.6,Y+math.sin(a)*4.6,0),(X+math.cos(a)*4.6,Y+math.sin(a)*4.6,6),.25,STL,6) for a in np.linspace(0,6.28,9)[:-1]];s.ball(X,Y,6.4,5,WHT,44);s.lathe((X,Y,6.4),(0,0,1),[(-.2,5.05),(.2,5.05)],STL,44);s.box(X,Y,11.3,1.6,1.6,.5,STL)
    [s.tube((-29,-6+q,1),(6,-6+q,1),.3,m) for q,m in((0,STL),(1,GRY),(2,RD))];hall(s,-25,20,30,17,14,GRY,10,WHT,True,5);s.box(-10,10,-.1,12,3,.22,ASP);[s.box(-4,8.6+q,.1,30,.35,.2,STL) for q in(0,3)]
    hall(s,-33,5,14,7,4,WHT,5,GRY,False,2);s.put('mtvr',-14,-26,.1,1,0);s.put('mtvr',-3,-26,.1,1,0);s.put('mtvr',30,-27,.1,1,2.6);fence(s,-47,-32,47,34);trees(s,-34,35.5,6,9,11);trees(s,14,36,6,12,12);trees(s,-46,-30,2,2,13);trees(s,45,4,3,2,14);s.save('space')
def cars():
    for k in('plane','oil','chips'):
        s=Sc();s.put('mtvr',5.6,0,0,1.15);z=1.75;s.box(-6,0,1.1,14.5,3,.35,STL);s.box(-6,0,.5,13,.7,.7,DK)
        for i in range(4):
            for e in(-1,1):s.lathe((-11.2+i*1.75+(1.1 if i>1 else 0),e*1.05,.75),(0,e,0),[(0,.72),(.6,.72),(.6,.4),(.55,0)],'#1a1c1e',26)
        if k=='plane':s.box(-6,0,1.45,14.5,3.1,.12,OLV);[s.box(-6,e*1.5,1.5,14.5,.14,.5,STL) for e in(-1,1)];s.put('f35',-6,0,2.1,.82,0);[s.box(-9+i*4,0,1.55,.5,2.6,.7,YL) for i in range(3)]
        if k=='oil':
            s.lathe((-13.2,0,2.75),(1,0,0),[(0,0),(.05,.9),(.5,1.45),(13.8,1.45),(14.2,.9),(14.3,0)],WHT,44);[s.lathe((-13.2+x,0,2.75),(1,0,0),[(0,1.5),(.22,1.5)],STL,44) for x in(2.4,5.2,8,10.8)];s.box(-6,0,4.15,12.5,.8,.1,STL);[s.cyl(-10.6+i*2.9,0,4.2,.42,.35,GRY,20) for i in range(4)];s.lathe((-13.2,0,2.75),(1,0,0),[(6.2,1.47),(7.4,1.47)],RD,44)
        if k=='chips':
            for j,c in enumerate((['#47718d','#3f6780'],['#a24a34','#93432f'])):
                x=-9.6+j*7;s.box(x,0,1.45,6.7,2.9,2.9,c);[s.box(x-3.1+i*.42,0,4.35,.16,2.8,.07,c[1]) for i in range(16)];[s.box(x+u*3.25,v*1.35,1.45,.24,.24,3.02,STL) for u in(-1,1) for v in(-1,1)];[s.box(x-3.1+i*.42,e*1.47,1.7,.16,.08,2.4,c[1]) for i in range(16) for e in(-1,1)]
        s.save('car-'+k)
    s=Sc();n=40;L=62;hw=lambda u:9*(1 if u<.68 else math.sqrt(max(0,1-((u-.68)/.32)**2.1)))*(1 if u>.06 else .86+u*2.3);q=np.linspace(0,1,n+1)
    for i in range(n):
        a,b=q[i],q[i+1];xa,xb=-31+a*L,-31+b*L
        for e in(1,-1):A,B=(xa,e*hw(a),5),(xb,e*hw(b),5);C,D=(xb,e*hw(b)*.7,-1),(xa,e*hw(a)*.7,-1);s.flat([[A,B,C],[A,C,D]] if e<0 else [[A,C,B],[A,D,C]],['#3c4a55','#35424c']);s.tube((xa,e*hw(a),6),(xb,e*hw(b),6),.13,LINE,5);s.flat([[(xa,0,5),(xb,0,5),(xb,e*hw(b),5)],[(xa,0,5),(xb,e*hw(b),5),(xa,e*hw(a),5)]],['#7a4c3d','#70463a'])
    random.seed(2);cc=[['#47718d','#3f6780'],['#a24a34','#93432f'],['#66724a','#5b6741'],['#c08a3c','#b07d35'],['#b9bdb8','#a9ada8'],['#4c5b66','#43515b']]
    for i in range(6):
        for j in range(6):
            x,y=-15.4+i*6.5,-6.6+j*2.64
            if abs(y)+1.3>hw((x+3+31)/L):continue
            h=random.choice((2,3,3,4))
            for k in range(h):c=random.choice(cc);s.box(x,y,5+k*2.6,6.1,2.44,2.55,c)
            [s.box(x-2.7+u*.6,y,5+h*2.6,.2,2.3,.06,c[1]) for u in range(10)]
    s.box(-24,0,5,7,15,9,WHT);s.box(-23.4,0,14,5,17.5,3,WHT);s.box(-20.8,0,14.7,.2,16.6,1.4,GLS);s.box(-24,0,17,4,8,.5,GRY);s.tube((-24,0,17),(-24,0,24),.3,LINE);s.box(-24,0,22,.5,5,.5,STL,.4);s.box(-28.5,0,5,2.4,4,14,RD);s.box(-28.5,0,18,2.5,4.1,1.6,DK);[s.box(-18.8+i*6.5,0,5,.35,16,3.6,STL) for i in range(6)];s.tube((27,0,5),(27,0,12),.25,LINE);s.save('car-ship')
def fpv():
    s=Sc();K=['#1d2123','#262b2e']
    for a in(.72,-.72,math.pi-.72,math.pi+.72):
        x,y=math.cos(a)*1.75,math.sin(a)*1.75;s.box(x/2,y/2,0,1.9,.24,.12,K,a);s.cyl(x,y,.05,.2,.26,GRY,20);s.cyl(x,y,.3,.09,.12,RD,14);t=a*3
        for b in range(3):
            q=t+b*2.094;R=rz(q);P=[np.array([x,y,.36])+R@np.array(p) for p in((.05,-.07,0),(.35,-.16,.05),(.8,-.12,.03),(.92,-.02,.02),(.8,.05,-.01),(.35,.07,-.02),(.05,.07,0))];s.flat([[P[0],P[i],P[i+1]] for i in range(1,6)],['#5a6268','#50585e'])
    s.box(0,0,.1,1.5,.62,.1,K);s.box(-.05,0,.32,1.4,.55,.08,K);[s.cyl(u*.55,v*.2,.15,.05,.2,YL,8) for u in(-1,1) for v in(-1,1)];s.box(-.1,0,.4,1.0,.5,.34,['#3d4448','#343b3f']);s.box(-.1,0,.4,.16,.54,.37,YL);s.box(.25,0,.4,.1,.54,.36,DK);s.box(.72,0,.2,.26,.36,.34,DK);s.lathe((.84,0,.38),(1,0,0),[(0,.13),(.1,.13),(.06,0)],GLS,18);s.lathe((-.9,0,-.2),(1,0,0),[(0,0),(0,.12),(.8,.13),(1.1,.27),(1.9,.27),(2.5,.05),(2.56,0)],OLV,30);s.tube((-.75,.15,.35),(-1.15,.35,1),.025,DK,5);s.tube((-.75,-.15,.35),(-1.15,-.35,1),.025,DK,5);s.save('fpv')
def sat():
    s=Sc();FO=['#c9a14a','#b58c3a','#dcb964','#a67d31'];random.seed(5)
    s.box(0,0,-1.1,2.5,2.3,2.2,FO)
    for i in range(46):u,v=random.uniform(-1.1,1.1),random.uniform(-1,1);a=random.random()*3;s.flat([[(u,v,1.115),(u+.34*math.cos(a),v+.34*math.sin(a),1.17),(u+.3*math.cos(a+1.1),v+.3*math.sin(a+1.1),1.115)]],random.choice(FO))
    s.box(.75,-.7,1.1,.7,.6,.3,GRY);s.box(-.8,.6,1.1,.55,.7,.22,DK);s.box(-.85,-.7,1.1,.5,.5,.45,WHT);s.lathe((.25,.25,1.1),(0,0,1),[(0,.12),(.5,.12),(.55,.3),(.95,.95),(1,.95),(.62,.25),(.6,0)],WHT,48);[s.tube((.25+math.cos(a)*.8,.25+math.sin(a)*.8,1.95),(.25,.25,2.7),.02,STL,5) for a in(0,2.1,4.2)];s.cyl(.25,.25,2.62,.1,.16,DK,12);s.lathe((1.25,0,-.2),(1,0,0),[(0,.5),(.7,.5),(.7,.42),(.3,.4),(.3,0)],GRY,30)
    for e in(-1,1):
        s.tube((0,e*1.1,0),(0,e*2.1,0),.09,STL);s.tube((-.8,e*2.1,0),(.8,e*2.1,0),.06,STL)
        for i in range(4):
            y=e*(3.05+i*1.92);s.box(0,y,-.04,2.3,1.82,.07,GRY)
            for a in range(6):
                for b in range(5):s.box(-.94+a*.375,y-.7+b*.35,.03,.34,.315,.02,random.choice((['#1f3f63','#1b3757'],['#24476f','#203f63'],['#1a3453','#1f3d60'])))
    s.V=[v@rz(math.pi/2).T for v in s.V];s.N=[v@rz(math.pi/2).T for v in s.N];s.save('sat')
def brahmos():
    s=Sc();P=json.dumps(dict(cols=[lin('#cfd2cd'),lin('#c4c8c2')],camo=5,panel=1.,L=8.4));s.lathe((-4.2,0,0),(1,0,0),[(0,.22),(0,.33),(.25,.34),(6.1,.34),(6.25,.335)],P,60);s.lathe((-4.2,0,0),(1,0,0),[(6.25,.335),(6.9,.32),(7.35,.27),(7.36,.2)],P,60);s.lathe((-4.2,0,0),(1,0,0),[(7.2,.24),(7.7,.16),(8.4,0)],['#4b5257','#41484d'],48);s.lathe((-4.2,0,0),(1,0,0),[(-.25,.25),(.05,.18)],DK,40)
    for z,w,c in((2.6,.09,RD),(5.2,.05,DK),(.9,.05,STL),(6.2,.05,STL),(3.9,.04,STL)):s.lathe((-4.2,0,0),(1,0,0),[(z,.346),(z+w,.346)],c,60)
    for a in(k*math.pi/2+math.pi/4 for k in range(4)):
        R=rx(a)
        for x0,c,sp,sw in((-2.1,1.7,.62,1.0),(-4.0,.75,.5,.35)):
            f=lambda x,z,t:R@np.array([x,t,z]);A=[(x0,.3),(x0+c,.3),(x0+c-sw,.3+sp),(x0+.1,.3+sp)];q=lambda t:[f(x,z,t*(1.6 if i<2 else .7)) for i,(x,z) in enumerate(A)];U,W=q(.022),q(-.022);T=[[U[0],U[1],U[2]],[U[0],U[2],U[3]],[W[0],W[2],W[1]],[W[0],W[3],W[2]]]
            for i in range(4):j=(i+1)%4;T+=[[U[i],W[i],W[j]],[U[i],W[j],U[j]]]
            s.flat(T,P)
    s.box(-.4,0,.32,5,.09,.07,P);s.save('brahmos')
def props():
    for k,L,R,n in(('c130',[(5.0,4.9,-.35),(4.6,9.9,-.2)],2.05,4),('a400m',None,2.66,8)):
        D=dict(np.load(G+k+'-m.npz'))
        if D.get('X') is not None:continue
        V=D['V'];s=Sc()
        if k=='a400m':L=[]
        E=[]
        for lo,hi in(((.22,.32),(.46,.56)) if k=='c130' else ((.29,.37),(.57,.66))):
            h=V[:,1].max();q=V[(V[:,1]>lo*h)&(V[:,1]<hi*h)&(V[:,0]<V[:,0].max()*.75)];x=q[:,0].max();t=q[q[:,0]>x-.6];E.append((x,t[:,1].mean(),t[:,2].mean()))
        print(k,np.round(E,2));sc=Sc();sc.V=[V.astype(float)];sc.N=[D['N']];sc.U=[D['U']];sc.T=[str(t) for t in D['T']];sc.ix={t:i for i,t in enumerate(sc.T)};sc.M=[D['M']]
        for x,y,z in E:
            for e in(-1,1):
                sc.lathe((x-.3,e*y,z),(1,0,0),[(0,.42),(.5,.36),(.95,0)],GRY,24)
                for b in range(n):
                    a=b*2*math.pi/n+.35;Q=rx(a);P=[np.array([x,e*y,z])+Q@np.array(p) for p in((-.06,-.12,.3),(.02,-.2,R*.45),(.06,-.17,R*.9),(.06,0,R),(-.02,.17,R*.9),(-.06,.2,R*.45),(.0,.12,.3))];sc.flat([[P[0],P[i],P[i+1]] for i in range(1,6)],['#2b3033','#353b3f']);sc.flat([[P[2]+[.02,0,0],P[3]+[.02,0,0],P[4]+[.02,0,0]]],YL)
        np.savez(G+k+'-m.npz',V=np.concatenate(sc.V).astype(np.float32),N=np.concatenate(sc.N).astype(np.float32),U=np.concatenate(sc.U).astype(np.float32),M=np.concatenate(sc.M).astype(np.int16),T=np.array(sc.T),X=1)
def skin():
    for k,sc in(('c17',2.1),('c130',1.6),('a400m',1.9),('il76',1.9)):
        D=dict(np.load(G+k+'-m.npz'));L=float(np.ptp(D['V'],0).max());T=[]
        for t in D['T']:
            t=json.loads(t)
            if k=='il76' and not t.get('glass'):t['tex']='';t['cols']=t.get('paint') or t['cols']
            if not t.get('glass'):t['panel']=1;t['L']=L/sc
            T.append(json.dumps(t))
        np.savez(G+k+'-m.npz',**{**D,'T':np.array(T)})
for f in (sys.argv[1].split(',') if len(sys.argv)>1 else ['radar','space','fpv','sat','brahmos']):globals()[f]()  # airport, cars, props and skin work on imported models (mtvr, c17, c130, a400m, il76, f35...)
J=json.load(open('meta.json'));J['meta'].update({k:{'k':'bld','n':'U'} for k in('air','radar','space','airworks','armorworks','missileworks','hub')});J['meta'].update({k:{'k':'air','n':'U'} for k in('car-plane','car-oil','car-chips','car-ship','fpv','sat')});J['meta'].update({k:{'k':'bld','n':'U'} for k in ('destroyer','submarine','steel','farm','dockyard')});J['meta']['brahmos']={'k':'missile','n':'U'};json.dump(J,open('meta.json','w'))
