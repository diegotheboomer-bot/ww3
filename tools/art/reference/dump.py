# replaces rendering: writes the shape of a unit to a file so it can be traced as a vector drawing
import json as _j
def _tag(f,fn):
    def w(*a,**k): m=f(*a,**k); m['t']=_j.dumps(fn(*a,**k)); return m
    return w
_lst=lambda c:[list(map(float,x[:3])) for x in c]
if 'pmat' in globals(): pmat=_tag(pmat,lambda t,rgb,tr,gl,L,ti:dict(glass=bool(gl),tex=t.filepath if t else '',cols=[list(map(float,rgb))],paint=_lst([lin(x) for x in ti['paint']]) if ti.get('paint') and not(t is None and max(rgb)<ti.get('dk',.16)) else [],k=ti.get('k',1. if not t else .5)))
if 'skinmat' in globals(): skinmat=_tag(skinmat,lambda c,L,line=.8,scale=1.,camo=None,**k:dict(cols=_lst([lin(x) for x in c]),camo=(camo or 0),panel=scale,L=L)); 
if 'plain' in globals(): plain=_tag(plain,lambda c,*a,**k:dict(cols=[list(c[:3])]))
if 'cloth' in globals(): cloth=_tag(cloth,lambda col,pat,nm='c',soft=1.,sc=1.:dict(cols=_lst([lin(x) for x in col]),camo=-(1+pat),sc=sc)); hard=_tag(hard,lambda c,*a,**k:dict(cols=[list(lin(c)[:3])])); glass=_tag(glass,lambda *a:dict(glass=True,cols=[[.01,.013,.016]])); skinm=_tag(skinm,lambda c:dict(cols=[list(lin(c)[:3])]))
def shot(v,M,yaw,pitch,W,fn,ground,roll=0,mirror=0):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); Vs=[];Ns=[];Us=[];Ms=[];T=[];ix={}
    for o in S.collection.objects:
        if o.type!='MESH' or o==G: continue
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); n=len(me.loop_triangles)
        if not n: continue
        lo=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('loops',lo); vi=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('vertices',vi); mi=np.empty(n,np.int32); me.loop_triangles.foreach_get('material_index',mi)
        co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); cn=np.empty(len(me.loops)*3,np.float32); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3)
        w=np.array(o.matrix_world); Vs.append(co[vi]@w[:3,:3].T+w[:3,3]); Ns.append(cn[lo]@w[:3,:3].T)
        if me.uv_layers: uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].uv.foreach_get('vector',uv); Us.append(uv.reshape(-1,2)[lo])
        else: Us.append(np.zeros((n*3,2),np.float32))
        mp=[]
        for m in (list(o.data.materials) or [None]):
            t=m.get('t','{"cols":[[0.02,0.02,0.02]]}') if m else '{"cols":[[0.02,0.02,0.02]]}'
            if '"pick"' in t: q_=_j.loads(t); q_['cols']=[q_['cols'][hash(o.name+str(o.location.x))%len(q_['cols'])]]; del q_['pick']; t=_j.dumps(q_)
            if t not in ix: ix[t]=len(T); T.append(t)
            mp.append(ix[t])
        Ms.append(np.array(mp)[np.minimum(mi,len(mp)-1)]); e.to_mesh_clear()
    V=np.concatenate(Vs); np.savez('../v/g/'+fn.replace('.webp','')+'.npz',V=V.astype(np.float32),N=np.concatenate(Ns).astype(np.float32),U=np.concatenate(Us).astype(np.float32),M=np.concatenate(Ms).astype(np.int16),T=np.array(T)); print(fn,len(V)//3,len(T),flush=True)
