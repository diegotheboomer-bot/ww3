# tanks and the newer guns, launchers and air-defence vehicles. x forward, metres, ground at 0
def camo(c,dig=False,sc=9.):return dict(cols=[lin(x) for x in c],camo=-2 if dig else -1,sc=sc,px=.13)
US=camo(['#a8936a','#a28d64','#b09b73','#a8936a']);NATO=camo(['#4f5f3c','#4f5f3c','#5b4431','#262a25']);RUS=camo(['#515d3b','#515d3b','#8f7f56','#2a2e26'],sc=11);GRN=camo(['#5b6947','#535f41','#63714e','#5b6947']);CND=camo(['#5e6d42','#5e6d42','#a49363','#39422c'],True);SND=camo(['#aa9a74','#a3936d','#b3a37d','#aa9a74']);IDN=camo(['#6d6b48','#6d6b48','#a08d5f','#474a34']);TRK=['#2b2a28','#343230'];WHL=['#4f5148','#474940'];OPT={'glass':True,'cols':[[.01,.013,.016]]}
def rings(s,R,m,top=True,cap=None):
    """stack of outlines (z, points): sloped armour plates"""
    P=[np.array([(x,y,z if not isinstance(z,(list,tuple)) else z[i]) for i,(x,y) in enumerate(o)],float) for z,o in R];n=len(P[0]);T=[]
    for a,b in zip(P[:-1],P[1:]):
        for i in range(n):j=(i+1)%n;T+=[[a[i],a[j],b[j]],[a[i],b[j],b[i]]]
    s.flat(T,m)
    if top:c=P[-1].mean(0);s.flat([[c,P[-1][i],P[-1][(i+1)%n]] for i in range(n)],cap or m)
mir=lambda h:[(x,y) for x,y in h]+[(x,-y) for x,y in h[::-1]]
def side(s,prof,y0,y1,m):
    """plate cut from a side outline (x, z)"""
    A=[np.array([x,y0,z]) for x,z in prof];B=[np.array([x,y1,z]) for x,z in prof];n=len(A);T=[]
    for i in range(n):j=(i+1)%n;T+=[[A[i],A[j],B[j]],[A[i],B[j],B[i]]]
    for P in(A,B):c=sum(P)/n;T+=[[c,P[i],P[(i+1)%n]] for i in range(n)]
    s.flat(T,m)
def running(s,L,W,n,r,tw=.62,top=.95,gap=None,front=True,rol=3):
    """tracks with links, road wheels, sprocket and idler. Tracks stand proud of the hull, so they show from above"""
    h=L/2;yo=W/2;a0,a1=h*.74,-h*.72;xs=np.linspace(a0,a1,n) if gap is None else np.array(gap)*h;zi=top-.32;path=[(h*.93,zi+.30),(h*.985,zi+.05),(h*.95,zi-.2),(xs[0]+r*.45,.1),(xs[-1]-r*.45,.1),(-h*.93,zi-.25),(-h*.985,zi),(-h*.94,zi+.26),(-h*.8,top-.02),(h*.8,top-.02)]
    for e in(1,-1):
        yc=e*(yo-tw/2);P=[np.array(p,float) for p in path]+[np.array(path[0],float)]
        for a,b in zip(P[:-1],P[1:]):
            d=b-a;l=np.linalg.norm(d);u=d/l;k=max(1,int(l/.17))
            for i in range(k):
                c=a+d*(i+.5)/k;R=ry(-math.atan2(u[1],u[0]));s.box(c[0],yc,c[1],l/k*.86,tw,.075,TRK[i%2],R=R);s.box(c[0],yc,c[1],l/k*.3,tw*1.03,.11,'#201f1e',R=R)
        for x in xs:
            z=r+.12;s.lathe((x,yc-e*tw*.3,z),(0,e,0),[(0,r),(tw*.68,r),(tw*.68,r*.8),(tw*.6,r*.74),(tw*.62,r*.34),(tw*.74,r*.28),(tw*.76,0)],'#2c2c2b',30);s.lathe((x,yc-e*tw*.3,z),(0,e,0),[(tw*.66,r*.8),(tw*.585,r*.73),(tw*.605,r*.34),(tw*.745,r*.28),(tw*.765,0)],WHL,30)
            for i in range(8):a=i*math.pi/4;s.box(x+math.cos(a)*r*.52,yc+e*tw*.32,z+math.sin(a)*r*.52-.03,.05,.04,.06,DK)
        for x,rr in((h*.86,.29),(-h*.86,.31)):s.lathe((x,yc-e*tw*.3,zi),(0,e,0),[(0,rr),(tw*.6,rr),(tw*.6,rr*.5),(tw*.68,rr*.4),(tw*.68,0)],WHL,22);[s.box(x+math.cos(i*.628)*rr,yc+e*tw*.2,zi+math.sin(i*.628)*rr-.03,.07,.1,.07,TRK) for i in range(10)]
def person(s,x,y,z,k=('#5c6148','#4f543e')):s.loft([(x+.14,z+.28,.12,.1,.24),(x-.02,z+.28,.23,.2,.3),(x-.16,z+.28,.13,.1,.24)],['#5c6148','#4f543e'],y=y,n=18,k=10,rings=());s.ball(x+.02,y,z+.62,.135,'#8a6b50',16);s.ball(x-.01,y,z+.66,.155,k[0],18,0)
def mg(s,x,y,z,l=1.4,a=0.):s.tube((x,y,z),(x,y,z+.22),.035,STL,6);s.box(x+.1,y,z+.2,.6,.12,.14,DK);s.tube((x+.4,y,z+.27),(x+.4+l*.62,y,z+.29),.022,DK,6);s.box(x-.02,y-.17,z+.16,.24,.18,.2,OLV)
def hatch(s,x,y,z,r=.36,m=None,cup=True):
    s.lathe((x,y,z),(0,0,1),[(0,r*1.25),(.14 if cup else .05,r*1.18),(.14 if cup else .05,0)],m,24);s.lathe((x,y,z),(0,0,1),[(.15 if cup else .06,r*.86),(.19 if cup else .1,r*.8),(.2 if cup else .11,0)],m,22)
    if cup:[s.box(x+math.cos(a)*r*1.12,y+math.sin(a)*r*1.12,z+.05,.05,.2,.11,OPT,a) for a in np.arange(8)*math.pi/4]
