"""Aircraft with no free model: smooth lofted hulls blended by voxel union, real published dimensions."""
import sys,os,math,time
_a=sys.argv[1]; src=open('plane.py').read(); sys.argv[1]='none'; exec(src[:src.index('for k0 in ids:')]); ids=_a.split(',')
import bmesh
from scipy.interpolate import PchipInterpolator as PI
rot=lambda a:np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]])
def hull(st,nx=90,na=56,cap=True):
    """stations: x,y,z,half width,half height,exponent; nose first (x falls)"""
    s=np.array(st,float); t=np.linspace(0,1,len(s)) if 0 else np.r_[0,np.cumsum(np.abs(np.diff(s[:,0]))+1e-6)]; t/=t[-1]; u=np.linspace(0,1,nx); u=np.unique(np.r_[u,u[:6]*.3]); q=PI(t,s)(u); v=[];f=[]
    if s[0,3]<.12*s[:,3].max() : k=u<=t[1]; g=(u[k]/t[1])**.62; q[k,3]=s[0,3]+(s[1,3]-s[0,3])*g; q[k,4]=s[0,4]+(s[1,4]-s[0,4])*g
    for x,y,z,w,h,n in q:
        for i in range(na): a=2*math.pi*i/na; c,d=math.cos(a),math.sin(a); v.append((x,y+w*math.copysign(abs(c)**(2/n),c),z+h*math.copysign(abs(d)**(2/n),d)))
    m=len(q)
    for j in range(m-1):
        for i in range(na): f.append((j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i))
    if cap: f+=[tuple(range(na))[::-1],tuple(range((m-1)*na,m*na))]
    return np.array(v),f
def wing(P,th=.05,n=16,tip=.6,te=.004):
    """sections: LE x, y, z, chord; closed airfoil loft"""
    v=[];f=[]; prof=[]
    for i in range(n+1): c=(1-math.cos(math.pi*i/n))/2; prof.append((c,5*(.2969*c**.5-.126*c-.3516*c*c+.2843*c**3-.1015*c**4)))
    ring=[(c,y) for c,y in prof]+[(c,-y*.8) for c,y in prof[-1:0:-1]]; m=len(ring)
    for j,(x,y,z,ch) in enumerate(P):
        t=th if np.ndim(th)==0 else th[j]
        for c,h in ring: v.append((x-c*ch,y,z+h*ch*t+(te if h>0 else -te)))
    for j in range(len(P)-1):
        for i in range(m): f.append((j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i))
    f+=[tuple(range(m))[::-1],tuple(range((len(P)-1)*m,len(P)*m))]; return np.array(v),f
