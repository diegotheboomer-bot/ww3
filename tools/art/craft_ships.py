# warships, submarines and sea drones. x forward, metres, waterline at 0
HAZ=pal('#8b959b');DECK=pal('#5b646a','#525b61');RED=pal('#6d3f38','#633832')
class Ship(Cr):
    pass
NUM={'perry':38,'burke1':51,'burke2a':79,'burke3':125,'lafayette':710,'horizon':620,'fremm':650,'f125':222,'fdi':660,'type23':78,'type45':32,'type31':12,'type26':88,'asagiri':151,'takanami':110,'maya':179,'mogami':1,'udaloy':605,'stereg':530,'grigor':745,'gorshkov':417,'gorshkov2':460,'t053':521,'t054a':529,'t052d':172,'t054b':545,'t055':101,'alvand':71,'jamaran':76,'sahand':74,'dena':75,'rajput':51,'shivalik':47,'kolkata':63,'visakh':66,'nilgiri':33,'yavuz':240,'barbaros':244,'ada':511,'istanbul':515}
def hull(s,L,B,fb,sheer=1.6,dr=0,m=HAZ,tumble=False,stern=.86,deck=DECK,aft=None,flare=1.0,wave=False,boot=True,fine=.62):
    """sharp bow, flared sides, flat stern. Keeps s.dk(x) = deck height, s.hw(x) = half width at deck"""
    h=L/2;n=64;u=np.linspace(0,1,n+1);x=h-u*L
    def half(u):return B/2*np.where(u<fine,np.sin(np.clip(u/fine,0,1)*math.pi/2)**.8,1-(1-stern)*((u-fine)/(1-fine))**1.6)
    dk=lambda x:fb+sheer*np.clip((x-h*.1)/(h*.9),0,1)**1.8-(aft or 0)*(np.asarray(x)<-h*.62)
    s.L,s.B=L,B;s.dk=lambda x:float(dk(np.asarray(float(x))));s.hw=lambda x:float(half(np.asarray((h-x)/L)));w=half(u);z=dk(x)
    s.side=lambda x,z:float(half(np.asarray((h-x)/L)))*(1-.13*(1-min(1,z/float(dk(np.asarray(float(x))))))) if not tumble else 0;prof=((0,1.0),(.32,.985),(.62,.95),(1,.86)) if not tumble else ((0,.72),(.35,.84),(.7,.95),(1,1.0));rake=L*(.035 if not (tumble or wave) else -.03)
    for e in(1,-1):
        G=[]
        for i in range(n+1):
            fu=max(0,1-u[i]/.3);G.append([(x[i]-rake*q*fu**2*1.0,e*w[i]*(p-(flare*.42*fu*q if not tumble else 0)),z[i]*(1-q)) for q,p in prof]+[(x[i]-rake*fu**2*1.1,e*w[i]*(prof[-1][1]-(flare*.46*fu if not tumble else 0)),-.02),(x[i]-rake*fu**2*1.15,e*w[i]*.8*(1-.5*fu),-B*.09)])
        G=np.array(G);s.grid(G[:,:5],m);s.grid(G[:,4:],RED if boot else m);s.grid([[g[0]+[0,0,.05],g[0]+[0,-e*min(.35,abs(g[0][1])),.05]] for g in G],LN)
        for a in(.18,.34,.5,.66,.82):
            i=int(a*n);g=G[i];s.tube(g[0]+[0,e*.02,0],g[3]+[0,e*.02,0],L*.0006,LN,4)
        s.edge=[g[0] for g in G];[s.tube(s.edge[i]+np.array([0,0,1.0]),s.edge[i+1]+np.array([0,0,1.0]),.04,STL,4) for i in range(2,n-1,1) if L>40]
    dkm=np.array([[(x[i],w[i]*v*prof[0][1],z[i]) for v in(-1,-.5,0,.5,1)] for i in range(n+1)]);s.grid(dkm,deck)
    t=np.array([(-h,e*w[-1]*p,z[-1]*(1-q)) for q,p in prof for e in(-1,1)]);s.flat([[t[2*i],t[2*i+1],t[2*i+3]] for i in range(3)]+[[t[2*i],t[2*i+3],t[2*i+2]] for i in range(3)],m);s.pw=prof[0][1]
def block(s,x,l,w,z,hh,m=HAZ,slope=.12,front=.35,back=.1,win=0,top=None,rail=False):
    """deckhouse with sloped sides"""
    a,b=x+l/2,x-l/2;y=w/2;t=hh*slope;P=lambda X,Y,Z:np.array([X,Y,Z],float);B_=[P(a,-y,z),P(a,y,z),P(b,y,z),P(b,-y,z)];T=[P(a-hh*front,-y+t,z+hh),P(a-hh*front,y-t,z+hh),P(b+hh*back,y-t,z+hh),P(b+hh*back,-y+t,z+hh)]
    f=[]
    for i in range(4):j=(i+1)%4;f+=[[B_[i],B_[j],T[j]],[B_[i],T[j],T[i]]]
    s.flat(f,m);s.flat([[T[0],T[1],T[2]],[T[0],T[2],T[3]]],top or DECK)
    if win:
        for e in(1,-1):
            for i in range(win):q=a-hh*front-.6-i*1.25;s.box(q,e*(y-t*.68),z+hh*.62,.85,.12,hh*.22,GLS)
        n=max(3,int((w-2*t)/1.2))
        for i in range(n):s.box(a-hh*front*.72,-(w/2-t-.5)+i*(w-2*t-1)/(n-1),z+hh*.62,.16,.82,hh*.22,GLS)
    return z+hh
def gun(s,x,z,k=1.,m=HAZ,stealth=True):
    block(s,x,4.2*k,3.2*k,z,2.3*k,m,.22,.5 if stealth else .2,.25);s.lathe((x+1.2*k,0,z+1.35*k),(1,0,.06),[(0,.26*k),(1.6*k,.24*k),(1.6*k,.14*k),(6.4*k,.11*k),(6.4*k,0)],STL,14);s.cyl(x,0,z-.05,2.1*k,.25,STL)
def vls(s,x,z,nx,ny,c=.95,m=GRY):
    s.box(x,0,z,nx*c+.6,ny*c+.6,.28,m)
    for i in range(nx):
        for j in range(ny):s.box(x-(nx-1)*c/2+i*c,-(ny-1)*c/2+j*c,z+.28,c*.8,c*.8,.09,['#a9b1b4','#9ba3a7'][(i+j)%2]);s.box(x-(nx-1)*c/2+i*c,-(ny-1)*c/2+j*c,z+.37,c*.5,c*.08,.03,LN)