def barrel(s,x,z,l,r,ev=.5,m=OLV,up=0.,brake=False,sleeve=4):
    d=np.array([math.cos(up),0,math.sin(up)]);o=np.array([x,0,z]);s.lathe(o,d,[(0,r*1.5),(.5,r*1.42),(.52,r*1.14),(l*ev,r*1.1),(l*ev+.02,r*1.62),(l*ev+.75,r*1.62),(l*ev+.78,r*1.06),(l-.16,r),(l-.15,r*1.25),(l,r*1.25),(l,r*.6),(l-.4,r*.55)],m,20)
    for i in range(sleeve):q=l*(ev+.12+i*(.8-ev)/sleeve) if i else l*ev*.62;s.lathe(o,d,[(q,r*1.2),(q+.05,r*1.2)],LN,18)
    if brake:s.lathe(o,d,[(l-.05,r*1.2),(l,r*1.8),(l+.42,r*1.9),(l+.46,r*1.1)],m,18);[s.box(*(o+d*(l+.12+i*.16)),.07,r*3.9,r*1.4,DK,R=ry(-up)) for i in range(2)]
def smoke(s,x,y,z,n=4,a=.7):
    for e in(1,-1):
        for i in range(n):R=rz(e*(a+i*.12));d=R@np.array([.8,0,.6]);o=np.array([x-i*.13,e*(y+i*.03),z+(i%2)*.13]);s.tube(o,o+d*.27,.052,DK,10)
def stow(s,x,w,z,l=.6,hh=.42,m=None):
    """bustle rack with rails and kit"""
    for k in(0,.5,1):s.tube((x,-w/2,z+hh*k),(x-l,-w/2,z+hh*k),.02,STL,5);s.tube((x,w/2,z+hh*k),(x-l,w/2,z+hh*k),.02,STL,5);s.tube((x-l,-w/2,z+hh*k),(x-l,w/2,z+hh*k),.02,STL,5)
    n=int(w/.35);[s.tube((x-l,-w/2+w*i/n,z),(x-l,-w/2+w*i/n,z+hh),.016,STL,5) for i in range(n+1)];cs=[['#6b6a4b','#5e5d41'],['#7d7455','#6f674a'],OLV];random.seed(int(w*50))
    q=-w/2+.1
    while q<w/2-.35:b=random.uniform(.3,.6);b=min(b,w/2-.05-q);s.box(x-l*.48,q+b/2,z+.03,l*.8,b*.92,hh*random.uniform(.7,1.05),random.choice(cs));q+=b
def bricks(s,x0,x1,y,z,rows,e,m,w=.36,hh=.24,lean=0.):
    n=int(abs(x0-x1)/w)
    for j in range(rows):
        for i in range(n):s.box(x0-w*(i+.5),e*(y-lean*j),z-j*hh,w*.92,.12,hh*.9,m)
def tank_hull(s,L,W,H,n,r,m,skirt='full',glacis=.3,deck='grille',nose=.55,gap=None,drv=0.,lip=1.0,eramat=None,skz=.5,split=6,fuel=False,rear=0):
    h=L/2;yi=W/2-.62;top=H-.32;running(s,L,W,n,r,top=top-.03,gap=gap);side(s,[(h*.86,.42),(h*.985,nose+.18),(h*(1-glacis*1.1),H-.06),(h*.36,H),(-h*.97,H-(rear or 0)),(-h*.985,.72),(-h*.88,.42)],-yi,yi,m)
    yf=W/2-.1
    for e in(1,-1):
        side(s,[(h*(1-glacis*.82),H-.13),(h*.4,H-.02),(-h*.9,H-.03-(rear or 0)),(-h*.93,H-.2),(-h*.9,top+.02),(h*.9,top+.02),(h*.93,top+.06)],e*yi*.98,e*yf,m)
        if skirt!='none':
            x0,x1=h*.9,-h*(.93 if skirt in('full','era') else .5 if skirt=='part' else .93);k=split
            for i in range(k):
                a=x0+(x1-x0)*i/k;b=x0+(x1-x0)*(i+1)/k;z0=skz+(.16 if i in(0,k-1) else 0);side(s,[(a-.015,top+.06),(b+.015,top+.06),(b+.015,z0),(a-.015,z0+(.1 if i==0 else 0))],e*(yf+.0),e*(yf+(.075 if skirt!='rub' else .035)),m if skirt!='rub' else ['#33352f','#2c2e29'])
                if skirt!='rub':[s.box(a+(b-a)*q,e*(yf+.08),top-.06,.06,.04,.06,DK) for q in(.25,.75)]
            if skirt=='era' or eramat:bricks(s,x0-.05,h*-.12,W/2+.0,top-.2,2,e,eramat or m)
        for i in range(3):s.box(-h*.2-i*h*.2,e*(yi+.26),H-.03,h*.17,.36,.17,m if i%2 else OLV);s.box(-h*.2-i*h*.2,e*(yi+.26),H+.14,h*.02,.38,.02,DK)
        s.tube((h*.55,e*(yi+.32),H+.02),(-h*.08,e*(yi+.32),H+.02),.025,STL,6);s.box(h*.93*lip,e*(yi*.86),top+.06,.12,.3,.2,DK);s.lathe((h*.96*lip,e*(yi*.86),top+.17),(1,0,0),[(0,.075),(.04,.07),(.04,0)],LINE,14)
    hatch(s,h*(1-glacis)-.45,drv*yi,H-.03,.3,m,False);[s.box(h*(1-glacis)-.06,drv*yi+q*.24,H-.01,.07,.18,.1,OPT,-q*.35) for q in(-1,0,1)]
    x=-h*.7;w=yi*1.86
    if deck=='grille':
        for q in(-1,1):s.box(x,q*w*.25,H-.01,h*.4,w*.44,.04,DK);[s.box(x-h*.18+i*h*.4/11,q*w*.25,H+.0,.05,w*.43,.06,m) for i in range(11)]
    elif deck=='fan':
        for q in(-1,1):s.lathe((x,q*w*.25,H-.02),(0,0,1),[(0,w*.225),(.07,w*.22),(.07,w*.19),(.02,w*.19),(.02,0)],DK,30);[s.box(x,q*w*.25,H+.035,w*.4,.03,.03,STL,k*math.pi/6) for k in range(6)]
        s.box(x+h*.26,0,H-.01,h*.1,w*.9,.05,DK)
    elif deck=='cross':
        s.box(x+.1,0,H-.01,h*.42,w*.92,.04,DK);[s.box(x+.1,-w*.44+i*w*.88/13,H,h*.41,.045,.06,m) for i in range(14)];s.box(x+h*.27,0,H,h*.08,w*.9,.06,m)
    s.box(-h*.95,0,H*.52,.2,w*.8,.3,DK)
    if fuel:
        for q in(-1,1):s.lathe((-h*1.02,q*.72-.52,H-.12),(0,1,0),[(0,0),(0,.27),(1.04,.27),(1.04,0)],m,24);[s.lathe((-h*1.02,q*.72-.52,H-.12),(0,1,0),[(p,.28),(p+.05,.28)],DK,24) for p in(.2,.8)]
        s.tube((-h*1.0,-1.3,H-.55),(-h*1.0,1.3,H-.55),.13,['#6d5a3c','#5f4e33'],12)
