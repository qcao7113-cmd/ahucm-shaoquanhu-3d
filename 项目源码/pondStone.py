"""Sample the brushwork on the photographed stone. There are no people in this crop."""
import base64, io
from PIL import Image, ImageFilter
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
here=Path(__file__).resolve().parent
src=Image.open(here.parent/'参考资料/实景考据/实景-5-2.jpg').convert('RGB')
a=np.asarray(src.crop((750,78,1003,795)),float)
r,g,b=a.transpose(2,0,1)
mask=np.clip((r-(g*.65+b*.35)-43)/36,0,1)*np.clip((151-g)/53,0,1)
mask=gaussian_filter(mask,.64)
mask[600:,:196]=0
mask[:258,203:]=0
rgba=np.dstack([156+mask*38,32-mask*14,22-mask*9,np.clip(mask*336,0,255)])
pic=Image.fromarray(rgba.astype('uint8'))
buf=io.BytesIO()
pic.save(buf,format='PNG',optimize=True)
(here/'pondInk.js').write_text("const pondInk='data:image/png;base64,"+base64.b64encode(buf.getvalue()).decode()+"'\n",encoding='utf-8')
pic.save(here/'.work/一鉴塘.png')
