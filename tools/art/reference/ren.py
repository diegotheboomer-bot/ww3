import bpy,json,sys,os,math,time,numpy as np
from mathutils import Vector,Matrix
A=sys.argv; ids=A[1].split(','); views=A[2].split(','); SPP=int(A[3]) if len(A)>3 else 48; TH=int(A[4]) if len(A)>4 else 0
J=json.load(open('geo/meta.json')); META,NAT=J['meta'],J['nat']; NAT['U']['gnd']=['#988868','#7f7052','#988868']
lin=lambda h:tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in [int(h[i:i+2],16)/255 for i in (1,3,5)])+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=SPP; C.use_denoising=True; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; C.max_bounces=5; C.glossy_bounces=3; C.transmission_bounces=2; C.caustics_reflective=False; R.film_transparent=True; R.use_persistent_data=False
if TH: R.threads_mode='FIXED'; R.threads=TH
R.image_settings.file_format='WEBP'; R.image_settings.color_mode='RGBA'; R.image_settings.quality=88
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.15
# overcast-bright studio sky with a warm low sun
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n.get('Background') or n.new('ShaderNodeBackground'); tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); cr=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sx.inputs[0]); l.new(sx.outputs['Z'],cr.inputs[0])
e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.10,.095,.085,1); e[1].position=1; e[1].color=(.42,.52,.66,1); q=cr.color_ramp.elements.new(.49); q.color=(.13,.125,.115,1); q=cr.color_ramp.elements.new(.52); q.color=(.95,.93,.88,1); q=cr.color_ramp.elements.new(.7); q.color=(.6,.68,.78,1); l.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.62; o=n.get('World Output') or n.new('ShaderNodeOutputWorld'); l.new(bg.outputs[0],o.inputs[0])
def sun(e,rot,ang,col):
    d=bpy.data.lights.new('s','SUN'); d.energy=e; d.angle=ang; d.color=col; ob=bpy.data.objects.new('s',d); ob.rotation_euler=rot; S.collection.objects.link(ob)
sun(4.2,(math.radians(38),0,math.radians(-50)),.05,(1,.93,.82)); sun(1.1,(math.radians(62),0,math.radians(150)),.4,(.75,.86,1))
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam

class N:
    def __init__(s,m): m.use_nodes=True; s.t=m.node_tree; s.t.nodes.clear()
    def __call__(s,k,ins={},**p):
        x=s.t.nodes.new('ShaderNode'+k)
        for a,b in p.items(): setattr(x,a,b)
        for a,b in ins.items():
            if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,x.inputs[a])
            else: x.inputs[a].default_value=b
        return x
    def m(s,op,a,b=0,c=0,clamp=False): return s('Math',{0:a,1:b,2:c},operation=op,use_clamp=clamp).outputs[0]
    def ramp(s,v,a,b): return s('MapRange',{'Value':v,'From Min':a,'From Max':b},interpolation_type='SMOOTHSTEP').outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode; x.clamp_factor=True
        for i,v in ((0,f),(6,a),(7,b)):
            if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,x.inputs[i])
            else: x.inputs[i].default_value=v
        return x.outputs[2]
    def noise(s,v,sc,det=4,ro=.55,d=0): return s('TexNoise',{'Vector':v,'Scale':sc,'Detail':det,'Roughness':ro,'Distortion':d}).outputs[0]