def turret(s,R,m,H):rings(s,[(H+z,mir(o)) for z,o in R],m)
@craft('gnd','U')
def m60a3(s):
    m=camo(['#56633f','#56633f','#8d7a53','#2b2f27']);tank_hull(s,6.95,3.63,1.72,6,.36,m,'none',.34,'grille',drv=0);H=1.72
    s.loft([(1.75,H+.4,.35,.3,.25),(1.2,H+.4,.8,.42,.36),(.2,H+.4,1.22,.48,.4),(-.8,H+.42,1.15,.45,.38),(-1.7,H+.45,.8,.36,.28),(-1.95,H+.45,.3,.2,.15)],m,rings=(),n=44,k=50);s.box(1.62,0,H+.18,.6,1.1,.5,m);s.box(1.95,.0,H+.5,.45,.7,.42,GRY);barrel(s,1.8,H+.42,4.9,.075,.62,m)
    s.lathe((-.35,-.45,H+.82),(0,0,1),[(0,.52),(.2,.5),(.5,.42),(.55,0)],m,26);s.tube((.0,-.45,H+1.15),(1.0,-.45,H+1.17),.03,DK,8);hatch(s,-.4,.5,H+.86,.32,m,False);person(s,-.45,.5,H+.8);smoke(s,.75,1.1,H+.35);stow(s,-1.75,1.7,H+.3);s.tube((-1.4,.8,H+.7),(-1.75,.8,H+2.9),.016,DK,5);[s.box(.2,e*1.18,H+.72,.4,.14,.2,m) for e in(1,-1)]
def abrams(s,m,sep):
    H=1.55;tank_hull(s,7.93,3.66,H,7,.33,m,'full',.42,'grille',nose=.5,drv=0,split=7,skz=.55,rear=-.12)
    turret(s,[(.06,[(1.85,.62),(1.55,1.45),(-.4,1.72),(-2.5,1.5)]),(.34,[(2.15,.6),(1.75,1.62),(-.4,1.8),(-2.65,1.58)]),(.92,[(.95,.5),(.6,1.2),(-.4,1.38),(-2.62,1.3)])],m,H)
    s.box(1.75,0,H+.16,1.0,.72,.56,m);barrel(s,2.1,H+.45,4.9,.085,.42,m);z=H+.92
    hatch(s,-.55,-.62,z,.36,m);hatch(s,-.6,.6,z,.36,m,False);s.box(.3,-.66,z-.02,.55,.52,.36,m);s.box(.59,-.66,z+.05,.03,.4,.22,OPT);mg(s,-.4,.62,z+.12,1.1);person(s,-.62,.6,z-.05)
    if sep:s.cyl(-.5,-.62,z+.18,.2,.12,DK);s.box(-.45,-.62,z+.3,.55,.36,.34,m);s.box(-.15,-.46,z+.36,.1,.16,.2,OPT);s.tube((-.2,-.72,z+.5),(1.0,-.72,z+.52),.03,DK,8);s.cyl(.25,.72,z,.24,.2,GRY);s.box(.25,.72,z+.2,.32,.36,.3,m);s.box(.42,.72,z+.26,.03,.26,.18,OPT);bricks(s,3.3,-1.2,1.92,1.2,2,1,m,.42,.3);bricks(s,3.3,-1.2,1.92,1.2,2,-1,m,.42,.3);s.box(-2.2,-.2,z,.7,.9,.3,GRY);[s.box(-1.1,e*1.62,H+.5,1.0,.26,.3,m) for e in(1,-1)]
    else:s.lathe((-.55,-.62,z+.1),(0,0,1),[(0,.42),(.12,.4),(.12,0)],m,24);mg(s,-.25,-.62,z+.2,1.5)
    smoke(s,1.0,1.42,H+.66,4);[s.box(-1.7,q*.45,z-.0,1.0,.8,.04,m) for q in(-1,1)];stow(s,-2.62,2.5,H+.35,.55,.42);[s.tube((-2.3,e*1.1,z),(-2.6,e*1.1,z+2.3),.016,DK,5) for e in(1,-1)];[s.box(-1.4,e*1.63,H+.45,1.3,.2,.32,OLV) for e in(1,)]
@craft('gnd','U')
def m1a1(s):abrams(s,US,False)
@craft('gnd','U')
def sepv3(s):abrams(s,camo(['#9d8a63','#97845d','#a5926b','#9d8a63']),True)
@craft('gnd','E')
def leo2(s):
    m=NATO;H=1.62;tank_hull(s,7.7,3.76,H,7,.35,m,'full',.36,'fan',drv=-.45,split=6,skz=.56)
    turret(s,[(.05,[(2.0,.5),(1.05,1.42),(-.9,1.5),(-2.3,1.3)]),(.42,[(3.05,.42),(1.35,1.66),(-.9,1.72),(-2.55,1.42)]),(.82,[(1.35,.4),(.75,1.3),(-.9,1.5),(-2.5,1.35)])],m,H);z=H+.82
    s.box(1.55,0,H+.2,1.3,.66,.55,m);barrel(s,2.1,H+.46,5.6,.085,.36,m);hatch(s,-.35,-.66,z,.36,m);hatch(s,-.45,.66,z,.33,m,False);s.cyl(.42,-.5,z,.2,.26,GRY);s.box(.42,-.5,z+.26,.3,.36,.28,m);s.box(.58,-.5,z+.3,.03,.26,.18,OPT);s.box(.75,.38,z-.02,.62,.5,.26,m);s.box(1.07,.38,z+.02,.03,.36,.17,OPT);mg(s,-.3,.7,z+.1,1.1);person(s,-.46,.66,z-.05);smoke(s,-.95,1.6,H+.5,4,.5);stow(s,-2.5,2.4,H+.3);s.cyl(-1.9,.0,z,.42,.12,m);[s.tube((-2.2,e*1.1,z),(-2.55,e*1.1,z+2.2),.016,DK,5) for e in(1,-1)];s.box(-1.7,-.7,z,.7,.6,.18,m)
