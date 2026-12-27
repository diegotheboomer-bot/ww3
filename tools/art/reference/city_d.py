"""City blocks seen from the same high angle as the units"""
import sys,math,random; sys.argv=['x','none','b','28','4']
src=open('ren.py').read(); exec(src[:src.index('def load(key):')]); exec(src[src.index('def shot('):src.index('for key0 in ids:')])
def mat(cols,r=.85):
    m=bpy.data.materials.new('c'); g=N(m); o=g('ObjectInfo').outputs['Random']; b=lin(cols[0])
    for i,c in enumerate(cols[1:]): b=g.mix(g.m('GREATER_THAN',o,(i+1)/len(cols)),b,lin(c))
    P=g('TexCoord').outputs['Object']; b=g.mix(g.m('MULTIPLY',g.ramp(g.noise(P,3,4),.4,.7),.35),b,(.1,.09,.08,1)); p=g('BsdfPrincipled',{'Base Color':b,'Roughness':r}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
exec(open('../v/dump.py').read())
mat=_tag(mat,lambda cols,r=.85:dict(cols=_lst([lin(x) for x in cols]),pick=1))
def box(x,y,z,a,b,h,m,t=0):
    me=bpy.data.meshes.new('b'); v=[(sx*a/2,sy*b/2,q) for q in(0,h) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]; me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)]); me.materials.append(m); o=bpy.data.objects.new('b',me); o.location=(x,y,z); o.rotation_euler=(0,0,t); S.collection.objects.link(o)
for k,(seed,rad,tall) in enumerate(((3,13,1),(8,12,.6),(5,8.5,.12))):
    for o in [o for o in S.collection.objects if o.type=='MESH' and o!=G]: bpy.data.objects.remove(o)
    random.seed(seed); low=mat(['#a5836c','#b59a82','#8f7768','#b3aa9b','#9b8f82']); mid=mat(['#a9a69d','#8e8f8c','#bdb7a8','#7d8286']); gl=mat(['#5f6f7a','#7c8a93','#8f9aa0'],.35); pad=mat(['#6d6a63']); road=mat(['#4d4d4b']); gr=mat(['#4b5735','#55603b'])
    a0=seed*.37; R_=lambda x,y:(x*math.cos(a0)-y*math.sin(a0),x*math.sin(a0)+y*math.cos(a0)); edge=lambda t:rad*(.78+.13*math.sin(3*t+seed)+.10*math.sin(5*t+seed*2)+.07*math.sin(9*t)); V=[]
    n=int(rad/1.5)+1
    for i in range(-n,n+1):
        for j in range(-n,n+1):
            cx,cy=i*1.75+(.35 if j%4==0 else 0),j*1.5; d=math.hypot(cx,cy); t=math.atan2(cy,cx)
            if d>edge(t)-random.random()*1.2: continue
            X,Y=R_(cx,cy); box(X,Y,0,1.78,1.53,.025,road,a0); box(X,Y,0,1.5,1.26,.05,gr if random.random()<.09 else pad,a0); V.append((X,Y,0)); V.append((X,Y,.8))
            if random.random()<.08: continue
            c=max(0,1-d/(rad*.42)); 
            for u in(-.5,0,.5):
                for w in(-.32,.32):
                    if random.random()<.13: continue
                    x,y=R_(cx+u*.98,cy+w); hi=random.random()<c*.55*tall; h=(random.uniform(.9,2.6) if hi else random.uniform(.16,.42)+c*.35*random.random()); box(x,y,.05,random.uniform(.30,.46),random.uniform(.36,.56),h,gl if hi and random.random()<.6 else mid if c>.25 or random.random()<.25 else low,a0)
                    if random.random()<.5: box(x,y,.05+h,.12,.14,.05,mid,a0)
    v=np.array(V); shot(v,{'len':rad*2},.72,.82,640,f'city{k}-m.webp',True); print(k)
