"""Generate an original bronze study in Blender and pack its mesh for offline Three.js."""
from pathlib import Path
import os,sys,math,base64,array
from math import sin,cos,pi,sqrt
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src/'.work/blender'))
import bpy
from mathutils import Vector,Quaternion
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
mats={}
layers=[]
colours=[0x415957,0x294040,0x657b6d,0x526960,0x657366,0x243939,0x718273]
names=['青铜','氧化暗面','磨亮边缘','铜绿','药葫芦','头发与胡须','药叶']
for i,c in enumerate(colours):
 m=bpy.data.materials.new(names[i]);m.use_nodes=True
 cl=tuple((((c>>a)&255)/255.)**2.2 for a in (16,8,0))+(1.,)
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=cl
 bs.inputs['Metallic'].default_value=.58
 bs.inputs['Roughness'].default_value=.42
 m.diffuse_color=cl;mats[i]=m
def mesh(name,pts,faces,mat,sub=0):
 data=bpy.data.meshes.new(name)
 data.from_pydata([(x,-z,y) for x,y,z in pts],[],faces)
 data.validate();data.update()
 ob=bpy.data.objects.new(name,data)
 scene.collection.objects.link(ob)
 ob.data.materials.append(mats[mat])
 for poly in data.polygons:poly.use_smooth=True
 if sub:
  md=ob.modifiers.new('柔化衣纹','SUBSURF')
  md.levels=md.render_levels=sub
 layers.append((ob,mat))
 return ob
def loft(name,rows,c=0,n=24,sub=1,wave=0):
 # bottom to top. Each row is y,x,z,rx,rz.
 pts=[];ff=[]
 for i,(y,x,z,rx,rz) in enumerate(rows):
  t=i/(len(rows)-1)
  for j in range(n):
   a=j*2*pi/n;dr=1+wave*(.9*sin(a*9+t*4.4)+.44*sin(a*14-t*6)+.31*sin(a*19+t*3))*(1.2-.96*t)
   pts.append((x+dr*rx*sin(a),y+wave*.94*sin(7*a+4*t)*(1-t)**2,z+dr*rz*cos(a)))
   if i:
    b=i*n+j;e=i*n+(j+1)%n;ff.append((b-n,e-n,e,b))
 ff.append(tuple(reversed(range(n))))
 ff.append(tuple(range(len(pts)-n,len(pts))))
 return mesh(name,pts,ff,c,sub)
def ell(name,xyz,r,c=0,n=12,steps=7,tilt=0):
 x,y,z=xyz;u,h,v=r
 rows=[]
 for i in range(steps+1):
  a=(i/steps-.5)*3.12
  rows.append((y+h*sin(a),x+tilt*sin(a),z,u*cos(a),v*cos(a)))
 return loft(name,rows,c,n,0)
def stroke(name,points,r=.07,c=2,n=7,s=0):
 pts=[];ff=[]
 path=[Vector(a) for a in points]
 for i,p in enumerate(path):
  tangent=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
  if not i:up=Vector((0,0,1)) if abs(tangent.z)<.92 else Vector((1,0,0))
  side=tangent.cross(up).normalized()
  up=side.cross(tangent).normalized()
  radius=r if isinstance(r,(float,int)) else r[i]
  for j in range(n):
   a=j*2*pi/n
   pts.append(tuple(p+(up*cos(a)+side*sin(a))*radius))
   if i:
    b=i*n+j;e=i*n+(j+1)%n;ff.append((b-n,e-n,e,b))
 ff.extend([tuple(reversed(range(n))),tuple(range(len(pts)-n,len(pts)))])
 return mesh(name,pts,ff,c,s)
# Long robe and shoes. Local ground is the top of the pedestal.
for k in (-1,1):
 ell('布履',(1.12*k,.32,.44-.21*k),(.66,.41,1.13),1)
