"""Generate one consistent oak volume per board and an unbroken wrap per plinth.
There is no photograph or stock texture in the model. All dimensions in mm.
"""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
from layout import *
from math import tau
atlas=np.zeros((D,D,3),np.uint8)
coverage=np.zeros((D,D),bool)
rand=np.random.default_rng(5330)
def grid(t):
    x,y,w,h=t
    nx,ny=w-2*M,h-2*M
    return np.linspace(0,1,nx,dtype='f')[None,:],np.linspace(0,1,ny,dtype='f')[:,None]
def add(t,value):
    x,y,w,h=t
    assert not coverage[y:y+h,x:x+w].any()
    coverage[y:y+h,x:x+w]=True
    a=np.clip(value,0,255).astype('uint8')
    assert a.shape==(h-2*M,w-2*M,3),(t,a.shape)
    atlas[y:y+h,x:x+w]=np.pad(a,((M,M),(M,M),(0,0)),mode='edge')
def noise(shape,ax,ay,periodic=0):
    a=rand.standard_normal(shape,dtype=np.float32)
    a=gaussian_filter(a,(ay,ax),mode=('reflect','wrap') if periodic==1 else ('wrap','reflect') if periodic==2 else 'reflect')
    return a/(a.std()+1.e-6)
def texnoise(shape,ax,ay,mode=0):
    h,w=shape
    grid=rand.standard_normal((max(2,round(h/ay)),max(2,round(w/ax))),dtype=np.float32)
    y,x=np.indices(shape,dtype=np.float32)
    return map_coordinates(grid,[y*grid.shape[0]/(h-1),x*grid.shape[1]/(w-1)],order=1,mode='grid-wrap' if mode else 'reflect')
def tone(f,base,rgb=(.94,1.,1.02)):
    return np.asarray(base,np.float32)+f[:,:,None]*np.asarray(rgb,np.float32)
# One coordinate system is used by all six faces. On a crosscut the
# radius runs across the blank; on a length cut it varies along the sawing plane.
def field(i,x,y,z):
    # The pith lies outside the blank. Flat-, rift- and quarter-sawn sections alternate.
    cy=[-72,12,137,-34,73,4,-100,59,-54,85,11,113,-79,33,-96,15][i%16]
    cz=[104,-138,71,-158,177,-97,82,-118,142,-108,113,-132,123,-170,95,-140][i%16]
    sign=np.sign(cz)
    b=.57+i*2.347
    a=cy+9*np.sin(x/923+b*1.41)+3.8*np.sin(x/265+b)+1.2*np.sin(x/137+2*b)
    c=cz+sign*(8*np.sin(x/582+b*.81)+2.4*np.sin(x/318+.2*b)+1.*np.sin(x/129+3*b))
    dy=(y-a)*(1+.058*np.cos(b))+.29*np.sin(x/76+z/61+b)+.54*np.cos(z/17+b+y/47)
    dz=(z-c)*(1+.035*np.cos(b*2.6))+.51*np.sin(x/147+y/31+b)+.30*np.sin(x/78-y/48+z/27)
    dy+=.042*(z-c)*np.sin(.8*b)
    r=np.sqrt(dy**2+dz**2)
    theta=np.arctan2(dy,-dz*sign)
    r+=.78*np.sin(theta*5+b)+.44*np.sin(theta*11+b*3)+.21*np.cos(theta*24+b*2+r*.032)
    r+=.128*np.sin(theta*39+1.6*b+.038*r)+.059*np.cos(theta*93+.17*r+2*b)
    r+=.22*np.sin(x/53+b+y/16)+.09*np.cos(x/27+z/14)*np.sin(y/13+b)
    # Irregular annual increments with long-term shifts in growth.
    growth=np.array([3.68,3.54,2.77,3.65,3.1,3.53,4.14,3.27])[i%8]
    ring=r/growth+.60*np.sin(r/9+b)+.47*np.cos(r/15+3*b)
    ring+=.15*np.cos(theta*8+r/24+1.24*b)+.064*np.cos(theta*21+r/11+1.33*b)
    ring+=.074*np.cos(r*.934+theta*3.1+2*b)
    ring+=.043*np.sin(theta*71+3*b+np.cos(r*.32+theta*3.1))
    ring+=.067*np.sin(r*.58+b)+.038*np.sin(r*1.2+2*b)+.016*np.sin(r*1.8-3*b)
    return r,theta,ring
