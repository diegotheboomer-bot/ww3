# airliner-size aircraft: transports, bombers and radar planes
def liner(s,L,r,b,m,high=True,sweep=8.,chord=6.,tip=2.,eng=(),props=(),tail='t',fin=6.,nose=.1,up=.17,dih=-.04,belly=None,tb=None,xw=.12,glass=True,ref=False,squash=1.,windows=0,rfin=None,cone=1.):
    """L length, r body radius, b span; eng: (span fraction, radius, length), props: (span fraction, blade radius, blades)"""
    h=L/2;zt=r*1.05
    s.loft([(h,-r*.3,.03,.03,.03),(h-r*.3,-r*.24,r*.42,r*.38,r*.36),(h-r*1.1,-r*.1,r*.8,r*.72,r*.74),(h-r*2.4,0,r*.98,r*.98,r*.95),(h-r*3.4,0,r,r*squash,r),(h-L*(1-up*2.1),0,r,r*squash,r),(-h+L*up*.75,r*.42,r*.72,r*.66,r*.7),(-h+L*.05,r*.86,r*.3*cone,r*.26,r*.3),(-h,r*1.0,.04,.04,.04)],m,rings=[h-L*q for q in(.11,.2,.3,.42,.54,.66,.78,.88)],seams=((38,-h+L*.25,h-L*.12),(142,-h+L*.25,h-L*.12)),n=64,k=110)
    if glass:
        t=lambda a,b_:[(math.radians(a+(b_-a)*i/5)) for i in range(6)];R=s.ring
        for j,(a,b_) in enumerate(((52,71),(74,88),(92,106),(109,128),(32,49),(131,148))):X=np.linspace(h-r*1.62+(.0 if j<4 else -r*.18),h-r*1.12,5);s.grid(np.stack([R(X[i:i+1],np.array(t(a,b_)),.02)[0] for i in range(5)]),GLS)
    if windows:
        for i in range(windows):
            for a in(16,164):x=h-L*.2-i*L*.56/windows;s.grid(np.stack([s.ring(np.array([x+q]),np.radians([a-2.6,a+2.6]),.015)[0] for q in(-.16,.16)]),'#1b2227')
    if belly:s.loft([(belly[0],-r*.72,.1,.2,.1),(belly[0]-2,-r*.75,r*.95,r*.4,r*.42,3),(belly[1]+2,-r*.75,r*.95,r*.4,r*.42,3),(belly[1],-r*.72,.1,.2,.1)],m,rings=(belly[0]-3,(belly[0]+belly[1])/2,belly[1]+3))
    zw=r*.86 if high else -r*.55;x0=L*xw;k=b*.5
    W=[(x0,0,zw,chord,.13),(x0-sweep*.36,k*.36,zw+dih*k*.36,chord*.72,.12),(x0-sweep,k,zw+dih*k,tip,.11)];s.wing(W,m,flaps=((.1,.36,.74),(.38,.68,.74),(.71,.96,.72),(.08,.96,.09)),lines=(.22,.5,.78),w=L*.0016)
    if high:s.loft([(x0+chord*.3,zw,.1,.05,.1),(x0-chord*.1,zw,r*.62,r*.34,.2,2.4),(x0-chord*.9,zw,r*.6,r*.3,.2,2.4),(x0-chord*1.3,zw,.1,.05,.1)],m)
    at=lambda v:[np.interp(v,(0,.36,1),[w[j] for w in W]) for j in range(5)]
    for v,er,el in eng:
        x,_,z,c,_=at(v)
        for e in(1,-1):y=e*k*v;s.pod(x+el*.62,y,z-er*1.25,er,el,m);s.grid([[(x+el*.35,y+q,z-er*.3),(x-c*.45,y+q,z-.05)] for q in(-.12,.12)],m);s.box(x-c*.02,y,z-er*.7,el*.72,.26,er*.8,m)
    for v,pr,n in props:
        x,_,z,c,_=at(v)
        for e in(1,-1):
            y=e*k*v;s.loft([(x+c*.42,z-.02,.32,.32,.36),(x+c*.2,z-.05,.62,.55,.66),(x-c*.35,z-.05,.62,.42,.6),(x-c*.85,z,.1,.08,.12)],m,y=y,rings=(x+c*.1,x-c*.25));s.box(x+c*.36,y,z-.7,.5,.62,.3,DK);s.prop(x+c*.44,y,z,pr,n);s.tube((x+c*.05,y+.6*e,z-.35),(x-c*.3,y+.66*e,z-.35),.13,HOT,8)
    tb=tb or b*.36;zf=r*.95;xt=-h+L*.055
    if tail=='t':s.wing([(xt+fin*1.1,0,zf-.4,fin*1.05,.1),(xt+.1,0,zf+fin,fin*.72,.1)],m,both=False,flaps=((.06,.9,.7),));s.wing([(xt+fin*.12,0,zf+fin,fin*.72,.1),(xt-fin*.32,tb/2,zf+fin-.1,fin*.32,.1)],m,flaps=((.1,.95,.68),));s.loft([(xt+fin*.3,zf+fin,.03,.03,.03),(xt,zf+fin,.32,.3,.3),(xt-fin*.6,zf+fin,.3,.3,.3),(xt-fin*.9,zf+fin,.03,.03,.03)],m)
    elif tail=='twin4':
        z=zf+.1;s.wing([(xt+2.6,0,z,2.6,.1),(xt+2.2,tb/2,z+.75,1.9,.1)],m,flaps=((.1,.92,.66),))
        for y,o in((tb/2,1),(tb/4.4,1)):s.wing([(xt+2.5,y,z-.9,1.4,.09),(xt+2.7,y,z+.5,2.2,.09),(xt+1.7,y,z+2.2,1.35,.09)],m,flaps=((.2,.95,.62),))
    else:s.wing([(xt+fin*1.35,0,zf-.7,fin*1.05,.1),(xt+.2,0,zf+fin,fin*.42,.1)],m,both=False,flaps=((.1,.92,.68),));s.wing([(xt+fin*.75,0,zf-r*.42,fin*.72,.1),(xt-fin*.1,tb/2,zf-r*.42+tb*.03,fin*.3,.1)],m,flaps=((.12,.95,.66),))
    if ref:s.tube((h-r*2.5,0,r*.95),(h-r*.6,0,r*1.05),.09,STL,8)
    s.tube((h-L*.24,0,r),(h-L*.24-.3,0,r+.7),.05,STL,5);s.box(h-L*.34,0,r*.98,.9,.06,.55,m);s.box(h-L*.3,0,-r*1.2,.8,.06,.4,m)
    return h,r
