"""Aircraft, drones and ships shaped in code from published sizes. Usage: python3 craft.py j20,e3   then: python3 draw.py j20 stp
loft = body from cross sections, wing = real aerofoil section with hinge and panel lines, so the light behaves like it does on the imported models."""
import sys,os,json,math,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);os.chdir(HERE);os.makedirs('models',exist_ok=True)
A_=sys.argv;sys.argv=['scene.py','rz'] if 0 else ['scene.py','trees_off'];
src=open('scene.py',encoding='utf8').read().split('for f in (sys.argv[1]')[0];exec(compile(src,'scene.py','exec'));sys.argv=A_
LN='#20262b';RUB=['#24282b','#2b3033'];HOT=['#3a3633','#4a4541'];MIS=['#d3d5d0','#c4c7c2']
def spline(x,X,Y):
    """smooth curve through the points without overshoot (Fritsch-Carlson)"""
    X=np.asarray(X,float);Y=np.asarray(Y,float);h=np.diff(X);d=np.diff(Y)/h;m=np.zeros(len(X));m[0],m[-1]=d[0],d[-1]
    for i in range(1,len(X)-1):m[i]=0 if d[i-1]*d[i]<=0 else (h[i-1]+h[i])*3/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
    i=np.clip(np.searchsorted(X,x)-1,0,len(X)-2);t=(x-X[i])/h[i]
    return (2*t**3-3*t**2+1)*Y[i]+(t**3-2*t**2+t)*h[i]*m[i]+(3*t**2-2*t**3)*Y[i+1]+(t**3-t**2)*h[i]*m[i+1]