loft('长袍下摆',[(.24,.14,-.18,2.39,1.62),(.47,.18,-.18,2.91,1.85),(.75,.22,-.13,2.84,1.82),(1.47,.24,-.08,2.42,1.55),(2.83,.13,-.08,1.99,1.33),(4.65,.02,-.03,1.71,1.13),(6.4,0,0,1.57,1.09),(7.91,0,.03,1.46,1.06),(8.67,-.09,.04,1.56,1.12),(9.22,-.11,.02,1.41,1.09)],0,64,1,.086)
loft('宽衣交领',[(8.4,-.08,0,1.45,1.11),(8.71,-.08,0,1.38,1.05),(9.39,-.05,.02,1.52,1.19),(10.27,-.01,.03,1.96,1.29),(11.03,.02,.02,2.12,1.15),(11.55,.12,-.02,1.63,.94),(11.87,.06,-.01,.92,.73),(12.13,-.14,.05,.69,.62)],3,32,1,.041)
loft('腰带',[(8.33,0,0,1.56,1.14),(8.45,0,0,1.66,1.19),(8.74,0,0,1.68,1.16),(8.95,0,0,1.53,1.12)],1,24)
stroke('右衽',[(.98,11.74,.56),(.52,11.27,1.08),(-.18,10.59,1.32),(-.77,9.66,1.21),(-1.07,8.72,.84)],[.21,.17,.18,.15,.06],2,8,1)
stroke('襟边',[(-.97,11.62,.62),(-.69,11.24,.98),(-.31,10.6,1.2),(-.24,10.39,1.26)],.116,2)
for i in range(5):
 k=i*.084
 stroke('衣襟褶皱',[(1.86-i*.07,10.88-i*.24,.6),(1.43-i*.16,10.27-i*.29,1.04),(.66-i*.27,9.63-i*.17,1.24),(-.46-i*.19,8.83,1.11)],[.04,.084,.071,.024],0,6,1)
for i in range(4):
 stroke('飘带衣褶',[(.39+.075*i,8.68,1.12),(-.09+i*.185,7.58,1.22),(.19+i*.32,5.31,1.04),(.58+i*.33,3.89,1.02),(1.31+i*.21,2.04,.91),(1.84+i*.21,.73,1.2)],[.05,.149,.118,.193,.136,.036],i%3,7,1)
for i in (0,1):
 stroke('绦结',[(.17,8.7,1.12),(.53+i*.57,8.05,1.43),(.72+i*.43,7.24,1.46),(.63+i*.52,6.31,1.45)],[.23,.21,.165,.109],2,7,1)
 ell('流苏',(.63+i*.52,6.11,1.45),(.19,.29,.166),1)
# The hands break the silhouette. Interior creases follow the sleeve edges.
for k in [-1,1]:
 loc=3.26 if k==-1 else 2.34
 y=10.12 if k==-1 else 9.34
 z=1.85 if k==-1 else 2.03
 loft('拢袖' if k==1 else '展袖',[(6.16,loc*k,.59,.27,.57),(6.29,(loc-.26)*k,.68,.79,1.23),(6.83,(loc-.54)*k,.61,1.07,1.35),(8.12,(loc-.59)*k,.7,1.11,1.44),(y-.27,(loc-.56)*k,.76,1.06,1.39),(y+.11,(loc-.9)*k,.63,.9,1.07),(10.52,1.78*k,.11,.82,.93),(11.24,1.48*k,-.04,.69,.74),(11.53,1.3*k,-.03,.36,.54)],0,24,1,.063)
 for i in range(3):
  stroke('垂袖衣纹',[(k*(loc-.23*i),y,1.76),(k*(loc+.26-.31*i),y-1.02,2.08),(k*(loc+.14-.4*i),7.34,1.87),(k*(loc-.31*i),6.61+i*.19,1.53)],[.07,.135,.154,.042],3,7,1)
 stroke('手腕',[(k*(loc-.18),y-.42,1.32),(k*loc,y+.17,2.16),(k*(loc+.11),y+.48,2.25)],[.42,.32,.24],0,10)
ell('托药手掌',(2.18,9.83,2.28),(.59,.25,.49),3)
for i in range(4):
 x=1.85+.208*i
 stroke('手指',[(x,9.75,2.41),(x-.09,9.91,2.73),(x-.12,10.09+sin(i)*.14,2.79),(x-.11,10.3+sin(i)*.1,2.65)],[.121,.108,.09,.073],3)
ell('药葫芦下腹',(1.98,10.44,2.32),(.594,.631,.567),4,20,12)
ell('药葫芦上腹',(1.95,11.21,2.29),(.391,.426,.386),4,16,9)
stroke('葫芦塞',[(1.96,11.47,2.29),(1.9,11.81,2.26)],[.108,.141],1)
ell('拈药手掌',(-3.41,10.73,2.31),(.36,.412,.277),0)
for i in range(4):
 x=-3.51+.142*i
 stroke('指尖',[(x-.13,10.63,2.27),(x-.17,10.86,2.52),(x-.03,11.09-.05*i,2.52),(x+.13,11.14-.05*i,2.42)],[.11,.113,.09,.061],3)