def ciws(s,x,y,z,k=1.):s.cyl(x,y,z,.75*k,.6*k,GRY,20);s.lathe((x,y,z+.6*k),(0,0,1),[(0,.55*k),(1.3*k,.55*k),(1.75*k,.35*k),(1.9*k,0)],WHT,20);s.tube((x+.3*k,y,z+.95*k),(x+1.7*k,y,z+1.05*k),.12*k,DK,8)
def ram(s,x,y,z,k=1.):s.cyl(x,y,z,.6*k,.9*k,GRY,18);s.box(x,y,z+.9*k,2.1*k,1.5*k,1.25*k,HAZ);[s.box(x+1.06*k,y-.5*k+i*.34*k,z+1.05*k+j*.34*k,.05,.24*k,.24*k,DK) for i in range(4) for j in range(3)]
def ssm(s,x,z,n=4,w=5.,m=GRY):
    for i in range(n):
        for e in((1,-1)):q=x+(e*.9);s.tube((q,-e*w*.42,z+.4+(i%2)*.75),(q+.0,e*w*.42,z+1.3+(i%2)*.75),.36,m,12) if i<2 else s.tube((q-2.1*(i//2),-e*w*.42,z+.4+(i%2)*.75),(q-2.1*(i//2),e*w*.42,z+1.3+(i%2)*.75),.36,m,12)
def panelr(s,x,y,z,k,yaw,m=pal('#aeb6b8','#a2aaad')):
    """flat eight-sided radar face"""
    R=rz(yaw);T=[]
    P=[np.array([x,y,z])+R@np.array([.09,math.cos(a)*k,math.sin(a)*k*1.02]) for a in np.arange(8)*math.pi/4+math.pi/8];s.flat([[P[0],P[i],P[i+1]] for i in range(1,7)],m);[s.tube(P[i],P[(i+1)%8],k*.05,STL,5) for i in range(8)]
def quad(s,x,z,k,w,l,aft=None):
    """four radar faces around a deckhouse"""
    for e in(1,-1):panelr(s,x+l/2,e*w*.3,z,k,e*.55);panelr(s,(x if aft is None else aft)-l/2,e*w*.3,z,k,math.pi-e*.55)
    for e in(1,-1):panelr(s,x+l*.12,e*w*.47,z,k,e*1.45)
def lattice(s,x,z,hh,w=2.,m=GRY):lat(s,x,0,z,w,w*.35,hh,6,m,.09);s.box(x,0,z+hh,.4,w*2.4,.16,STL);[s.tube((x,e*w*1.1,z+hh),(x,e*w*1.1,z+hh+1.2),.05,STL,5) for e in(1,-1)];s.tube((x,0,z+hh),(x,0,z+hh+2.6),.07,STL,6)
def pole(s,x,z,hh,r=.55,m=HAZ):
    s.lathe((x,0,z),(0,0,1),[(0,r),(hh*.7,r*.55),(hh,r*.22),(hh,0)],m,16)
    for q,w in((.45,4.2),(.62,3.4),(.8,2.2)):s.box(x-.2,0,z+hh*q,.35,w,.22,STL);[s.tube((x-.2,e*w*.46,z+hh*q),(x-.2,e*w*.46,z+hh*q+1),.05,STL,5) for e in(1,-1)];s.box(x+.4,0,z+hh*q-.6,.7,.7,.7,GRY)
def imast(s,x,z,hh,w,m=HAZ,face=True,cap=True):
    """closed pyramid mast"""
    t=block(s,x,w*1.15,w,z,hh,m,.16,.17,.17)
    if face:
        for e in(1,-1):s.box(x,e*(w*.5-hh*.16*.55),z+hh*.42,w*.5,.14,hh*.3,pal('#a5adb0'))
        s.box(x+w*.575-hh*.17*.55,0,z+hh*.42,.14,w*.5,hh*.3,pal('#a5adb0'))
    if cap:s.tube((x,0,t),(x,0,t+hh*.42),.1,STL,8);s.box(x,0,t+hh*.12,.3,w*.9,.15,STL)
    return t
def dish2(s,x,z,k=1.,a=.35):s.cyl(x,0,z-9*k,.5*k,9.7*k,HAZ,12);R=rz(a);s.box(x,0,z+.7*k,.35*k,4.4*k,1.35*k,GRY,a);[s.box(x+math.sin(-a)*q*k,math.cos(a)*q*k,z+.66*k,.4*k,.08,1.42*k,DK,a) for q in(-1.5,-.75,0,.75,1.5)]
def dome_(s,x,y,z,r,m=WHT,foot=0):
    if foot:s.lathe((x,y,foot),(0,0,1),[(0,r*.7),(z-foot,r*.42),(z-foot,0)],HAZ,12)
    s.cyl(x,y,z-r*4.5,r*.5,r*4.85,GRY,16);s.ball(x,y,z+r*1.15,r,m,26)
def stack(s,x,z,hh,w,l,m=HAZ,n=2):
    t=block(s,x,l,w,z,hh,m,.16,.2,.12);s.box(x,0,t,l*.62,w*.62,.35,DK);[s.box(x-l*.17+i*l*.34/max(1,n-1),0,t+.3,l*.2,w*.42,.45,HOT) for i in range(n)]
    for e in(1,-1):[s.box(x+(i-1.5)*l*.17,e*(w/2-hh*.05),z+hh*.35,l*.1,.1,hh*.3,DK) for i in range(4)]
def pad(s,x,l,z,k=1.):
    w=min(s.hw(x),s.hw(x-l/2))*2*s.pw-1;s.box(x,0,z,l,w,.07,pal('#4b5459','#444d52'));[s.box(x,e*(w/2-.4),z+.05,l*.94,.16,.05,LINE) for e in(1,-1)];s.lathe((x,0,z+.05),(0,0,1),[(0,w*.3),(.06,w*.3),(.06,w*.27)],LINE,40);s.box(x,0,z+.05,w*.26,.22,.06,LINE);[s.box(x+q*w*.13,0,z+.05,.2,w*.22,.06,LINE) for q in(-1,1)]
def boat(s,x,y,z):s.loft([(x+3,z+.5,.05,.1,.1),(x+2,z+.5,.7,.4,.5,3),(x-2.6,z+.5,.75,.4,.5,3),(x-3,z+.5,.6,.35,.4,3)],pal('#c46a3a','#b45e32'),y=y,n=18,k=16);s.box(x-.6,y,z+.8,1.6,1,.6,DK)
def heli(s,x,z):s.loft([(x+4.4,z+1.7,.05,.05,.05),(x+3.4,z+1.7,.9,.8,.9),(x+.5,z+1.8,1.1,1.0,1.0),(x-2,z+2,.6,.5,.4),(x-7,z+2.5,.15,.2,.15)],GRY,n=26,k=30);s.box(x+3,0,z+1.9,.9,1.5,.6,GLS);[s.box(x+.6,0,z+3.1,15,.3,.07,DK,.5+i*math.pi/2) for i in range(2)];s.box(x-7,0,z+2.6,.9,.12,1.8,GRY)
SEG={'0':'abcdef','1':'bc','2':'abged','3':'abgcd','4':'fgbc','5':'afgcd','6':'afgedc','7':'abc','8':'abcdefg','9':'abcdfg'}
def number(s,x,n,k,m=WHT):
    for i,c in enumerate(str(n)):
        for e in(-1,1):
            q=x+(i if e<0 else len(str(n))-1-i)*k*.95
            for g in SEG[c]:
                u,v,w,h={'a':(0,1,.62,.14),'d':(0,0,.62,.14),'g':(0,.5,.62,.14),'f':(-.27,.75,.14,.55),'b':(.27,.75,.14,.55),'e':(-.27,.25,.14,.55),'c':(.27,.25,.14,.55)}[g];z=s.dk(q)*.36+v*k;y=s.side(q+u*k*(-e),z);s.box(q+u*k*(1 if e<0 else -1),e*(y+.02),z-h*k/2,w*k,.12,h*k,m)
def dress(s,x0,x1,w,z,hh,m):
    """deckhouse along the ship with doors, lockers, rafts and rails"""
    l=x0-x1;c=(x0+x1)/2;zz=block(s,c,l,w,z,hh,m,.08,.12,.08)
    for e in(1,-1):
        n=int(l//5.5)
        for i in range(n):q=x0-3-i*5.5;s.box(q,e*w/2*.975,z+.25,1.05,.14,min(2.1,hh*.62),pal('#6f787d'));s.box(q-2.3,e*w/2*.97,z+hh*.55,.7,.14,.6,DK)
        for i in range(int(l//9)):s.lathe((x0-5-i*9,e*(w/2-.7),zz+.45),(1,0,0),[(0,0),(0,.45),(1.7,.45),(1.7,0)],WHT,12)
    for i in range(int(l//4)):s.box(x0-3-i*4,(-1)**i*w*.18,zz,1.5,1.2,.7,GRY)
    return zz
def warship(s,L,B,fb,gunk=1,fvls=None,avls=None,bridge=(0,14,3,3),mast='pole',mh=14,radar=None,stk=((-.08,5,7),),hangar=(-.27,14,5),deckl=20,ssm_=None,ciws_=(),dish_=None,domes=(),m=HAZ,aft=1.2,sheer=2.2,tumble=False,mast2=None,ph=1,boats=True,wave=False,gun2=None,fr=.35,wide=.86,slope=.14,chopper=True,extra=None,sides=False):
    """everything from bow to stern. positions are fractions of length from the middle"""
    hull(s,L,B,fb,sheer,m=m,tumble=tumble,aft=aft,wave=wave);h=L/2;X=lambda f:f*L
    if gunk:gun(s,X(.355),s.dk(X(.355)),gunk)
    if gun2:gun(s,X(gun2[0]),s.dk(X(gun2[0]))+gun2[1],gun2[2])
    if fvls:vls(s,X(fvls[2] if len(fvls)>2 else .27),s.dk(X(.25)),fvls[0],fvls[1],fvls[3] if len(fvls)>3 else .95)
    bx,bl,t1,t2=bridge;bx=X(.13)+bx;z0=s.dk(bx)-.2;W=B*wide;z1=block(s,bx,bl,W,z0,t1*ph,m,slope,fr,.05);z2=block(s,bx+.2,bl*.8,W*.86,z1,t2*ph,m,slope,fr,.1,win=5)
    if t1+t2>9:pass
    if radar:quad(s,bx,(z1+z0)/2+.5 if radar[1]=='low' else z1+t2*ph*.4,radar[0],W*.86,bl*.8)
    if mast=='pole':pole(s,bx-bl*.18,z2,mh,m=m)
    elif mast=='lattice':lattice(s,bx-bl*.18,z2,mh)
    else:imast(s,bx-bl*.12,z2,mh*.62,min(W*.5,6),m)
    s.box(bx-bl*.72,0,s.dk(0)-.1,bl*.6,W*.62,t1*ph*.7,m)
    for f,hh,l in stk:stack(s,X(f),s.dk(0)-.1,hh,B*.5,l,m)
    if mast2:
        (imast(s,X(mast2[0]),s.dk(0)+(mast2[2] if len(mast2)>2 else 3),mast2[1],4,m) if mast!='lattice' else lattice(s,X(mast2[0]),s.dk(0)+4,mast2[1]))
    if hangar:hx,hl,hh=hangar;z=s.dk(X(hx)+0)-.1;zz=block(s,X(hx),hl,W,z,hh,m,slope*.8,.12,.02);s.box(X(hx)-hl/2-.0,0,z+.2,.12,W*.5,hh*.72,DK);[s.box(X(hx)-hl/2-.08,0,z+.2+i*.7,.06,W*.5,.06,STL) for i in range(int(hh))]
    if avls:vls(s,X(avls[2]),(zz if hangar and abs(X(avls[2])-X(hx))<hl/2 else s.dk(X(avls[2]))),avls[0],avls[1],avls[3] if len(avls)>3 else .95)
    if deckl:pad(s,-h+deckl/2+1.5,deckl,s.dk(-h+deckl/2)+.06)
    if chopper and deckl>16:heli(s,-h+deckl/2+3,s.dk(-h+deckl/2)+.1)
    if ssm_:ssm(s,X(ssm_[0]),s.dk(0)+(ssm_[2] if len(ssm_)>2 else .3),ssm_[1],B*.62)
    for q in ciws_:(ciws if q[0]=='c' else ram)(s,X(q[1]),0,{'b':z1+.1,'h':(zz if hangar else z1),'d':s.dk(X(q[1]))}[q[2]],q[3] if len(q)>3 else 1.)
    if dish_:dish2(s,X(dish_[0]),(zz if hangar and dish_[1]=='h' else z2 if dish_[1]=='b' else s.dk(0)+dish_[1]),dish_[2])
    for f,y,zq,r in domes:[dome_(s,X(f),e*y,s.dk(0)+zq,r,m=WHT,foot=s.dk(0)+1.5 if zq<13 else s.dk(0)+zq-6) for e in((1,-1) if y else (1,))]
    dress(s,bx-bl*.5,(X(hangar[0])+hangar[1]/2 if hangar else X(-.27)),B*.62,s.dk(0)-.12,min(3.2,t1*.62),m)
    nm=NUM.get(getattr(s,'id',''));wv=0
    if nm:number(s,X(.33),nm,min(3.4,fb*.4))
    for e in(1,-1):
        for i in range(int(L//7)):q=h*.62-i*6.1;z_=s.dk(q)*.7;s.box(q,e*(s.side(q,z_)+.02),z_,.42,.1,.42,DK) if q>-h*.8 else 0
        s.box(h*.8,e*(s.side(h*.8,s.dk(h*.8)*.62)*.86),s.dk(h*.8)*.58,1.5,.5,1.3,DK)
    if boats:[boat(s,X(-.02),e*B*.37,s.dk(0)) for e in(1,-1)]
    [s.box(h*.88-i*1.7,0,s.dk(h*.85)-.02,.7,.5,.5,DK) for i in range(2)];s.tube((h*.965,0,s.dk(h*.96)),(h*.965,0,s.dk(h*.96)+2.6),.05,STL,5)
    [s.tube((bx-bl*.3,e*W*.3,z2),(bx-bl*.36,e*W*.32,z2+5.5),.05,STL,5) for e in(1,-1)]
    if extra:extra(s,X,z1,z2)
def sub(s,L,D,sail=(.16,.11,.75),m=pal('#2e373e','#263036','#374148'),hump=0,tail='x',planes='bow',vl=0,blunt=1.,missiles=0,saw=True,masts=2,step=0):
    """submarine, riding on the surface. sail: (place, length, height) as fractions of length, length, diameter"""
    r=D/2;h=L/2;st=[(h,-.05*r,.02,.02,.02),(h-r*.22,0,r*.62*blunt,r*.6*blunt,r*.62*blunt),(h-r*.9,0,r*.92,r*.92,r*.92),(h-r*1.9,0,r,r,r)]
    if hump:a,b,g=hump;st+=[(a*L+r*1.2,0,r,r,r),(a*L,0,r,r*(1+g),r,2.3),(b*L,0,r,r*(1+g),r,2.3),(b*L-r*1.6,0,r,r,r)]
    st+=[(-h+L*.27,0,r,r,r),(-h+L*.12,0,r*.62,r*.62,r*.62),(-h+L*.03,0,r*.2,r*.2,r*.2),(-h,0,.05,.05,.05)];s.loft(st,m,rings=[h-L*q for q in(.09,.2,.34,.48,.62,.74)],seams=((68,-h+L*.25,h-L*.08),(112,-h+L*.25,h-L*.08)),n=60,k=120,w=max(.03,L*.0007))
    x,l,hh=sail[0]*L,sail[1]*L,sail[2]*D;z0=r*.86;zt=r+hh;wd=D*.2
    s.wing([(x+l*.5+hh*.25,0,z0,l+hh*.35,wd*2.1/(l+hh*.35)),(x+l*.5,0,r+hh*.3,l,wd*1.7/l),(x+l*.46,0,zt,l*.93,wd*1.5/l)],m,both=False,lines=(),w=.03)
    if step:s.wing([(x-l*.4,0,z0,l*step,wd*1.8/(l*step)),(x-l*.42,0,r+hh*.45,l*step*.7,wd*1.4/(l*step*.7))],m,both=False,w=.03)
    s.box(x+l*.28,0,zt-.05,l*.14,wd*.8,.08,DK);[s.tube((x+l*(.1-i*.13),0,zt-.2),(x+l*(.1-i*.13),0,zt+hh*(.55-.13*i)),D*.018,STL,8) for i in range(masts)];s.box(x+l*.1,0,zt+hh*.5,.35,.35,.5,DK)
    if planes=='sail':s.wing([(x+l*.3,wd*.3,r+hh*.62,D*.42,.1),(x+l*.24,D*.72,r+hh*.62,D*.3,.1)],m,w=.03)
    else:s.wing([(h-L*.115,r*.8,r*.2,D*.42,.1),(h-L*.125,r*1.75,r*.2,D*.3,.1)],m,w=.03)
    q=-h+L*.105
    if tail=='x':
        for a in(math.pi/4,-math.pi/4):
            for e in(1,-1):c,i=math.cos(a)*e,math.sin(a);s.wing([(q+D*.3,c*r*.2,i*r*.2,D*.72,.09),(q,c*r*1.28,i*r*1.28,D*.44,.09)],m,both=False,vert=None,w=.03)
    else:
        s.wing([(q+D*.35,r*.2,0,D*.75,.09),(q,r*1.35,0,D*.45,.09)],m,flaps=((.2,.95,.62),),w=.03);s.wing([(q+D*.35,0,r*.2,D*.75,.09),(q,0,r*1.35,D*.45,.09)],m,both=False,flaps=((.2,.95,.62),),w=.03);s.wing([(q+D*.35,0,-r*.2,D*.75,.09),(q,0,-r*1.2,D*.45,.09)],m,both=False,w=.03)
    if tail=='pod':s.loft([(q+D*.6,r*1.5,.05,.05,.05),(q+D*.3,r*1.5,.7,.7,.7),(q-D*.4,r*1.5,.7,.7,.7),(q-D*.8,r*1.5,.05,.05,.05)],m)
    if saw is True:
        s.lathe((-h+L*.004,0,0),(-1,0,0),[(0,r*.17),(D*.12,0)],pal('#7d6a45'),14)
        for i in range(7):Q=rx(i*2*math.pi/7);P=[np.array([-h-.05,0,0])+Q@np.array(p) for p in((-.1,-.02*D,r*.12),(.12,.1*D,r*.3),(.1,.17*D,r*.62),(-.15,.13*D,r*.72),(-.12,.03*D,r*.5))];s.flat([[P[0],P[j],P[j+1]] for j in range(1,4)],pal('#8a7550','#7a6743'))
    else:s.lathe((-h+L*.02,0,0),(-1,0,0),[(0,r*.42),(L*.012,r*.5),(L*.035,r*.4),(L*.035,r*.3),(0,r*.3)],m,30)
    zz=r*(1+(hump[2] if hump else 0))
    for i in range(vl):
        X=(hump[0]*L-r*.6-i*(hump[0]-hump[1])*L/max(vl,1)*.94) if hump else (h-L*.13-i*1.9)
        if missiles:[(s.lathe((X,e*r*.36,zz*.9),(0,0,1),[(0,r*.24),(zz*.075,r*.24),(zz*.075,r*.21)],LN,22)) for e in(1,-1)]
        else:[s.lathe((X,e*r*.26,zz*.95),(0,0,1),[(0,.52),(.09,.52),(.09,.44)],LN,16) for e in(1,-1)]
    s.flat([[(h-L*.09,-.3,r*1.001),(h-L*.13,-.3,r*1.001),(h-L*.13,.3,r*1.001)]],DK)
# United States
@craft('ship','U')
def perry(s):warship(s,138,14.3,6.3,0,None,None,(6,22,3,3),'lattice',13,None,((-.13,5,8),),(-.24,20,6),21,None,(('c',-.24,'h',1.2),),(.1,'b',1.1),((.12,0,9.5,1.6),),aft=0,mast2=(-.05,12),boats=True,extra=lambda s,X,a,b:(s.cyl(X(.33),0,s.dk(X(.33)),1.5,1.2,GRY),s.box(X(.33),0,s.dk(X(.33))+1.2,.8,.7,1.6,GRY),s.tube((X(.33),0,s.dk(X(.33))+2.2),(X(.33)+4,0,s.dk(X(.33))+4.2),.22,WHT,10),gun(s,X(-.02),s.dk(0)+4.4,.75,stealth=False),s.box(X(-.02),0,s.dk(0),7,8,4.4,HAZ)))
@craft('ship','U')
def burke1(s):warship(s,153.8,20,7.2,1.25,(4,8,.265,1.0),(8,8,-.255,1.0),(0,22,5,4.4),'pole',15,(1.9,'low'),((-.02,8,9),(-.165,8,9)),None,24,(-.33,4),(('c',.215,'d',1.2),('c',-.2,'d',1.3)),None,((.035,3.4,9.5,1.1),(-.09,3,8,1.2)),aft=0,slope=.2,chopper=False,extra=lambda s,X,a,b:(s.box(X(-.21),0,s.dk(0),16,12,4,HAZ),s.box(X(-.1),0,s.dk(0),30,10,4,HAZ)))
@craft('ship','U')
def burke2a(s):warship(s,155.3,20,7.2,1.25,(4,8,.265,1.0),(8,8,-.225,1.0),(0,22,5,4.4),'pole',15,(1.9,'low'),((-.02,8,9),(-.155,8,9)),(-.235,20,6),25,None,(('c',.215,'d',1.2),),None,((.035,3.4,9.5,1.1),(-.09,3,8,1.2)),aft=0,slope=.2,extra=lambda s,X,a,b:s.box(X(-.1),0,s.dk(0),30,10,4,HAZ))
@craft('ship','U')
def burke3(s):warship(s,155.3,20,7.2,1.25,(4,8,.265,1.0),(8,8,-.225,1.0),(0,23,6.2,4.8),'pole',15,(2.4,'low'),((-.02,8.4,9),(-.155,8.4,9)),(-.235,20,6.6),25,None,(('r',.215,'d',1.2),('c',-.19,'h',1.1)),None,((.035,3.4,10.5,1.1),(-.09,3,8.4,1.2)),aft=0,slope=.2,extra=lambda s,X,a,b:(s.box(X(-.1),0,s.dk(0),30,10,4.4,HAZ),s.box(X(.09),0,b,7,7,2.4,HAZ)))
@craft('ship','U')
def zumwalt(s):
    m=pal('#7f898f');hull(s,185.6,24.6,8.6,.4,m=m,tumble=True,stern=.8,deck=pal('#666f75'),fine=.55);z=s.dk(0);t=block(s,-8,62,15.5,z-.1,7,m,.2,.7,.35);t2=block(s,2,34,12,t,9.5,m,.17,.42,.25,win=0)
    for e in(1,-1):
        for i in range(9):s.box(15.5-i*1.7,e*4.95,t+3.4,1.2,.14,.9,GLS)
        s.box(1,e*4.9,t+5.2,5,.12,2.6,pal('#9aa3a7'))
    for i in range(6):s.box(17.2,-3.4+i*1.35,t+3.4,.2,1,.9,GLS)
    s.box(-10,0,t2-.1,6,5,1,DK)
    for x in(56,41):block(s,x,8,5.4,s.dk(x),2.6,m,.25,.7,.5);s.box(x-1,0,s.dk(x)+2.6,3,.7,.18,DK)
    for i in range(10):[s.box(36-i*8.4 if i<3 else 8-i*8,e*(s.hw(0)*.72-1.6),s.dk(0),6,1.9,.12,pal('#9aa3a7')) for e in(1,-1)]
    pad(s,-68,38,s.dk(-68)+.06);s.box(-39.2,0,z+.3,.1,9,5.4,DK);heli(s,-62,s.dk(-62)+.1)
# Europe (France first, with partners)
@craft('ship','E')
def lafayette(s):warship(s,125,15.4,6.2,.95,None,None,(4,30,3.6,3.2),'pole',11,None,((-.06,8,7),),(-.21,24,5.4),24,(.0,4,3),(('r',-.24,'h',1.2),),(.0,9.5,1),((.09,0,10,1.1),),aft=0,slope=.18,wide=.92,m=pal('#8d979c'),extra=lambda s,X,a,b:s.box(X(0),0,s.dk(0)-.1,34,11,3.2,HAZ))
@craft('ship','E')
def horizon(s):warship(s,152.9,20.3,7.6,.95,(6,8,.26),None,(0,20,5,4),'im',19,None,((-.03,8,8),(-.17,7,8)),(-.255,20,6.4),26,(-.07,4),(('r',-.23,'h',1),),None,((-.13,0,14,2.2),(.13,0,27,1.7)),aft=0,gun2=(.31,2.0,.95),slope=.16,mast2=(-.1,9,3),extra=lambda s,X,a,b:(s.box(X(.31),0,s.dk(X(.31))-.2,8,10,2.2,HAZ),dish2(s,X(-.215),s.dk(0)+6.4,1.7,.5)))
@craft('ship','E')
def fremm(s):warship(s,142,20,7.4,.95,(4,8,.265),(2,8,.215,1.1),(-2,22,5,4),'im',17,None,((-.08,8,9),),(-.235,22,6.4),26,(-.01,4),(('c',-.2,'h',.9),),None,((.1,0,24.5,2.0),),aft=0,slope=.15,mast2=(-.03,12,3))
@craft('ship','E')
def f125(s):warship(s,149.5,18.8,7.6,1.35,None,None,(0,24,5.4,4),'im',20,(1.7,'high'),((-.08,7.4,9),),(-.215,24,6.4),27,(-.02,4,.3),(('r',.205,'b',1.2),('r',-.19,'h',1.2)),None,((.02,4,8,1.1),),aft=0,slope=.16,mast2=(-.14,11,3.4),m=pal('#969ea2'))
@craft('ship','E')
def fdi(s):
    m=pal('#8b9499');warship(s,122,18,8.0,.95,(4,8,.235),None,(0,22,5,4.4),'im',22,None,((-.1,7,8),),(-.235,20,6.2),24,(-.03,4),(('r',-.21,'h',1.1),),None,(),aft=0,wave=True,sheer=-.6,slope=.13,m=m,extra=lambda s,X,a,b:quad(s,X(.13)-2.6,b+7.6,1.75,5.0,4.2))
# United Kingdom
@craft('ship','E')
def type23(s):warship(s,133,16.1,6.4,1.2,(4,8,.265),None,(0,14,4,3.4),'pole',13,None,((-.07,7,8),),(-.24,18,6),23,(.2,4,.4),(),None,((.145,0,11.5,1.1),(-.17,0,8.6,1.1)),aft=0,slope=.12,mast2=(-.02,10,3))
@craft('ship','E')
def type45(s):warship(s,152.4,21.2,8,1.25,(6,8,.255),None,(-1,24,6,4.6),'im',28,None,((-.075,8,9),),(-.24,22,7),27,(.2,4,.4),(('c',-.02,'d',1.3),),None,((.115,0,34.5,2.6),),aft=0,slope=.2,mast2=(-.05,12,4),extra=lambda s,X,a,b:(s.box(X(-.165),0,s.dk(0)-.1,9,9,8,HAZ),s.box(X(-.165),0,s.dk(0)+8.6,2.2,8.6,4.2,DOM,.3),s.cyl(X(-.165),0,s.dk(0)+7.8,.8,1,STL)))
@craft('ship','E')
def type31(s):warship(s,138.7,19.8,8.2,.95,(4,8,.03),None,(0,18,5.6,4.2),'im',20,None,((-.11,7.6,9),),(-.24,20,6.4),27,None,(('c',-.2,'h',1),),None,((.02,0,14.5,1.8),),aft=0,slope=.13,gun2=(.24,2.4,.8),mast2=(-.05,13,3),extra=lambda s,X,a,b:s.box(X(.24),0,s.dk(X(.24))-.2,9,12,2.6,HAZ))
@craft('ship','E')
def type26(s):warship(s,149.9,20.8,8.4,1.25,(6,8,.265),(3,8,-.05,1.2),(0,20,6,4.4),'im',24,None,((-.125,9,10),),(-.215,26,7),27,None,(('c',-.02,'d',1.2),),None,((.11,0,30.5,2.2),),aft=0,slope=.15,mast2=(-.09,11,5))
# Japan
@craft('ship','U')
def asagiri(s):warship(s,137,14.6,6.4,1.0,None,None,(0,15,4,3.4),'lattice',14,None,((-.03,7.4,7),(-.15,7.4,7)),(-.245,18,7),21,(.02,4,.4),(('c',.02,'d',1.2),),(-.1,11,1.2),((.13,0,11,1.1),),aft=0,slope=.04,fr=.15,mast2=(-.1,11),extra=lambda s,X,a,b:(s.box(X(.24),0,s.dk(X(.24)),3,4.6,2.6,GRY),[s.box(X(.24)+1.52,-1.7+i*1.1,s.dk(X(.24))+.4+j*1.1,.08,.95,.95,DK) for i in range(4) for j in range(2)]))
@craft('ship','U')
def takanami(s):warship(s,151,17.4,7,1.25,(4,8,.265),None,(0,17,4.6,3.8),'lattice',15,None,((-.02,7.6,8),(-.15,7.6,8)),(-.24,20,7),23,(-.08,4),(('c',.2,'b',1.2),('c',-.2,'h',1.2)),None,((.14,0,12.5,1.1),),aft=0,slope=.12,mast2=(-.1,10))
@craft('ship','U')
def maya(s):warship(s,170,22.2,7.8,1.3,(8,8,.255,1.0),(4,8,-.205,1.0),(0,25,8,5.4),'pole',16,(2.0,'low'),((-.03,9,10),(-.165,9,10)),(-.225,24,7.4),27,(-.09,4),(('c',.2,'b',1.2),('c',-.18,'h',1.2)),None,((.02,4,10,1.1),),aft=0,slope=.17,extra=lambda s,X,a,b:s.box(X(-.1),0,s.dk(0),30,11,4.6,HAZ))
@craft('ship','U')
def mogami(s):
    m=pal('#7c868c');warship(s,133,16.3,7.6,1.2,(4,4,.27),None,(0,24,5.8,4.6),'im',12,(1.6,'high'),((-.12,6.4,9),),(-.21,24,6.6),22,None,(('r',-.2,'h',1.1),),None,(),aft=0,slope=.24,wide=.98,m=m,extra=lambda s,X,a,b:(s.lathe((X(.12),0,b+5),(0,0,1),[(0,1.7),(9,1.3),(10.4,.4),(12,.1)],m,8),s.box(X(-.01),0,s.dk(0)-.1,36,14,5.4,m)))
# Russia
@craft('ship','R')
def udaloy(s):warship(s,163,19,7.4,1.0,None,None,(-6,18,5,4),'lattice',16,None,((-.02,9,9),(-.18,9,9)),(-.28,18,5.6),20,None,(('c',-.06,'d',1.1),),None,(),aft=0,slope=.05,fr=.15,gun2=(.27,1.8,1.0),mast2=(-.1,15),m=pal('#7f8d92'),extra=lambda s,X,a,b:([s.tube((X(.17)-3,e*(5.8+j*1.35),s.dk(X(.15))+1.6+q*1.4),(X(.17)+5,e*(5.8+j*1.35),s.dk(X(.15))+2.8+q*1.4),.62,GRY,14) for e in(1,-1) for j in(0,1) for q in(0,1)],s.box(X(.27),0,s.dk(X(.27))-.2,9,8,2,HAZ),s.box(X(-.1),0,s.dk(0),46,11,4.4,HAZ),dish2(s,X(-.1),s.dk(0)+20,1.6,.6),dome_(s,X(.135),0,b+.2,2,GRY)))
@craft('ship','R')
def stereg(s):warship(s,104.5,13,5.8,.95,None,(3,4,-.42,1.3),(0,18,4,3.6),'im',17,None,((-.09,6,7),),(-.24,16,5.4),18,(-.02,4,.4),(('c',-.2,'h',.9),),None,((.12,0,21,1.8),),aft=0,slope=.17,wide=.94,m=pal('#8a969a'),extra=lambda s,X,a,b:(s.cyl(X(.27),0,s.dk(X(.27)),1.2,1.1,GRY),s.box(X(.27),0,s.dk(X(.27))+1.1,2,2.6,1.6,GRY)))
@craft('ship','R')
def grigor(s):warship(s,124.8,15.2,6.4,.95,(4,6,.27,1.1),(2,4,.215,1.3),(-1,16,4.4,3.6),'lattice',14,None,((-.16,8,8),),(-.25,14,5.4),20,None,(('c',-.2,'d',1),),(.02,12,1.3),((.12,0,12,1.6),),aft=0,slope=.12,mast2=(-.05,12),m=pal('#87939a'),extra=lambda s,X,a,b:s.box(X(-.06),0,s.dk(0),24,10,4,HAZ))
@craft('ship','R')
def gorshkov(s):warship(s,135,16.4,7.2,1.25,(4,8,.27),(4,4,.215,1.35),(-1,20,5,4.2),'im',26,None,((-.05,7.4,8),(-.15,7.4,8)),(-.25,18,6),22,None,(('c',-.2,'h',1.1),),None,(),aft=0,slope=.2,mast2=(-.1,8,4),m=pal('#8a969a'),extra=lambda s,X,a,b:quad(s,X(.13)-3.4,b+9.5,1.9,5.0,4.6))
@craft('ship','R')
def gorshkov2(s):warship(s,142,17.4,7.4,1.25,(4,8,.275),(8,4,.215,1.3),(-3,21,5.2,4.4),'im',27,None,((-.07,7.8,8),(-.165,7.8,8)),(-.255,19,6.2),23,None,(('c',-.21,'h',1.1),),None,((-.01,3.2,7,1),),aft=0,slope=.2,mast2=(-.115,9,4),m=pal('#7f8b90'),extra=lambda s,X,a,b:quad(s,X(.13)-5.5,b+10,2.1,5.2,4.8))
# China
CNS=pal('#a3acae')
@craft('ship','C')
def t053(s):warship(s,112,12.4,5.4,.9,None,None,(0,14,3.8,3.2),'lattice',12,None,((-.08,6,7),),(-.25,14,5),18,(-.01,4,.4),(),(.02,10,1.1),((.13,0,10,1.1),),aft=0,slope=.04,fr=.15,m=CNS,mast2=(-.04,8),extra=lambda s,X,a,b:s.box(X(.25),0,s.dk(X(.25)),4,5,2.4,GRY))
@craft('ship','C')
def t054a(s):warship(s,134,16,6.8,.95,(4,8,.265),None,(0,17,4.6,3.8),'im',15,None,((-.12,7.4,9),),(-.235,19,6),23,(-.035,4),(('c',-.2,'h',1.1),),None,((.125,0,20,1.7),(-.04,0,9,1.3)),aft=0,slope=.17,m=CNS,mast2=(-.05,12,3))
@craft('ship','C')
def t052d(s):warship(s,157,17.6,7.2,1.3,(4,8,.27,1.0),(4,8,-.17,1.0),(0,21,6,4.4),'pole',15,(2.3,'low'),((-.05,8,9),),(-.245,17,6.2),24,None,(('c',.21,'d',1.3),('r',-.22,'h',1.2)),None,((-.1,2.6,5,1.2),(-.015,3,9,1.1)),aft=0,slope=.18,m=CNS,extra=lambda s,X,a,b:(lat(s,X(-.125),0,s.dk(0)+4,1.6,1.2,6,4,GRY,.09),s.box(X(-.125),0,s.dk(0)+10,.4,7,2.4,STL,.3),s.box(X(-.13),0,s.dk(0),18,10,4,CNS)))
@craft('ship','C')
def t054b(s):warship(s,147,18,7.4,1.15,(4,8,.265),None,(0,21,5.4,4.4),'im',24,None,((-.1,8,10),),(-.23,22,6.6),25,(-.02,4),(('r',-.19,'h',1.2),),None,(),aft=0,slope=.2,wide=.92,m=CNS,mast2=(-.045,10,3.4),extra=lambda s,X,a,b:(s.box(X(.128)-2.4,0,b+15.5,2.4,6.4,3.0,GRY,.35),s.cyl(X(.128)-2.4,0,b+14.6,.9,1,STL)))
@craft('ship','C')
def t055(s):warship(s,180,20,8.2,1.35,(8,8,.25,1.05),(6,8,-.135,1.05),(0,26,7,5.6),'im',27,(2.6,'low'),((-.045,9.4,11),),(-.235,24,7.4),27,None,(('c',.195,'d',1.4),('r',-.2,'h',1.3)),None,((-.01,4,9,1.2),),aft=0,slope=.2,wide=.95,m=CNS,mast2=(-.09,9,4.4),extra=lambda s,X,a,b:s.box(X(-.1),0,s.dk(0),34,13,5,CNS))
# Iran
@craft('ship','R')
def alvand(s):warship(s,94.5,11,4.8,1.0,None,None,(0,13,3.4,3),'lattice',11,None,((-.1,5.6,7),),None,0,(-.24,2,.4),(),(.0,9,1),((.12,0,9,.9),),aft=0,slope=.04,fr=.2,m=CNS,extra=lambda s,X,a,b:(s.box(X(-.06),0,s.dk(0),22,7.6,3,CNS),ciws(s,X(-.36),0,s.dk(-30),1)))
@craft('ship','R')
def jamaran(s):warship(s,95,11.1,5,.9,None,None,(0,15,3.6,3.2),'lattice',12,None,((-.08,5.8,7),),None,17,(-.2,4,.3),(('c',.23,'d',.9),),(-.0,11,1.1),((.12,0,9.5,.9),),aft=0,slope=.1,m=CNS,chopper=True,extra=lambda s,X,a,b:s.box(X(-.08),0,s.dk(0),22,8,3,CNS))
@craft('ship','R')
def sahand(s):warship(s,96,11.1,5,.9,None,None,(0,17,4,3.4),'im',15,None,((-.09,6,7),),None,18,(-.2,4,.3),(('c',.23,'d',.95),),(-.01,10,1.1),(),aft=0,slope=.17,m=CNS,mast2=(-.02,8,3),extra=lambda s,X,a,b:s.box(X(-.08),0,s.dk(0),22,8.6,3.2,CNS))
@craft('ship','R')
def dena(s):warship(s,96,11.1,5,.9,None,None,(0,17,4,3.4),'pole',11,(1.35,'high'),((-.09,6,7),),None,18,(-.2,4,.3),(('c',.23,'d',.95),),(-.01,10,1.1),((-.04,0,8.6,1.2),),aft=0,slope=.17,m=CNS,extra=lambda s,X,a,b:s.box(X(-.08),0,s.dk(0),22,8.6,3.2,CNS))
# India
IND=pal('#949da1')
@craft('ship','U')
def rajput(s):warship(s,147,15.8,6.6,1,None,None,(0,16,4.6,3.8),'lattice',15,None,((-.02,8,9),(-.19,8,9)),None,20,(.2,2,.3),(('c',-.1,'d',1),),(-.1,15,1.5),((.13,0,12,1.5),),aft=0,slope=.04,fr=.2,m=IND,mast2=(-.1,13),chopper=False,extra=lambda s,X,a,b:(s.box(X(-.1),0,s.dk(0),50,10,4,IND),s.box(X(-.3),0,s.dk(-40),9,9,3.2,IND),s.tube((X(-.3)-3,0,s.dk(-40)+4),(X(-.3)-9,0,s.dk(-40)+5.4),.4,WHT,12)))
@craft('ship','U')
def shivalik(s):warship(s,142.5,16.9,7,.95,(2,4,.215,1.35),None,(-1,18,5,4),'lattice',15,None,((-.1,8,10),),(-.24,20,6),23,None,(('c',-.2,'h',.95),),(-.01,13,1.4),((.13,0,12.4,1.5),),aft=0,slope=.16,m=IND,mast2=(-.05,12),extra=lambda s,X,a,b:(s.cyl(X(.28),0,s.dk(X(.28)),1.3,1.2,GRY),s.tube((X(.28),0,s.dk(X(.28))+2),(X(.28)+5,0,s.dk(X(.28))+3.6),.35,WHT,12)))
@craft('ship','U')
def kolkata(s):warship(s,163,17.4,7.4,.95,(4,4,.275,1.0),(2,8,.215,1.2),(-3,20,5.4,4.4),'im',25,None,((-.045,8,9),(-.175,8,9)),(-.255,20,6.4),24,None,(('c',-.13,'d',.95),),(-.11,14,1.9),(),aft=0,slope=.16,m=IND,mast2=(-.11,10,4),extra=lambda s,X,a,b:quad(s,X(.13)-5.3,b+10,1.9,5.0,4.6))
@craft('ship','U')
def visakh(s):warship(s,163,17.4,7.4,1.15,(4,4,.275,1.0),(2,8,.215,1.2),(-3,21,5.8,4.6),'im',26,None,((-.045,8.2,9),(-.175,8.2,9)),(-.255,21,6.6),24,None,(('c',-.13,'d',.95),),(-.11,14,1.9),((-.02,3.4,8,1),),aft=0,slope=.21,wide=.93,m=pal('#8a9499'),mast2=(-.11,10,4),extra=lambda s,X,a,b:quad(s,X(.13)-5.3,b+10.4,2.0,5.0,4.6))
@craft('ship','U')
def nilgiri(s):warship(s,149,17.8,7.6,1.1,(4,4,.275,1.0),(2,4,.215,1.35),(-2,22,5.6,4.6),'im',22,(1.7,'high'),((-.09,7.6,10),),(-.235,23,6.6),24,None,(('c',-.2,'h',.95),),None,(),aft=0,slope=.24,wide=.97,m=pal('#8a9499'),mast2=(-.04,9,4))
# Türkiye
TUR=pal('#8e989d')
@craft('ship','E')
def yavuz(s):warship(s,110.5,14.2,6,1.2,None,None,(0,16,4.2,3.6),'lattice',11,None,((-.09,6.6,8),),(-.225,15,5.6),19,(.0,4,.4),(('c',.23,'d',1.1),),(.0,11,1.2),((.12,0,11,1),),aft=0,slope=.09,m=TUR,extra=lambda s,X,a,b:s.box(X(-.02),0,s.dk(0),20,9,3,TUR))
@craft('ship','E')
def barbaros(s):warship(s,117,14.8,6.2,1.2,(4,4,.25),None,(0,17,4.6,3.8),'pole',12,None,((-.09,7,8),),(-.23,16,6),20,(.0,4,.4),(('c',.215,'d',1.1),('c',-.2,'h',1.1)),(-.02,12,1.3),((.12,0,12,1),),aft=0,slope=.12,m=TUR,mast2=(-.05,9,3),extra=lambda s,X,a,b:s.box(X(-.02),0,s.dk(0),20,9,3,TUR))
@craft('ship','E')
def ada(s):warship(s,99.5,14.4,6.2,.95,None,None,(0,18,4.6,3.8),'im',17,None,((-.09,6.4,8),),(-.23,16,5.6),19,(-.0,4,.4),(('r',-.2,'h',1.1),),None,((.11,0,21.5,1.5),),aft=0,slope=.21,wide=.95,m=TUR)
@craft('ship','E')
def istanbul(s):warship(s,113.2,14.4,6.4,.95,(4,4,.27),None,(0,19,4.8,4),'im',18,None,((-.12,6.6,8),),(-.235,17,5.8),20,(-.03,4,.4),(('c',-.2,'h',1.1),),None,((.115,0,22.8,1.5),),aft=0,slope=.21,wide=.95,m=TUR,mast2=(-.04,8,3))
# submarines
@craft('ship','U')
def losangeles(s):sub(s,110.3,10.1,(.2,.075,.62),tail='+',planes='bow',vl=6)
@craft('ship','U')
def seawolf(s):sub(s,107.6,12.2,(.17,.08,.5),tail='+',planes='bow',step=.5,saw=False)
@craft('ship','U')
def virginia(s):sub(s,114.9,10.4,(.2,.08,.52),tail='+',planes='bow',vl=2,saw=False,m=pal('#333c43','#2a333a','#3c464d'))
@craft('ship','U')
def virginia5(s):sub(s,140.2,10.4,(.24,.065,.52),tail='+',planes='bow',vl=4,saw=False,hump=(.02,-.14,.06),missiles=1,m=pal('#363f46','#2d363d','#404a51'))
@craft('ship','U')
def ohio(s):sub(s,170.7,12.8,(.3,.055,.55),tail='+',planes='sail',hump=(.22,-.2,.07),vl=11,missiles=1)
@craft('ship','E')
def rubis(s):sub(s,73.6,7.6,(.15,.1,.75),tail='+',planes='sail')
@craft('ship','E')
def triomphant(s):sub(s,138,12.5,(.24,.075,.55),tail='+',planes='sail',hump=(.15,-.16,.13),vl=8,missiles=1,saw=False)
@craft('ship','E')
def scorpene(s):sub(s,66.4,6.2,(.05,.14,.85),tail='+',planes='sail',m=pal('#3a444b','#313b42'))
@craft('ship','E')
def suffren(s):sub(s,99.5,8.8,(.18,.08,.66),tail='x',planes='bow',saw=False,m=pal('#343d44','#2b343b','#3e474e'))
@craft('ship','E')
def swiftsure(s):sub(s,82.9,9.8,(.12,.08,.55),tail='+',planes='bow',m=pal('#2c343a','#242c32'))
@craft('ship','E')
def trafalgar(s):sub(s,85.4,9.8,(.12,.08,.58),tail='+',planes='bow',saw=False)
@craft('ship','E')
def vanguard(s):sub(s,149.9,12.8,(.25,.065,.55),tail='+',planes='bow',hump=(.19,-.13,.12),vl=8,missiles=1,saw=False)
@craft('ship','E')
def astute(s):sub(s,97,11.3,(.16,.1,.62),tail='+',planes='bow',saw=False,hump=(.1,-.12,.05),m=pal('#343d44','#2b343b','#3e474e'))
@craft('ship','U')
def oyashio(s):sub(s,81.7,8.9,(.16,.12,.68),tail='+',planes='sail',m=pal('#30393f','#272f35'))
@craft('ship','U')
def soryu(s):sub(s,84,9.1,(.16,.12,.68),tail='x',planes='sail',m=pal('#343d44','#2b343b'))
@craft('ship','U')
def soryuli(s):sub(s,84,9.1,(.16,.115,.66),tail='x',planes='sail',m=pal('#2b333a','#232b31','#343d44'))
@craft('ship','U')
def taigei(s):sub(s,84,9.1,(.15,.12,.62),tail='x',planes='sail',m=pal('#39434a','#303a41','#424c53'),blunt=1.05)
@craft('ship','R')
def kilo(s):sub(s,73.8,9.9,(.12,.17,.52),tail='+',planes='bow',blunt=1.1,m=pal('#2d363a','#252e32'))
@craft('ship','R')
def akula(s):sub(s,110.3,13.6,(.06,.2,.42),tail='pod',planes='bow',blunt=1.08)
@craft('ship','R')
def borei(s):sub(s,170,13.5,(.24,.09,.5),tail='+',planes='bow',hump=(.16,-.2,.14),vl=8,missiles=1,saw=False,blunt=1.05)
@craft('ship','R')
def yasen(s):sub(s,139,13,(.12,.13,.42),tail='+',planes='bow',vl=4,hump=(.04,-.12,.05),missiles=1,m=pal('#343d42','#2b3439'))
@craft('ship','R')
def yasenm(s):sub(s,130,13,(.12,.13,.4),tail='+',planes='bow',vl=5,hump=(.04,-.14,.05),missiles=1,saw=False,m=pal('#3a4449','#313b40','#434d52'))
@craft('ship','C')
def t039(s):sub(s,74.9,8.4,(.14,.13,.7),tail='+',planes='sail',m=pal('#2b3439','#232c31'))
@craft('ship','C')
def t039a(s):sub(s,77.6,8.4,(.12,.14,.66),tail='+',planes='sail',blunt=1.05,m=pal('#30393e','#283136'))
@craft('ship','C')
def t093(s):sub(s,110,11,(.18,.1,.62),tail='+',planes='sail')
@craft('ship','C')
def t093b(s):sub(s,110,11,(.18,.1,.55),tail='+',planes='sail',hump=(.08,-.1,.07),vl=6,missiles=1,saw=False,m=pal('#343d43','#2b343a','#3d464c'))
@craft('ship','C')
def t094(s):sub(s,135,12.5,(.22,.08,.62),tail='+',planes='sail',hump=(.15,-.17,.22),vl=6,missiles=1)
@craft('ship','R')
def ghadir(s):sub(s,29,3,(.02,.12,.75),tail='+',planes='bow',m=pal('#46606a','#3d5660'),masts=2)
@craft('ship','R')
def nahang(s):sub(s,25,3,(.05,.2,.55),tail='x',planes='bow',m=pal('#3f4f56','#36464d'),masts=1)
@craft('ship','R')
def fateh(s):sub(s,48,4.5,(.08,.13,.8),tail='x',planes='bow',m=pal('#46606a','#3d5660'))
@craft('ship','E')
def shishumar(s):sub(s,64.4,6.5,(.08,.14,.75),tail='+',planes='bow',m=pal('#2d363c','#252e34'))
@craft('ship','E')
def arihant(s):sub(s,111,11,(.22,.09,.5),tail='+',planes='sail',hump=(.14,-.06,.16),vl=4,missiles=1)
@craft('ship','E')
def kalvari(s):sub(s,67.5,6.2,(.05,.14,.85),tail='+',planes='sail',m=pal('#343d44','#2b343b'))
@craft('ship','E')
def atilay(s):sub(s,61.2,6.2,(.08,.13,.75),tail='+',planes='bow',m=pal('#2b343a','#232c32'))
@craft('ship','E')
def preveze(s):sub(s,62,6.2,(.08,.13,.78),tail='+',planes='bow',m=pal('#30393f','#283137'))
@craft('ship','E')
def gur(s):sub(s,62,6.2,(.08,.14,.72),tail='+',planes='bow',m=pal('#363f46','#2d363d'))
@craft('ship','E')
def reis(s):sub(s,68.4,6.3,(.1,.16,.75),tail='x',planes='sail',m=pal('#3a444a','#313b41'),blunt=1.05)
# sea drones
CAM=pal('#5a666c','#4e5a60','#66727a')
def usv(s,L,B,fb,m=CAM,mastz=1.,load=None,wave=False,deck=None,bump=True):
    hull(s,L,B,fb,L*.02,m=m,stern=.95,deck=deck or m,flare=.8,boot=False,fine=.5,wave=wave)
    if bump:block(s,-L*.06,L*.42,B*.55,s.dk(0)-.02,fb*.34,m,.3,.8,.5,top=m)
def eo(s,x,z,k):s.tube((x,0,z),(x,0,z+k),k*.09,STL,8);s.ball(x,0,z+k*1.2,k*.26,DK,20);s.lathe((x,0,z+k*1.2),(1,0,0),[(k*.2,k*.13),(k*.27,k*.11),(k*.28,0)],GLS,14)
def ant(s,x,y,z,k):s.tube((x,y,z),(x-k*.08,y,z+k),k*.018,DK,5)
@craft('ship','U')
def seahunter(s):
    L,m=40,pal('#8f999e','#858f94');hull(s,L,4.2,3.6,.8,m=m,stern=.7,flare=.6,fine=.5)
    for e in(1,-1):s.loft([(1,.4,.04,.2,.4),(-1,.4,.42,.7,.6,3),(-15,.4,.42,.7,.6,3),(-17,.4,.1,.4,.4)],m,y=e*5.4,rings=(-5,-10));[s.wing([(x+1.4,e*1.2,3.1,2.6,.12),(x+.6,e*5.4,.9,2.2,.12)],m,both=False,w=.04) for x in(-3,-12)]
    z=block(s,3,9,3.2,s.dk(3)-.1,2.6,m,.2,.8,.4);imast(s,2,z,3.4,1.6,m);s.box(-9,0,s.dk(-9),8,2.6,1.6,GRY);dome_(s,-3.4,0,s.dk(0),.6)
@craft('ship','U')
def ghostfleet(s):
    m=pal('#8f999e','#858f94');hull(s,59,10,4.4,1.4,m=m);z=block(s,14,14,8,s.dk(14)-.1,3.4,m,.12,.5,.1);z2=block(s,15,8,7,z,2.8,m,.14,.5,.1,win=4);pole(s,12,z2,7)
    for i in range(2):
        for j in(-1,1):s.box(-7-i*13,j*2.2,s.dk(-9),12.2,2.6,2.7,pal('#76838a','#6c7980'));[s.box(-12.6-i*13+q*1.0,j*2.2,s.dk(-9)+2.7,.2,2.5,.07,LN) for q in range(12)]
    [s.box(-7,j*2.2,s.dk(-9)+2.75,5,2,.2,DK) for j in(-1,1)];dome_(s,8,0,s.dk(8)+3.4,.9)
@craft('ship','U')
def corsair(s):usv(s,7.3,2.1,.85,pal('#51606a','#465560'));eo(s,.7,s.dk(0)+.28,.6);[ant(s,-1.5,e*.35,s.dk(0)+.2,1.1) for e in(1,-1)];s.box(-.7,0,s.dk(0)+.27,.8,.5,.1,BND);s.box(-3.3,0,s.dk(-3)-.02,.6,1.2,.25,DK)
@craft('ship','U')
def orcaxl(s):
    m=pal('#c79a37','#b98c2e');s.loft([(12.9,0,.05,.05,.05),(12.4,0,.9,.9,.9,3),(11,0,1.3,1.3,1.3,3.2),(-9,0,1.3,1.3,1.3,3.2),(-12,0,.5,.5,.5),(-12.9,0,.2,.2,.2)],m,rings=(10,6,1.5,-3,-7),seams=((90,-8,10),),w=.03);[s.box(-.8,e*1.3,-.5,9,.05,1.4,pal('#2b343a')) for e in(1,-1)];s.tube((7,0,1.2),(7,0,3),.09,STL,8);s.box(7,0,2.9,.4,.3,.3,DK)
    for a in(0,1.571,3.1416,-1.571):c,i=math.cos(a),math.sin(a);s.wing([(-10,c*.6,i*.6,1.3,.09),(-10.6,c*1.9,i*1.9,.8,.09)],DOM,both=False,w=.02)
    s.lathe((-12.6,0,0),(-1,0,0),[(0,.75),(.8,.7),(.8,.6),(0,.6)],DOM,30)
@craft('ship','E')
def magura5(s):usv(s,5.5,1.5,.62,pal('#4c5359','#42494f'));eo(s,.3,s.dk(0)+.18,.42);ant(s,-1.2,.3,s.dk(0)+.1,.95);ant(s,-1.2,-.3,s.dk(0)+.1,.95);s.box(-1.1,0,s.dk(0)+.18,.5,.42,.08,BND)
@craft('ship','E')
def seababy(s):usv(s,6,2,.8,pal('#5a6266','#4f575b'));eo(s,.6,s.dk(0)+.25,.45);[ant(s,-1.4,e*.4,s.dk(0)+.2,1) for e in(1,-1)];s.box(-1.3,0,s.dk(0)+.24,1.1,1.1,.3,GRY);[s.lathe((-1.8+.0,-.4+i*.2,s.dk(0)+.62),(1,0,.12),[(0,.075),(1.25,.075),(1.25,0)],DK,12) for i in range(5)]
@craft('ship','E')
def magura7(s):
    usv(s,7.2,1.9,.8,pal('#4c5359','#42494f'));eo(s,1.1,s.dk(0)+.25,.45);[ant(s,-1.9,e*.4,s.dk(0)+.2,1.1) for e in(1,-1)]
    for e in(1,-1):s.tube((-.8,e*.45,s.dk(0)+.1),(-.8,e*.45,s.dk(0)+.55),.05,STL,8);s.store(-.4,e*.45,s.dk(0)+.68,2.9,.064,WHT,True,0)
@craft('ship','E')
def seaquester(s):
    m=pal('#8c969b','#818b91');hull(s,12,3.4,1.5,.3,m=m,stern=.95,boot=False,fine=.5);z=block(s,1.6,4,2.4,s.dk(1.6)-.05,1.4,m,.2,.7,.2,win=0);s.box(2.7,0,s.dk(1.6)+.75,.1,1.6,.4,GLS);imast(s,1,z,1.4,.9,m,False);dome_(s,-.4,0,z-.1,.3);s.cyl(-3,0,s.dk(-3),.5,.3,GRY);s.box(-3,0,s.dk(-3)+.3,.8,.7,.5,GRY);s.tube((-2.6,0,s.dk(-3)+.6),(-1.0,0,s.dk(-3)+.7),.05,DK,8);[ant(s,.2,e*.7,z,1.4) for e in(1,-1)]
@craft('ship','E')
def greyshark(s):
    m=pal('#5a666d','#4f5b62');s.loft([(3.25,0,.02,.02,.02),(3,0,.28,.28,.28),(2.5,0,.45,.45,.45),(-1.8,0,.45,.45,.45),(-3,0,.16,.16,.16)],m,rings=(2.4,1,-.4,-1.6),seams=((90,-1.6,2.3),),w=.012);s.wing([(.5,0,.4,.8,.1),(.2,0,1.0,.4,.1)],m,both=False,w=.01)
    for a in(.785,-.785,2.356,-2.356):c,i=math.cos(a),math.sin(a);s.wing([(-2.1,c*.2,i*.2,.5,.09),(-2.35,c*.7,i*.7,.3,.09)],DOM,both=False,w=.01)
    s.prop(-3.05,0,0,.32,5)
@craft('ship','R')
def oduvan(s):
    m=pal('#5d6d63','#526258');hull(s,6.6,2.1,.75,.12,m=m,stern=.95,deck=m,boot=False,fine=.5,flare=.7);block(s,-.4,2.6,1.1,s.dk(0)-.02,.35,m,.2,.8,.4,top=m);eo(s,.7,s.dk(0)+.3,.4);[ant(s,-1.4,e*.5,s.dk(0),1.1) for e in(1,-1)];s.box(-2.7,0,s.dk(-2.7)-.05,.8,1.1,.4,DK)
@craft('ship','R')
def orkan(s):
    m=pal('#4b555a','#41494f');usv(s,5.2,1.4,.5,m);eo(s,.3,s.dk(0)+.15,.36);ant(s,-1.2,0,s.dk(0)+.1,1.0)
@craft('ship','R')
def cefalop(s):
    m=pal('#3f4a50','#364147');s.loft([(5,0,.02,.02,.02),(4.7,0,.4,.4,.4),(3.8,0,.62,.62,.62,2.8),(-3,0,.62,.62,.62,2.8),(-5,0,.2,.2,.2)],m,rings=(3.6,1.6,-.6,-2.8),w=.014);[s.store(-.2,e*.85,-.35,3.2,.17,pal('#6a5b3a','#5e5033'),False,0) for e in(1,-1)];s.wing([(.6,0,.55,1.1,.1),(.2,0,1.2,.6,.1)],m,both=False,w=.012)
    for a in(0,1.571,3.1416,-1.571):c,i=math.cos(a),math.sin(a);s.wing([(-3.5,c*.3,i*.3,.7,.09),(-3.9,c*1.0,i*1.0,.4,.09)],DOM,both=False,w=.012)
    s.prop(-5.05,0,0,.45,5)
@craft('ship','R')
def poseidon(s):
    m=pal('#20272c','#1a2025');s.loft([(10,0,.02,.02,.02),(9.7,0,.55,.55,.55),(9,0,.85,.85,.85),(7.6,0,.95,.95,.95),(-6,0,.95,.95,.95),(-9,0,.42,.42,.42),(-9.8,0,.2,.2,.2)],m,rings=(7.4,4,0,-3.4,-6),w=.028);s.loft([(9.02,0,.86,.86,.86),(8.6,0,.905,.905,.905)],pal('#7e2f28'),n=40,k=6)
    for a in(0,1.571,3.1416,-1.571):c,i=math.cos(a),math.sin(a);s.wing([(-7.4,c*.5,i*.5,1.3,.09),(-8.1,c*1.45,i*1.45,.8,.09)],m,both=False,w=.02)
    s.lathe((-9,0,0),(-1,0,0),[(0,.62),(.7,.58),(.7,.48),(0,.48)],m,30)
@craft('ship','C')
def jari15(s):
    m=CNS;hull(s,15,4.8,1.9,.4,m=m,stern=.95,boot=False,fine=.52);z=block(s,.4,6,3,s.dk(0)-.05,1.6,m,.22,.7,.3);imast(s,.2,z,2.6,1.4,m);[panelr(s,1.0,e*.62,z+1.5,.42,e*.8) for e in(1,-1)];s.cyl(4.6,0,s.dk(4.6),.6,.35,GRY);s.box(4.6,0,s.dk(4.6)+.35,1,.9,.6,GRY);s.tube((5,0,s.dk(4.6)+.7),(6.6,0,s.dk(4.6)+.8),.06,DK,8);vls(s,-4,s.dk(-4),2,4,.5)
@craft('ship','C')
def orca(s):
    m=CNS;hull(s,58,7,4.2,.8,m=m,stern=.8,fine=.5)
    for e in(1,-1):s.loft([(2,.3,.05,.3,.5),(-1,.3,.6,1.2,.8,3),(-20,.3,.6,1.2,.8,3),(-23,.3,.1,.5,.4)],m,y=e*8,rings=(-7,-14));s.flat([[(-2,e*2.6,4.2),(-20,e*2.6,4.2),(-20,e*8.2,3.0)],[(-2,e*2.6,4.2),(-20,e*8.2,3.0),(-5,e*8.2,3.0)]],DECK);s.box(-12,e*8,1.4,16,.8,1.7,m)
    z=block(s,8,13,5,s.dk(8)-.1,3.2,m,.2,.8,.35);imast(s,6,z,4.8,2.4,m);[panelr(s,7.3,e*1.0,z+2.6,.75,e*.8) for e in(1,-1)];gun(s,19,s.dk(19),.5);vls(s,-1.6,s.dk(0),2,6,.8);pad(s,-16,12,s.dk(-16)+.06);ram(s,-4.6,0,s.dk(0)+.1,.7)
@craft('ship','C')
def hsu001(s):
    m=pal('#b8bcb6','#aab0ab');s.loft([(2.6,0,.02,.02,.02),(2.35,0,.32,.32,.32),(1.8,0,.5,.5,.5),(-1.4,0,.5,.5,.5),(-2.4,0,.2,.2,.2)],m,rings=(1.7,.6,-.4,-1.3),w=.01);[s.tube((x,0,.45),(x,0,1.15),.05,STL,8) for x in(.7,.3)];s.box(.5,0,1.1,.7,.12,.1,DK)
    for a in(.785,-.785,2.356,-2.356):c,i=math.cos(a),math.sin(a);s.wing([(-1.6,c*.25,i*.25,.5,.09),(-1.85,c*.72,i*.72,.3,.09)],RD,both=False,w=.01)
    [s.prop(-2.45,e*.3,0,.26,4) for e in(1,-1)]
@craft('ship','C')
def ajx002(s):
    m=pal('#23292d','#1c2226');s.loft([(9,0,.02,.02,.02),(8.7,0,.42,.42,.42),(8,0,.66,.66,.66),(6.8,0,.75,.75,.75),(-6,0,.75,.75,.75),(-8.6,0,.25,.25,.25)],m,rings=(6.6,4,1,-2,-5),w=.024);[s.tube((x,0,.7),(x,0,.98),.12,YL,8) for x in(3,-3)]
    for a in(.785,-.785,2.356,-2.356):c,i=math.cos(a),math.sin(a);s.wing([(-6.6,c*.4,i*.4,1.1,.09),(-7.2,c*1.2,i*1.2,.7,.09)],m,both=False,w=.02)
    s.lathe((-8.1,0,0),(-1,0,0),[(0,.52),(.6,.48),(.6,.4),(0,.4)],pal('#4a3f2c'),28)
@craft('ship','E')
def ulaq(s):
    m=pal('#7d888d','#727d82');usv(s,11,2.7,1.2,m);z=s.dk(0)+.4;eo(s,1.6,z,.6);s.box(-.8,0,z,1.4,1.1,.25,GRY);[s.lathe((-1.6,-.36+i*.24,z+.4),(1,0,.14),[(0,.085),(1.7,.085),(1.7,0)],WHT,12) for i in range(4)];[ant(s,-2.6,e*.6,z,1.5) for e in(1,-1)];dome_(s,.6,0,z,.22)
@craft('ship','E')
def sancar(s):
    m=pal('#8b959a','#808a8f');hull(s,12.7,3.4,1.5,.3,m=m,stern=.95,boot=False,fine=.5);z=block(s,.8,4.6,2.4,s.dk(1)-.05,1.2,m,.24,.8,.3);imast(s,.4,z,1.7,1,m,False);eo(s,1.6,z,.45);s.cyl(3.7,0,s.dk(3.7),.42,.25,GRY);s.box(3.7,0,s.dk(3.7)+.25,.7,.65,.45,GRY);s.tube((4,0,s.dk(3.7)+.5),(5.2,0,s.dk(3.7)+.56),.05,DK,8);[s.lathe((-3.8,e*.5,s.dk(-3)+.35),(1,0,.12),[(0,.2),(2.4,.2),(2.4,0)],GRY,14) for e in(1,-1)]
@craft('ship','E')
def marlin(s):
    m=pal('#6d787e','#626d73');hull(s,15,3.9,1.8,.35,m=m,stern=.95,boot=False,fine=.5);z=block(s,.8,6.4,2.9,s.dk(1)-.05,1.7,m,.26,.9,.4);imast(s,.2,z,2.4,1.2,m);dome_(s,-1.6,0,z-.2,.35);s.box(-4.2,0,s.dk(-4),2.4,2.2,.5,GRY);[s.tube((-5.2,-.7+i*.46,s.dk(-4)+.75),(-3.0,-.7+i*.46,s.dk(-4)+1.1),.17,STL,12) for i in range(4)];[ant(s,-1,e*.9,z,1.7) for e in(1,-1)]
@craft('ship','E')
def matangi(s):usv(s,10,2.6,1.1,pal('#8d979c','#828c91'));z=s.dk(0)+.36;eo(s,1.2,z,.6);s.box(-1.4,0,z,2.6,1.4,.12,pal('#24344a','#1f2d40'));[ant(s,-2.6,e*.6,z-.1,1.4) for e in(1,-1)];s.box(2.4,0,s.dk(2.4)-.05,.7,.7,.4,GRY)
