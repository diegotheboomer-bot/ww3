import sys,os,re,math,time
from pl import *; from ac import load as acload
src=open('ren.py').read(); exec(src[:src.index('def load(key):')]); s2=src[src.index('def shot('):src.index('for key0 in ids:')]; exec(s2)
from PIL import Image
def tex(path):
    o='tex/'+re.sub(r'\W','_',path[-70:])+'.png'; os.makedirs('tex',exist_ok=True)
    if not os.path.exists(o):
        im=Image.open(path); a='A' in im.getbands(); im.convert('RGBA' if a else 'RGB').save(o+'.t%d.png'%os.getpid()); os.replace(o+'.t%d.png'%os.getpid(),o)
    return bpy.data.images.load(os.path.abspath(o),check_existing=True)
def pmat(t,rgb,tr,glass,L,tint):
    m=bpy.data.materials.new('p'); g=N(m); P=g('TexCoord').outputs['Object']; nor=g('NewGeometry').outputs['Normal']; n1=g.noise(P,9/L); st=g('Mapping',{0:P,'Scale':(.3,3.,3.)}).outputs[0]
    if glass:
        c=tint.get('glass',(.02,.024,.026,1)); p=g('BsdfPrincipled',{'Base Color':c,'Roughness':tint.get('gr',.04),'Metallic':.55 if c[0]>.05 else .1,'Specular IOR Level':.9,'Coat Weight':1.}); g('OutputMaterial',{'Surface':p.outputs[0]}); return m
    al=None
    if t:
        i=g('TexImage',image=t); i.interpolation='Cubic'; base=i.outputs[0]; al=i.outputs[1] if t.channels==4 else None
    else: base=tuple(rgb)+(1,)
    if tint.get('paint') and not (t is None and max(rgb)<tint.get('dk',.16)): base=g.mix(tint.get('k',1.),base,g.mix(g.ramp(g.noise(P,6/L,2,.5,.6),.5,.55),lin(tint['paint'][0]),lin(tint['paint'][1]))) if not t else g.mix(tint.get('k',.5),base,lin(tint['paint'][0]))
    lum=g('RGBToBW',{0:base}).outputs[0]; base=g.mix(g.m('MULTIPLY',g.ramp(g.noise(st,16/L,5,.7),.45,.75),.4),base,(.05,.048,.045,1)); base=g.mix(g.m('MULTIPLY',g.ramp(n1,.42,.75),.16),base,(.55,.56,.57,1))
    ao=g('AmbientOcclusion',{'Distance':.5},samples=4).outputs[1]; base=g.mix(g.m('MULTIPLY',g.ramp(ao,.9,.3),.5),base,(.015,.015,.015,1))
    h=g.m('ADD',g.m('MULTIPLY',lum,1.2),g.m('MULTIPLY',g.noise(P,40,3),.03)); bump=g('Bump',{'Strength':.35 if t else .1,'Distance':.02,'Height':h}).outputs[0]
    p=g('BsdfPrincipled',{'Base Color':base,'Roughness':g.m('ADD',.36,g.m('MULTIPLY',n1,.28)),'Metallic':.2,'Normal':bump,'Specular IOR Level':.4})
    if al: g.t.links.new(al,p.inputs['Alpha'])
    g('OutputMaterial',{'Surface':p.outputs[0]}); return m