def mir(g): return g[0]*[1,-1,1],[q[::-1] for q in g[1]]
def turn(g,a,o): return (g[0]-o)@rot(a).T+o,g[1]
def skinmat(c,L,line=.8,scale=1.,camo=None,met=.15,rough=.42):
    m=bpy.data.materials.new('sk'); g=N(m); P=g('TexCoord').outputs['Object']; b=lin(c[0]); b=g.mix(g.ramp(g.noise(P,(camo or 5)/L,3,.5,.5),.5,.53 if camo else .8),b,lin(c[1]))
    if len(c)>2: b=g.mix(g.ramp(g.noise(g('VectorMath',{0:P,1:(31,7,3)},operation='ADD').outputs[0],(camo or 5)*1.2/L,3,.5,.5),.56,.59),b,lin(c[2]))
    w=g('SeparateXYZ',{0:P}); ln=0
    for sx,sy,o in((1.9,1.1,0),(.83,2.3,.37)):
        V=g('CombineXYZ',{'X':w.outputs['X'],'Y':g.m('ADD',w.outputs['Y'],g.m('MULTIPLY',w.outputs['Z'],.35)),'Z':0.}).outputs[0]; V=g('Mapping',{0:V,'Location':(o,o*.7,0)}).outputs[0]
        k=g('TexBrick',{'Vector':V,'Color1':(0,0,0,1),'Color2':(0,0,0,1),'Mortar':(1,1,1,1),'Scale':1.,'Mortar Size':.011*L/18*scale,'Mortar Smooth':.3,'Brick Width':sx*scale,'Row Height':sy*scale}).outputs[0]; ln=g.m('MAXIMUM',ln,g('RGBToBW',{0:k}).outputs[0]) if ln else g('RGBToBW',{0:k}).outputs[0]
    st=g('Mapping',{0:P,'Scale':(.25,3.,3.)}).outputs[0]; b=g.mix(g.m('MULTIPLY',g.ramp(g.noise(st,18/L,5,.7),.45,.75),.38),b,(.045,.043,.04,1)); b=g.mix(g.m('MULTIPLY',g.ramp(g.noise(P,10/L),.42,.75),.14),b,(.55,.56,.57,1)); b=g.mix(g.m('MULTIPLY',ln,line*.4),b,(.02,.02,.02,1))
    ao=g('AmbientOcclusion',{'Distance':.5*L/18},samples=4).outputs[1]; b=g.mix(g.m('MULTIPLY',g.ramp(ao,.9,.3),.5),b,(.015,.015,.015,1))
    p=g('BsdfPrincipled',{'Base Color':b,'Roughness':g.m('ADD',rough-.08,g.m('MULTIPLY',g.noise(P,14/L),.25)),'Metallic':met,'Specular IOR Level':.4,'Normal':g('Bump',{'Strength':.25,'Distance':.02,'Height':g.m('SUBTRACT',1.,ln)}).outputs[0]}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
def plain(c,r=.5,met=0.,emit=0):
    m=bpy.data.materials.new('pl'); g=N(m); P=g('TexCoord').outputs['Object']; b=g.mix(g.m('MULTIPLY',g.ramp(g.noise(P,2.2,5),.4,.75),.5),c,tuple(x*.35 for x in c[:3])+(1,)); p=g('BsdfPrincipled',{'Base Color':b,'Roughness':r,'Metallic':met}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
class Craft:
    def __init__(s,L,paint,**k): s.L=L; s.h=[]; s.vs=[]; s.sk=skinmat(paint,L,**k); s.gl=pmat(None,(0,0,0),.5,True,L,{}); s.hot=plain((.085,.075,.068,1),.38,.85); s.dk=plain((.006,.006,.007,1),.8); s.gm=plain((.03,.032,.035,1),.45); s.wh=plain((.5,.51,.51,1),.45)
    def put(s,g,mat=None,sharp=38,fn=None,bev=0):
        v,f=g; me=bpy.data.meshes.new('l'); me.from_pydata(np.asarray(v).tolist(),[],f); me.materials.append(mat or s.sk); o=bpy.data.objects.new('l',me); S.collection.objects.link(o); b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free(); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); me.set_sharp_from_angle(angle=math.radians(sharp)) if sharp<180 else None
        if fn: fn(o)
        s.vs.append(np.asarray(v)); return o
    def both(s,g,*a,**k): s.put(g,*a,**k); s.put(mir(g),*a,**k)
    def body(s,*st,smooth=9,vox=None):
        """blend hulls together; stations with y != 0 are mirrored"""
        V=[];F=[];n=0
        for q in st:
            gs=[hull(q)] if not isinstance(q,tuple) else [q]
            if np.abs(gs[0][0][:,1].mean())>.05: gs.append(mir(gs[0]))
            for v,f in gs: V.append(v); F+=[tuple(i+n for i in p) for p in f]; n+=len(v)
        def fn(o): m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox or s.L/430; m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=smooth; m=o.modifiers.new('d','DISPLACE'); m.strength=s.L/430*.35; m.mid_level=0
        s.put((np.concatenate(V),F),None,180,fn)
    def canopy(s,st,hoops=(),pad=.0): 
        s.put(hull(st),s.gl,180); q=np.array(st,float)
        for x in hoops:
            w=[np.interp(-x,-q[:,0],q[:,i]) for i in range(1,6)]; pts=[]
            for i in range(25): a=math.pi*(-.02+1.04*i/24); c,d=math.cos(a),math.sin(a); n=w[4]; pts.append((x,w[0]+(w[2]+.012)*math.copysign(abs(c)**(2/n),c),w[1]+(w[3]+.012)*math.copysign(abs(d)**(2/n),d)))
            p=np.array(pts); k=.035*s.L/18; v=np.r_[p+[k,0,0],p-[k,0,0]]; s.put((v,[(i,i+1,26+i,25+i) for i in range(24)]),s.sk,180,lambda o:setattr(o.modifiers.new('t','SOLIDIFY'),'thickness',.02))
    def intake(s,st,rake=(0,0),depth=1.2):
        """open duct mouth: first station is the lip"""
        for sg in ((1,-1) if abs(st[0][1])>.05 else (1,)):
            v,f=hull(st,24,56,False); x0=st[0][0]; k=np.clip((v[:,0]-st[-1][0])/(x0-st[-1][0]),0,1); v=v.copy(); v[:,0]+=k*(rake[0]*(v[:,2]-st[0][2])+rake[1]*(v[:,1]-st[0][1])); f=[q for q in f]
            i=st[0]; dv,df=hull([(x0-depth*.35,)+tuple(i[1:3])+(i[3]*.97,i[4]*.97,i[5]),(x0-depth*.36,)+tuple(i[1:3])+(i[3]*.97,i[4]*.97,i[5])],4,56)
            g=(v,f); d=(dv,df)
            if sg<0: g,d=mir(g),mir(d)
            s.put(g,s.sk,60,lambda o:setattr(o.modifiers.new('t','SOLIDIFY'),'thickness',.045*s.L/18)); s.put(d,s.dk)
    def nozzle(s,x,y,z,r,ln=.95,petal=20,r2=.78,mat=None):
        """convergent-divergent nozzle with overlapping petals"""
        for sg in ((1,-1) if abs(y)>.05 else (1,)):
            for k in range(petal):
                a0=2*math.pi*k/petal; da=math.pi/petal*1.08; v=[]; pr=[(0,1.,0),(.12,1.02,0),(.42,.97,.0),(1,r2,.0),(1,r2-.05,0),(.42,.86,0),(0,.86,0)]
                for t,q,_ in pr:
                    for e in(-1,0,1): a=a0+e*da; rr=r*(q+(0 if e else .022)); v.append((x-ln*t+(0 if e or t<1 else -.03*ln),sg*y+rr*math.cos(a),z+rr*math.sin(a)))
                s.put((np.array(v),[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(6) for j in range(2)]),mat or s.hot,30)
            s.put(hull([(x-.05*ln,sg*y,z,r*.9,r*.9,2),(x-.06*ln,sg*y,z,r*.9,r*.9,2)],4,40),s.dk); s.put(hull([(x+.12*ln,sg*y,z,r*1.03,r*1.03,2),(x-.02*ln,sg*y,z,r*1.03,r*1.03,2)],4,48,True),s.gm)
    def fin(s,P,cant=0,th=.045,o=None,sym=True,mat=None):
        """vertical tail: sections LE x, height, chord; cant leans it outward"""
        x,y,z=o; g=wing([(a,h,0,c) for a,h,c in P],th); g=(np.c_[g[0][:,0],g[0][:,2],g[0][:,1]],g[1]); q=(g[0]@rot(-cant).T+[0,y,z],g[1]); s.put(q,mat); 
        if sym and y>.05: s.put(mir(q),mat)
    def store(s,x,y,z,l,r,fins=.18,py=.3,mat=None):
        g=hull([(x,y,z,.0,.0,2),(x-l*.12,y,z,r,r,2),(x-l*.96,y,z,r,r,2),(x-l,y,z,r*.7,r*.7,2)],30,20); s.both(g,mat or s.wh)
        for a in range(4):
            for xx,k in((x-l*.9,1),(x-l*.45,.75)): w=wing([(xx,0,0,l*.09),(xx-l*.04,fins*k+r,0,l*.05)],.05,6); s.both((w[0]@rot(a*math.pi/2+.785).T+[0,y,z],w[1]),mat or s.wh)
        if py: w=wing([(x-l*.3,0,0,l*.42),(x-l*.26,py,0,l*.5)],.09,8); s.both((np.c_[w[0][:,0],w[0][:,2]+y,w[0][:,1]+z],w[1]))
    def line(s,a,b,w=.03,z=.012):
        a,b=np.array(a,float),np.array(b,float); d=b-a; n=np.cross(d,(0,0,1)); n/=np.linalg.norm(n); v=np.array([a-n*w/2,a+n*w/2,b+n*w/2,b-n*w/2])+[0,0,z]; s.both((v,[(0,1,2,3)]),s.dk)
    def star(s,p,r,nrm='z',col=(.30,.03,.022,1)):
        if not hasattr(s,'red'): s.red=plain(col,.6); s.stars=[]
        s.stars.append((p,r*.85,nrm))
    def decals(s):
        if not hasattr(s,'red'): return
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
        for p,r,nrm in s.stars:
            for sg in(1,-1):
                v=[]
                for i in range(11):
                    q=r if i%2==1 else r*.4; a=math.pi/2+(i-1)*math.pi/5; u,w=(0,0) if i==0 else (math.cos(a)*q,math.sin(a)*q)
                    o,d=(((p[0]+w,sg*(p[1]+u),p[2]+4),(0,0,-1)) if nrm=='z' else ((p[0]+u,sg*(p[1]+4),p[2]+w),(0,-sg,0))); h=S.ray_cast(dg,Vector(o),Vector(d)); 
                    if not h[0]: break
                    v.append(np.array(h[1])-np.array(d)*.018*s.L/18)
                if len(v)==11: n=len(s.vs); s.put((np.array(v),[(0,1+i,1+(i+1)%10) for i in range(10)]),s.red); s.vs=s.vs[:n]
def j20():
    c=Craft(21.2,('#5a6268','#525a60','#646c72'))
    c.body([(0,0,-.05,.02,.02,1.7),(-1.6,0,-.02,.42,.36,1.6),(-3.6,0,.06,.78,.60,1.6),(-6,0,.12,1.0,.78,1.8),(-9,0,.12,1.45,.80,2.4),(-13,0,.05,1.6,.74,2.8),(-17,0,0,1.55,.62,2.6),(-19.6,0,0,1.15,.42,2.2)],[(-7.2,1.42,-.12,.62,.66,3.2),(-10,1.35,-.14,.78,.70,3),(-14,1.05,-.1,.92,.66,2.6),(-18,.86,-.02,.74,.62,2.2),(-19.7,.84,0,.62,.60,2)],[(-4.5,0,.55,.3,.2,2),(-6.4,0,.80,.46,.32,2),(-9.5,0,.70,.55,.30,2),(-14,0,.5,.6,.2,2)],smooth=10)
    c.intake([(-6.1,1.40,-.10,.56,.60,3.4),(-7.6,1.42,-.12,.62,.67,3.2)],(-.45,.30)); c.canopy([(-3.1,0,.42,.05,.02,2),(-3.9,0,.55,.40,.36,2),(-5.0,0,.64,.50,.52,2),(-6.3,0,.70,.46,.44,2),(-7.6,0,.74,.10,.10,2)],(-4.05,))
    c.both(wing([(-7.3,1.75,.28,2.9),(-9.9,3.95,.42,.9)],.045)); c.both(wing([(-8.6,1.6,.06,9.9),(-11.1,2.6,.05,7.2),(-15.4,6.45,.0,1.75)],.04)); c.fin([(-16.2,0,3.2),(-18.6,2.35,1.35)],.42,.045,(0,1.62,.35)); c.fin([(-17.0,0,2.3),(-18.6,-1.15,1.1)],-.42,.045,(0,1.55,-.3))
    c.nozzle(-19.7,.82,0,.60,1.15); c.line((-16.9,2.6,.07),(-16.6,6.0,.03)); c.line((-12.0,2.7,.17),(-15.6,6.2,.03)); c.star((-14.6,3.9,.17),.42); return c
def j35():
    c=Craft(17.3,('#596167','#51595f','#636b71'))
    c.body([(0,0,0,.02,.02,1.6),(-1.4,0,.02,.44,.38,1.5),(-3.2,0,.10,.80,.62,1.55),(-5.4,0,.14,1.1,.78,1.8),(-9,0,.10,1.55,.74,2.6),(-13,0,.02,1.45,.62,2.6),(-15.6,0,0,1.05,.42,2.2)],[(-6.0,1.32,-.10,.58,.60,3),(-9,1.2,-.12,.78,.68,2.8),(-13,.86,-.05,.74,.60,2.3),(-15.9,.70,0,.52,.52,2)],[(-4.2,0,.6,.35,.25,2),(-6.2,0,.80,.55,.30,2),(-10,0,.6,.6,.2,2)])
    c.intake([(-4.9,1.30,-.08,.54,.56,3.2),(-6.3,1.32,-.10,.59,.61,3)],(-.45,.30)); c.canopy([(-2.5,0,.45,.05,.02,2),(-3.2,0,.56,.40,.36,2),(-4.2,0,.66,.50,.50,2),(-5.2,0,.70,.44,.42,2),(-6.3,0,.76,.10,.08,2)],(-3.4,))
    c.both(wing([(-5.9,1.7,.10,7.0),(-7.7,2.3,.09,4.7),(-10.6,5.75,.02,1.45)],.045)); c.both(wing([(-13.0,1.55,.0,3.2),(-15.6,3.75,.0,1.3)],.04)); c.fin([(-11.9,0,3.2),(-14.0,2.2,1.5)],.44,.045,(0,1.5,.38)); c.nozzle(-15.9,.70,0,.51,1.0); c.line((-11.5,2.5,.1),(-11.6,5.2,.05)); c.star((-9.9,3.6,.15),.36); return c
def eurocan(k):
    if k=='rafale':
        c=Craft(15.3,('#6a7276','#626a6e'))
        c.body([(0,0,-.1,.02,.02,2),(-1.2,0,-.06,.34,.34,2),(-2.8,0,.02,.52,.58,2.1),(-4.6,0,.06,.60,.74,2.2),(-7,0,.05,.80,.74,2.4),(-10.5,0,.0,1.0,.66,2.6),(-13.6,0,0,.86,.48,2.4)],[(-5.0,.78,-.42,.36,.42,2.6),(-7,.76,-.36,.48,.50,2.6),(-10,.60,-.12,.58,.54,2.3),(-13.8,.46,0,.42,.42,2)],[(-3.6,0,.6,.3,.25,2),(-5.4,0,.74,.44,.3,2),(-9,0,.62,.36,.26,2),(-13,0,.4,.2,.2,2)])
        c.intake([(-4.3,.74,-.42,.34,.38,2.6),(-5.3,.78,-.42,.37,.43,2.6)],(.25,-.2)); c.canopy([(-2.0,0,.42,.04,.02,2),(-2.7,0,.52,.34,.34,2),(-3.6,0,.64,.42,.50,2),(-4.5,0,.70,.38,.42,2),(-5.5,0,.78,.10,.10,2)],(-2.9,))
        c.both(wing([(-4.7,.75,.36,1.9),(-6.1,2.05,.34,.75)],.05)); c.both(wing([(-5.6,.85,-.06,7.9),(-6.9,1.4,-.06,6.5),(-10.8,5.1,-.10,2.2)],.045)); c.fin([(-9.7,0,4.4),(-13.2,2.75,1.45)],0,.05,(0,0,.6),False); c.nozzle(-13.9,.44,0,.42,.95,18); w=1; c.both(hull([(-10.2,5.2,-.1,0,0,2),(-10.6,5.2,-.1,.07,.07,2),(-13.0,5.2,-.1,.07,.07,2)],20,14),c.wh); [c.both(wing([(-12.6,5.2,-.1,.3),(-12.8,5.5,-.1,.2)],.05)) for _ in(1,)]
        c.store(-7.6,2.6,-.62,3.6,.09,.2,.45); c.store(-6.6,1.75,-.75,5.2,.24,.3,.5,c.sk); p=hull([(-1.1,.30,.42,.02,.02,2),(-1.3,.32,.44,.05,.05,2),(-2.6,.34,.42,.07,.07,2),(-3.0,.34,.30,.06,.06,2)],20,14); c.put(mir(p)); c.line((-12.4,1.5,.0),(-12.7,4.9,-.1))
    else:
        c=Craft(15.2,('#747c80','#6c7478'))
        c.body([(0,0,-.05,.02,.02,2),(-1.3,0,0,.34,.36,2),(-3,0,.06,.52,.58,2.1),(-5,0,.08,.62,.72,2.3),(-8,0,.05,.92,.70,2.6),(-11.5,0,0,.78,.64,2.3),(-13.6,0,0,.56,.56,2)],[(-5.2,.86,.0,.34,.46,3.2),(-7,.84,-.02,.42,.50,3),(-9.5,.6,0,.45,.5,2.4),(-12,.35,0,.35,.42,2)],[(-3.8,0,.6,.3,.22,2),(-5.6,0,.76,.40,.26,2),(-9,0,.62,.34,.2,2),(-12.5,0,.45,.2,.16,2)])
        c.intake([(-4.6,.86,.0,.32,.44,3.4),(-5.6,.86,.0,.35,.47,3.2)],(0,.25)); c.canopy([(-2.2,0,.42,.04,.02,2),(-2.9,0,.54,.34,.32,2),(-3.8,0,.64,.42,.46,2),(-4.7,0,.70,.36,.38,2),(-5.8,0,.76,.08,.08,2)],(-3.1,))
        c.both(wing([(-5.2,1.1,.34,2.1),(-7.0,2.35,.42,.7)],.05)); c.both(wing([(-6.9,1.1,-.08,6.1),(-8.4,1.8,-.08,4.7),(-10.9,4.15,-.1,1.7)],.045)); c.fin([(-9.6,0,4.0),(-12.6,2.5,1.35)],0,.05,(0,0,.58),False); c.nozzle(-13.6,0,0,.55,1.05); c.both(hull([(-10.2,4.25,-.1,0,0,2),(-10.6,4.25,-.1,.07,.07,2),(-13.0,4.25,-.1,.07,.07,2)],20,14),c.wh); c.store(-8.2,2.5,-.55,3.6,.09,.2,.4); c.line((-12.1,1.7,0),(-12.2,3.9,-.1))
    return c
def j10c():
    c=Craft(16.9,('#667077','#5e686f'))
    c.body([(0,0,0,.02,.02,2),(-1.5,0,.02,.38,.38,2),(-3.4,0,.08,.56,.58,2.1),(-5.4,0,.08,.66,.70,2.2),(-9,0,.02,.86,.72,2.5),(-12.5,0,0,.78,.70,2.2),(-15.4,0,0,.60,.60,2)],[(-5.4,0,-.72,.62,.42,3),(-8,0,-.56,.70,.50,2.8),(-11,0,-.2,.7,.55,2.4),(-14,0,0,.5,.5,2)],[(-4.2,0,.6,.3,.22,2),(-6.2,0,.78,.40,.28,2),(-10,0,.64,.36,.24,2),(-14.5,0,.45,.2,.18,2)])
    c.intake([(-4.6,0,-.76,.60,.36,3),(-6.2,0,-.72,.63,.42,3)],(.35,0)); c.canopy([(-2.5,0,.42,.04,.02,2),(-3.2,0,.54,.36,.34,2),(-4.2,0,.66,.44,.50,2),(-5.2,0,.72,.38,.40,2),(-6.4,0,.80,.08,.08,2)],(-3.4,))
    c.both(wing([(-6.2,.8,.30,2.6),(-8.2,2.6,.46,.8)],.05)); c.both(wing([(-7.4,.85,-.06,7.2),(-9.2,1.8,-.06,5.2),(-12.4,4.85,-.12,1.5)],.045)); c.fin([(-10.6,0,4.7),(-14.3,2.9,1.5)],0,.05,(0,0,.6),False); c.fin([(-12.8,0,2.0),(-13.9,-.75,1.0)],-.35,.05,(0,.55,-.55)); c.nozzle(-15.4,0,0,.60,1.15); c.store(-8.6,2.7,-.6,3.7,.1,.22,.42); c.line((-13.8,1.6,0),(-13.8,4.6,-.1)); c.star((-11.6,3.0,.14),.36); c.star((-13.9,.09,2.05),.33,'y'); return c
def jh7():
    c=Craft(22.3,('#6b757c','#636d74'))
    c.body([(0,0,-.1,.02,.02,2),(-1.8,0,-.06,.42,.42,2),(-4,0,.06,.62,.68,2.1),(-7,0,.10,.76,.80,2.3),(-11,0,.05,1.15,.78,2.8),(-16,0,0,1.15,.70,2.6),(-19.6,0,0,1.0,.56,2.4)],[(-8.2,1.12,.0,.48,.66,3.6),(-11,1.1,.0,.58,.68,3.2),(-15,.85,0,.65,.66,2.5),(-19.8,.54,0,.50,.50,2)],[(-5.2,0,.75,.32,.25,2),(-8.5,0,.88,.44,.3,2),(-13,0,.7,.4,.3,2),(-18.5,0,.5,.3,.2,2)])
    c.intake([(-7.2,1.12,.0,.46,.64,3.8),(-8.7,1.12,.0,.49,.67,3.6)],(0,.25)); c.canopy([(-3.0,0,.5,.04,.02,2),(-3.8,0,.62,.40,.38,2),(-5.0,0,.76,.48,.52,2),(-6.8,0,.84,.46,.50,2),(-8.2,0,.90,.10,.10,2)],(-4.0,-5.7))
    c.both(wing([(-8.8,1.45,.62,6.2),(-10.2,2.0,.60,4.6),(-14.0,6.35,.35,1.7)],.055)); c.both(wing([(-17.6,1.0,-.1,3.4),(-20.4,3.7,-.3,1.4)],.045)); c.fin([(-13.8,0,5.4),(-18.6,3.3,2.0)],0,.05,(0,0,.6),False); c.fin([(-15.6,0,2.4),(-16.8,-.95,1.3)],-.3,.05,(0,.75,-.55)); c.nozzle(-19.9,.52,0,.48,.95,18)
    c.store(-9.4,3.0,-.25,5.4,.18,.42,.42); c.store(-11.6,4.6,-.2,3.8,.1,.24,.36); c.line((-14.3,2.2,.62),(-15.0,6.0,.4)); c.star((-12.8,4.2,.62),.42); c.star((-17.9,.1,2.3),.38,'y'); return c
def h6k():
    c=Craft(34.8,('#7b8488','#737c80'),scale=1.7)
    c.body([(0,0,-.15,.05,.05,2),(-1.6,0,-.08,.90,.86,2),(-4,0,0,1.25,1.25,2),(-14,0,0,1.27,1.27,2),(-22,0,.05,1.2,1.15,2),(-30,0,.35,.72,.75,2),(-34.2,0,.62,.28,.30,2)],[(-9.6,1.95,-.12,.94,.98,2),(-13,1.95,-.10,1.0,1.02,2),(-17.5,1.85,0,.86,.86,2),(-20.4,2.0,.05,.62,.62,2)],smooth=8)
    c.intake([(-8.6,1.98,-.12,.88,.92,2),(-10.2,1.95,-.12,.95,.99,2)],(0,.0),2.2); c.canopy([(-1.9,0,.62,.05,.02,2.4),(-2.6,0,.80,.66,.42,2.6),(-3.8,0,.92,.82,.52,2.6),(-4.9,0,1.0,.62,.34,2.4),(-5.8,0,1.1,.1,.1,2)],(-2.9,-3.9))
    c.both(wing([(-10.2,1.2,.0,8.2),(-14.0,6.6,.0,5.1),(-22.6,16.5,-.15,2.6)],[.12,.11,.09])); c.both(wing([(-29.2,.4,.75,4.0),(-32.8,5.9,.95,1.7)],.08)); c.fin([(-25.6,0,6.6),(-31.4,5.3,2.6)],0,.08,(0,0,.95),False); c.nozzle(-20.3,2.0,.05,.58,.9,22,.9)
    c.both(hull([(-14.4,6.9,-.3,.0,.0,2),(-15,6.9,-.3,.35,.45,2),(-21,6.9,-.25,.3,.35,2),(-22.6,6.9,-.2,.02,.02,2)],40,24))
    for x,y in((-12.3,4.6),(-16.0,9.4),(-18.2,12.2)): c.store(x,y,-1.05,6.6,.28,.55,1.0)
    c.line((-17.4,3.2,.42),(-18.4,7.0,.32),.05,.03); c.line((-19.4,7.6,.28),(-23.8,14.8,.02),.05,.03); c.star((-19.5,10.4,.40),.7); c.star((-30.6,.22,4.0),.62,'y'); return c
def tu160():
    c=Craft(54.1,('#b9bbb8','#adb0ae'),scale=2.6,line=.22,met=.05)
    c.body([(0,0,-.5,.04,.04,2),(-3.5,0,-.3,.85,.80,2),(-9,0,0,1.35,1.35,2.1),(-16,0,.1,2.1,1.35,1.9),(-24,0,.1,3.6,1.35,1.7),(-34,0,.1,3.7,1.25,1.8),(-42,0,.1,2.0,1.1,2),(-52,0,.3,.5,.45,2),(-54,0,.35,.1,.1,2)],[(-28.5,4.4,-1.15,1.55,.80,4),(-34,4.4,-1.1,1.6,.86,3.6),(-41,4.3,-.95,1.35,.72,3),(-43.6,4.3,-.9,1.25,.62,2.6)],smooth=9)
    c.intake([(-26.6,4.4,-1.18,1.5,.74,4.4),(-29.2,4.4,-1.15,1.57,.81,4)],(.55,0),3); c.canopy([(-6.0,0,.78,.05,.02,2.4),(-7.2,0,.92,.72,.40,2.6),(-8.8,0,1.05,.90,.48,2.6),(-10.2,0,1.2,.5,.26,2.4),(-11.2,0,1.3,.1,.05,2)],(-7.7,-8.9))
    c.both(wing([(-15.5,1.6,.15,25.5),(-24.0,5.2,.12,15.0),(-27.6,7.6,.1,9.0)],[.035,.06,.09])); c.both(wing([(-28.6,6.6,.1,6.8),(-37.8,27.4,.0,2.1)],[.11,.08])); c.fin([(-40.6,0,9.0),(-44.6,3.4,5.6),(-49.0,8.6,3.4)],0,.07,(0,0,.8),False); c.both(wing([(-44.8,.1,3.9,5.0),(-50.2,6.7,3.9,2.0)],.07))
    for y in(3.55,5.15): c.nozzle(-43.6,y,-.9,.66,1.5,22)
    c.line((-34.6,8.0,.42),(-39.6,26.4,.1),.09,.03); c.line((-30.9,8.4,.62),(-38.8,26.8,.1),.07,.03); c.star((-35.4,15,.45),1.0); c.star((-47.4,.24,5.6),.8,'y'); return c
def z10():
    c=Craft(14.1,('#4c523c','#444a35'),met=.05,rough=.6)
    c.body([(0,0,-.35,.16,.2,2.6),(-.8,0,-.28,.34,.44,2.8),(-2.2,0,-.1,.46,.70,2.8),(-4.4,0,.10,.56,.86,2.6),(-6.2,0,.22,.52,.78,2.4),(-8.0,0,.50,.30,.38,2.2),(-11.6,0,.66,.19,.24,2),(-12.8,0,.80,.10,.18,2)],[(-3.9,.62,.78,.30,.32,2.6),(-5,.66,.78,.36,.36,2.6),(-6.6,.6,.76,.30,.30,2.2)],[(-3.7,0,1.05,.25,.2,2),(-4.8,0,1.12,.36,.36,2.4),(-6.8,0,.88,.26,.26,2)],[(-3.2,.52,-.42,.2,.26,3),(-5.4,.52,-.36,.2,.22,2.6)],smooth=6)
    c.canopy([(-.75,0,.05,.10,.06,3),(-1.3,0,.26,.36,.34,3.4),(-2.0,0,.44,.42,.44,3.4),(-2.5,0,.56,.43,.46,3.4),(-3.3,0,.80,.43,.46,3.2),(-4.0,0,.98,.32,.26,2.8)],(-1.35,-2.1,-2.45,-3.2))
    c.intake([(-3.7,.62,.80,.24,.27,2.6),(-4.1,.62,.78,.30,.32,2.6)],(0,0),.6); c.both(hull([(-6.5,.62,.80,.24,.24,2),(-7.3,.86,.92,.20,.24,2)],12,28),c.gm); c.both(wing([(-4.2,.5,-.05,1.3),(-4.6,2.3,-.18,.85)],.12))
    for y in(1.25,1.95):
        c.both(hull([(-3.7,y,-.62,.05,.05,2),(-3.75,y,-.62,.21,.21,2),(-5.1,y,-.62,.21,.21,2),(-5.35,y,-.62,.13,.13,2)],14,24),c.gm) if y<1.5 else [c.both(hull([(-3.5,y+dy,-.5+dz,.0,.0,2),(-3.62,y+dy,-.5+dz,.075,.075,2),(-5.1,y+dy,-.5+dz,.075,.075,2)],16,14),c.wh) for dy in(-.11,.11) for dz in(-.1,-.3)]
        w=wing([(-4.2,0,0,.7),(-4.2,.45,0,.7)],.1,8); c.both((np.c_[w[0][:,0],w[0][:,2]+y,w[0][:,1]-.55],w[1]))
    c.put(hull([(.18,0,-.42,.05,.05,2),(.08,0,-.42,.21,.21,2),(-.25,0,-.42,.21,.21,2)],14,26),c.gm); c.put(hull([(.185,0,-.42,.12,.12,2),(.18,0,-.42,.12,.12,2)],4,20),c.gl); c.put(hull([(-1.0,0,-.86,.14,.13,2),(-1.6,0,-.84,.2,.18,2),(-2.0,0,-.7,.1,.1,2)],14,20),c.gm); c.put(hull([(.55,0,-.92,.03,.03,2),(-1.2,0,-.88,.035,.035,2)],6,12),c.gm)
    c.fin([(-11.9,0,1.5),(-13.0,1.9,.8)],0,.12,(0,0,.75),False); c.fin([(-12.2,0,1.0),(-12.8,-.7,.6)],0,.12,(0,0,.7),False); c.both(wing([(-11.2,.1,.72,.9),(-11.5,1.5,.72,.6)],.1))
    for y,x in((.78,-2.9),): c.both(hull([(x,y,-1.75,.0,.0,2),(x-.001,y,-1.75,.01,.01,2)],3,8),c.gm)
    def cy(p,q,r): p,q=np.array(p,float),np.array(q,float); d=(q-p)/np.linalg.norm(q-p); a=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)); a/=np.linalg.norm(a); b=np.cross(d,a); n=22; v=[e+(a*math.cos(2*math.pi*i/n)+b*math.sin(2*math.pi*i/n))*r for e in(p,q) for i in range(n)]; return np.array(v),[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    c.both(cy((-2.9,.5,-.6),(-3.1,.86,-1.5),.06),c.gm); c.both(cy((-3.1,.80,-1.5),(-3.1,1.02,-1.5),.33),c.dk); c.both(cy((-3.1,.79,-1.5),(-3.1,1.03,-1.5),.15),c.gm); c.put(cy((-12.6,0,.6),(-12.9,0,-.1),.045),c.gm); c.put(cy((-12.9,.09,-.15),(-12.9,-.09,-.15),.2),c.dk)
    def blades(o,nb,R,ch,ax,ph,mat):
        for b in range(nb):
            a=b*2*math.pi/nb+ph; w=wing([(ch*.35,.3*R/6.5,0,ch*.5),(ch*.45,.18*R,.0,ch),(ch*.45,.6*R,-.0,ch),(ch*.45,.93*R,.03*R,ch),(ch*.1,R,.04*R,ch*.55)],.1,8)[0]; f=wing([(0,0,0,1)]*5,.1,8)[1]; C,D=math.cos(a),math.sin(a); v=np.c_[w[:,0]*C-w[:,1]*D,w[:,0]*D+w[:,1]*C,w[:,2]]; v=v if ax=='z' else np.c_[v[:,0],v[:,2],v[:,1]]; c.put((v+np.array(o),f),mat)
    blades((-5.0,0,2.0),5,6.5,.5,'z',.62,c.gm); blades((-13.2,-.28,2.2),4,1.1,.2,'y',.4,c.gm); c.put(cy((-5,0,1.2),(-5,0,2.12),.12),c.gm); c.put(cy((-5,0,1.88),(-5,0,2.1),.3),c.gm); c.star((-9.6,.27,.62),.17,'y'); return c
def su34():
    c=Craft(23.3,('#5b7f97','#3f6079','#86a3b3'),camo=6,line=.6); X=-11.05
    v,_=build('su27',dict(skip='UC|eject|GLS|canopy|object.001')); bpy.context.view_layer.update()
    for o in list(S.collection.objects):
        if o.type!='MESH' or o==G: continue
        b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b,geom=[f for f in b.verts if f.co.x>11.05-8.6],context='VERTS'); b.to_mesh(o.data); b.free()
        a=np.array([q.co[:] for q in o.data.vertices])
        if len(a)==0: bpy.data.objects.remove(o); continue
        a+=C27; o.data.vertices.foreach_set('co',a.astype(np.float32).ravel()); o.data.materials.clear(); o.data.materials.append(c.sk); c.vs.append(a)
    c.body([(1.0,0,-.62,.10,.03,2),(.2,0,-.56,.55,.16,1.8),(-1.6,0,-.36,.92,.42,1.9),(-3.4,0,-.1,1.12,.78,2.1),(-5.6,0,.10,1.18,1.0,2.2),(-7.6,0,.18,1.15,.98,2.3),(-9.4,0,.2,1.1,.85,2.4),(-11.5,0,.25,1.0,.6,2.6)],[(-3.2,0,.7,.5,.2,2),(-5.4,0,.98,.80,.42,2.2),(-8.0,0,.9,.72,.42,2.2),(-11.5,0,.6,.4,.3,2)],[(-1.4,.75,-.42,.05,.03,2),(-4.5,1.15,-.16,.32,.09,2),(-8.4,1.4,0,.6,.16,2),(-10.5,1.4,.1,.7,.2,2)],smooth=8)
    c.canopy([(-2.5,0,.45,.10,.03,2.4),(-3.2,0,.62,.62,.36,2.6),(-4.3,0,.82,.78,.62,2.5),(-5.2,0,.92,.74,.58,2.4),(-6.2,0,1.1,.3,.2,2.2)],(-3.5,-4.5)); c.both(wing([(-6.6,1.4,.1,1.9),(-8.3,3.0,.16,.8)],.05))
    c.store(-10.6,3.3,-.45,3.7,.1,.22,.4); c.store(-11.6,4.6,-.35,2.9,.085,.2,.35); return c
