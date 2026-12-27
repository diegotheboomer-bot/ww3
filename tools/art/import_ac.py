"""Reads a FlightGear .ac model and writes models/<id>-m.npz for draw.py. No Blender needed.
Usage: python3 import_ac.py <id> <file.ac> [skip regex] [paint hex,hex] [strength 0-1]
skip hides parts by name (gear, pilots, bombs, shadows). paint tints the skin. Nose ends up at +x, up is +z."""
import sys,os,re,json,cv2,numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from ac import load
GEAR='gear(?!box)|wheel|strut|tire|tyre|^UC-|flame|burner|shadow|flare|chute|ladder|landinglight|strobe|contrail|vapor|smoke|tank|wake'
lin=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
hx=lambda h:[lin(int(h[i:i+2],16)/255) for i in(1,3,5)]
def main(k,f,skip='',paint='',strength='.6'):
    os.makedirs(HERE+'/models',exist_ok=True); mats,O=load(f,GEAR+('|'+skip if skip else '')); d=os.path.dirname(os.path.abspath(f)); T=[];ix={};V=[];N=[];U=[];M=[]
    P=[hx('#'+h.strip('#')) for h in paint.split(',')] if paint else []
    if len(P)==1: P*=2
    seen={}
    def tex(name): # full path to a picture cv2 can read, or '' ; .rgb, .dds and other odd files become png once
        if name not in seen:
            t=os.path.join(d,name) if name else ''
            if t and not os.path.exists(t): print('missing texture',name); t=''
            if t and cv2.imread(t) is None: p=os.path.join(HERE,'models',re.sub(r'\W','_',t[-60:])+'.png'); Image.open(t).convert('RGB').save(p); t=p
            seen[name]=t
        return seen[name]
    def mat(o,m):
        _,rgb,tr=mats[m]; t=tex(o['tex']); gl=tr>.15; q=json.dumps(dict(glass=True,cols=[[.01,.013,.016]]) if gl else dict(glass=False,tex=t,cols=[[lin(c) for c in rgb]],paint=P if P and (t or max(rgb)>=.16) else [],k=float(strength) if t else 1.))
        if q not in ix: ix[q]=len(T); T.append(q)
        return ix[q]
    for o in O:
        v=o['v']; tri=[];uv=[];mi=[]
        for m,vi,tc in o['s']:
            j=mat(o,m)
            for a in range(1,len(vi)-1): tri.append((vi[0],vi[a],vi[a+1])); uv+=[tc[0],tc[a],tc[a+1]]; mi.append(j)
        if not tri: continue
        tri=np.array(tri); C=v[tri]; fn=np.cross(C[:,1]-C[:,0],C[:,2]-C[:,0]); fu=fn/(np.linalg.norm(fn,axis=1,keepdims=True)+1e-12)
        _,iv=np.unique(np.round(C.reshape(-1,3)*2000).astype(np.int64),axis=0,return_inverse=True); iv=iv.ravel(); s=np.zeros((iv.max()+1,3))
        for a in range(3): s[:,a]=np.bincount(iv,np.repeat(fn[:,a],3))
        s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-12; f3=np.repeat(fu,3,0); n=s[iv]; n=np.where(((n*f3).sum(1)>.7)[:,None],n,f3) # smooth, but keep hard edges
        V.append(C.reshape(-1,3)); N.append(n); U.append(np.array(uv,float)*o['rep']+o['off']); M.append(np.array(mi))
    os.makedirs(HERE+'/models',exist_ok=True); V=np.concatenate(V)
    np.savez(f'{HERE}/models/{k}-m.npz',V=V.astype(np.float32),N=np.concatenate(N).astype(np.float32),U=np.concatenate(U).astype(np.float32),M=np.concatenate(M).astype(np.int16),T=np.array(T))
    print(k,len(V)//3,'triangles',len(T),'materials, size',np.ptp(V,0).round(1))
if __name__=='__main__': main(*sys.argv[1:])