@craft('gnd','E')
def leclerc(s):
    m=NATO;H=1.52;tank_hull(s,6.88,3.6,H,6,.35,m,'full',.32,'grille',drv=-.35,split=5,skz=.5,rear=-.1)
    turret(s,[(.05,[(1.7,.42),(1.35,1.35),(-.8,1.5),(-2.5,1.45)]),(.45,[(2.05,.4),(1.75,1.62),(-.8,1.72),(-2.7,1.62)]),(.86,[(1.2,.36),(.95,1.38),(-.8,1.52),(-2.68,1.5)])],m,H);z=H+.86
    s.box(1.55,0,H+.2,1.1,.6,.52,m);barrel(s,2.0,H+.44,5.6,.085,.5,m,sleeve=6);hatch(s,-.15,.62,z,.36,m);hatch(s,-.25,-.68,z,.33,m,False);s.box(.55,-.72,z-.02,.8,.62,.36,m);s.box(.96,-.72,z+.04,.03,.44,.24,OPT);s.cyl(.55,.55,z,.24,.3,GRY);s.box(.55,.55,z+.3,.42,.4,.32,m);s.box(.77,.55,z+.36,.03,.28,.2,OPT);mg(s,-.2,-.7,z+.08,.9);person(s,-.16,.62,z-.02);[s.box(-1.5,q*.8,z,1.1,.9,.06,m) for q in(-1,1)];[s.box(-1.7-i*.42,e*1.68,H+.3,.38,.24,.42,m) for i in range(3) for e in(1,-1)];smoke(s,-1.0,1.6,H+.62,4,1.0);[s.tube((-2.4,e*1.2,z),(-2.75,e*1.2,z+2.2),.016,DK,5) for e in(1,-1)];stow(s,-2.7,2.2,H+.35,.4,.38)
@craft('gnd','E')
def chal2(s):
    m=SND;H=1.6;tank_hull(s,7.6,3.55,H,6,.38,m,'full',.34,'cross',drv=0,split=5,skz=.5);h=3.8
    turret(s,[(.05,[(1.9,.4),(.95,1.4),(-1.0,1.5),(-2.3,1.2)]),(.36,[(2.45,.36),(1.15,1.6),(-1.0,1.68),(-2.45,1.3)]),(.9,[(.85,.3),(.35,1.05),(-1.0,1.35),(-2.4,1.2)])],m,H);z=H+.9
    s.box(1.55,0,H+.2,1.2,.6,.5,m);barrel(s,2.0,H+.44,5.5,.085,.48,m);s.box(1.8,0,H+.72,.75,.52,.3,m);hatch(s,-.4,-.6,z,.4,m);s.cyl(.22,-.55,z,.19,.42,GRY);s.ball(.22,-.55,z+.52,.2,m,18);s.box(.4,-.55,z+.44,.06,.2,.18,OPT);hatch(s,-.45,.62,z,.34,m,False);mg(s,-.3,.66,z+.1,1.0);person(s,-.46,.62,z-.05);smoke(s,1.2,1.2,H+.4,5,.55);stow(s,-2.4,2.2,H+.25,.6,.5);[s.tube((-2.1,e*1.0,z),(-2.4,e*1.0,z+2.3),.016,DK,5) for e in(1,-1)];s.box(-1.7,.6,z,.8,.7,.24,m);bricks(s,3.1,-1.6,1.84,1.25,1,1,m,.62,.5);bricks(s,3.1,-1.6,1.84,1.25,1,-1,m,.62,.5)
