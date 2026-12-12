import numpy as np, struct,json
from pathlib import Path
src=Path(__file__).resolve().parent
model_file=src/'Eiche.glb'
if not model_file.exists() and src.name=='eichentisch':
    model_file=src.parents[1]/'assets/3d/eiche/eiche.glb'
b=model_file.read_bytes()
length=struct.unpack_from('<I',b,12)[0]
gl=json.loads(b[20:20+length]); offset=length+28
def acc(key):
 a=gl['accessors'][key];q=gl['bufferViews'][a['bufferView']];n={'VEC2':2,'VEC3':3,'SCALAR':1}[a['type']]
 return np.frombuffer(b,dtype={5126:'<f4',5123:'<u2'}[a['componentType']],offset=offset+q['byteOffset'],count=n*a['count']).reshape(-1,n)
def mesh(no):
 n=gl['nodes'][no];pr=gl['meshes'][n['mesh']]['primitives'][0];p,nm,tex=[acc(pr['attributes'][k]) for k in ('POSITION','NORMAL','TEXCOORD_0')]
 return p,nm,tex,acc(pr['indices']).reshape(-1,3)