def material(kind,M):
    g=N(mt:=bpy.data.materials.new(f'{kind}')); k=M['k']; nat=NAT[M['n']]; fly=k in('air','heli','drone','missile'); L=M['len']
    P=g('TexCoord').outputs['Object']; M['dbg']=0; nor=g('NewGeometry').outputs['Normal']; col=g('Attribute',attribute_name='col').outputs['Color']; sp=g('SeparateXYZ',{0:P}).outputs; sn=g('SeparateXYZ',{0:nor}).outputs
    n1=g.noise(P,2.2 if not fly else 9/L); n2=g.noise(P,11,5,.65); n3=g.noise(P,60,3,.6); up=g.ramp(sn['Z'],.3,.95); det=g.noise(P,5,6,.7)
    bev=g('Bevel',{'Radius':{'gnd':.03,'inf':.008,'bld':.05}.get(k,.02*max(1,L/16))},samples=3).outputs[0]
    dot=g('VectorMath',{0:bev,1:nor},operation='DOT_PRODUCT').outputs['Value']; edge=g.ramp(dot,.995,.88)
    rough=.62; metal=0.; hgt=g.m('MULTIPLY',n3,.25); base=col; bs=.12; spec=.35
    if kind==1:
        c=[lin(x) for x in (M.get('paint') or (nat['air'] if fly else nat['gnd']))]
        if fly:
            cam1=g.ramp(g.noise(P,6/L,2,.5,.6),.5,.54); base=g.mix(cam1,c[0],c[1]); base=g.mix(g.ramp(sn['Z'],-.2,-.7),base,c[2])
            v=g('CombineXYZ',{0:sp['X'],1:g.m('ADD',sp['Y'],sp['Z'])}).outputs[0]
            br=g('TexBrick',{'Vector':v,'Color1':(1,1,1,1),'Color2':(.88,.88,.88,1),'Mortar':(0,0,0,1),'Scale':1.,'Mortar Size':.009*L/16*1.25,'Mortar Smooth':.4,'Brick Width':L/9,'Row Height':L/19},offset=.37)
            br2=g('TexBrick',{'Vector':v,'Color1':(1,1,1,1),'Color2':(.94,.94,.94,1),'Mortar':(0,0,0,1),'Scale':1.,'Mortar Size':.005*L/16,'Mortar Smooth':.3,'Brick Width':L/26,'Row Height':L/40},offset=.5)
            base=g.mix(.78 if k!='missile' else .12,base,g.mix(1,base,br.outputs[0],'MULTIPLY')); base=g.mix(.42 if k!='missile' else 0.,base,g.mix(1,base,br2.outputs[0],'MULTIPLY'))
            st=g('Mapping',{0:P,'Scale':(.35,3.2,3.2)}).outputs[0]; base=g.mix(g.m('MULTIPLY',g.ramp(g.noise(st,16/L,5,.7),.45,.72),.62),base,(.07,.066,.062,1)); base=g.mix(g.m('MULTIPLY',g.ramp(det,.5,.7),.22),base,(.1,.1,.1,1)); base=g.mix(g.m('MULTIPLY',g.ramp(n1,.4,.75),.25),base,tuple(min(1,x*1.7) for x in c[2][:3])+(1,))
            rough=g.m('ADD',.36,g.m('MULTIPLY',n1,.3)); metal=.15; hgt=g.m('MULTIPLY',br.outputs[1],-.6); bs=.25; base=g.mix(g.m('MULTIPLY',edge,.35),base,(.5,.52,.54,1))
        else:
            if M['pat']==1:
                sn2=g('VectorMath',{0:P,1:(.11,.11,.11)},operation='SNAP').outputs[0]; a=g.noise(sn2,.85,3,.6); b=g.noise(g('VectorMath',{0:sn2,1:(7,3,5)},operation='ADD').outputs[0],1.1,3,.6); f1=g.ramp(a,.515,.516); f2=g.ramp(b,.585,.586)
            else:
                a=g.noise(P,.62,2,.45,1.2); b=g.noise(g('VectorMath',{0:P,1:(7,3,5)},operation='ADD').outputs[0],.75,2,.45,1.4); f1=g.ramp(a,.515,.525); f2=g.ramp(b,.575,.585)
            base=c[0] if M['pat']==2 else g.mix(f2,g.mix(f1,c[0],c[1]),c[2])
            if M['pat']==2: base=g.mix(g.m('MULTIPLY',g.ramp(n1,.35,.7),.35),c[0],c[1])
            base=g.mix(g.m('MULTIPLY',g.ramp(n2,.42,.72),.3),base,tuple(x*.5 for x in c[0][:3])+(1,))
            st=g('Mapping',{0:P,'Scale':(5,5,.35)}).outputs[0]; run=g.m('MULTIPLY',g.ramp(g.noise(st,2.2,4,.7),.52,.72),g.m('SUBTRACT',1,up)); base=g.mix(g.m('MULTIPLY',run,.62),base,(.05,.036,.025,1)); base=g.mix(g.m('MULTIPLY',g.ramp(det,.5,.68),.4),base,(.06,.05,.036,1))
            chip=g.m('MULTIPLY',edge,g.ramp(n2,.5,.6)); base=g.mix(g.m('MULTIPLY',chip,.75),base,(.12,.105,.09,1)); base=g.mix(g.m('MULTIPLY',edge,.22),base,tuple(min(1,x*2.1) for x in c[0][:3])+(1,)); rough=g.m('ADD',.6,g.m('MULTIPLY',n2,.25)); hgt=g.m('ADD',g.m('MULTIPLY',n3,.3),g.m('MULTIPLY',n2,.25)); bs=.16
    if kind==0: base=g.mix(g.m('MULTIPLY',g.ramp(n2,.4,.7),.35),col,(.05,.045,.035,1)); rough=.75; base=g.mix(g.m('MULTIPLY',edge,.25),base,(.45,.42,.36,1))
    if kind==5: base=g.mix(g.m('MULTIPLY',g.ramp(n2,.5,.7),.55),col,(.13,.06,.03,1)); rough=g.m('ADD',.32,g.m('MULTIPLY',n2,.35)); metal=.75; base=g.mix(g.m('MULTIPLY',edge,.6),base,(.5,.49,.46,1))
    if kind==6: base=(.018,.018,.018,1); rough=.88; bs=.3
    if kind in(3,7): base=(.05,.035,.012,1) if (kind==3 and M['n']=='U') else (.008,.014,.018,1); rough=.06; bs=0; spec=.8; metal=.35 if kind==3 else 0.
    if kind==4:
        K=[lin(x) for x in nat['kit']]; v=P
        if M['pat']==1: v=g('VectorMath',{0:P,1:(.018,.018,.018)},operation='SNAP').outputs[0]
        a=g.noise(v,7,3,.6,.7); b=g.noise(g('VectorMath',{0:v,1:(3,1,2)},operation='ADD').outputs[0],9,3,.6,.7); base=g.mix(g.ramp(b,.55,.565),g.mix(g.ramp(a,.5,.515),K[0],K[1]),K[2]); lum=g('RGBToBW',{0:col}).outputs[0]; base=g.mix(1,base,g('CombineColor',{0:(t:=g.m('MULTIPLY_ADD',lum,2.2,.42)),1:t,2:t}).outputs[0],'MULTIPLY')
        fold=g.noise(g('Mapping',{0:P,'Scale':(1,1,2.3)}).outputs[0],15,3,.5,1.2); hgt=g.m('ADD',g.m('MULTIPLY',fold,1.4),g.m('MULTIPLY',n3,.12)); bs=.5; rough=.92; spec=.1
    if kind==8:
        st=g('Mapping',{0:P,'Scale':(1.6,1.6,.12)}).outputs[0]; run=g.m('MULTIPLY',g.ramp(g.noise(st,1.5,5,.7),.48,.75),g.m('SUBTRACT',1,up)); base=g.mix(g.m('MULTIPLY',run,.55),col,(.05,.042,.034,1)); base=g.mix(g.m('MULTIPLY',g.ramp(n2,.4,.75),.28),base,(.09,.08,.065,1)); rough=.78; bs=.25
    if kind==9: base=(1,.3,.04,1)
    # dust and cavities
    if kind not in(3,7,9):
        ao=g('AmbientOcclusion',{'Distance':{'gnd':.35,'inf':.09,'bld':.9}.get(k,.4)},samples=4).outputs[1]; cav=g.ramp(ao,.9,.35); base=g.mix(g.m('MULTIPLY',cav,.55),base,(.022,.018,.014,1))
        if k=='gnd':
            low=g.ramp(sp['Z'],1.15,.05); du=g.m('MULTIPLY',g.m('ADD',g.m('MULTIPLY',low,.62),g.m('MULTIPLY',up,.22)),g.ramp(n1,.25,.65)); du=g.m('MULTIPLY',du,.55 if kind==6 else .8); base=g.mix(du,base,lin(nat['dust']))
        if k=='inf': base=g.mix(g.m('MULTIPLY',g.ramp(sp['Z'],.55,0),g.ramp(n2,.3,.6)),base,lin(nat['dust'])) if kind!=7 else base
    bump=g('Bump',{'Strength':bs,'Distance':.02 if k!='inf' else .012,'Height':hgt,'Normal':bev}).outputs[0]
    p=g('BsdfPrincipled',{'Base Color':base,'Roughness':rough,'Metallic':metal,'Normal':bump,'Specular IOR Level':spec}); out=p.outputs[0]
    if kind==9: p.inputs['Emission Color'].default_value=(1,.32,.05,1); p.inputs['Emission Strength'].default_value=6
    g('OutputMaterial',{'Surface':out}); return mt