class Cr(Sc):
    def grid(s,P,m,wrap=False):
        """smooth surface through a grid of points"""
        P=np.asarray(P,float);du=np.gradient(P,axis=0);dv=(np.roll(P,-1,1)-np.roll(P,1,1)) if wrap else np.gradient(P,axis=1)
        if wrap:dv[:,0]=dv[:,-1]=P[:,1]-P[:,-2]
        n=np.cross(du,dv);l=np.linalg.norm(n,axis=2,keepdims=True);n=n/(l+1e-9);f=lambda G:np.stack([G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,:-1],G[1:,1:],G[:-1,1:]],2).reshape(-1,3);s.tri(f(P),f(n),m)
    def loft(s,st,m,y=0,rings=(),seams=(),n=56,k=90,line=LN,w=None):
        """st rows: x, z centre, half width, up, down, squareness (2 = round). rings: stations with a panel line, seams: angles (deg) with a lengthwise line"""
        st=np.array([(*r,2)[:6] if len(r)<6 else r[:6] for r in st],float);o=st[:,0].argsort();st=st[o];L=st[-1,0]-st[0,0];w=w or max(L*.0014,.012)
        x=np.unique(np.r_[np.linspace(st[0,0],st[-1,0],k),st[0,0]+L*np.array([.002,.006,.012]),st[-1,0]-L*np.array([.002,.006,.012])]);q=lambda X:[spline(X,st[:,0],st[:,j]) for j in range(1,6)];y=y if callable(y) else (lambda X,y=y:np.zeros_like(X)+y)
        def ring(X,t,g=0):
            z,a,u,d,e=q(X);c,i=np.cos(t),np.sin(t);p=2/e[:,None];C=np.sign(c)*np.abs(c)**p;I=np.sign(i)*np.abs(i)**p
            return np.stack([np.repeat(X[:,None],len(t),1),y(X)[:,None]+(a[:,None]+g)*C,z[:,None]+np.where(I>0,u[:,None]+g,d[:,None]+g)*I],2)
        t=np.linspace(0,2*math.pi,n+1);s.grid(ring(x,t),m,True);s.ring=ring
        for r in rings:s.grid(ring(np.array([r-w,r+w]),t,w*.5),line,True)
        for a,x0,x1 in seams:
            X=np.linspace(x0,x1,30);z,hw,u,d,e=q(X);dt=w/np.maximum(hw,.05);T=[math.radians(a)-dt,math.radians(a)+dt];s.grid(np.stack([ring(X[i:i+1],np.array([T[0][i],T[1][i]]),w*.5)[0] for i in range(30)]),line)
        return ring
    def wing(s,sec,m,both=True,flaps=(),lines=(),n=26,w=None,edge=None,vert=None):
        """sec rows: leading edge x, y, z, chord, thickness ratio. flaps: (from, to, hinge at) in span and chord fractions; lines: span fractions"""
        sec=np.array(sec,float);t=np.linspace(0,1,n);c=(1-np.cos(math.pi*t))/2;th=lambda c:5*(.2969*np.sqrt(c)-.126*c-.3516*c**2+.2843*c**3-.1036*c**4);S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(sec[:,1:3],axis=0),axis=1))];S/=S[-1];at=lambda v:np.array([np.interp(v,S,sec[:,j]) for j in range(5)]);w=w or max(np.ptp(sec[:,0]-0)+sec[:,3].max(),3)*.0022
        d=sec[-1,1:3]-sec[0,1:3];d=d/(np.linalg.norm(d)+1e-9);nv=np.array([0,-d[1],d[0]]) if vert is None else np.array([0,1.,0])
        for e in ((1,-1) if both else (1,)):
            f=lambda v,c,g,sg:(lambda q:np.array([q[0]-c*q[3],q[1],q[2]])+nv*sg*(th(c)*q[3]*q[4]+g))(at(v))*np.array([1,e,1])
            vs=np.unique(np.r_[S,np.linspace(0,1,7)])
            for sg in(1,-1):
                s.grid([[f(v,x,0,sg) for x in c] for v in vs],m)
                q=lambda a,b,c0,c1:s.grid([[f(a+(b-a)*i/6,c0,w*.35,sg),f(a+(b-a)*i/6,c1,w*.35,sg)] for i in range(7)],LN)
                for a,b,h in flaps:
                    q(a,b,h-w/at((a+b)/2)[3],h+w/at((a+b)/2)[3])
                    for v in(a,b):sp=np.linalg.norm(sec[-1,1:3]-sec[0,1:3]);s.grid([[f(np.clip(v-w/sp,0,1),x,w*.35,sg),f(np.clip(v+w/sp,0,1),x,w*.35,sg)] for x in(np.linspace(h,.985,5) if h>.5 else np.linspace(.01,h,5))],LN)
                for v in lines:sp=np.linalg.norm(sec[-1,1:3]-sec[0,1:3]);s.grid([[f(np.clip(v-w*.7/sp,0,1),x,w*.3,sg),f(np.clip(v+w*.7/sp,0,1),x,w*.3,sg)] for x in np.linspace(.1,.72,7)],LN)
                if edge:s.grid([[f(v,x,w*.4,sg) for x in(0,.01,.03,.05)] for v in vs],edge);s.grid([[f(v,x,w*.4,sg) for x in(.955,.98,1)] for v in vs],edge)
            s.flat([[f(1,c[i],0,1),f(1,c[i+1],0,1),f(1,c[i+1],0,-1)] for i in range(n-1)]+[[f(1,c[i],0,1),f(1,c[i+1],0,-1),f(1,c[i],0,-1)] for i in range(n-1)],m)
    def glass(s,st,frames=(),m=GLS):r=s.loft(st,m,n=40,k=40);t=np.linspace(0,2*math.pi,41);[s.grid(r(np.array([x-.045,x+.045]),t,.015),['#4d565c'],True) for x in frames]
    def nozzle(s,x,y,z,r,l=.9,m=HOT,pet=15):
        s.lathe((x,y,z),(-1,0,0),[(-.05,r*1.03),(l*.3,r*1.02),(l,r*.8),(l*.98,r*.72),(l*.2,r*.66),(l*.15,0)],m,40)
        for i in range(pet):a=i*2*math.pi/pet;c,q=math.cos(a),math.sin(a);s.tube((x-l*.3,y+c*r*1.02,z+q*r*1.02),(x-l,y+c*r*.81,z+q*r*.81),r*.022,DK,5)
    def pod(s,x,y,z,r,l,m,fan=True):
        """jet engine pod, intake at the front"""
        s.lathe((x,y,z),(-1,0,0),[(.12*l,0),(.12*l,r*.78),(.0,r*.86),(-.01*l,r*.93),(.06*l,r),(.42*l,r*1.02),(.72*l,r*.86),(.74*l,r*.62),(l,r*.42),(1.12*l,0)],m,36);s.lathe((x,y,z),(-1,0,0),[(.05*l,r*.24),(.02*l,0)],GRY,16);s.lathe((x,y,z),(-1,0,0),[(.1*l,0),(.1*l,r*.8)],DK,30);s.lathe((x,y,z),(-1,0,0),[(.24*l,r*1.022),(.25*l,r*1.022)],LN,36);s.lathe((x,y,z),(-1,0,0),[(.72*l,r*.6),(1.12*l,.02)],HOT,24)
    def prop(s,x,y,z,R,n=4,m=RUB,hub=.12,spin=.4):
        s.lathe((x-R*.12,y,z),(1,0,0),[(0,R*hub),(R*.14,R*hub),(R*.34,0)],MIS,20)
        for i in range(n):
            a=i*2*math.pi/n+spin;Q=rx(a);P=[np.array([x,y,z])+Q@np.array(p) for p in((-.02*R,-.05*R,R*.1),(.02*R,.06*R,R*.1),(.03*R,.085*R,R*.55),(.02*R,.07*R,R*.93),(0,0,R),(-.03*R,-.07*R,R*.9),(-.03*R,-.07*R,R*.5))];s.flat([[P[0],P[j],P[j+1]] for j in range(1,6)],m)
    def store(s,x,y,z,l,r,m=MIS,fin=True,pyl=.35):
        s.lathe((x-l/2,y,z),(1,0,0),[(0,r*.7),(0,r),(l*.86,r),(l*.95,r*.6),(l,0)],m,20)
        if fin:[s.box(x-l*.44,y,z,l*.1,r*5,r*.18,m,R=rx(a)) for a in(.785,-.785)];[s.box(x+l*.12,y,z,l*.07,r*4,r*.18,m,R=rx(a)) for a in(.785,-.785)]
        if pyl:s.box(x,y,z+r*.6,l*.36,.09,pyl,STL)
SPEC={}
def craft(kind='air',nat='U',**kw):
    def d(f):SPEC[f.__name__.strip('_')]=(f,kind,nat,kw);return f
    return d
def pal(*c):return list(c)
for part in('jets','big','drones','ships','land','build'):
    if os.path.exists(f'craft_{part}.py'):exec(compile(open(f'craft_{part}.py',encoding='utf8').read(),f'craft_{part}.py','exec'))
if __name__=='__main__':
    ids=list(SPEC) if sys.argv[1]=='all' else sys.argv[1].split(',');J=json.load(open('meta.json',encoding='utf8'))
    for k in ids:
        f,kind,nat,kw=SPEC[k];s=Cr();s.id=k;f(s,**kw);s.save(k);J['meta'][k]={**{a:b for a,b in J['meta'].get(k,{}).items()},'k':kind,'n':nat}
    json.dump(J,open('meta.json','w',encoding='utf8'))