DOM=pal('#2f363b','#394147');BND=pal('#c9ccc6','#bcc0ba')
def dish(s,x,z,D,h0,m=DOM,t=1.8,fixed=False,strut=2.2):
    """rotating (stripe) or fixed (three-sided array marks) radar dome on two struts"""
    for e in(1,-1):s.wing([(x+strut*.75,e*D*.08,h0-.3,strut,.12),(x+strut*.6,e*D*.13,z-t*.2,strut*.8,.12)],BND,both=False,vert=1)
    q=np.linspace(-1,1,22);s.lathe((x,0,z),(0,0,1),[(math.sin(a*math.pi/2)*t/2,D/2*max(math.cos(a*math.pi/2),0)**.42) for a in q],m,84)
    top=lambda y0,y1,c:s.grid([[(x+u,y,z+t/2*math.sin(math.acos(min(1,(math.hypot(u,y)/(D/2))**(1/.42)))) +.03) for y in np.linspace(y0,y1,7)] for u in np.linspace(-D*.47,D*.47,40) ],c)
    if fixed:
        for i in range(3):a=i*2*math.pi/3+math.pi/2;s.tube((x,0,z+t*.5+.02),(x+math.cos(a)*D*.36,math.sin(a)*D*.36,z+t*.46+.02),.07,LINE,5)
    else:top(-D*.075,D*.075,BND)
    s.lathe((x,0,z),(0,0,1),[(-.07,D/2+.02),(.07,D/2+.02)],LN,84)
