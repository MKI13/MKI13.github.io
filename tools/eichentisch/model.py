"""Generate bevelled parts, physically oriented texture coordinates, a portable GLB and a Blender scene."""
from pathlib import Path
import math, json, bpy, bmesh, sys, os, numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from layout import N, K, tile, uv
from mathutils import Vector
D=Path(__file__).resolve().parent
P=json.loads((D/'params.json').read_text())
L,W,H,T,A,S,B,E,R,G=(P[k] for k in ('length','width','height','top','leg','foot','footheight','legEnd','legSide','seam'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.length_unit='MILLIMETERS'
mat=bpy.data.materials.new('Eiche | Naturhell')
mat.use_nodes=True
nodes=mat.node_tree.nodes
bs=nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.38
tex=nodes.new('ShaderNodeTexImage')
# Pack from a relative path so the file stays portable across workstations.
cwd = Path.cwd()
try:
    os.chdir(D)
    tex.image=bpy.data.images.load('oak.jpg')
    tex.image.pack()
    tex.image.filepath_raw='//oak.jpg'
finally:
    os.chdir(cwd)
for item in tex.image.packed_files:
    item.filepath='//oak.jpg'
tex.location=(-480,210)
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
body=[]
def plank_map(k,p,n,at):
    # All axes use the original saw cut in mm. Grain is continuous in the
    # centre, the joint and each exposed cross-section.
    dom=int(np.abs(n).argmax()); x,y,z=p
    u=.5+(at[0]+x)/L; v=.5+y/K; h=.5+z/T
    if dom==2:return uv(tile('top' if n[2]>0 else 'under',k),u,v)
    if dom==0:
        X=at[0]+x
        return uv(tile('end' if abs(X)>L*.25 else 'joint', k+N*int(X>0)),v,h)
    return uv(tile('edge',int(n[1]>0)),u,h)
def around(x,y):
    # Start on the front left corner and unroll in one direction.
    a=max(abs(x),abs(y),1.e-7)
    if abs(x)>abs(y):
        return (.375+.125*y/a) if x>0 else (.875-.125*y/a)
    return (.625-.125*x/a) if y>0 else (.125+.125*x/a)
def block(name,points,faces,loc):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(a*.001 for a in v) for v in points],[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    sc.collection.objects.link(ob)
    ob.location=[k*.001 for k in loc]
    ob.data.materials.append(mat)
    body.append(ob)
    return ob
def finish(ob):
    m=ob.modifiers.new('Flächennormalen','WEIGHTED_NORMAL')
    m.weight=75;m.keep_sharp=True
    return ob
def shoe(name,at,k):
    # One watertight solid, a single UV strip across all 4 faces, roundovers,
    # lower bevel, upper chamfer and the exposed lip under the leg.
    r=1.35
    levels=[(0,S/2-2.4),(.42,S/2-1.57),(1.57,S/2-.42),(2.4,S/2),
            (B-9.65,S/2),(B-8.95,S/2-.29),(B-.29,S/2-8.95),(B,S/2-9.65),(B,A/2-1.0)]
    coords=[]; faces=[]; mapfaces=[]
    n=28
    zt=0
    for j,(z,s) in enumerate(levels):
        loop=[]
        for i,(dx,dy) in enumerate([(1,-1),(1,1),(-1,1),(-1,-1)]):
            for h in range(7):
                a=(i-1)*math.pi*.5+h*math.pi/12
                loop.append((dx*(s-r)+r*math.cos(a),dy*(s-r)+r*math.sin(a),z))
        loop=loop[-3:]+loop[:-3]
        coords.extend(loop)
        if not j:
            # True arc length round the outside of the plinth, seam at corner 4.
            lengths=np.cumsum([0]+[math.dist(loop[q],loop[(q+1)%n]) for q in range(n)])
            lengths=lengths/lengths[-1]
        if j:
            z0,s0=levels[j-1]; prev=zt; zt+=math.hypot(s-s0,z-z0)
            for q in range(n):
                base=(j-1)*n;a=base+q;b=base+(q+1)%n
                faces.append((a,b,b+n,a+n))
                mapfaces.append([uv(tile('shoe',k),lengths[i],height/(B+30))
                                  for i,height in [(q,prev),(q+1,prev),(q+1,zt),(q,zt)]])
    faces+=[tuple(reversed(range(n))),tuple(range(len(coords)-n,len(coords)))]
    for face in faces[-2:]:
        mapfaces.append([uv(tile('cap',k),.5+coords[i][0]/S,.5+coords[i][1]/S) for i in face])
    ob=block(name,coords,faces,at);mesh=ob.data
    layer=mesh.uv_layers.new(name='Umlaufend')
    for f,fuv in zip(mesh.polygons,mapfaces):
        f.use_smooth=f.index<len(faces)-2
        for ii,p in zip(f.loop_indices,fuv):layer.data[ii].uv=p
    ob['Maserung']='Umlaufend in einem Stück über vier Ecken und Fase'
    return finish(ob)
def make(name,verts,faces,at,r,axis=0,mode='frame',seed=0):
    ob=block(name,verts,faces,at)
    mesh=ob.data
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    edges=list(bm.edges)
    if mode=='top':
        # Leave mating edges square. Round only the perimeter and the transverse joint.
        def exposed(e):
            y1,y2=[v.co.y*1000+at[1] for v in e.verts]
            return abs(y1-y2)>.1 or abs(abs(y1)-W/2)<.01
        edges=[e for e in edges if exposed(e)]
    if r:
        bmesh.ops.bevel(bm,geom=edges,offset=r*.001,segments=4,profile=.5,affect='EDGES',clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    mesh.update()
    layer=mesh.uv_layers.new(name='Faserverlauf')
    extent=np.ptp(np.array(verts),axis=0)
    for f in mesh.polygons:
        f.use_smooth=True
        normal=np.array(f.normal)
        major=int(np.abs(normal).argmax())
        if mode=='top' and major==1 and abs(float(f.center.y*1000)+at[1])<W/2-1:
            f.use_smooth=False
            for ii in f.loop_indices:mesh.edges[mesh.loops[ii].edge_index].use_edge_sharp=True
        points=[np.array(mesh.vertices[mesh.loops[ii].vertex_index].co)*1000 for ii in f.loop_indices]
        ts=[around(x,y) for x,y,z in points]
        if max(ts)-min(ts)>.5:
            ts=[1.0 if t<.1 else t for t in ts]
        for ii,p,parameter in zip(f.loop_indices,points,ts):
            if mode=='top':v=plank_map(seed,p,normal,at)
            elif major==axis:
                ca=(axis+1)%3;cb=(axis+2)%3
                v=uv(tile('cap',seed%4),.5+p[ca]/extent[ca],.5+p[cb]/extent[cb])
            elif mode=='post':
                v=uv(tile('upright',seed),.5+p[2]/extent[2],parameter)
            else:
                cross=next((k for k in range(3) if k!=major and k!=axis),1)
                if mode=='beam' and axis==0:
                    t=tile('rail',seed//3);s=.5+(at[0]+p[0])/L
                elif mode=='beam' and axis==1:
                    t=tile('cross',seed%2);s=.5+p[axis]/extent[axis]
                else:
                    t=tile('trim');s=.5+p[axis]/extent[axis]
                v=uv(t,s,.5+p[cross]/extent[cross])
            layer.data[ii].uv=v
    return finish(ob)
def rings(name,loops,at,r,axis=0,mode='frame',seed=0,lengthAxis=2):
    vs=[];fs=[]
    for i,(z,w,d) in enumerate(loops):
        for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            v=(a*w/2,b*d/2,z)
            vs.append(v if lengthAxis==2 else (v[0],v[2],v[1]))
        if i:
            for j in range(4):
                k=4*(i-1);m=(j+1)%4;fs.append((k+j,k+m,k+m+4,k+j+4))
    fs.append((3,2,1,0));fs.append(tuple(range(len(vs)-4,len(vs))))
    return make(name,vs,fs,at,r,axis,mode,seed)
def cube(name,dim,at,r,axis=0,mode='frame',seed=0):
    w,d,h=dim
    return rings(name,[(-h/2,w,d),(h/2,w,d)],at,r,axis,mode,seed)
z0=H-T
for j in range(2 if G else 1):
    w=(L-G)*.5 if G else L
    pos=(j-.5)*(w+G) if G else 0
    for k in range(N):
        y=-W/2+(k+.5)*K
        ob=cube(f'Tischplatte {j+1} · Balken {k+1:02}',(w,K,T),(pos,y,H-T/2),2.1,0,'top',k)
        ob['Balkenbreite_mm']=K
        ob['Faserverlauf']='Längs, Hirnholz am Balkenende'
X=L/2-E;Y=W/2-R-A/2
apron=min(82,T*1.1);apronH=min(82,T*1.12)
tenonWidth=min(94,A*.65)
edgeX=L/2-168
for ix,sx in enumerate([-1,1]):
    for iy,sy in enumerate([-1,1]):
        k=ix*2+iy;name=str(k+1)
        pos=(sx*X,sy*Y)
        shoe('Fußsockel '+name,(*pos,0),k)
        cube('Tischbein '+name,(A,A,z0-B),(*pos,(B+z0)/2),2.8,2,'post',k)
    # Across each end are the two transverse beams with faceted exposed ends.
    span=W/2-64
    ends=[(-span,tenonWidth*.13,apronH*.13),(-span+17,tenonWidth,apronH),(-span+25,tenonWidth,apronH),
          (span-25,tenonWidth,apronH),(span-17,tenonWidth,apronH),(span,tenonWidth*.13,apronH*.13)]
    rings('Querzarge mit Facetten '+str(ix+1),ends,(sx*edgeX,0,z0-9-apronH/2),1.5,1,'beam',6+ix,1)
    cube('Plattenauflage '+str(ix+1),(tenonWidth-12,2*(span-50),9),(sx*edgeX,0,z0-4.5),1.2,1,'frame',ix+2)
    # Continuous exterior face, separate lengths where the posts meet it.
    yy=sx*(Y-A*.16)
    pieces=[(-X+A/2,X-A/2),(X+A/2,edgeX-tenonWidth/2),(-edgeX+tenonWidth/2,-X-A/2)]
    for j,(start,end) in enumerate(pieces):
        if end>0 and end<=start:continue
        cube('Längszarge '+str(1+ix)+' · '+str(j+1),(end-start,apron,apronH),( .5*(end+start),yy,z0-9-apronH/2),1.55,0,'beam',ix*3+j)
    cube('Auflageleiste '+str(ix+1),(2*X-A,apron-15,9),(0,yy,z0-4.5),1.2,0,'frame',ix)
for ob in body:ob.select_set(True)
bpy.context.view_layer.objects.active=body[0]
sc['Grundlage']=P['basis']
sc['Hinweis']=P['foot_basis']+' '+P['width_basis']
sc['Anzahl Balken je Plattenhälfte']=N
for ob in body:
    bm=bmesh.new();bm.from_mesh(ob.data)
    assert all(e.is_manifold for e in bm.edges),ob.name
    assert bm.calc_volume(signed=True)>0,ob.name
    bm.free()
bpy.ops.wm.save_as_mainfile(filepath=str(D/'eiche.blend'),relative_remap=False)
bpy.ops.export_scene.gltf(filepath=str(D/'Eiche.glb'),export_format='GLB',use_selection=True,export_apply=True,export_texcoords=True,export_normals=True,export_tangents=False,export_materials='EXPORT',export_yup=True,export_image_format='AUTO',export_cameras=False,export_lights=False)
print('COMPLETE',len(body),'objects')