C27=np.array([-11.044,0,.736])
MK={'su34':su34,'j20':j20,'j35':j35,'rafale':lambda:eurocan('rafale'),'gripen':lambda:eurocan('gripen'),'j10c':j10c,'jh7':jh7,'h6k':h6k,'tu160':tu160,'z10':z10}
exec(open('../v/dump.py').read())
for k0 in ids:
    t=time.time()
    for o in [o for o in S.collection.objects if o.type=='MESH' and o!=G]: bpy.data.objects.remove(o)
    for x in (bpy.data.meshes,bpy.data.materials):
        for y in [y for y in x if y.users==0]: x.remove(y)
    c=MK[k0](); c.decals(); v=np.concatenate(c.vs); ce=(v.min(0)+v.max(0))/2; heli=k0=='z10'
    for vw in views:
        if vw=='b': yaw,pit,rx,W=.74,(.26 if heli else .5),(0 if heli else .26),int(os.environ.get('W',960))
        elif vw=='m': yaw,pit,rx,W=.72,.86,0,340
        else: yaw,pit,rx,W=.3,(.16 if heli else .3),(0 if heli else .2),380
        R_=rot(rx)
        for o in S.collection.objects:
            if o.type=='MESH' and o!=G: o.rotation_euler=(rx,0,0); o.location=Vector(-(R_@ce))
        shot((R_@(v-ce).T).T,{'len':c.L},yaw,pit,W,f'{k0}-{vw}.webp',False)
    print(k0,round(time.time()-t,1),flush=True)
