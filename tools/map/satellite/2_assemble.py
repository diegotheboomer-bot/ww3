import numpy as np,os
n=miss=0
for a in range(3,68,3):
    for o in range(-135,150,3):
        B=np.zeros((3,288,288),np.uint16);any_=0
        for i in range(3):
            for j in range(3):
                f=f'sat1/{a+2-i}_{o+j}.npy'
                if not os.path.exists(f): miss+=1; continue
                x=np.load(f)
                if x.shape[1]>1: B[:,i*96:i*96+96,j*96:j*96+96]=x; any_=1
        np.save(f'sat/{a}_{o}.npy',B if any_ else np.zeros((3,1,1),np.uint16)); n+=any_
print(n,miss)
