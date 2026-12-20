"""Build a self-contained editable Blender project from the actual campus export."""
from pathlib import Path
import sys, math, json, struct, os
src=Path(__file__).resolve().parent
root=src.parent
scratch=src/'.work'/'build-temp'
scratch.mkdir(parents=True,exist_ok=True)
for k in ['TMP','TEMP','TMPDIR']:os.environ[k]=str(scratch)
sys.path.insert(0,str(src/'.work/blender'))
import bpy
from mathutils import Vector
glb=root/'少荃湖校区.glb'
output=root/'少荃湖校区.blend'
with glb.open('rb') as h:
 h.seek(12);n,typ=struct.unpack('<II',h.read(8))
 doc=json.loads(h.read(n))
expected=sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives'])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.temporary_directory=str(scratch)
bpy.ops.import_scene.gltf(filepath=str(glb),import_pack_images=True)
scene=bpy.context.scene
scene.name='少荃湖校区 · 建筑与景观'
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.preview_samples=12
scene.cycles.use_denoising=True
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//实机预览/Blender-校园'
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=.04
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=.5
scene['空间说明']='建模比例近似。北向为 +Y，东向为 +X。1 个模型单位显示为 0.5 米。'
scene['来源']='教学区、食堂、公寓和景观由网页同源 GLB 导入，非测绘图。游戏动态场景由浏览器生成。'
scene['GLB三角面数']=expected
collections={}
def layer(name):
 if name not in collections:
  c=bpy.data.collections.new(name)
  scene.collection.children.link(c)
  c.color_tag='COLOR_%02d'%(1+len(collections)%8)
  collections[name]=c
 return collections[name]
def category(name):
 if '宿舍' in name:return '06　学生公寓'
 if name in ['北食堂','南食堂','校医院','大学生活动中心']:return '05　生活服务'
 if name in ['街景与校园生活','地形沙盘','行道树与绿篱']:return '08　道路 · 绿化 · 人物'
 if name in ['北区球场','东侧田径场','篮球场']:return '07　运动场地'
 if name in ['药学院','人文与国际教育交流学院']:return '02　惟新楼'
 if name in ['护理学院','医药经济管理学院','马克思主义学院','医药信息工程学院']:return '03　惟是楼'
 if name in ['中西医结合学院','中医学院','针灸推拿学院','体育健康学院','研究生院']:return '04　至精楼一带'
 if '公共教学楼' in name or name=='人体科学馆':return '01　至诚楼一带'
 if name in ['南门','西门','东门','图书馆','华佗像']:return '00　校园地标'
 return '09　园林与水景'
for o in list(scene.objects):
 if o.type!='MESH':continue
 target=layer(category(o.name))
 for old in list(o.users_collection):old.objects.unlink(o)
 target.objects.link(o)
 o['分区']=target.name
 # The source meshes use a common world origin. Make each landmark pivot
 # independently for modelling, while retaining the same world positions.
 center=sum((Vector(v) for v in o.bound_box),Vector())/8
 o.data.transform(__import__('mathutils').Matrix.Translation(-center))
 o.location+=o.matrix_world.to_3x3()@center
for c in list(bpy.data.collections):
 if not len(c.objects) and not len(c.children):bpy.data.collections.remove(c)
bpy.ops.object.select_all(action='DESELECT')
def world(p):return Vector((p[0],-p[2],p[1]))
rig=layer('10　机位与日光')
def camera(label,position,look,fov):
 data=bpy.data.cameras.new(label)
 obj=bpy.data.objects.new(label,data);rig.objects.link(obj)
 obj.location=world(position)
 obj.rotation_euler=(world(look)-obj.location).to_track_quat('-Z','Y').to_euler()
 data.clip_start=.17;data.clip_end=6000
 data.sensor_fit='VERTICAL';data.angle_y=math.radians(fov)
 data.passepartout_alpha=.86
 obj.hide_select=True
 return obj
