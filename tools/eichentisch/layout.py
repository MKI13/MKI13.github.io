"""UV layout of the EF-Sinn dining table, coordinates in mm, atlas addresses in pixels."""
from pathlib import Path
import math,json
root=Path(__file__).parent
P=json.loads((root/'params.json').read_text())
L,W,H,T,A,S,B,E,R,G=(P[k] for k in ('length','width','height','top','leg','foot','footheight','legEnd','legSide','seam'))
N=P['planks']
assert 3<=N<=16 and G>0
K=W/N
D=4096
M=8
def tile(key,index=0):
    if key=='top': return 0,1440*index//N,4096,1440*(index+1)//N-1440*index//N
    if key=='under':return 0,1440+640*index//N,1936,640*(index+1)//N-640*index//N
    if key=='rail':return 1936,1440+index*152,2160,152
    if key=='cross':return 1936+1080*index,1744,1080,152
    if key=='trim':return 1936,1896,1520,184
    if key=='cap':return 3456+160*index,1896,160,184
    if key=='end':return 4096*(index%N)//N,2080+296*(index//N),4096*(index%N+1)//N-4096*(index%N)//N,296
    if key=='joint':return 4096*index//(N*2),2672,4096*(index+1)//(N*2)-4096*index//(N*2),128
    if key=='edge':return 0,2800+index*152,4096,152
    if key=='shoe':return (index%2)*2048,3104+(index//2)*248,2048,248
    if key=='upright':return 1024*index,3600,1024,496
    raise KeyError(key)
def uv(t,f,g):
    x,y,w,h=t
    assert -.0001<f<1.0001 and -.0001<g<1.0001,(t,f,g)
    return (x+M+.5+f*(w-1-2*M))/D,1.-(y+M+.5+g*(h-1-2*M))/D