def soviet(s,m,kind):
    H=1.28 if kind!='t99' else 1.45;L,W,n,r={'t72':(6.95,3.59,6,.4),'t80':(7.0,3.6,6,.36),'t90':(6.86,3.7,6,.4),'t90s':(6.86,3.6,6,.4),'t96':(6.5,3.45,6,.4),'t99':(7.5,3.7,6,.4)}[kind];gap=(.68,.42,.13,-.12,-.42,-.68) if kind=='t80' else None
    tank_hull(s,L,W,H,n,r,m,'full' if kind in('t90','t99') else 'rub',.36,'cross',nose=.5,gap=gap,drv=0,split=6,skz=.52,eramat=m if kind!='t96' else None,fuel=kind in('t72','t80','t90s','t96'));h=L/2;z=H+.62
    if kind in('t72','t80','t90s'):
        s.loft([(1.75,H+.3,.3,.18,.26),(1.45,H+.3,.75,.3,.28),(.7,H+.32,1.25,.36,.3),(-.2,H+.32,1.32,.36,.3),(-1.0,H+.3,.95,.3,.28),(-1.35,H+.28,.3,.14,.2)],m,n=48,k=46)
        for e in(1,-1):
            for i in range(6):a=e*(.28+i*.235);R=rz(a)@ry(-.42);c,q=math.cos(a),math.sin(a);s.box(.32+c*1.42,q*1.38,H+.16,.5,.32,.22,m,R=R);s.box(.32+c*1.16,q*1.12,H+.4,.38,.28,.13,m,R=rz(a)@ry(-.15))
        for i in range(5):[s.box(.55-i*.42,e*(1.0+.0*i),H+.6-.05*i*0,.36,.42,.07,m,-e*.12*i) for e in(1,-1)]
        stow(s,-1.25,1.7,H+.12,.5,.36);z=H+.66
    else:
        big=kind=='t99';turret(s,[(.04,[(1.35,.4),(.9,1.25),(-.6,1.42),(-1.9,1.2)]),(.3,[(2.3 if big else 1.95,.36),(1.0,1.62 if big else 1.5),(-.6,1.68 if big else 1.55),(-2.3 if kind!='t96' else -1.8,1.38)]),(.72 if big else .66,[(1.1,.34),(.45,1.15),(-.6,1.3),(-2.25 if kind!='t96' else -1.75,1.22)])],m,H);z=H+(.72 if big else .66)
        for e in(1,-1):
            for i in range(4):f=(i+.5)/4;x=2.1-1.05*f if big or kind=='t90' else 1.8-.75*f;y=.42+1.05*f;s.box(x-.28,e*y,H+.34,.46,.32,.1,m,R=rz(e*.62)@ry(.42))
            [s.box(.35-i*.46,e*1.52,H+.12,.42,.2,.42,m) for i in range(4)]
        if kind=='t90':s.box(-2.15,0,H+.1,.7,2.3,.52,m);stow(s,-2.5,2.0,H+.14,.45,.42);[s.box(-2.62+0*i,-1.0+i*.2,H-.05,.03,.03,.75,STL) for i in range(11)]
        else:stow(s,-2.25 if big else -1.8,2.2,H+.18,.55,.42)
    s.box(1.55,0,H+.13,.7,.5,.4,m);barrel(s,1.75,H+.36,5.6,.08,.56,m,sleeve=5);hatch(s,-.3,-.52,z-.02,.36,m);hatch(s,-.2,.55,z-.02,.32,m,False);person(s,-.32,-.52,z-.02);mg(s,.05,-.55,z+.12,1.35)
    s.box(.75,.55,z-.1,.5,.42,.4,m);s.box(1.01,.55,z,.03,.3,.2,OPT);smoke(s,.7,1.0 if kind in('t72','t80','t90s') else 1.25,H+.42,4,.5)
    if kind in('t72','t80','t90s','t96'):s.tube((-1.5,-.75,H+.52),(-1.5,.55,H+.52),.12,m,12)
    if kind=='t90':s.cyl(-.75,-.2,z,.22,.2,DK);s.box(-.72,-.2,z+.2,.6,.4,.36,m);s.box(-.4,-.08,z+.28,.05,.18,.18,OPT);s.tube((-.45,-.3,z+.42),(.8,-.3,z+.44),.03,DK,8)
    if kind=='t99':s.cyl(-1.35,.6,z,.2,.18,GRY);s.box(-1.35,.6,z+.18,.34,.34,.3,GRY);s.box(-1.17,.6,z+.23,.03,.24,.18,OPT);s.cyl(.25,-.05,z,.2,.24,GRY);s.box(.25,-.05,z+.24,.34,.36,.3,m);s.box(.43,-.05,z+.3,.03,.24,.18,OPT)
    if kind=='t80':
        for e in(1,-1):[s.box(-h*.56-i*.18,e*1.82,H-.72,.03,.03,.6,STL) for i in range(9)];[s.tube((-h*.55,e*1.82,H-.7+q*.15),(-h*.97,e*1.82,H-.7+q*.15),.016,STL,5) for q in range(5)]
        s.lathe((-h*.98,0,H-.3),(-1,0,0),[(0,.42),(.3,.42),(.3,.34),(.05,.32)],DK,26)
    s.tube((-1.1,.85,z-.1),(-1.4,.85,z+2.1),.016,DK,5)
@craft('gnd','R')
def t72b3(s):soviet(s,RUS,'t72')
@craft('gnd','R')
def t80bvm(s):soviet(s,GRN,'t80')
@craft('gnd','R')
def t90m(s):soviet(s,camo(['#4a5636','#4a5636','#77704d','#24281f'],sc=11),'t90')
@craft('gnd','T')
def t90s(s):soviet(s,IDN,'t90s')
@craft('gnd','C')
def t96a(s):soviet(s,CND,'t96')
@craft('gnd','C')
def t99a(s):soviet(s,CND,'t99')
@craft('gnd','C')
def t15(s):
    m=CND;H=1.5;tank_hull(s,6.9,3.3,H,6,.33,m,'full',.3,'grille',drv=-.3,split=6,skz=.55);z=H+.76
    turret(s,[(.05,[(1.2,.4),(.8,1.1),(-.8,1.25),(-2.2,1.05)]),(.32,[(1.75,.36),(1.0,1.36),(-.8,1.45),(-2.4,1.2)]),(.76,[(.9,.34),(.5,1.05),(-.8,1.18),(-2.35,1.08)])],m,H);s.box(1.3,0,H+.18,.8,.52,.46,m);barrel(s,1.7,H+.4,4.9,.066,.42,m,brake=True);hatch(s,-.4,.55,z,.34,m);hatch(s,-.4,-.55,z,.32,m,False);person(s,-.4,.55,z-.03);s.box(.55,-.5,z-.02,.55,.46,.36,m);s.box(.84,-.5,z+.04,.03,.32,.24,OPT);s.cyl(.3,.45,z,.2,.26,GRY);s.box(.3,.45,z+.26,.34,.36,.3,m);s.box(.48,.45,z+.32,.03,.24,.18,OPT);mg(s,-.3,-.6,z+.08,1.2);smoke(s,-1.2,1.35,H+.5,4,.7);stow(s,-2.4,2.0,H+.2,.6,.45);[s.box(-.5-i*.42,e*1.42,H+.14,.38,.16,.4,m) for i in range(4) for e in(1,-1)];s.tube((-1.9,.8,z),(-2.2,.8,z+2.1),.016,DK,5)
# newer guns and air defence
def wheelset(s,xs,y,r,w=.42,m=['#23272a','#2a2e31'],hub=OLV):
    for x in xs:
        for e in(1,-1):
            s.lathe((x,e*(y-w),r),(0,e,0),[(0,r*.7),(0,r*.93),(.05,r),(w-.05,r),(w,r*.92),(w,r*.62),(w-.08,r*.56),(w-.1,r*.24),(w,r*.2),(w,0)],m,34);s.lathe((x,e*(y-w),r),(0,e,0),[(w-.01,r*.6),(w-.085,r*.54),(w-.095,r*.24),(w+.01,r*.2),(w+.01,0)],hub,26)
            for i in range(22):a=i*2*math.pi/22;s.box(x+math.cos(a)*r*.985,e*(y-w/2),r+math.sin(a)*r*.985,.07,w*.96,.05,['#1b1e20'],R=ry(-a+math.pi/2))