views=[
 ('全校鸟瞰',(-137,633,784),(33,2,55),53),
 ('南门与校训石',(5,23,460),(0,14,369),48),
 ('图书馆南立面',(0,17,183),(0,27,48),48),
 ('至精楼与教学庭院',(72,64,21),(176,10,102),40),
 ('南食堂',(234,44,170),(281,10,101),55),
 ('北食堂',(87,33,-151),(141,10,-210),51),
 ('南区公寓',(240,68,290),(365,22,136),51),
 ('北区公寓',(-9,90,-91),(-123,19,-251),55),
 ('惟是楼',(145,16,-80),(163,14,-129),57),
 ('惟新楼',(-92,74,-14),(-204,13,-95),56),
 ('至诚楼',(-48,123,189),(-203,6,114),54),
 ('华佗像',(-8,9.7,252),(0,11.8,222),45),
 ('一鉴塘',(93,5.92,90),(99,4.13,74),44),
 ('双檐亭',(96,13,47),(136,8,13),48),
 ('药园',(-43,48,-86),(0,4,-130),60),
 ('田径场',(422,107,-119),(294,6,-194),52)
]
for i,(name,pos,look,fov) in enumerate(views):
 obj=camera(f'{i+1:02} · {name}',pos,look,fov)
 mark=scene.timeline_markers.new(name,frame=i*60+1)
 mark.camera=obj
 if not i:scene.camera=obj
scene.frame_end=60*len(views)
scene.frame_set(1)
sun_data=bpy.data.lights.new('日光','SUN')
sun=bpy.data.objects.new('午后日光',sun_data);rig.objects.link(sun)
sun.location=world((-390,625,320))
sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
sun_data.energy=3.24
sun_data.color=(1,.91,.8)
sun_data.angle=math.radians(3.25)
worlddata=bpy.data.worlds.new('柔和天光');scene.world=worlddata
worlddata.use_nodes=True
bg=worlddata.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.64,.788,1,1)
bg.inputs[1].default_value=.84
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type!='VIEW_3D':continue
  space=area.spaces.active
  space.clip_start=.16;space.clip_end=6500
  space.overlay.show_overlays=False
  space.shading.type='MATERIAL'
  rv=space.region_3d
  rv.view_perspective='CAMERA';rv.view_location=(38,-10,9)
  rv.view_distance=1010;rv.view_rotation=scene.camera.rotation_euler.to_quaternion()
  rv.view_camera_zoom=0
bpy.data.texts.new('使用说明').write(
 '少荃湖校区｜中文分区模型\n选中集合可单独查看楼群。小键盘 0 进入摄影机视图。每 60 帧切换一个机位。\n'
 '所有贴图保存在此工程内，使用材质预览或渲染模式查看顶点色和贴图。\n'
 '空间比例是游戏近似值，详见参考资料/建模依据.md。\n\n'+
 '\n'.join(str(i*60+1)+'　'+v[0] for i,v in enumerate(views)))
for img in bpy.data.images:
 if img.source=='FILE' and img.has_data and not img.packed_file:img.pack()
bpy.ops.file.pack_all()
def check():
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 cameras=[o for o in bpy.context.scene.objects if o.type=='CAMERA']
 pictures=[v for v in bpy.data.images if v.type=='IMAGE' and v.source=='FILE']
 missing=[v.name for v in pictures if not v.packed_file]
 count=sum(len(o.data.loop_triangles) for o in meshes)
 print('VERIFY',len(meshes),len(cameras),count,len(pictures),'missing',missing[:6],flush=True)
 assert count==expected and len(meshes)==len(doc['nodes'])
 assert len(cameras)==len(views)
 assert not missing and len(pictures)==len(doc['images'])
 assert all(all(math.isfinite(v) for v in o.location) for o in meshes)
 assert all(o.material_slots for o in meshes)
check()
bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(output))
check()
print('REOPENED',output,output.stat().st_size,flush=True)

