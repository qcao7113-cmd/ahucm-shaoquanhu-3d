"""Pack reusable offline surface maps and tone-mapped sky domes."""
from pathlib import Path
from PIL import Image, ImageEnhance
import numpy as np
import base64, io, json
from fetchMaterials import folder

def read_hdr(path):
    with path.open("rb") as f:
        while f.readline().strip(): pass
        _,h,_,w=f.readline().split()
        w,h=int(w),int(h)
        pixels=np.empty((h,w,4),dtype=np.uint8)
        for row in range(h):
            head=f.read(4)
            assert head[:2]==b'\x02\x02' and int.from_bytes(head[2:],"big")==w
            for channel in range(4):
                idx=0
                while idx<w:
                    run=f.read(1)[0]
                    if run>128:
                        n=run-128
                        pixels[row,idx:idx+n,channel]=f.read(1)[0]
                    else:
                        n=run
                        pixels[row,idx:idx+n,channel]=np.frombuffer(f.read(n),dtype=np.uint8)
                    assert n>0
                    idx+=n
    a=pixels.astype(np.float32)
    return np.ldexp(a[:,:,:3],a[:,:,3].astype(np.int32)[:,:,None]-136)

def sky(name, brightness):
    pixels=read_hdr(next(folder.glob(name+"*.hdr")))
    pixels*=brightness/np.percentile(pixels[:480].mean(axis=2),56)
    value=pixels.mean(axis=2)[:,:,None]
    gray=value/(1+value)
    col=pixels/(1+pixels)
    col=gray*.33+col*.67
    return Image.fromarray(np.clip(col**.4545*255,0,255).astype(np.uint8))

data={}
def pack(key,img,sz,quality):
    img=img.convert("RGB").resize(sz,Image.Resampling.LANCZOS)
    raw=io.BytesIO()
    img.save(raw,"WEBP",quality=quality,method=5)
    data[key]="data:image/webp;base64,"+base64.b64encode(raw.getvalue()).decode()
    print(key,raw.tell())
    return img
sheet=Image.new("RGB",(896,704))
for j,(key,source) in enumerate([('road','worn_asphalt'),('grass','grass_ground'),('wall','concrete_wall_004'),('bark','pine_bark'),('field','sparse_grass')]):
    albedo=Image.open(folder/(source+"_diff_1k.jpg"))
    size=[1024,1024,768,512,768][j]
    pack(key,albedo,(size,size),[81,78,80,72,75][j])
    sheet.paste(albedo.resize((178,178)),(j*179,0))
    print(np.round(np.array(albedo).mean(axis=(0,1))))
    if j<3:
        n=Image.open(folder/(source+"_nor_gl_1k.jpg"))
        if j==0:
            rough=Image.open(folder/(source+"_rough_1k.jpg")).convert("L")
            n=Image.merge("RGB",(n.getchannel(0),n.getchannel(1),rough))
        pack(key+"N",n,(512,512),79)
for j,(key,source,b) in enumerate([("clouds","kloofendal",.84),("sunset","qwantani",.6)]):
    img=sky(source,b)
    pack(key,img,(2048,1024),89)
    sheet.paste(img.crop((0,0,2048,596)).resize((896,260)),(0,180+262*j))
sheet.save(folder/"材质索引.jpg",quality=93)
Path(__file__).with_name("surfaces.js").write_text("// Locally packed CC0 textures and skies. See packSurfaces.py\nconst campusSurfaces="+json.dumps(data,ensure_ascii=True)+"\n",encoding="utf8")

