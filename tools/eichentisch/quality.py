from inspect_mesh import *
from layout import N,W,S,K,G,L,T,B,M,D,tile
from PIL import Image
import io,collections
texinfo=gl['bufferViews'][gl['images'][0]['bufferView']]
o=offset+texinfo['byteOffset']
img=np.array(Image.open(io.BytesIO(b[o:o+texinfo['byteLength']])))
assert img.shape==(D,D,3)
names=[x['name'] for x in gl['nodes']]
print('Parts',len(names),'size',img.shape,'GLB',len(b))
strips=0;closed=0;faces=0
for i,name in enumerate(names):
 p,nm,tex,ii=mesh(i)
 corners=np.rint(p*1000000).astype(np.int32)
 uniq,inv=np.unique(corners,axis=0,return_inverse=True)
 f=inv.reshape(-1)[ii]
 edges=collections.Counter(tuple(sorted((int(a),int(c)))) for tri in f for a,c in zip(tri,np.roll(tri,-1)))
 assert max(edges.values())==min(edges.values())==2,(name,len(edges),min(edges.values()),max(edges.values()))
 assert np.abs(np.linalg.norm(nm,axis=1)-1).max()<.0001
 assert np.min(tex)>0 and np.max(tex)<1
 faces+=len(ii)
 if name.startswith('Fußsockel'):
  number=int(name.split()[-1])-1
  X,Y,w,h=tile('shoe',number)
  mask=(tex[:,0]>X/D)&(tex[:,0]<(X+w)/D)&(tex[:,1]>Y/D)&(tex[:,1]<(Y+h)/D)
  assert mask.sum()>180
  coords=collections.defaultdict(list)
  for point,st in zip(corners[mask],tex[mask]):coords[tuple(point)].append(st)
  gaps=[]
  for key,sts in coords.items():
   diff=np.ptp(sts,axis=0)
   assert diff[1]<.000001
   if diff[0]>.0001:
    assert abs(diff[0]-(w-2*M-1)/D)<.00001
    gaps.append(key)
  assert len(gaps)==9
  # Each of the 9 rows closes at one corner. No discontinuity elsewhere.
  assert all(q[0]<0 and q[2]>0 and abs(q[0]+q[2])<1350 for q in gaps),gaps
  assert any(q[0]>0 and q[2]>0 and abs(q[0]-q[2])<2 for q in coords)
  a=img[Y+M:Y+h-M,X+M].astype(float);c=img[Y+M:Y+h-M,X+w-M-1]
  assert np.mean(abs(a-c))<5
  print(name,'UV seam only at closure, mean pixel difference',round(float(np.mean(abs(a-c))),2))
  closed+=1
 if name.startswith('Tischplatte'):
  side=int(name.split()[1])-1;k=int(name[-2:])-1
  assert abs(np.ptp(p[:,2])*1000-K)<.001
  assert abs(np.ptp(p[:,0])*1000-(L-G)/2)<.001
  assert abs(np.ptp(p[:,1])*1000-T)<.001
  z=gl['nodes'][i]['translation'][2]
  assert abs(z*1000-(W/2-(k+.5)*K))<.001
  # Perpendicular end face and top must use the same local transverse coordinate.
  for key,idx in [('end',side*N+k),('top',k)]:
   x,y,w,h=tile(key,idx)
   u=tex[:,0]*D;v=tex[:,1]*D
   mask=(u>=x)&(u<x+w)&(v>=y)&(v<y+h)
   assert mask.sum()>=4,(i,name,key,idx,mask.sum(),x,y,w,h)
   f=(u[mask]-x-M-.5)/(w-2*M-1) if key=='end' else (v[mask]-y-M-.5)/(h-2*M-1)
   real=.5-p[mask,2]*1000/K
   assert max(abs(real-f))<.00001,(i,key,f,real)
   if key=='end':
    flat=mask & (np.abs(p[:,0])>(L-G)*.00025-.00001)
    assert np.abs(nm[flat,0]).min()>.99,(name,nm[flat])
  strips+=1
assert closed==4 and strips==2*N and len(names)==20+2*N
print(strips,'matching end and top fields, width',K,'mm. All',len(names),'parts watertight,',faces,'triangles.')