def spgun(s,L,W,H,n,r,m,tw,th,gl,gr=.1,up=.22,back=0.,wh=False):
    tank_hull(s,L,W,H,n,r,m,'none' if not wh else 'full',.3,'x',drv=-.55,split=6);h=L/2;x1=-h*.93;x0=x1+L*.6
    rings(s,[(H+.02,mir([(x0,tw*.32),(x0-.25,tw*.48),(x1,tw*.48)])),(H+th*.35,mir([(x0+.1,tw*.3),(x0-.15,tw*.5),(x1-.05,tw*.5)])),(H+th,mir([(x0-.75,tw*.26),(x0-.85,tw*.42),(x1+.05,tw*.45)]))],m);z=H+th
    s.box(x0-.1,0,H+th*.28,.7,.75,.75,m);barrel(s,x0+.1,H+th*.5,gl,gr,.12,m,up,True,3);hatch(s,x0-1.7,-tw*.24,z,.36,m);hatch(s,x0-1.75,tw*.24,z,.33,m,False);person(s,x0-1.75,tw*.24,z-.03);mg(s,x0-1.35,-tw*.24,z+.14,1.2);[s.box(x1+.6+i*1.0,e*tw*.5,H+.3,.85,.16,.6,m) for i in range(2) for e in(1,-1)];smoke(s,x0-.6,tw*.44,H+th*.66,4,.5);stow(s,x1,tw*.8,H+.3,.45,.5);[s.box(h*.35,q*.45,H,.9,.7,.05,DK) for q in(-1,1)];[s.box(h*.35,q*.45,H+.02+0*i,.05,.68,.06,m) for q in(-1,1) for i in range(1)];s.tube((x1+.3,tw*.35,z),(x1,tw*.35,z+2.2),.016,DK,5);s.tube((h*.82,0,H-.1),(h*.72,0,H+.95),.05,STL,6)
@craft('gnd','R')
def koalitsiya(s):spgun(s,7.4,3.5,1.35,6,.4,RUS,3.1,1.25,8.0,.1)
@craft('gnd','T')
def k9(s):spgun(s,7.44,3.4,1.5,6,.36,camo(['#8f8259','#8f8259','#5f6641','#6d5b3d']),3.1,1.1,8.0,.1)
@craft('gnd','C')
def pgz09(s):
    m=CND;H=1.5;tank_hull(s,6.7,3.2,H,6,.36,m,'none',.32,'grille',drv=-.4);z=H+1.05
    rings(s,[(H+.02,mir([(1.0,.7),(.7,.95),(-1.6,.95)])),(H+.4,mir([(1.15,.7),(.75,1.05),(-1.75,1.05)])),(z,mir([(.7,.55),(.45,.85),(-1.6,.85)]))],m)
    for e in(1,-1):s.box(.1,e*1.3,H+.42,1.5,.42,.55,m);s.lathe((.8,e*1.32,H+.68),(1,0,.22),[(0,.1),(.7,.09),(.72,.055),(3.0,.05),(3.02,.085),(3.35,.085),(3.36,0)],STL,14);[s.tube((-.6,e*(1.3+q*.16),H+1.05),(.8,e*(1.3+q*.16),H+1.18),.08,OLV,12) for q in(-1,1)]
    s.cyl(-1.35,0,z,.24,.5,GRY);R=ry(-.12);s.box(-1.35,0,z+.5,.22,1.7,.75,GRY,R=R);[s.box(-1.22,-.7+i*.28,z+.52,.03,.04,.7,DK) for i in range(6)];s.lathe((.55,0,z-.35),(1,0,.15),[(0,.42),(.25,.44),(.35,.3),(.36,0)],WHT,26);s.box(.15,.45,z,.3,.3,.3,m);s.box(.31,.45,z+.05,.03,.2,.2,OPT);hatch(s,-.45,-.4,z,.32,m);s.tube((-1.5,.7,z),(-1.8,.7,z+2),.016,DK,5)
def boxer(s,m,L=7.9):
    H=2.2;h=L/2;wheelset(s,(h*.7,h*.32,-h*.2,-h*.62),1.5,.64,.44,hub=m if isinstance(m,(list,str)) else OLV);side(s,[(h,1.25),(h*.93,1.55),(h*.62,H),(-h*.99,H),(-h,1.1),(-h*.93,.75),(h*.86,.75)],-1.45,1.45,m)
    for e in(1,-1):s.box(-h*.1,e*1.4,1.35,L*.8,.18,.12,m);[s.box(h*.35-i*1.15,e*1.46,1.52,.95,.12,.5,m) for i in range(5)];s.box(h*.94,e*1.0,1.3,.1,.34,.2,DK);s.lathe((h*.97,e*1.0,1.4),(1,0,0),[(0,.08),(.05,0)],LINE,14);s.box(h*.56,e*1.2,H,.12,.12,.25,DK)
    hatch(s,h*.5,.6,H-.02,.33,m,False);[s.box(h*.63,.6+q*.24,H-.03,.08,.2,.12,OPT,-q*.3) for q in(-1,0,1)];s.box(h*.45,-.6,H-.01,1.1,1.0,.05,DK);[s.box(h*.45-.5+i*.14,-.6,H,.05,.98,.07,m) for i in range(8)];return H
@craft('gnd','E')
def rch155(s):
    m=NATO;H=boxer(s,m);x0=1.2;x1=-3.7;th=1.15;rings(s,[(H+.02,mir([(x0,.7),(x0-.4,1.35),(x1,1.35)])),(H+.4,mir([(x0+.1,.7),(x0-.35,1.46),(x1-.05,1.46)])),(H+th,mir([(x0-.6,.55),(x0-.95,1.2),(x1+.1,1.25)]))],m);s.box(x0-.05,0,H+.3,.7,.7,.7,m);barrel(s,x0+.1,H+.6,8.0,.1,.1,m,.24,True,3);s.box(-.4,-.7,H+th,.6,.6,.4,m);s.box(-.08,-.7,H+th+.08,.03,.4,.26,OPT);[s.box(-1.6-i*1.0,e*.62,H+th,.85,1.0,.06,m) for i in range(2) for e in(1,-1)];smoke(s,-.2,1.3,H+.75,4,.5);stow(s,x1,2.2,H+.3,.4,.5);s.cyl(-2.9,0,H+th,.2,.35,GRY);s.box(-2.9,0,H+th+.35,.4,.4,.3,m)
