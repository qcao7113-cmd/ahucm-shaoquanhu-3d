"""Rectify the motto stone in the university's south gate photo.
Keep the actual brush strokes, reconstruct striations and bake the bevel."""
import numpy as np, base64,io
from scipy.ndimage import gaussian_filter,map_coordinates,zoom,distance_transform_edt
from PIL import Image,ImageFilter
from pathlib import Path
here=Path(__file__).resolve().parent
photo=np.asarray(Image.open(here.parent/'参考资料/gateRef.jpg').convert('RGB'),float)
rng=np.random.default_rng(5228)
h,w=288,2048
v,u=np.mgrid[0:h,0:w]
a=u/(w-1);b=v/(h-1)
x=315+609*a+(-31+65*a)*b
y=285+4*a+86*b
# Replace the thin fringe of foliage at the photograph's lower edge.
y=np.where((y>366.3)&(x>414),288+(y-366.3),y)
rgb=np.stack([map_coordinates(z,[y,x],order=3) for z in photo.transpose(2,0,1)],axis=2)
def grain(sx,sy):
 t=rng.standard_normal((int(h/sy)+2,int(w/sx)+2))
 return zoom(t,(sy,sx))[:h,:w]
luma=rgb.mean(axis=2)
mask=np.clip((rgb[:,:,2]-rgb[:,:,0]-13)/23,0,1)*np.clip((147-luma)/62,0,1)
mask=gaussian_filter(mask,1.1)
mask=np.clip((mask-.22)*1.82,0,1)
inset=gaussian_filter(mask,1.36)
delta=np.gradient(inset)
shade=(delta[0]+delta[1]*.5)
detail=grain(16,18)*7+grain(3,5)*8+grain(9,61)*5+grain(1,1)*6
rgb=rgb*.73+np.array([174,164,148])*.27+detail[:,:,None]
rgb=rgb*(1-inset[:,:,None])+np.array([12,21,85])*inset[:,:,None]
rgb+=shade[:,:,None]*215
fine=Image.fromarray(np.uint8(np.clip(rgb,0,255))).filter(ImageFilter.UnsharpMask(2,64,4))
height=np.clip(.53+(luma-139)*.0014+detail*.0045-inset*.39,.02,.96)
out=[]
for name,z in [('rock',fine),('grain',Image.fromarray(np.uint8(height*255)))]:
 buf=io.BytesIO();z.save(buf,'WEBP',quality=84)
 out.append('const gate_'+name+'="data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()+'"')
(here/'stone.js').write_text('\n'.join(out),encoding='UTF-8')
fine.resize((1100,150)).save(here/'.work/inscription.jpg',quality=94)