def surface(i,x,y,z,end=False,side=False):
    r,angle,ring=field(i,x,y,z)
    shape=r.shape
    shift=i*2.347+.57
    base=np.array([194.,165.,134.],dtype='f')+np.float32([1,-3,3,-2,5,-4,1,-1][i%8])
    if end:base-=np.array([13,15,16])
    # Wide rays near the pith interleaved with finer radial lines.
    polar=angle*111 + 3.2*np.sin(angle*15+shift)+.62*np.cos(angle*32+shift*2)+.019*r
    ray=np.maximum(0,np.cos(polar))**16
    thin=np.maximum(0,np.cos(polar*3.23+angle*5-1.6))**14
    strength=.56+.34*np.sin(angle*26+shift)+.18*np.cos(r/13+angle*57)
    strength*=.87+.34*np.cos(angle*12.7-shift+np.cos(r*.15))
    raw=rand.standard_normal(shape,dtype='f')
    if end:
        # Visible pores in the earlywood band follow each individual ring.
        q=ring+.023*texnoise(shape,5,4)+.011*raw
        phase=tau*q
        early=(.5+.5*np.cos(phase))**3.8
        fine=(.5+.5*np.cos(phase+.59))**10
        late=np.sin(phase-.85)
        pore=gaussian_filter(raw,.48)
        pore/=pore.std()
        pore=np.maximum(pore-.15,0)**1.35
        f=4.3*texnoise(shape,81,62)+1.18*texnoise(shape,13,16)+1.95*raw
        f+=2.9*np.sin(r*.266+shift)+1.8*np.cos(r*.71+angle*7)
        f+=3.4*late-8.5*early-4.2*fine-pore*(4.8+26*early+7.5*fine)
        f+=1.75*texnoise(shape,24,38)
        f+=2.6*np.cos(1.65*ring+shift)+.58*np.cos(phase*2+angle*2.6)
        f-=np.maximum(0,noise(shape,.32,.7)-1.8)*10*early
        f+=ray*strength*25.8+thin*6.6
        f-=np.maximum(np.cos(polar-.39),0)**12*strength*7.
    else:
        phase=tau*(ring+.0068*raw+.015*texnoise(shape,11,3))
        early=(.5+.5*np.cos(phase))**4.4
        thinband=(.5+.5*np.cos(phase-.35))**12
        porous=np.maximum(noise(shape,2.1,.37)+.19,0)**1.52
        long=np.maximum(0,noise(shape,5.9,.45)-.32)
        f=texnoise(shape,428,49)*3.3+texnoise(shape,120,13)*2.+texnoise(shape,34,2)*1.6+1.05*raw
        f+=2.75*np.cos(r*.286+shift)+1.5*np.sin(r*.80+shift)
        f+=3.6*np.sin(phase-.88)-7.2*early-3.1*thinband
        f-=porous*(1.9+5.4*early)+long*(1.35+4.4*early)
        f+=ray*strength*(5.2+4.1*texnoise(shape,30,6))+thin*1.08
        f+=np.maximum(0,noise(shape,5.3,.89)-1.4)*4.5
        if side:f*=1.23
    return tone(f,base)
for i in range(N):
    for name,c in [('top',1),('under',-1)]:
        t=tile(name,i);a,b=grid(t)
        add(t,surface(i,(a-.5)*L,(b-.5)*K,c*T/2))
    for j,d in enumerate([-1,1]):
        for key,distance in [('end',L/2),('joint',G/2)]:
            t=tile(key,j*N+i);a,b=grid(t)
            add(t,surface(i,d*distance,(a-.5)*K,(b-.5)*T,True))
for j,d in enumerate([-1,1]):
    t=tile('edge',j);a,b=grid(t)
    add(t,surface(j*(N-1),(a-.5)*L,d*K/2,(b-.5)*T,False,True))