def beam(s,x,z,L,h0,m=BND,w=.55):
    """long fixed radar on the back (Erieye style)"""
    s.loft([(x+L/2,z,.03,.03,.03),(x+L/2-.6,z,w*.8,.42,.42,3),(x-L/2+.6,z,w*.8,.42,.42,3),(x-L/2,z,.03,.03,.03)],m,rings=(x+L*.25,x,x-L*.25));s.box(x+L*.42,0,z-.28,.3,w*1.66,.56,LN)
    for u in(-.34,-.12,.12,.34):
        for e in(1,-1):s.tube((x+u*L,e*.42,h0-.2),(x+u*L+.25,e*.12,z-.3),.06,STL,6)
WHI=pal('#c3c9cb','#b5bcbf');GRA=pal('#8e989d','#808a90','#9ba5aa');LGR=pal('#a7b0b4','#99a3a8');SEA=pal('#7f8b93','#74808a')
@craft('air','C')
def h6k(s):
    m=pal('#8b959b','#7d878e','#97a1a6')
    liner(s,34.8,1.45,33,m,high=False,sweep=9.6,chord=8.2,tip=3,tail='low',fin=6.2,up=.24,dih=-.02,xw=.17,glass=True,tb=11.8)
    for e in(1,-1):
        s.loft([(7.6,-.1,.62,.72,.72,3),(5,-.12,.95,.98,.98,2.6),(-2.5,-.15,.95,.95,.95),(-6.6,-.1,.62,.6,.6),(-7.4,-.1,.5,.5,.5)],m,y=e*1.95,rings=(4,1,-2,-5));s.box(7.58,e*1.95,-.7,.1,1.05,1.2,DK);s.nozzle(-7.2,e*1.95,-.1,.5,.7)
        for v in(4.6,7.6,10.6):x=5.9-9.6*v/16.5+.4;s.store(x-1.6,e*v,-2.0,6.3,.3,MIS,True,.75)
        s.loft([(-3.5,-1.1,.05,.05,.05),(-5,-1.1,.55,.4,.5),(-8.5,-1.05,.5,.35,.45),(-10,-1.05,.05,.05,.05)],m,y=e*6.4)
    s.loft([(17.42,-.45,.02,.02,.02),(16.6,-.4,.6,.5,.52),(15.6,-.3,1.02,.92,.92)],DOM)