def build(k,opt):
    f,skip=PL[k]; skip+='|'+opt['skip'] if opt.get('skip') else ''; mats,O=acload(P+f+'.ac',skip,opt.get('keep','')); d=os.path.dirname(P+f); A=np.concatenate([o['v'] for o in O]); L=float(np.ptp(A[:,0])); c=(A.min(0)+A.max(0))/2; cache={}; allv=[]
    for o in O:
        if not o['s']: continue
        me=bpy.data.meshes.new(o['name']); v=(o['v']-c); uv=[]; F=[]; mi=[]; loc={}
        for mt,idx,q in o['s']:
            if len(set(idx))<3: continue
            gl=(mats[mt][2]>.15 and mats[mt][2]<.97 and not (o['tex'] and k in opt.get('texglass',''))) or bool(re.search('glass|canopy(?!.*(frame|bits|lock))|windshield|windscreen',o['name'],re.I) and not opt.get('noglassname')); key=(o['tex'],None if o['tex'] and not gl else tuple(round(x,3) for x in mats[mt][1]),gl)
            if key not in cache:
                tp=d+'/'+(opt['livery'][1] if opt.get('livery') and o['tex']==opt['livery'][0] else (o['tex'] or '')).replace('\\','/'); cache[key]=pmat(tex(tp) if o['tex'] and os.path.isfile(tp) else None,tuple(x**2.2 for x in mats[mt][1]),mats[mt][2],gl,L,opt)
            if key not in loc: loc[key]=len(loc); me.materials.append(cache[key])
            F.append(idx); mi.append(loc[key]); uv+=[(a*o['rep'][0]+o['off'][0],b*o['rep'][1]+o['off'][1]) for a,b in q]
        if not F: continue
        me.from_pydata(v.tolist(),[],F); u=me.uv_layers.new(name='uv')
        if len(uv)==len(me.loops): u.data.foreach_set('uv',np.array(uv,np.float32).ravel())
        me.polygons.foreach_set('material_index',np.array(mi,np.int32)); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
        import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0008); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free(); me.set_sharp_from_angle(angle=math.radians(38)); ob=bpy.data.objects.new(o['name'],me); S.collection.objects.link(ob); allv.append(v)
    if opt.get('rotor'):
        nb,R0,ch,co=opt['rotor']; A2=np.concatenate(allv); z=float(A2[:,2].max()); mx=float(A2[np.argmax(A2[:,2]*(np.abs(A2[:,0])<L*.3)),0]) if not opt.get('rx') else opt['rx']; mx=opt.get('rx',L*.13)-(c[0] if 'rz' in opt else 0); q=A2[(abs(A2[:,0]-mx)<.5)&(abs(A2[:,1])<.5)]; z=float(q[:,2].max()) if len(q) else z
        z=opt['rz']-c[2] if 'rz' in opt else z
        gm=bpy.data.materials.new('blade'); g=N(gm); p=g('BsdfPrincipled',{'Base Color':(.018,.019,.02,1),'Roughness':.5}); g('OutputMaterial',{'Surface':p.outputs[0]})
        for lay in range(2 if co else 1):
            h=z+.35+lay*co
            for b in range(nb):
                a=b*2*math.pi/nb+.62+lay*.5; pts=[];fc=[];ns=14
                for i in range(ns+1):
                    r=.35+(R0-.35)*i/ns; c=ch*(.45 if i==0 else 1 if i<ns else .55); tw=.16-.14*i/ns; dr=.35*(i/ns)**2-.12*i/ns
                    for (cx,cz) in ((-.3,0),(-.05,.07),(.35,.045),(.7,0),(.3,-.03),(-.05,-.05)): X=r;Y=cx*c*math.cos(tw);Z=cz*c+cx*c*math.sin(tw)+dr; pts.append((mx+X*math.cos(a)-Y*math.sin(a),X*math.sin(a)+Y*math.cos(a),h+Z))
                for i in range(ns):
                    for j in range(6): fc.append((i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j))
                fc.append(tuple(range(ns*6,ns*6+6))); me=bpy.data.meshes.new('bl'); me.from_pydata(pts,[],fc); me.materials.append(gm); me.polygons.foreach_set('use_smooth',np.ones(len(fc),bool)); me.set_sharp_from_angle(angle=.7); S.collection.objects.link(bpy.data.objects.new('bl',me)); allv.append(np.array(pts))
            bpy.ops.mesh.primitive_cylinder_add(vertices=28,radius=.3,depth=.28,location=(mx,0,h)); bpy.context.object.data.materials.append(gm)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=.13,depth=.9+co,location=(mx,0,z+(co)/2)); bpy.context.object.data.materials.append(gm)
    for x0,x1,w_,z0,h_ in opt.get('canopy',[]):
        gm=pmat(None,(0,0,0),.5,True,L,opt); vv=[];ff=[];nu,nv=36,18
        for i in range(nu+1):
            u=i/nu; e=math.sin(math.pi*u**.8)**.62 if 0<u<1 else 0
            for j in range(nv+1): a=-.35+(math.pi+.7)*j/nv; vv.append((x1+(x0-x1)*u-c[0],w_*(.35+.65*e)*e**.25*math.cos(a)-c[1],z0+h_*e*math.sin(a)-c[2]))
        for i in range(nu):
            for j in range(nv): q=i*(nv+1)+j; ff.append((q,q+1,q+nv+2,q+nv+1))
        me=bpy.data.meshes.new('cn'); me.from_pydata(vv,[],ff); me.materials.append(gm); me.polygons.foreach_set('use_smooth',np.ones(len(ff),bool)); S.collection.objects.link(bpy.data.objects.new('cn',me))
    return np.concatenate(allv),{'len':L}
OPT={}
if os.path.exists('opt.py'): exec(open('opt.py').read())
exec(open('../v/dump.py').read())
for k0 in ids:
    t=time.time(); opt=OPT.get(k0,{}); src_=opt.get('src',k0)
    for o in [o for o in S.collection.objects if o.type=='MESH' and o!=G]: bpy.data.objects.remove(o)
    for x in (bpy.data.meshes,bpy.data.materials):
        for y in [y for y in x if y.users==0]: x.remove(y)
    v,M=build(src_,opt); heli=src_ in('ah64','tiger','ka52')
    for vw in views:
        if vw=='b': yaw,pit,rx,W=.74,(.26 if heli else .5),(0 if heli else .26),int(os.environ.get('W',960))
        elif vw=='m': yaw,pit,rx,W=.72,.86,0,340
        else: yaw,pit,rx,W=.3,(.16 if heli else .3),(0 if heli else .2),380
        R_=np.array([[1,0,0],[0,math.cos(rx),-math.sin(rx)],[0,math.sin(rx),math.cos(rx)]])
        for o in S.collection.objects:
            if o.type=='MESH' and o!=G: o.rotation_euler=(rx,0,0)
        shot((R_@v.T).T,M,yaw,pit,W,f'{opt.get("out",k0)}-{vw}.webp',False)
    print(k0,round(time.time()-t,1),flush=True)