gm=bpy.data.meshes.new('g'); gm.from_pydata([(-300,-300,0),(300,-300,0),(300,300,0),(-300,300,0)],[],[(0,1,2,3)]); G=bpy.data.objects.new('g',gm); S.collection.objects.link(G); G.is_shadow_catcher=True
def load(key):
    M=dict(META[key]); a=np.fromfile(f'geo/{key}.f32',np.float32).reshape(-1,8); a=a[:len(a)//3*3]
    p=a[:,:3].astype(np.float64); part=a[:,7]; q=np.round(p*4000).astype(np.int64); u,ix,inv=np.unique(np.c_[q,part.astype(np.int64)],axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1,3)
    ok=(inv[:,0]!=inv[:,1])&(inv[:,1]!=inv[:,2])&(inv[:,0]!=inv[:,2]); f=inv[ok]; srt=np.sort(f,1); _,k=np.unique(srt,axis=0,return_index=True); k.sort(); f=f[k]; fc=a[::3][ok][k]; v=p[ix]
    M['len']=float(np.ptp(v,0).max()); me=bpy.data.meshes.new(key); nf=len(f); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.astype(np.float32).ravel()); me.loops.add(nf*3); me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel()); me.polygons.add(nf); me.polygons.foreach_set('loop_start',np.arange(0,nf*3,3,dtype=np.int32)); me.update(calc_edges=True)
    at=me.attributes.new('col','FLOAT_COLOR','FACE'); at.data.foreach_set('color',np.c_[fc[:,3:6],np.ones(nf)].astype(np.float32).ravel()); ks=sorted(set(fc[:,6].astype(int)))
    for x in ks: me.materials.append(material(x,M))
    me.polygons.foreach_set('material_index',np.array([ks.index(int(x)) for x in fc[:,6]],np.int32)); me.polygons.foreach_set('use_smooth',np.ones(nf,bool)); me.set_sharp_from_angle(angle=math.radians(32)); me.validate(); ob=bpy.data.objects.new(key,me); S.collection.objects.link(ob)
    if M['k']=='inf':
        lum=np.round(fc[:,3],3); cl=fc[:,6]==4; dg=bpy.context.evaluated_depsgraph_get
        for L0 in np.unique(lum[cl]):
            f2=f[cl&(lum==L0)]; use,iv=np.unique(f2,return_inverse=True); m2=bpy.data.meshes.new('cl'); m2.from_pydata(v[use].tolist(),[],iv.reshape(-1,3).tolist()); o2=bpy.data.objects.new('cl',m2); S.collection.objects.link(o2)
            mo=o2.modifiers.new('r','REMESH'); mo.mode='VOXEL'; mo.voxel_size=.0095; mo.use_smooth_shade=True; mo=o2.modifiers.new('s','SMOOTH'); mo.iterations=5; mo.factor=.5
            tx=bpy.data.textures.new('t','CLOUDS'); tx.noise_scale=.085; tx.noise_depth=2; mo=o2.modifiers.new('d','DISPLACE'); mo.texture=tx; mo.strength=.022; mo.mid_level=.45; mo.texture_coords='GLOBAL'
            ev=o2.evaluated_get(dg()); m3=bpy.data.meshes.new_from_object(ev); o2.modifiers.clear(); o2.data=m3; at=m3.attributes.new('col','FLOAT_COLOR','FACE'); at.data.foreach_set('color',np.tile([L0,L0,L0,1],len(m3.polygons)).astype(np.float32)); m3.materials.clear(); m3.materials.append(me.materials[ks.index(4)]); o2.parent=ob
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[q for q in bm.faces if q.material_index==ks.index(4)],context='FACES'); bm.to_mesh(me); bm.free()
    return ob,M,v