@craft('air','C')
def y20(s):liner(s,47,2.9,50,GRA,sweep=11,chord=10.5,tip=3,eng=((.3,1.05,4.6),(.5,1.05,4.6)),tail='t',fin=9,up=.2,belly=(8,-9),tb=19)
@craft('air','C')
def y20b(s):liner(s,47,2.9,50,GRA,sweep=11,chord=10.5,tip=3,eng=((.3,1.4,5),(.5,1.4,5)),tail='t',fin=9,up=.2,belly=(8,-9),tb=19)
@craft('air','U')
def c5m(s):liner(s,75.3,3.9,67.9,pal('#828c92','#767f86','#8e989d'),sweep=16,chord=14.5,tip=4.5,eng=((.36,1.5,6.2),(.6,1.5,6.2)),tail='t',fin=11.5,up=.2,belly=(11,-13),tb=21,squash=1.12,ref=False)
@craft('air','R')
def an124(s):liner(s,69,3.7,73.3,GRA,sweep=17,chord=14,tip=4.4,eng=((.33,1.45,6),(.57,1.45,6)),tail='low',fin=11,up=.19,belly=(10,-13),tb=25,squash=1.12)
@craft('air','R')
def an12(s):liner(s,33.1,2.05,38,GRA,sweep=2.4,chord=5.2,tip=2,props=((.25,2.25,4),(.52,2.25,4)),tail='low',fin=6.4,up=.22,belly=(4,-5),tb=12.2,xw=.1)
@craft('air','R')
def an26(s):liner(s,23.8,1.45,29.2,LGR,sweep=1.2,chord=3.6,tip=1.4,props=((.27,1.95,4),),tail='low',fin=4.8,up=.22,tb=10,xw=.1)
@craft('air','C')
def y8(s):liner(s,34,2.05,38,LGR,sweep=2.4,chord=5.2,tip=2,props=((.25,2.25,4),(.52,2.25,4)),tail='low',fin=6.4,up=.22,belly=(4,-5),tb=12.2,xw=.1)
@craft('air','C')
def y9(s):liner(s,36,2.05,38,GRA,sweep=2.4,chord=5.2,tip=2,props=((.25,2.0,6),(.52,2.0,6)),tail='low',fin=6.8,up=.22,belly=(4,-5),tb=12.2,xw=.1)
@craft('air','E')
def c160(s):liner(s,32.4,2.15,40,pal('#69745f','#58634f','#4c5347'),sweep=1.8,chord=5.2,tip=2,props=((.26,2.7,4),),tail='low',fin=6.6,up=.22,belly=(4,-4.5),tb=14.5,xw=.1)
@craft('air','E')
def cn235(s):liner(s,21.4,1.45,25.8,LGR,sweep=1.0,chord=3.0,tip=1.3,props=((.27,1.65,4),),tail='low',fin=5,up=.24,belly=(3,-3),tb=10.6,xw=.1)
@craft('air','E')
def c295(s):liner(s,24.5,1.45,25.8,GRA,sweep=1.0,chord=3.0,tip=1.3,props=((.27,1.95,6),),tail='low',fin=5,up=.22,belly=(3,-3.4),tb=10.6,xw=.08)
# radar planes
@craft('air','U')
def e3(s):liner(s,46.6,1.9,44.4,LGR,high=False,sweep=13.5,chord=11,tip=2.6,eng=((.36,.8,4.6),(.62,.8,4.6)),tail='low',fin=7.6,up=.17,dih=.09,tb=14,xw=.16);dish(s,-7.6,5.4,9.1,1.9)
@craft('air','U')
def e3g(s):e3.__call__(s);s.box(9,0,1.86,1.6,1.1,.35,BND);s.box(3,0,1.86,2.6,.9,.4,BND);[s.loft([(12,-.2,.05,.05,.05),(10.8,-.2,.35,.6,.6),(7.4,-.2,.35,.6,.6),(6.2,-.2,.05,.05,.05)],WHI,y=e*1.85) for e in(1,-1)]
@craft('air','E')
def e3f(s):liner(s,46.6,1.9,44.4,GRA,high=False,sweep=13.5,chord=11,tip=2.6,eng=((.36,1.15,4.2),(.62,1.15,4.2)),tail='low',fin=7.6,up=.17,dih=.09,tb=14,xw=.16,ref=True);dish(s,-7.6,5.4,9.1,1.9)
def hawk(s,m,n,D=7.3):liner(s,17.6,1.15,24.6,m,sweep=.9,chord=3.6,tip=1.4,props=((.27,2.05,n),),tail='twin4',up=.22,xw=.1,tb=8);dish(s,-.7,2.75,D,1.1,t=.85,strut=1.6)
@craft('air','U')
def e2c(s):hawk(s,LGR,4)
@craft('air','U')
def e2d(s):hawk(s,SEA,8);s.tube((8.4,.3,.9),(10.2,.3,1.1),.06,STL,6);s.box(4.6,0,1.05,.9,.6,.3,BND)
@craft('air','C')
def kj600(s):hawk(s,pal('#8a949a','#7e888f'),6);s.tube((-.9,0,3.2),(-.9,0,3.28),.5,LINE,20)
@craft('air','R')
def tu126(s):liner(s,55.5,2.1,51.4,LGR,high=False,sweep=14,chord=9,tip=2.6,props=((.28,2.8,8),(.52,2.8,8)),tail='low',fin=9,up=.19,dih=.05,tb=16,xw=.14);dish(s,-10.5,5.9,11,2.1,t=2)
def ilyushin(s,m,D,x,z,fixed=False,eng=1.05,col=DOM):liner(s,46.6,2.4,50.5,m,sweep=11.5,chord=9.6,tip=3,eng=((.26,eng,4.8),(.45,eng,4.8)),tail='t',fin=8.6,up=.2,belly=(8,-9),tb=17.4,ref=True);dish(s,x,z,D,2.3,m=col,t=2,fixed=fixed)
@craft('air','R')
def a50(s):ilyushin(s,GRA,9,-3.5,6.6)
@craft('air','R')
def a50u(s):ilyushin(s,LGR,9,-3.5,6.6);[s.loft([(-14,-.6,.04,.04,.04),(-15,-.6,.4,.5,.5),(-19,-.2,.4,.5,.5),(-20,-.1,.04,.04,.04)],m,y=e*1.9) for e in(1,-1) for m in(BND,)];s.box(13,0,2.3,2,1,.4,BND)
@craft('air','R')
def a100(s):ilyushin(s,WHI,9.4,-3.5,6.6,eng=1.3,col=pal('#8d979c','#a0a9ad'))
@craft('air','C')
def kj2000(s):ilyushin(s,LGR,13,-4,7,True,col=pal('#c4c9c8','#b5bbbb'))
@craft('air','U')
def a50ei(s):ilyushin(s,LGR,11,-4,6.8,True,eng=1.3,col=pal('#c4c9c8','#b5bbbb'))
@craft('air','C')
def kj200(s):y9(s);beam(s,-1.5,3.9,10.5,2.1,w=.9)
@craft('air','C')
def kj500(s):y9(s);dish(s,-3,4.6,8.2,2.05,m=pal('#c4c9c8','#b5bbbb'),t=1.5,fixed=True)
@craft('air','C')
def kj500a(s):y9(s);dish(s,-3,4.6,8.2,2.05,m=pal('#8d979c','#a0a9ad'),t=1.5,fixed=True);s.tube((15.5,0,1.9),(20,0,1.7),.1,STL,8)
@craft('air','E')
def s340(s):liner(s,20.6,1.15,21.4,LGR,high=False,sweep=1.0,chord=2.9,tip=1.1,props=((.32,1.65,4),),tail='low',fin=4.6,up=.2,dih=.1,tb=9,xw=.08,windows=8);beam(s,-.6,2.15,8.9,1.1)
@craft('air','E')
def s2000(s):liner(s,27.3,1.15,24.8,LGR,high=False,sweep=1.1,chord=3.1,tip=1.2,props=((.33,1.9,6),),tail='low',fin=5,up=.18,dih=.1,tb=10,xw=.06,windows=10);beam(s,-.6,2.15,8.9,1.1)
def bizjet(s,L,r,b,m,fin,W=0,rl=3.6):
    liner(s,L,r,b,m,high=False,sweep=b*.27,chord=b*.19,tip=1.2,tail='t',fin=fin,up=.17,dih=.07,tb=b*.32,xw=.06,windows=W)
    for e in(1,-1):s.pod(-L*.22,e*(r+.95),r*.45,r*.58,rl,m);s.box(-L*.28,e*(r+.25),r*.3,1.8,.9,.16,m)