@craft('gnd','E')
def skyranger(s):
    m=NATO;H=boxer(s,m);x=-1.0;rings(s,[(H+.02,mir([(x+.9,.6),(x+.6,1.0),(x-1.1,1.0)])),(H+.35,mir([(x+1.2,.6),(x+.7,1.2),(x-1.3,1.2)])),(H+.8,mir([(x+.6,.5),(x+.35,.9),(x-1.1,.95)]))],m);s.box(x+1.0,0,H+.2,.7,.5,.5,m);s.lathe((x+1.2,0,H+.46),(1,0,.2),[(0,.12),(.5,.1),(.52,.05),(2.6,.045),(2.62,.085),(2.95,.085),(2.96,0)],STL,16);z=H+.8;s.box(x+.1,-.55,z,.6,.55,.5,m);s.box(x+.42,-.55,z+.1,.03,.4,.32,OPT);[s.box(x+q,e*1.18,H+.28,.6,.07,.4,GRY,e*.0) for q in(.3,-.8) for e in(1,-1)];s.box(x-.9,.62,z-.1,1.2,.5,.5,OLV);[s.tube((x-.3,.5+i*.24,z+.15),(x-.25,.5+i*.24,z+.15),.09,DK,12) for i in range(2)];s.tube((x-1.0,-.8,z),(x-1.3,-.8,z+1.9),.016,DK,5)
@craft('gnd','U')
def avenger(s):
    m=US;wheelset(s,(1.65,-1.65),1.08,.47,.32,hub=US);side(s,[(2.45,.75),(2.4,1.15),(1.1,1.28),(.65,1.82),(-.35,1.85),(-.4,1.2),(-2.35,1.2),(-2.35,.62),(2.3,.6)],-1.02,1.02,m);s.box(.9,0,1.34,.05,1.7,.42,GLS,R=ry(-.68)@np.eye(3));[s.box(.15,e*1.03,1.32,.7,.03,.4,GLS) for e in(1,-1)];[s.box(1.7,q*.5,1.22,.9,.7,.04,DK) for q in(-1,1)];[s.box(2.44,e*.72,.88,.05,.24,.2,LINE) for e in(1,-1)];s.box(2.5,0,.6,.12,1.7,.2,DK)
    s.cyl(-1.35,0,1.2,.72,.28,m);s.box(-1.35,0,1.45,1.15,.85,.85,m);s.box(-.76,0,1.65,.05,.6,.55,GLS)
    for e in(1,-1):
        R=ry(-.3);s.box(-1.35,e*.86,1.75,1.75,.62,.66,m,R=R);o=np.array([-1.35,e*.86,1.75])
        for i in range(2):[s.box(*(o+R@np.array([.88,-.16+i*.32,.06+j*.3])),.04,.24,.22,DK,R=R) for j in range(2)]
    s.tube((-1.0,.55,1.5),(.35,.55,1.75),.035,DK,8);s.box(-1.0,-.52,1.5,.4,.22,.3,DK);s.tube((-2.1,.8,1.2),(-2.3,.8,3.6),.016,DK,5);person(s,.1,0,1.72)
def lorry(s,L,m,ax,cabw=2.9,long=2.3,H=1.45,dbl=False):
    h=L/2;wheelset(s,[h*a for a in ax],cabw/2,.62,.44);s.box(-.1,0,1.0,L*.95,1.0,.34,DK);c=h-long
    side(s,[(h,1.05),(h+.02,1.9),(h-.28,2.95),(c+.1,3.0),(c,1.05)],-cabw/2,cabw/2,m);s.box(h-.12,0,2.02,.05,cabw*.86,.82,GLS,R=ry(-.26));[s.box(h-1.05,e*cabw/2,2.0,.9,.05,.72,GLS) for e in(1,-1)];[s.box(h+.03,e*cabw*.36,1.3,.06,.4,.22,LINE) for e in(1,-1)];s.box(h+.06,0,.8,.2,cabw*.96,.36,m);[s.box(h-1.05,e*(cabw/2+.03),1.25,.6,.04,.5,DK) for e in(1,-1)];[s.box(h+.12,e*(cabw/2+.2),2.1,.08,.2,.42,DK) for e in(1,-1)];s.cyl(h-1.1,.6,3.0,.36,.12,m)
    for e in(1,-1):s.box(0,e*cabw*.4,.72,1.3,.42,.6,m);s.lathe((-1.6,e*cabw*.38,1.0),(-1,0,0),[(0,.3),(1.2,.3),(1.2,0)],GRY,18)
    s.box(c-.45,0,1.35,.7,cabw*.82,1.3,m);[s.box(c-.1,0,1.45+i*.16,.05,cabw*.7,.05,DK) for i in range(7)];s.tube((c+.3,-cabw*.4,3),(c,-cabw*.4,5.2),.016,DK,5);return h,c
def tubes(s,x,z,l,rad,nx,ny,up,m,cap=WHT,pivot=0.):
    R=ry(-up);o=np.array([x,0,z])
    for i in range(ny):
        for j in range(nx):
            p=np.array([-l*pivot,(i-(ny-1)/2)*rad*2.12,(j+.5)*rad*2.1]);a=o+R@p;d=R@np.array([1.,0,0]);s.lathe(a,d,[(0,0),(0,rad),(l,rad),(l,rad*.86),(l-.08,0)],m,24);s.lathe(a,d,[(l-.05,rad*.85),(l-.03,0)],cap,20);[s.lathe(a,d,[(l*q,rad*1.05),(l*q+.09,rad*1.05)],DK,22) for q in(.05,.33,.64,.94)]
def jacks(s,xs,w=1.75):[(s.tube((x,e*1.2,.95),(x,e*w,.95),.12,STL,8),s.tube((x,e*w,.95),(x,e*w,.1),.09,STL,8),s.cyl(x,e*w,0,.3,.08,DK,18)) for x in xs for e in(1,-1)]
@craft('gnd','C')
def phl03(s):
    m=CND;h,c=lorry(s,12,m,(.8,.52,-.42,-.7),long=2.5);s.box(-2.6,0,1.35,5.6,2.6,.18,m);s.cyl(-3.4,0,1.5,1.0,.3,DK);tubes(s,-5.6,1.95,7.6,.19,3,4,.22,m,DK);s.box(-3.2,0,1.8,1.6,1.9,.5,m,R=ry(-.22));jacks(s,(-.4,-5.4));s.box(1.6,0,1.35,1.4,2.6,1.2,m)