def shot(v,M,yaw,pitch,W,fn,ground,roll=0,mirror=0):
    ce=(v.min(0)+v.max(0))/2; D=M['len']*3.1; d=np.array([math.sin(yaw)*math.cos(pitch),-math.cos(yaw)*math.cos(pitch),math.sin(pitch)]); cam.location=Vector(ce+d*D); cam.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update()
    m=np.array(cam.matrix_world.inverted()); q=np.c_[v,np.ones(len(v))]@m.T; x=q[:,0]/-q[:,2]; y=q[:,1]/-q[:,2]; a,b,c,e=x.min(),x.max(),y.min(),y.max(); w=b-a; h=e-c; pd=max(w,h)*.012; a-=pd;b+=pd;c-=pd;e+=pd
    if ground: b+=w*(.10 if pitch<.6 else .16); a-=w*.02; c-=w*(.035 if pitch<.6 else .07)
    w=b-a;h=e-c; cam.data.sensor_width=36; cam.data.sensor_fit='HORIZONTAL'; cam.data.lens=36/w; cam.data.shift_x=(a+b)/2/w; cam.data.shift_y=(c+e)/2/w; cam.data.clip_end=5000; cam.data.clip_start=.01
    H=round(W*h/w); 
    if H>W*1.0: W=round(W*W/H); H=round(W*h/w)
    R.resolution_x=W; R.resolution_y=H; R.resolution_percentage=100; G.hide_render=not ground; G.location.z=float(v[:,2].min()); R.filepath=os.path.abspath(os.environ.get('OUT','out')+'/'+fn); bpy.ops.render.render(write_still=True)