@craft('air','E')
def emb145(s):bizjet(s,29.9,1.14,20,LGR,3.6);beam(s,1.4,2.2,8.9,1.1);[s.box(-13.6,e*.7,1.2,1.2,.08,.9,LGR) for e in(1,-1)]
@craft('air','E')
def globaleye(s):bizjet(s,30.3,1.35,28.7,SEA,4.4,rl=4.4);beam(s,1.6,2.55,9.6,1.35);s.loft([(9.5,-1.4,.05,.05,.05),(8.2,-1.4,.6,.3,.5),(4.6,-1.4,.6,.3,.5),(3.2,-1.4,.05,.05,.05)],WHI)
@craft('air','E')
def netra(s):bizjet(s,29.9,1.14,20,GRA,3.6);beam(s,1.6,2.15,7.8,1.1,w=.7);s.box(9,0,1.1,1.6,.8,.35,BND);s.tube((11.5,0,1.05),(15.6,0,.75),.07,STL,8)
@craft('air','E')
def e7(s):
    liner(s,33.6,1.95,35.8,LGR,high=False,sweep=8.4,chord=7.6,tip=1.7,eng=((.3,1.05,4),),tail='low',fin=6.6,up=.18,dih=.09,tb=14.3,xw=.12);s.box(-5.2,0,1.8,8.2,.5,1.55,BND);[s.box(-5.2,e*.27,1.95,7.6,.05,1.2,LN) for e in(1,-1)];s.loft([(-.4,3.5,.05,.05,.05),(-1.2,3.5,1.1,.16,.16,3),(-9.6,3.5,1.6,.18,.18,3),(-10.6,3.5,.1,.05,.05)],BND,rings=(-3.6,-6.4))
    for e in(1,-1):s.wing([(-13,e*.7,-.4,3.4,.06),(-14.6,e*1.1,-1.7,1.6,.06)],LGR,both=False)