@craft('gnd','C')
def hq22(s):
    m=CND;h,c=lorry(s,12,m,(.8,.52,-.42,-.7),long=2.4);s.box(-2.4,0,1.35,6.2,2.6,.18,m);R=ry(-1.05)
    tubes(s,-5.2,1.6,6.6,.44,2,2,1.12,m,WHT);s.box(-4.6,0,1.5,1.1,2.0,.7,DK);[s.tube((-2.4,e*.7,1.6),(-3.6,e*.7,4.2),.12,STL,10) for e in(1,-1)];jacks(s,(-.4,-5.5));s.box(1.6,0,1.35,1.6,2.6,1.3,m);[s.box(1.6,0,2.66,.05+0*i,2.5,.05,DK) for i in range(1)]
@craft('gnd','R')
def s350(s):
    m=GRN;h,c=lorry(s,11.6,m,(.82,.5,-.42,-.72),long=2.5);s.box(-2.4,0,1.35,6,2.6,.18,m);tubes(s,-5.2,1.6,5.6,.2,2,6,1.3,m,WHT);s.box(-4.9,0,1.5,1.0,2.6,.6,DK);[s.tube((-2.6,e*.9,1.6),(-4.2,e*.9,4.0),.11,STL,10) for e in(1,-1)];jacks(s,(-.4,-5.4));s.box(1.4,0,1.35,1.5,2.6,1.25,m)
def stand(s,x,y,m=0):s.box(x,y-.11,0,.18,.15,.8,['#565b41','#4b5038']);s.box(x+.05,y+.11,0,.18,.15,.8,['#565b41','#4b5038']);person(s,x,y,.72);[s.tube((x,y+e*.25,1.22),(x+.32,y+e*.2,.98),.065,['#5c6148','#4f543e'],8) for e in(1,-1)]
@craft('gnd','U')
def m777(s):
    m=camo(['#8f8a68','#87825f','#97926f','#8f8a68']);u=.42;o=np.array([.3,0,1.2]);d=np.array([math.cos(u),0,math.sin(u)]);barrel(s,.1,1.12,5.7,.085,.1,m,u,True,2);R=ry(-u);s.box(*(o+d*.9+np.array([0,0,-.34])),3.0,.34,.24,m,R=R);[s.tube(o+d*q+np.array([0,e*.26,-.1]),o+d*(q+2.0)+np.array([0,e*.26,-.1]),.075,STL,10) for e in(1,-1) for q in(-.2,)];s.box(*(o-d*.35+np.array([0,0,-.22])),.7,.52,.5,GRY,R=R)
    wheelset(s,(-.35,),1.18,.56,.3,hub=m)
    for e in(1,-1):s.tube((.2,e*.45,.62),(-3.6,e*1.35,.14),.11,m,10);s.box(-3.75,e*1.38,0,.55,.42,.42,m,e*-.24);s.tube((.5,e*.4,.55),(2.0,e*1.25,.1),.09,m,10);s.box(2.0,e*1.25,.02,.6,.4,.08,m);s.box(.1,e*.42,.5,.75,.14,.95,m)
    s.box(.15,0,.42,1.5,1.0,.2,m);stand(s,-1.5,.75);stand(s,-1.8,-.95);stand(s,-2.7,.1);[s.lathe((-2.6+i*.28,-1.9,0),(0,0,1),[(0,.09),(.55,.09),(.85,0)],OLV,12) for i in range(3)]
def truckgun(s,m,L,ax,cab,w=2.75,gl=8.0):
    h,c=lorry(s,L,m,ax,w,cab);s.box((c-h)/2-.35,0,1.35,L-cab-1.0,w*.9,.16,m);x=-h*.42;s.cyl(x,0,1.5,.7,.35,DK);[s.box(x,e*.48,1.75,1.3,.2,1.2,m) for e in(1,-1)];u=.2;R=ry(-u);s.box(x-.1,0,2.05,2.4,.72,.62,m,R=R);barrel(s,x+.9,2.62,gl,.1,.1,m,u,True,3);[s.tube((x-.2,e*.28,2.9),(x+2.6,e*.28,3.47),.09,STL,10) for e in(1,-1)]
    for e in(1,-1):s.box(c-1.5,e*w*.36,1.5,1.6,.6,.8,m);s.box(-h*.93,e*.9,.35,.3,.5,1.3,m);s.box(-h*1.02,e*.9,.1,.5,.8,.24,DK);s.tube((c-1.0,e*w*.42,1.5),(-h*.6,e*w*.44,1.9),.03,STL,6)
    stand(s,-h-.5,1.5);stand(s,-h+.6,-1.95)
@craft('gnd','E')
def caesar(s):truckgun(s,NATO,10,(.72,-.32,-.62),2.9)
@craft('gnd','C')
def pcl181(s):truckgun(s,CND,9.4,(.72,-.32,-.64),2.9,2.8)
# A ship section on its way to the coast: tractor, many-wheeled trailer, hull under it all.
@craft('gnd','U')
def hulltruck(s):
    m=camo(['#5c6347','#4f563d','#697052','#5c6347']);h,c=lorry(s,7.4,m,(.62,-.35,-.68),2.8);x0=-h-13.5
    s.box(x0+6.4,0,.95,15.6,3.0,.3,DK);wheelset(s,tuple(x0+i*1.35 for i in range(10)),1.25,.45,.35)
    H=pal('#8f999f','#838d93','#99a3a8')
    s.loft([(x0+14.0,1.5,.12,.1,.1),(x0+11.4,1.35,1.25,.5,1.5,3),(x0+7.0,1.3,1.75,.5,1.9,3),(x0-1.4,1.3,1.75,.5,1.9,3)],H,n=24,k=16)
    s.box(x0+3.2,0,3.1,5.2,1.9,.9,H);s.box(x0+3.9,0,4.0,2.2,1.4,.7,H);[s.box(x0+q,0,1.2,.16,3.7,1.75,DK) for q in(1,5,9)]