for key0 in ids:
    t=time.time(); k=META[key0]['k']; fly=k in('air','heli','drone','missile'); inf=k=='inf'
    for i,vw in enumerate(views):
        if k=='bld' and vw=='s': continue
        key=key0+('solo' if inf and vw=='s' else '')
        if i==0 or key!=last:
            for o in [o for o in S.collection.objects if o.type=='MESH' and o!=G]: me=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me) if me.users==0 else None
            for m in list(bpy.data.materials): bpy.data.materials.remove(m)
            ob,M,v=load(key); last=key
        ob.rotation_euler=(0,0,0); rx=0
        if vw=='b': yaw,pit=(.66,.30) if not fly else (.66,.34 if k=='heli' else .5 if k=='missile' else .6); yaw,pit=(yaw,.5) if k=='bld' else (yaw,pit); rx=.2 if fly and k!='heli' else 0; ry=-.2 if k=='missile' else 0; W=int(os.environ.get('W',960)) if k!='bld' else 640
        elif vw=='m': yaw,pit,rx,ry,W=(.72,.82,0,0,340)
        else: yaw,pit=(.3,.14) if not fly else (.3,.2 if k=='heli' else .34); rx=.2 if fly and k!='heli' else 0; ry=0; W=380
        ob.rotation_euler=(rx,ry,0); bpy.context.view_layer.update(); v2=(np.array(ob.matrix_world)[:3,:3]@v.T).T
        shot(v2,M,yaw,pit,W,f'{key0}-{vw}.webp',not fly and vw in 'bm')
    print(key0,round(time.time()-t,1),flush=True)
