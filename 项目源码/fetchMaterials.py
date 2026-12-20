# CC0 source files for the optional visual preset, kept on the project drive.
from pathlib import Path
import subprocess, concurrent.futures, hashlib
folder=Path(__file__).resolve().parents[1]/"参考资料"/"写实材质"
folder.mkdir(parents=True,exist_ok=True)
links={}
for key,fields in [('worn_asphalt',['diff','nor_gl','rough']),('grass_ground',['diff','nor_gl']),('concrete_wall_004',['diff','nor_gl']),('pine_bark',['diff']),('sparse_grass',['diff'])]:
 for field in fields:
  filename=f"{key}_{field}_1k.jpg"
  links[filename]=f"Textures/jpg/1k/{key}/{filename}"
for key in ('kloofendal_48d_partly_cloudy_puresky','qwantani_dusk_2_puresky'):
 name=f"{key}_2k.hdr"
 links[name]=f"HDRIs/hdr/2k/{name}"
def get(name):
 out=folder/name
 if not out.exists():
  dl=out.with_suffix(".part")
  url="https://dl.polyhaven.org/file/ph-assets/"+links[name]
  result=subprocess.run(["curl.exe","-fLsS","--max-time","240","--retry","1","-o",str(dl),url])
  if result.returncode: return name,'failed'
  if dl.stat().st_size<2048: return name,'invalid'
  dl.replace(out)
 return name,out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest()[:12]
if __name__=="__main__":
 with concurrent.futures.ThreadPoolExecutor(4) as pool:
  for res in pool.map(get, links):print(res,flush=True)