stroke('叶柄',[(-3.41,10.84,2.45),(-3.07,11.36,2.26),(-2.69,11.98,2.06)],.044,2)
ell('药叶',(-2.997,11.53,2.174),(.179,.654,.114),6,10,9,.424)
# Face, topknot, eyebrows, nose and separated locks of the beard.
ell('颈',(-.11,11.87,.18),(.58,.85,.62),0)
ell('发髻',(-.09,13.67,-.09),(.37,.35,.41),5)
ell('束发',(-.06,13.41,-.18),(.56,.219,.54),0)
ell('后发',(.13,12.53,-.62),(.61,1.33,.56),5,18,12,-.22)
ell('额头',(-.21,12.78,.23),(.795,.941,.77),3,24,16)
ell('面颊',(-.25,12.49,.56),(.682,.77,.591),0,18,14)
ell('颧骨',(-.29,12.43,.81),(.619,.434,.35),3,16,10)
ell('鼻梁',(-.41,12.58,1.155),(.157,.351,.19),2,12,8,.07)
ell('鼻尖',(-.483,12.373,1.23),(.187,.129,.168),0)
for k in [-1,1]:
 x=-.32+k*.29
 ell('耳廓',(-.16+k*.733,12.53,.265),(.154,.287,.183),0)
 ell('眼窝',(x,12.684,1.091),(.19,.096,.071),1)
 stroke('眉骨',[(x-.225*k,12.753,1.173),(x,12.871,1.127),(x+.214*k,12.814,1.008)],[.046,.081,.031],2)
 stroke('须髯',[(-.44,12.215,1.21),(-.32+.28*k,12.179,1.204),(-.28+.44*k,11.91,1.159)],[.094,.11,.049],5)
 for j in range(3):
  stroke('发丝',[(-.22+.2*k,13.59,.06),(-.24+(.49+j*.067)*k,13.33,.22+j*.14),(-.13+.69*k,12.75,.07+j*.18),(-.08+.57*k,12.04,-.31)],[.103,.132,.141,.031],5,7,1)
for j in range(-3,4):
 stroke('长须',[(-.31+j*.125,11.99,.988),(-.34+j*.14,11.73,1.174),(-.43+j*.084,11.29,1.327),(-.62+j*.106,10.85+.14*abs(j),1.339)],[.158,.127,.1,.032],1 if j%2 else 5,7,1)
# Evaluate once and quantize coordinates. Faces are indexed within each material.
scene.unit_settings.system='NONE'
for space in bpy.context.screen.areas:
 if space.type=='VIEW_3D':
  s=space.spaces.active;s.region_3d.view_location=(0,0,7);s.region_3d.view_distance=20
  s.region_3d.view_rotation=Quaternion((.72,.67,.12,.13)).normalized();s.shading.color_type='MATERIAL'
  s.shading.show_cavity=True;s.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(src/'华佗像·雕塑原件.blend'),compress=True)
dg=bpy.context.evaluated_depsgraph_get()
groups=[]
for num,col in enumerate(colours):
 vertices=array.array('h');indices=array.array('H')
 for ob,mat in layers:
  if mat!=num:continue
  evaluated=ob.evaluated_get(dg);g=evaluated.to_mesh();g.calc_loop_triangles();offset=len(vertices)//3
  for v in g.vertices:
   x,y,z=v.co
   vertices.extend(round(a*2000) for a in (x,z,-y))
  for tri in g.loop_triangles:indices.extend(offset+i for i in tri.vertices)
  evaluated.to_mesh_clear()
 def b64(a):return "'"+base64.b64encode(a.tobytes()).decode()+"'"
 groups.append(f'[{col},{b64(vertices)},{b64(indices)}]')
 print(num,len(vertices)//3,len(indices)//3)
(src/'physician.js').write_text('''// Blender mesh from physician.py. Local +Z looks towards the south gate.
function bronzePhysician(){
 const parts=[\n'''+',\n'.join(groups)+''']
 const data=s=>Uint8Array.from(atob(s),a=>a.charCodeAt(0)).buffer
 for(const [colour,p,q] of parts){
  const g=new T.BufferGeometry()
  const points=Float32Array.from(new Int16Array(data(p)),v=>v/2000)
  g.setAttribute('position',new T.BufferAttribute(points,3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(data(q)),1))
  g.computeVertexNormals()
  draw(g,colour,0,7.72,222,1,1,1,-.125)
 }
}
''',encoding='utf8')

