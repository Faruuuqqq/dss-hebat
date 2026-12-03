"""Reproduce the independent numerical baseline (Python + NumPy)."""
import json
from pathlib import Path
import numpy as np
root = Path(__file__).resolve().parents[1]
rows = json.loads((root / 'lib/datasets/kandidat-a1-a15.json').read_text())
pr = np.array([6,3,4,2,2,1,1,1.])
scale = np.array([1/i for i in range(9,1,-1)] + list(range(1,10)))
M = np.eye(8)
for i in range(8):
    for j in range(i+1,8):
        v = scale[np.argmin(abs(np.log(scale/(pr[i]/pr[j]))))]
        M[i,j], M[j,i] = v, 1/v
l, v = np.linalg.eig(M)
i = np.argmax(l.real)
w = v[:,i].real
w = w/w.sum()
cr = (l[i].real-8)/7/1.41
res = {'method':'Independent NumPy eig + vector TOPSIS, synthetic ratios 6:3:4:2:2:1:1:1','weights':w.tolist(),'cr':float(cr),'matrix':M.tolist(),'presets':{}}
for n in (5,15):
    X = np.array([[r[f'C{k}'] for k in range(1,9)] for r in rows[:n]])
    V = X/np.linalg.norm(X,axis=0)*w
    dp = np.linalg.norm(V-V.max(axis=0),axis=1)
    dm = np.linalg.norm(V-V.min(axis=0),axis=1)
    cc = dm/(dp+dm)
    res['presets'][str(n)] = {'scores':{r['id']:float(c) for r,c in zip(rows,cc)},'ranking':[rows[i]['id'] for i in np.argsort(-cc)]}
(root/'tests/flat-independent.json').write_text(json.dumps(res,indent=2)+'\n')
print(json.dumps(res, indent=2))
