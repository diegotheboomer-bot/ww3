# buildings, all about 70 x 46 m on the same kind of plot so they read as one set
BRK=['#8a5746','#7d4e3f','#956050'];CLD=['#7f8d96','#75838c'];CRM=['#c8c3b2','#bbb6a5'];BLU=['#4f7088','#46657c'];TEA=['#5d7f78','#53746d'];RUST=['#7c4f3c','#6e4535']
def yard(s,w=70,d=46,m=CON,road=True,gate=True,sod=True):
    if sod:s.box(0,0,-1,w+8,d+8,.8,GRS)
    s.box(0,0,-.2,w,d,.2,m);[s.box(-w/2+i*7,0,0,.1,d,.02,'#6c6d68') for i in range(1,int(w/7))];[s.box(0,-d/2+i*7,0,w,.1,.02,'#6c6d68') for i in range(1,int(d/7))]
    if road:s.box(0,-d/2+4.5,.0,w,6,.05,ASP);[s.box(-w/2+4+i*6,-d/2+4.5,.05,2.6,.25,.02,LINE) for i in range(int(w/6))]
    fence(s,-w/2,-d/2,w/2,d/2)
    for x in(-w*.42,w*.42):mast(s,x,d/2-2,10)
def truck_(s,x,y,a=0.,c=OLV,k='box'):
    R=rz(a);P=lambda u,v:(R@np.array([u,v,0]))[:2]+[x,y]
    s.box(*P(-1.2,0),.75,6.2,2.3,.3,DK,a);s.box(*P(3,0),.7,1.9,2.4,2.0,c,a);s.box(*P(3.7,0),1.65,.6,2.2,.75,GLS,a);(s.box(*P(-1.4,0),1.05,5.8,2.4,2.3,c if k=='box' else WHT,a) if k!='tank' else s.lathe((*P(-4.2,0),2.1),R@np.array([1.,0,0]),[(0,0),(0,1.05),(5.6,1.05),(5.6,0)],WHT,20))
    for u in(-3.4,-2.2,2.9):
        for e in(1,-1):q=P(u,e*1.0);s.lathe((q[0],q[1],.55),R@np.array([0,e,0.]),[(0,.55),(.3,.55),(.3,.25),(.25,0)],'#1c1e20',16)