# One closed, continuous band for each plinth. The run is 4 times the
# full side length. Periodic coordinates remove the join at the fourth corner.
def band(t,i,sock):
    a,b=grid(t)
    sh=(b.size,a.size)
    off=1.41*i+1.822
    length=4*S if sock else H-T-B
    w=(B+30) if sock else 4*A
    m=tau*a if sock else tau*b
    r=b*w if sock else a*length
    phi=np.sin(off+2*m)+.28*np.cos(off*2-3*m)
    per=1 if sock else 2
    fine=texnoise(sh,24,7,per)
    if sock:
        # Continuous flat-cut figure. The virtual core stays below the stock.
        across=b*w+39+7*np.sin(off)+4.2*np.sin(m*2+off+b*.8)
        depth=96+5.9*np.cos(2*m-.7*off)+1.23*np.sin(3*m+off*1.2)+.78*np.sin(5*m+off*.9)
        dist=np.hypot(across,depth)+.25*phi+.42*np.cos(3*m-2*off+b*4.12)
        dist+=.37*np.sin(6*m+off+b*5.1)+.26*np.cos(11*m+off+b*6.28)+.044*fine
        dist+=1.38*np.sin(dist/20+m+off)+.425*np.cos(dist/9+off+2*m)
        phase=dist/(3.29+.48*np.sin(off))+.276*np.sin(dist*.187+off)+.112*np.cos(dist*.52+off)
        phase+=.052*np.cos(.93*dist+1.8*off+np.sin(2*m))
        phase+=.032*np.sin(4*m+off+dist*.57)+.03*np.cos(13*m+off+dist*.26)
        phase+=.044*np.sin(1.02*dist+m*.22*np.sin(m)*0+off)
    else:
        p=4*b
        dy=np.where(p<=1,p-.5,np.where(p<=2,.5,np.where(p<=3,2.5-p,-.5)))*A
        dz=np.where(p<=1,-.5,np.where(p<=2,p-1.5,np.where(p<=3,.5,3.5-p)))*A
        dist=np.hypot(dy+71*np.cos(off)+1.7*np.cos(2.2*a+off),dz-167+6*np.sin(a*4+off))
        dist+=.41*np.sin(10*m+off)+.24*np.cos(17*m-4*off)+.33*np.sin(a*25+m)
        phase=dist/4.2+.22*np.sin(dist*.136+off)+.066*np.sin(.39*dist)
    phase+=.018*texnoise(sh,11,3,per)
    e=(.5+.5*np.cos(tau*phase))**4.85
    p=np.maximum(noise(sh,3.35,.47,per)+.14,0)**1.49
    v=3.92*texnoise(sh,248,26,per)+1.25*fine+1.7*noise(sh,1.3,.35,per)
    v+=5.3*np.sin(tau*phase-.6)-12.5*e-p*(2.65+7.5*e)+2.7*np.sin(dist*.363+off)
    v+=5.6*np.maximum(0,noise(sh,7,1.12,per)-1)
    if sock:
        v+=1.7*np.cos(24*m+b*2+off)*np.cos(8*m+b*5)+1.78*np.cos(.846*dist)
        v+=9.2*np.maximum(0,noise(sh,10,1.3,per)-1.4)
        v[:,-1]=v[:,0]
    else:
        v*=.82
        v[-1]=v[0]
    return tone(v,np.array([193,163,132])+(i-1.5)*1.3)
for i in range(4):
    for kind in ['shoe','upright']:
        t=tile(kind,i)
        add(t,band(t,i,kind=='shoe'))
for idx,key in enumerate(['rail','cross','trim','cap']):
    for j in range((2,2,1,4)[idx]):
        t=tile(key,j);a,b=grid(t)
        img=surface(6+j, j*444 if key=='cap' else (a-.5)*[2250,975,1380,0][idx], (a-.5)*161 if key=='cap' else (b-.5)*86, (b-.5)*170 if key=='cap' else 24, key=='cap')
        add(t,img)
assert coverage.all()
Image.fromarray(atlas).save(root/'oak.jpg',quality=92,optimize=True,subsampling=0)
print('atlas',atlas.shape,'bytes',(root/'oak.jpg').stat().st_size)
