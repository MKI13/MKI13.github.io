from pathlib import Path
import bpy,math,sys,os
from mathutils import Vector
D=Path(__file__).resolve().parent
model_file=D/'Eiche.glb'
if not model_file.exists() and D.name=='eichentisch':
    model_file=D.parents[1]/'assets/3d/eiche/eiche.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=str(model_file))
print('GLB re-imported:',len(sc.objects))
allpoints=[o.matrix_world @ Vector(v) for o in sc.objects if o.type=='MESH' for v in o.bound_box]
print('dimensions:',[round(max(p[i] for p in allpoints)-min(p[i] for p in allpoints),4) for i in range(3)])
sc.render.engine='CYCLES';sc.cycles.samples=int(os.getenv("SAMPLES",14));sc.cycles.max_bounces=5;sc.cycles.use_denoising=False
sc.render.resolution_x=int(os.getenv("WIDTH",1080));sc.render.resolution_y=int(os.getenv("HEIGHT",730));sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.71
sc.render.image_settings.file_format='PNG'
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.82,.9,1,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.44
def aim(o,p):
 o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,point,w,size,ratio,color,target=(0,0,.4)):
 d=bpy.data.lights.new(name,'AREA');d.shape='RECTANGLE';d.energy=w;d.color=color;d.size=size;d.size_y=size*ratio
 ob=bpy.data.objects.new(name,d);sc.collection.objects.link(ob);ob.location=point;aim(ob,target)
def ground():
 m=bpy.data.materials.new('Studio');m.use_nodes=True
 sh=m.node_tree.nodes.get('Principled BSDF');sh.inputs['Base Color'].default_value=(.675,.662,.627,1);sh.inputs['Roughness'].default_value=.9
 sh.inputs['Emission Color'].default_value=(1,.974,.91,1);sh.inputs['Emission Strength'].default_value=.28
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.00015));bpy.context.active_object.data.materials.append(m)
ground()
lamp('Fenster',(-3.3,-4.2,5.1),540,3.5,1,(1,.952,.858))
lamp('Oberlicht',(1.4,2.1,4.0),142,4.6,.6,(1,.942,.85))
lamp('Seite',(3.7,-.8,2.45),99,2,1.9,(.94,.97,1))
lamp('Kante',(-2.2,2.6,2.1),95,2.5,1.3,(1,.92,.79))
camera=bpy.data.cameras.new('Ansicht');camera.lens=float(os.getenv('LENS','65'));cam=bpy.data.objects.new('Ansicht',camera);sc.collection.objects.link(cam);sc.camera=cam
cam.location=tuple(map(float,os.getenv('POS','4.4,-5.3,3.04').split(',')))
aim(cam,tuple(map(float,os.getenv('TARGET','0,0,.421').split(','))))
sc.render.filepath=str(D/os.getenv("NAME",'probe.png'))
bpy.ops.render.render(write_still=True)