def crates(s,x,y,n=4,c=(OLV,YL,GRY),seed=1):random.seed(seed);[s.box(x+(i%3)*2.3,y+(i//3)*2.2,(0),1.9,1.7,random.uniform(1,1.8),random.choice(c),random.uniform(-.1,.1)) for i in range(n)]
def windows(s,x,y,w,h,z,face='y',step=3.,ww=2.,hh=1.1):
    n=int(w/step)
    for i in range(n):q=-w/2+step/2+i*(w/n);s.box(*((x+q,y,z,ww,.12,hh) if face=='y' else (x,y+q,z,.12,ww,hh)),GLS);s.box(*((x+q,y-.06,z-.14,ww+.3,.22,.14) if face=='y' else (x+.06,y+q,z-.14,.22,ww+.3,.14)),LINE)
def saw(s,x,y,w,d,h,n,m,roof=CLD):
    """saw-tooth factory roof with north lights"""
    s.box(x,y,0,w,d,h,m);[s.box(x-w/2+w*i/8,y-d/2-.08,0,.4,.2,h,CON) for i in range(9)];windows(s,x,y-d/2-.06,w-2,0,h*.45,step=4.2,ww=2.9,hh=h*.3);windows(s,x+w/2+.06,y,d-2,0,h*.45,'x',step=4.2,ww=2.9,hh=h*.3)
    k=w/n
    for i in range(n):
        a=x-w/2+i*k;b=a+k;p=lambda X,Y,Z:np.array([X,Y,Z]);y0,y1=y-d/2,y+d/2;H=h+k*.5
        s.flat([[p(a,y0,h),p(b,y0,h+.1),p(b,y0,H)],[p(a,y1,h),p(b,y1,H),p(b,y1,h+.1)]],m);s.flat([[p(a,y0,h+.1),p(b,y0,H),p(b,y1,H)],[p(a,y0,h+.1),p(b,y1,H),p(a,y1,h+.1)]],roof);s.box(b+.02,y,h+.35,.08,d*.95,k*.4,GLS);[s.box(b+.05,y-d*.47+j*d*.94/9,h+.3,.12,.18,k*.46,LINE) for j in range(10)];[s.tube(p(a+.1,y0+d*(j+.5)/7,h+.16),p(b-.1,y0+d*(j+.5)/7,H+.05),.07,STL,4) for j in range(7)]
def chimney(s,x,y,h,r,m=BRK,bands=True):s.lathe((x,y,0),(0,0,1),[(0,r*1.5),(2,r*1.45),(2,r*1.2),(h,r*.8),(h,r*.95),(h+.5,r*.95),(h+.5,r*.6),(h-1,r*.55)],m,28);bands and [s.lathe((x,y,0),(0,0,1),[(h*q,r*(1.24-.4*q)),(h*q+1.1,r*(1.23-.4*q))],WHT if i%2 else RD,28) for i,q in enumerate((.72,.8,.88))]
def door(s,x,y,w,h,m=STL):s.box(x,y-.08,0,w,.16,h,m);[s.box(x,y-.18,h*i/6,w,.06,.07,DK) for i in range(1,6)];s.box(x,y-.1,h,w+.6,.4,.35,YL)
def block_(s,x,y,w,d,h,m,fl=3,roof=GRY,units=2):
    s.box(x,y,0,w,d,h,m);s.box(x,y,h,w+.4,d+.4,.5,STL);s.box(x,y,h+.15,w-.6,d-.6,.4,roof)
    for i in range(fl):z=h*(i+.32)/fl;windows(s,x,y-d/2-.06,w-1,0,z,step=2.4,ww=1.6,hh=h/fl*.45);windows(s,x+w/2+.06,y,d-1,0,z,'x',step=2.4,ww=1.6,hh=h/fl*.45)
    for i in range(units):vent(s,x-w*.25+i*w*.42,y,h+.5,min(2.2,d*.2))
@craft('bld','U')
def arms(s):
    yard(s);saw(s,-9,8,44,22,7,6,BRK);chimney(s,19,16,20,1.5);chimney(s,24,16,20,1.5);block_(s,24,3,16,13,9,CRM,3);door(s,-22,-3.1,6,5);door(s,-8,-3.1,6,5);s.box(2,-5.4,3.4,9,4.5,.3,STL);[s.tube((x,-7.4,0),(x,-7.4,3.4),.12,STL,8) for x in(-2,6)]
    for i in range(3):s.box(-28+i*7,-11,0,5,2.6,.25,CON);[s.box(-28+i*7+j*1.1,-11,.25,.16,.5,1.5,['#5c6148','#4f543e']) for j in(-2,-1,0,1,2)]
    truck_(s,12,-18.5);truck_(s,-20,-18.5,math.pi,GRY);crates(s,4,-11,6,seed=3);crates(s,24,-10,5,seed=5);trees(s,-31,20.5,2,2,3);trees(s,31,20,2,2,4)
@craft('bld','U')
def armorworks(s):
    yard(s);hall(s,-10,7,46,25,10,CLD,14,GRY,False,4);[s.box(-24+i*14,7,10.6,9,19,1.6,GLS) for i in range(3)];[s.box(-24+i*14,7-9+j*3.1,12.2,9.2,.16,.12,LINE) for i in range(3) for j in range(7)];[door(s,x,-5.6,9,7,OLV) for x in(-26,-11,4)]
    for x in(-32,14):s.tube((x,-9,0),(x,-9,12.5),.55,YL,8);s.tube((x,-15,0),(x,-15,12.5),.55,YL,8);s.box(x,-12,12.3,1.3,8,1.1,YL)
    s.box(-9,-9.6,13,47,.9,1.2,YL);s.box(-9,-14.4,13,47,.9,1.2,YL);s.box(-4,-12,13.8,3,6.4,1.4,RD);s.tube((-4,-12,13.8),(-4,-12,6),.1,DK,6);s.box(-4,-12,5.2,1,1,.8,YL)
    [s.put('leo2',x,-11.6,.05,.95,-math.pi/2) for x in(-20,)];s.put('leo2',22,-12,.05,.95,.0);s.put('leo2',10,-18.6,.05,.95,math.pi)
    block_(s,24,8,17,15,12,CRM,4);s.cyl(23,19,0,1.3,17,GRY);s.cyl(27,19,0,1.3,17,GRY);[s.cyl(x,19,14.5,1.34,1.3,RD) for x in(23,27)];crates(s,27,-4,5,seed=7);trees(s,-31,21,3,2,3)
@craft('bld','U')
def missileworks(s):
    yard(s);hall(s,-17,7,30,24,9,CRM,10,GRY,True,4);block_(s,5,9,11,18,14,CLD,4);door(s,-26,-5.1,6,6);
    s.box(23,8,0,15,16,.8,CON);s.box(17.6,8,.8,3,12,20,CLD);[s.box(17.6,8,.8+z,3.4,12.4,.4,STL) for z in(4,8,12,16,20)];lat(s,29,8,.8,5,5,20,6,RD,.16);[s.box(29,8,.8+z,5.6,5.6,.25,STL) for z in(6,12,18)]
    s.lathe((23.4,8,1),(0,0,1),[(0,1.2),(.4,1.5),(12,1.5),(13,1.2),(16,1.1),(18.4,.4),(18.8,0)],WHT,32);[s.lathe((23.4,8,1),(0,0,1),[(q,1.53),(q+.4,1.53)],DK,32) for q in(5,11.8)];[s.box(23.4,8,1.6,.18,4.8,1.8,GRY,a) for a in(0,math.pi/2)]
    for i,y in enumerate((-9,-12.2)):
        s.box(-10,y,.4,17,1.6,.5,STL);[s.box(-17+j*4.6,y,0,.5,1.8,.9,YL) for j in range(4)];s.lathe((-18,y,1.8),(1,0,0),[(0,.6),(0,.8),(12,.8),(15.8,0)],(OLV,WHT)[i],24);[s.box(-17,y,1.72,1.6,3.2,.16,GRY) for _ in(0,)]
    truck_(s,14,-18.5,0,OLV);truck_(s,-14,-18.5,math.pi,OLV);tank_(s,8,-8,2.8,4.5);crates(s,20,-9,6,seed=2);trees(s,-31,21,3,2,3);trees(s,10,21.5,4,5,6)
@craft('bld','U')
def airworks(s):
    yard(s);arch(s,-18,7,26,26,WHT);arch(s,9,7,26,26,WHT)
    for x in(-18,9):s.box(x,-5.7,0,19,.4,6.6,DK);[s.box(x+e*9.4,-6.2,0,5.2,.35,6.6,CLD) for e in(1,-1)];s.box(x,-6.2,6.6,22,.6,.7,YL);[s.box(x,1+j*5.5,10.35,3.2,3,.35,GLS) for j in range(4)]
    s.put('rafale',9,-11,.1,1.0,-math.pi/2,paint=('#8d979f','#7e8890'));s.put('gripen',-18,-10.5,.1,1.0,-math.pi/2,paint=('#8d979f','#7e8890'));block_(s,28.4,9,11,17,11,CLD,4);s.box(28.4,3,11.4,6,4,2.4,GLS);[s.box(x,-13,.03,.3,16,.03,YL) for x in(-18,9)];truck_(s,28,-18.5,0,GRY);truck_(s,26,-8,math.pi/2,YL,'tank');crates(s,-4.6,-11,4,seed=9);trees(s,-31.5,21.5,2,1.5,3)
@craft('bld','U')
def air(s):
    s.box(0,0,-1,104,68,.8,GRS);s.box(0,-22,-.2,100,13,.24,ASP);[s.box(-38+i*8,-22,.05,4,.5,.03,LINE) for i in range(10)]
    for e in(1,-1):[s.box(e*45,-27+i*1.7,.05,6,.8,.03,LINE) for i in range(7)];s.box(0,-22+e*5.8,.05,98,.25,.03,LINE);[s.box(-48+i*6,-22+e*6.6,0,.4,.4,.5,YL) for i in range(17)]
    s.box(0,-9.5,-.2,100,6,.22,ASP);s.box(0,-9.5,.03,98,.3,.03,YL);[s.box(x,-14,-.2,8,8,.22,ASP) for x in(-40,40)];s.box(6,8,-.2,84,30,.24,CON);[s.box(-35+i*6,8,.05,.1,30,.02,'#6c6d68') for i in range(14)]
    for x in(-22,-3):arch(s,x,22,17,17,['#8a8671','#7d7a66']);s.box(x,13.3,0,13,.3,5.2,DK)
    hall(s,24,23,30,15,9,GRY,10,WHT,False,4);[door(s,15+i*9.4,15.4,8,7) for i in range(3)]
    for i,x in enumerate((-29,-16,-3)):s.put(('rafale','gripen','rafale')[i],x,4,.1,.95,-math.pi/2,paint=('#8d979f','#7e8890'));s.box(x,-3,.05,.25,9,.02,YL)
    s.put('e3',25,3,.2,.62,math.pi);block_(s,-41,17,12,12,6,CRM,2)
    s.lathe((-41,4,0),(0,0,1),[(0,2.6),(14,2),(14,3.8),(15,4.2)],CRM,8);s.lathe((-41,4,15),(0,0,1),[(0,4),(3,4.8)],GLS,8);s.lathe((-41,4,18),(0,0,1),[(0,5.1),(.7,5.1),(1,0)],GRY,8);s.tube((-41,4,19),(-41,4,25),.12,STL);s.ball(-39.4,5,19.8,.9,WHT,16);[tank_(s,46,10+i*9,3.6,5) for i in range(3)];truck_(s,8,-3,.0,YL,'tank');truck_(s,-41,-2,0,GRY);trees(s,-20,33,7,14,3);trees(s,25,33,7,14,4)
@craft('bld','C')
def dockyard(s):
    s.box(0,13,-1,84,30,1,CON);s.box(0,-15,-3.4,84,30,2.4,['#2f5d78','#2a546d','#36667f']);s.box(0,-2.2,-3,84,1.2,3.2,CON);[s.box(-40+i*5,-3,-1.6,.8,.4,1.4,DK) for i in range(17)]
    # building dock with a hull inside
    s.box(4,-15.5,-2.4,60,1.2,3.4,CON);s.box(4,-27.5,-2.4,60,1.2,3.4,CON);s.box(-26,-21.5,-2.4,1.2,13,3.4,CON);s.box(4,-21.5,-2.4,59,11,.3,ASP);[s.box(-20+i*4,-21.5,-2,1.2,5,1.0,RUST) for i in range(13)]
    s.put('istanbul',4,-21.5,-1.0,.45,0)
    for x in(-10,18):
        for y in(-13.2,-29.6):[s.tube((x+q,y,.8),(x+q*.3,y,17),.38,YL,8) for q in(-2.6,2.6)];s.box(x,y,.6,7,1,.8,DK)
        [s.box(x+q,-21.4,17,.9,19,1.4,YL) for q in(-1.2,1.2)];s.box(x,-19,18.2,3.6,3,1.6,RD);s.tube((x,-19,17),(x,-19,10),.1,DK,6);s.box(x,-19,9.2,1.4,1.4,.9,YL)
    hall(s,-20,17,36,17,12,CLD,11,GRY,False,4);[door(s,-31+i*11,8.4,8.6,9,BLU) for i in range(3)];hall(s,16,18,26,14,9,CRM,8,STL,True,3);block_(s,36,16,10,16,11,BRK,4)
    lat(s,36,2,0,3,2.2,17,6,RD,.16);s.box(36,2,17,3,3,2.2,WHT);s.tube((40,4,19),(24,-6,27),.35,RD,8);s.tube((36,2,24),(24,-6,27),.1,DK,5);s.tube((36,2,19),(36,2,24),.25,RD,8);s.tube((24,-6,27),(24,-6,15),.08,DK,5);[s.box(-34+i*3.4,2,0,3,1.6,.7,(RUST,STL)[i%2]) for i in range(5)];crates(s,4,2,6,seed=4);truck_(s,20,4,0,YL)
@craft('bld','U')
def steel(s):
    yard(s);hall(s,-13,8,40,24,11,RUST,13,GRY,False,4);s.box(-13,8,11.6,34,6,2.6,DK);s.box(-13,8,14.2,35,7,.5,RUST)
    for x in(15,24):
        s.lathe((x,8,0),(0,0,1),[(0,3.4),(5,3.7),(9,3.2),(18,2.1),(21,2.1),(23,1.1),(25,1.1)],STL,32);[s.lathe((x,8,0),(0,0,1),[(z,r+.1),(z+.35,r+.1)],RUST,32) for z,r in((5,3.7),(9,3.2),(14,2.6),(18,2.1))];[s.box(x,8,z,9,9,.25,DK) for z in(10,18)];[s.tube((x+a*4.3,8+b*4.3,0),(x+a*4.3,8+b*4.3,18),.2,STL,6) for a in(-1,1) for b in(-1,1)]
    s.tube((15,8,24),(24,8,24),.8,RUST,14);s.tube((24,8,24),(31,14,14),.8,RUST,14);[(s.cyl(31,y,0,1.8,13,GRY,26),s.ball(31,y,13,1.8,GRY,22,0)) for y in(6,11,16)];s.flat([[(6,-10,0),(8,-10,0),(15,7,24)],[(8,-10,0),(17,7,24),(15,7,24)]],DK);s.tube((6,-10,1),(15,7,24.6),.25,YL,6)
    for x,c in((-24,'#3a2e28'),(-14,'#59392c'),(-4,'#2a2b2d')):s.lathe((x,-9,0),(0,0,1),[(0,4),(3.4,.6),(3.5,0)],[c,'#4a3a32'],22)
    [s.box(20+i*2.6,-10,j*.9,2,6,.8,(STL,GRY)[(i+j)%2]) for i in range(4) for j in range(2)];chimney(s,-30,17,24,1.4,GRY);truck_(s,2,-18.5,0,RD);truck_(s,-20,-18.5,math.pi,YL)
@craft('bld','U')
def farm(s):
    s.box(0,0,-1,78,54,.8,GRS);C=(['#8a9a4a','#7c8c42'],['#b49a4c','#a68d44'],['#5f7d3b','#547135']);
    for f,(x,y,w,d,c) in enumerate(((-20,12,36,26,0),(-20,-16,36,24,1),(12,-17,24,22,2))):
        s.box(x,y,-.2,w,d,.15,['#5d4d38','#544531']);[s.box(x,y-d/2+.9+j*1.7,-.05,w-1.5,.95,.55+.5*(c==1),C[c]) for j in range(int(d/1.7))]
    s.box(0,-2.2,-.18,78,3.6,.1,['#8a7a5c','#7e6f53']);s.box(1.6,12,-.18,4,28,.1,['#8a7a5c','#7e6f53'])
    s.box(15,15,0,17,12,6,['#8f3b30','#82352b']);p=lambda X,Y,Z:np.array([X,Y,Z],float)
    for e in(1,-1):s.flat([[p(6,15+e*6.8,5.6),p(24,15+e*6.8,5.6),p(24,15+e*3.4,9)],[p(6,15+e*6.8,5.6),p(24,15+e*3.4,9),p(6,15+e*3.4,9)],[p(6,15+e*3.4,9),p(24,15+e*3.4,9),p(24,15,10.6)],[p(6,15+e*3.4,9),p(24,15,10.6),p(6,15,10.6)]],GRY)
    for x in(6.5,23.5):s.flat([[p(x,9,6),p(x,21,6),p(x,18.4,9)],[p(x,9,6),p(x,18.4,9),p(x,11.6,9)],[p(x,11.6,9),p(x,18.4,9),p(x,15,10.4)]],['#8f3b30','#82352b'])
    s.box(12,8.9,0,4.4,.2,4.2,WHT);s.box(20,8.9,0,4.4,.2,4.2,WHT);[s.box(23.62,15+q,2.4,.14,1.6,1.6,GLS) for q in(-3.4,0,3.4)]
    for x,y,h in((29,20,13),(34,20,13),(31.5,14.6,10)):s.cyl(x,y,0,2.3,h,WHT,32);s.ball(x,y,h,2.3,GRY,28,0);[s.lathe((x,y,z),(0,0,1),[(0,2.36),(.16,2.36)],STL,32) for z in range(2,h,2)]
    s.tube((29,20,15.6),(31.5,14.6,12.6),.25,STL,8);hall(s,31,1,12,14,4.6,OLV,6,GRY,True,1);block_(s,28,-20,11,8,5,CRM,2,BRK,0)
    s.box(-14,-2.3,.7,3.2,1.7,1.1,['#3f7a3c','#386d35']);s.box(-15,-2.3,1.8,1.4,1.5,1.3,GLS);[s.lathe((-15.2,-2.3+e*.7,.95),(0,e,0),[(0,.95),(.5,.95),(.5,0)],'#1c1e20',22) for e in(1,-1)];[s.lathe((-12.9,-2.3+e*.7,.55),(0,e,0),[(0,.55),(.35,.55),(.35,0)],'#1c1e20',18) for e in(1,-1)];s.box(-18.6,-2.3,.4,2.4,4,.7,RD)
    for x,y in((-34,-5),(-6,-5)):pass
    [s.tube((-37+i*7,.2,0),(-37+i*7,.2,1.2),.08,'#5f4e36',5) for i in range(6)];trees(s,-34,27,5,4,2);trees(s,6,27,4,5,5,2.6);trees(s,34,-26,3,3,8);trees(s,36,8,2,1,9)
@craft('bld','U')
def hub(s):
    yard(s);hall(s,-14,11,38,18,8,BLU,11,GRY,False,3)
    for i in range(6):x=-30+i*6.3;s.box(x,1.85,1.2,4.6,.3,4,WHT);s.box(x,1.4,0,5,.8,1.2,DK);s.box(x,.9,5.4,5.2,2.2,.2,STL)
    [truck_(s,-30+i*6.3,-3.6,-math.pi/2 if 0 else math.pi/2*3,(RD,GRY,OLV,YL)[i%4],'b') for i in(0,1,3,4)]
    cc=(RD,BLU,OLV,YL,GRY,TEA);random.seed(8)
    for i in range(4):
        for j in range(3):[s.box(14+i*6.6,18-j*3.1,k*2.6,6.1,2.44,2.5,random.choice(cc)) for k in range(random.choice((1,2,3,4)))]
    for x in(9.6,40):pass
    [s.tube((x,y,0),(x,y,15),.4,YL,8) for x in(10,34) for y in(8.6,21.4)];[s.box(x,15,15,1,15,1.1,YL) for x in(10,34)];s.box(22,15,16,26,1.6,1.3,YL);s.box(24,15,14,3,3,2,RD)
    s.box(20,-5,0,24,.4,.3,STL);s.box(20,-7,0,24,.4,.3,STL);[s.box(12+i*8,-6,.5,7,2.6,2.8,random.choice(cc)) for i in range(3)];[s.box(9+i*1.2,-6,-.02,.4,3.4,.12,'#4a3d30') for i in range(20)]
    truck_(s,6,-18.5,0,RD,'b');truck_(s,-22,-18.5,math.pi,BLU,'b');block_(s,-29,-10,9,5,4,CRM,1);trees(s,-32,21.6,2,1,3)
@craft('bld','U')
def oil(s):
    yard(s);[tank_(s,x,y,r,h) for x,y,r,h in((-25,13,7,8),(-9,14,6.2,8),(-25,-4,5.2,6.4),(-12,-1,4.2,6))]
    for x,h,r in((8,25,1.7),(13.5,31,1.35),(19,21,1.9)):s.cyl(x,12,0,r*1.3,2,CON);s.cyl(x,12,2,r,h,GRY,30);s.ball(x,12,h+2,r,GRY,22,0);[(s.lathe((x,12,z),(0,0,1),[(0,r+.9),(.18,r+.9),(.18,r)],STL,24),s.lathe((x,12,z+.9),(0,0,1),[(0,r+.88),(.06,r+.88)],YL,24)) for z in range(6,h,6)];s.tube((x+r+.3,12,2),(x+r+.3,12,h+3),.22,STL,8);s.tube((x+r+.3,12,h+2.6),(x,12,h+2.6),.22,STL,8)
    lat(s,28,14,0,3,1.2,28,9,STL,.1);s.tube((28,14,0),(28,14,31),.35,GRY,12);s.lathe((28,14,31),(0,0,1),[(0,.4),(1.2,.9),(3.2,.5),(4.6,0)],['#e8862f','#f0b04a'],16)
    for i in range(5):s.tube((-19,5.4+i*.7,3.4),(20,5.4+i*.7,3.4),.24,(STL,GRY,YL,RD,GRY)[i],10)
    [(s.tube((-17+i*7,5,0),(-17+i*7,5,3.4),.16,STL,6),s.tube((-17+i*7,8.6,0),(-17+i*7,8.6,3.4),.16,STL,6),s.box(-17+i*7,6.8,3,.3,4,.3,STL)) for i in range(6)]
    for i in range(3):x=6+i*7;s.box(x,-3,0,5,5,3.4,RUST);s.box(x,-3,3.4,4,4,1.2,GRY);s.cyl(x,-3,4.6,.8,6.5,STL,18)
    [s.lathe((22,-8.6+i*3,1.7),(1,0,0),[(0,0),(.3,1.1),(8,1.1),(8.3,0)],WHT,24) for i in range(2)];s.ball(29,2,3.6,3.2,WHT,30);[s.tube((29+a*2.6,2+b*2.6,0),(29+a*2.6,2+b*2.6,3.4),.2,STL,6) for a in(-1,1) for b in(-1,1)];truck_(s,-4,-18.5,0,RD,'tank');truck_(s,18,-18.5,math.pi,GRY,'tank');block_(s,-30,-12.4,7,4,3.6,CRM,1,GRY,0)
@craft('bld','U')
def fab(s):
    yard(s);s.box(-6,8,0,46,24,9,WHT);[s.box(-6,8,z,46.2,24.2,.35,BLU) for z in(3,6)];s.box(-6,8,9,46.6,24.6,.6,STL);s.box(-6,8,9.2,45,23,.6,GRY);windows(s,-6,-4.1,44,0,4,step=2.8,ww=2.3,hh=1.6);windows(s,17.1,8,22,0,4,'x',step=2.8,ww=2.3,hh=1.6);windows(s,-6,-4.1,44,0,7,step=2.8,ww=2.3,hh=1.3)
    for i in range(6):
        for j in range(3):x=-25+i*7.4;y=1+j*7;s.box(x,y,9.8,5,4.6,1.5,CLD);[(s.lathe((x+q,y,11.3),(0,0,1),[(0,.95),(.35,.95),(.35,.8),(.05,.8),(.05,0)],DK,20)) for q in(-1.2,1.2)]
    s.tube((-28,-1.6,10.6),(16,-1.6,10.6),.4,STL,10);s.tube((-28,18.6,10.6),(16,18.6,10.6),.4,STL,10);block_(s,26,10,13,18,13,GLS if 0 else BLU,5,GRY,2);s.box(15,-5.6,0,7,4,4,GLS);s.box(15,-5.6,4,8,5,.4,WHT)
    [(s.cyl(-30+i*3.6,-9,0,1.4,8.5,WHT,24),s.ball(-30+i*3.6,-9,8.5,1.4,WHT,20,0)) for i in range(4)];[s.box(-12+i*5,-9.4,0,4,4,2.4,GRY) for i in range(3)];[s.box(-12+i*5+q,-9.4,2.4,1.2,3,.6,DK) for i in range(3) for q in(-1,1)];truck_(s,4,-18.5,0,WHT,'b');[s.box(7+i*3,-11,0,2,4.4,1.3,(GRY,RD,BLU,WHT,DK)[i%5]) for i in range(8)];trees(s,26,-1,3,4,3,1.6);trees(s,-31,21.6,3,2,4)
@craft('bld','U')
def gas(s):
    yard(s);hall(s,-15,10,32,18,12,CLD,9,GRY,False,3);[s.box(-28+i*6.4,.9,2,4,.14,7,GLS) for i in range(5)]
    for x in(8,16):s.box(x,12,0,6.6,15,11,GRY);[s.box(x,12,z,6.9,15.3,.25,STL) for z in(3,6,9)];chimney(s,x,17,27,1.6,GRY);s.box(x,3.4,1,5,4,5.5,BLU);s.lathe((x,1.4,3.6),(0,-1,0),[(0,2.2),(1.2,1.5),(3,1.5),(3,0)],GRY,24)
    for i in range(3):
        x=-27+i*8.4;s.box(x,-7.4,0,6.4,7,3.4,CON);s.box(x,-7.4,3.4,6.8,7.4,3.4,TEA);[(s.lathe((x,-7.4+q,6.8),(0,0,1),[(0,1.6),(1.3,1.45),(1.3,1.2),(.2,1.2),(.2,0)],WHT,26),[s.box(x,-7.4+q,7.4,2.3,.22,.05,DK,k*math.pi/3) for k in range(3)]) for q in(-1.75,1.75)]
    for i in range(3):x=4+i*5.4;s.box(x,-7,0,3.6,4,3.6,GRY);[s.box(x+q,-7,.6,.2,4.6,2.8,DK) for q in(-1.95,1.95)];[s.lathe((x+q,-7,3.6),(0,0,1),[(z*.4,.16+.12*(z%2)) for z in range(6)],RUST,10) for q in(-1,0,1)]
    for x in(24,31):lat(s,x,-6,0,2.6,.7,17,7,STL,.09);[s.box(x,-6,z,.35,8,.35,STL) for z in(11,14)]
    [s.tube((24,-6+q,z),(31,-6+q,z),.05,DK,4) for z in(11,14) for q in(-3.6,3.6)];[(s.lathe((23,y,2.2),(1,0,0),[(0,0),(.4,1.6),(9.6,1.6),(10,0)],WHT,26)) for y in(8,12.4,16.8)];s.tube((22,6,1),(-2,-1,1),.35,YL,10);truck_(s,-8,-18.5,0,YL);trees(s,29,21.6,3,2.5,5)
@craft('bld','U')
def nuclear(s):
    yard(s,76,50)
    for x,y in((-24,11),(-3,13)):s.lathe((x,y,0),(0,0,1),[(1.4,9.6),(5,8.7),(12,7.2),(19,6.3),(24,6.2),(29,6.7),(29.4,6.9),(29.4,6.4),(24,5.7),(17,5.9)],['#c9cac4','#bfc0ba','#d1d2cc'],64);[s.tube((x+math.cos(a)*10,y+math.sin(a)*10,0),(x+math.cos(a+.12)*9.5,y+math.sin(a+.12)*9.5,1.7),.2,CON,5) for a in np.linspace(0,6.28,37)[:-1]];s.cyl(x,y,0,10.6,.7,CON,48);s.lathe((x,y,0),(0,0,1),[(27.2,6.55),(28.6,6.72)],RD,64)
    for x in(16,29):s.cyl(x,13,0,5.2,11,CRM,48);s.ball(x,13,11,5.2,CRM,44,0);[s.lathe((x,13,z),(0,0,1),[(0,5.3),(.3,5.3)],STL,48) for z in(3.6,7.2,10.8)];s.cyl(x+3.6,19,0,.55,24,WHT,16);s.cyl(x+3.6,19,20,.6,1.4,RD,16)
    s.box(22.5,13,0,6,8,9,CLD);hall(s,18,-3,34,11,8,CLD,11,GRY,False,3);[s.box(4+i*4.2,-8.6,3,2.6,.14,3,GLS) for i in range(8)];block_(s,-22,-9,16,8,6,CRM,2);block_(s,-7,-8,8,7,4.4,BLU,1)
    for i in range(4):s.box(9+i*4.6,-13.4,0,2.8,2.4,2.4,GRY)
    truck_(s,-10,-20.5,0,WHT,'b');trees(s,-34,-12,3,1.5,3);trees(s,-14,23.6,4,6,5)
@craft('bld','U')
def solar(s):
    s.box(0,0,-1,78,54,.8,GRS);s.box(0,-3,-.18,74,3.4,.1,CON);s.box(24,0,-.18,3.4,50,.1,CON);B=['#24405e','#1f3852','#2a4a6b'];R=rx(.46)
    for j,y in enumerate((21,14.6,8.2,2.6,-8.4,-14.8,-21.2)):
        for i in range(8):
            x=-33+i*7.2
            if abs(x-24)<4:continue
            o=np.array([x,y,1.55]);s.box(*o,6.6,4.4,.14,B,R=R);[s.box(*(o+R@np.array([q,0,.15])),.07,4.4,.03,LINE,R=R) for q in(-3.25,-1.1,1.1,3.25)];[s.box(*(o+R@np.array([0,q,.15])),6.6,.06,.03,LINE,R=R) for q in(-2.15,-.7,.7,2.15)];[s.tube((x+q,y,0),(x+q,y,1.6),.1,STL,6) for q in(-2.4,2.4)]
    for y in(16,8,-12):s.box(32,y,0,7,5,3.6,WHT);s.box(32,y,3.6,7.3,5.3,.25,STL);[s.box(29.6+i*1.6,y-2.55,1.1,1.1,.1,1.4,DK) for i in range(4)];vent(s,31,y,3.8,1.4,2)
    lat(s,32,-20,0,2.6,.8,16,7,STL,.09);[s.box(32,-20,z,.35,7,.35,STL) for z in(11,14)];trees(s,-30,27,6,6,2);trees(s,10,27,5,6,4)
@craft('bld','U')
def base(s):
    yard(s,70,46,road=True)
    for i,(x,y) in enumerate(((-22,9),(-4,9),(14,9),(-13,-5.6))):
        s.lathe((x,y,0),(0,0,1),[(0,6.6),(.5,6.4),(.5,0)],CON,8);s.lathe((x,y,.5),(0,0,1),[(0,3.6),(.8,3.4),(.8,2.7),(-.2,2.6)],['#6a6f66','#5f645c'],40);[s.box(x+math.cos(a)*5.2,y+math.sin(a)*5.2,.5,1.3,.4,.06,YL,a) for a in np.arange(8)*math.pi/4]
        if i==0 or i==2:s.box(x-5.6,y,.6,5.6,6.6,.9,OLV);s.lathe((x,y,-1),(0,0,1),[(0,1.7),(6.4,1.7),(8.4,.9),(10.4,.3),(10.6,0)],WHT,30);s.lathe((x,y,-1),(0,0,1),[(4.4,1.73),(5,1.73)],DK,30);s.lathe((x,y,-1),(0,0,1),[(8.2,1.0),(8.8,.82)],RD,24)
        else:s.lathe((x,y,1.3),(0,0,1),[(0,3.1),(.5,2.9),(.7,0)],OLV,8);s.box(x,y,1.95,5,.5,.25,DK);s.box(x,y,1.95,.5,5,.25,DK)
    s.put('s350',18,-9.5,.05,1.05,0);s.put('hq22',2+0*8,-18.4,.05,.95,math.pi) if os.path.exists(G+'hq22-m.npz') else 0
    s.box(29,12,0,10,16,4.4,OLV);s.box(29,12,4.4,10.4,16.4,.5,CON);[s.lathe((23.6,7+i*5,0),(-1,0,0),[(0,2),(.3,2)],DK,20) for i in range(3)];s.cyl(29,15,4.9,.3,3,STL);R=rz(-.5);s.box(29,15,7.8,.4,5,2.4,GRY,-.5);s.ball(29,8,6.4,1.7,WHT,24);hall(s,-30,-5,8,12,4,OLV,4,GRY,True,1);lat(s,31,-3,0,2,.7,18,8,RD,.09);trees(s,-31,21.6,3,2,3);trees(s,8,21.6,5,6,6)
@craft('bld','U')
def shield(s):
    yard(s);s.box(-13,8,0,18,16,7,OLV);s.box(-13,8,7,18.6,16.6,.5,CON);block_(s,-28,9,9,14,5,CRM,2,GRY,1)
    # big flat radar face
    p=lambda X,Y,Z:np.array([X,Y,Z],float);s.flat([[p(-21,1,7.4),p(-5,1,7.4),p(-6,5,19)],[p(-21,1,7.4),p(-6,5,19),p(-20,5,19)],[p(-5,1,7.4),p(-5,14,7.4),p(-6,5,19)],[p(-5,14,7.4),p(-6,11,19),p(-6,5,19)],[p(-20,5,19),p(-6,5,19),p(-6,11,19)],[p(-20,5,19),p(-6,11,19),p(-20,11,19)],[p(-21,14,7.4),p(-21,1,7.4),p(-20,5,19)],[p(-21,14,7.4),p(-20,5,19),p(-20,11,19)]],CLD)
    n=np.array([0,-11.6,4]);n=n/np.linalg.norm(n);c=np.array([-13,2.9,13.2]);s.lathe(c,n,[(0,5),(.25,5),(.25,4.6),(.15,0)],GRY,40);u=np.array([1.,0,0]);v=np.cross(n,u);[s.lathe(c+n*.2+u*a*1.05+v*b*1.05,n,[(0,.34),(.08,.3),(.08,0)],DK,8) for a in range(-4,5) for b in range(-4,5) if a*a+b*b<17]
    for x,y,a in((10,12,-.3),(24,12,-.3),(10,-1,-.3),(24,-1,-.3)):
        s.box(x,y,0,10,8,.4,CON);[s.box(x+q,y+e*4.4,0,3.4,1.2,1.5,['#8b7d5c','#7f7153']) for q in(-3.4,0,3.4) for e in(1,)];s.cyl(x,y,.4,1.7,1,DK);R=rz(a)@ry(-.75);o=np.array([x,y,1.6]);s.box(*o,6.4,3.6,.35,STL,R=R);[s.box(*(o+R@np.array([0,-1.2+k*1.2,.4+j*1.2])),6.6,1.08,1.08,OLV,R=R) for k in range(3) for j in range(2)];[s.box(*(o+R@np.array([3.33,-1.2+k*1.2,.5+j*1.2])),.05,.86,.86,WHT,R=R) for k in range(3) for j in range(2)]
    truck_(s,-22,-9,0,OLV);truck_(s,-10,-9,0,OLV);[s.tube((-28+i*4,-11.6,.3),(5,-2+i*.5,.3),.12,DK,6) for i in range(2)];truck_(s,6,-18.5,0,OLV);lat(s,31,18,0,2,.7,15,7,RD,.09);trees(s,-20,21.6,6,9,3)
@craft('bld','U')
def data(s):
    yard(s);s.box(-9,8,0,42,22,8,['#5a666e','#526068']);s.box(-9,8,8,42.6,22.6,.6,STL);s.box(-9,8,8.2,41,21,.6,GRY);[s.box(-28+i*3.2,-3.1,1,.5,.2,6.4,BND) for i in range(13)];[s.box(12.1,-1+i*3.2,1,.2,.5,6.4,BND) for i in range(6)];s.box(-9,-3.12,5.4,41,.12,.5,['#69b7c9','#5aa7b9'])
    for i in range(7):
        for j in range(3):x=-27+i*6;y=2+j*6;s.box(x,y,8.8,4.4,4.4,2,WHT);s.lathe((x,y,10.8),(0,0,1),[(0,1.7),(.5,1.7),(.5,1.5),(.1,1.5),(.1,0)],DK,24);[s.box(x,y,10.95,2.9,.2,.05,STL,k*math.pi/3) for k in range(3)]
    block_(s,24,11,15,16,11,GLS if 0 else CLD,4);
    for i in range(6):s.box(-29+i*5.2,-9,0,4,5,3.2,OLV if 0 else CRM);s.cyl(-29+i*5.2,-7.4,3.2,.35,1.8,STL,12);[s.box(-29+i*5.2,-11.55,.6+q*.5,3.2,.08,.2,DK) for q in range(5)]
    for x,y,a in((22,-6,-.7),(30,-6,-.7)):s.cyl(x,y,0,.9,2.6,GRY,18);d=np.array([math.sin(a)*.8,-math.cos(a)*.6,.62]);d/=np.linalg.norm(d);s.lathe(np.array([x,y,3.6]),d,[(0,.3),(.4,1.6),(1.3,3.1),(1.36,3.1),(.5,1.5),(.15,0)],WHT,34);s.tube(np.array([x,y,3.6]),np.array([x,y,3.6])+d*2.6,.1,STL,6);s.box(*(np.array([x,y,3.4])+d*2.6),.5,.5,.5,DK)
    lat(s,9,-9,0,2.4,.7,20,8,RD,.1);[s.lathe((9,-9.4,z),(0,-1,0),[(0,.2),(.4,.9),(.45,0)],WHT,16) for z in(13,16)];truck_(s,2,-18.5,0,WHT,'b');trees(s,-30,21.6,4,3,3);trees(s,28,21.6,4,4,5)
@craft('bld','U')
def radar(s):globals()['_radar'](s)
@craft('bld','U')
def space(s):globals()['_space'](s)
def _wrap(fn):
    """reuse a scene.py scene, with this file's kit"""
    import inspect
    def g(s):
        t=src[src.index('def %s():'%fn):];t=t[:t.index('\ndef ',5)];t=t.replace('s=Sc();','').replace(".save('%s')"%fn,'.id').replace('def %s():'%fn,'def f_(s):').replace("s.put('mtvr',","TR(");ns=dict(globals());ns['TR']=lambda x,y,z,k=1,a=0.:truck_(s,x,y,a);exec(t,ns);ns['f_'](s)
    return g
_radar=_wrap('radar');_space=_wrap('space')
