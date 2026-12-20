// Offline glTF 2.0 binary writer for this model's static, indexed triangle meshes.
async function makeGLB(){
  await Promise.all([emblemReady,inscriptionReady,pondReady])
  const gltf={asset:{version:'2.0',generator:'Shaoquan Campus Studio'},scene:0,scenes:[{name:'少荃湖校区',nodes:[]}],nodes:[],meshes:[],materials:[],textures:[],images:[],bufferViews:[],accessors:[],buffers:[]}
  const bins=[],mats=new Map()
  let bytes=0
  function buffer(u,target){
    let id=gltf.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:u.byteLength,target})-1
    bins.push(u);bytes+=u.byteLength
    if(bytes%4){let count=4-bytes%4;bins.push(new Uint8Array(count));bytes+=count}
    return id
  }
  function accessor(a,name,bbox){
    let data=a.array
    if(name==='uv'){
      data=data.slice()
      for(let i=1;i<data.length;i+=2)data[i]=1-data[i]
    }
    let meta={bufferView:buffer(data,name==='index'?34963:34962),componentType:data instanceof Float32Array?5126:data instanceof Uint16Array?5123:5125,count:a.count,type:['','SCALAR','VEC2','VEC3'][a.itemSize]}
    if(name==='position'){meta.min=bbox.min.toArray();meta.max=bbox.max.toArray()}
    return gltf.accessors.push(meta)-1
  }
  async function matId(mat){
    if(mats.has(mat))return mats.get(mat)
    const pbr={metallicFactor:0,roughnessFactor:mat.roughness}
    const def={pbrMetallicRoughness:pbr}
    if(mat.map){
       let blob=await new Promise(res=>mat.map.image.toBlob(res,'image/png'))
       let data=new Uint8Array(await blob.arrayBuffer())
       let img=gltf.images.push({bufferView:buffer(data),mimeType:'image/png'})-1
       pbr.baseColorTexture={index:gltf.textures.push({source:img})-1}
    }
    if(mat.alphaTest){def.alphaMode='MASK';def.alphaCutoff=mat.alphaTest}
    if(mat.side===T.DoubleSide)def.doubleSided=true
    let id=gltf.materials.push(def)-1;mats.set(mat,id);return id
  }
  for(let p of parts){
    if(!p.children.length)continue
    const primitives=[]
    for(let m of p.children){
      let g=m.geometry,attrs={}
      for(let [name,a] of Object.entries(g.attributes)){
        let label={position:'POSITION',normal:'NORMAL',color:'COLOR_0',uv:'TEXCOORD_0'}[name]
        attrs[label]=accessor(a,name,g.boundingBox)
      }
      primitives.push({attributes:attrs,indices:accessor(g.index,'index'),material:await matId(m.material)})
    }
    let mesh=gltf.meshes.push({name:p.name,primitives})-1
    gltf.scenes[0].nodes.push(gltf.nodes.push({name:p.name,mesh})-1)
  }
  gltf.buffers.push({byteLength:bytes})
  let j=new TextEncoder().encode(JSON.stringify(gltf))
  let pad=new Uint8Array((4-j.length%4)%4).fill(32),length=j.length+pad.length
  const head=new Uint32Array([0x46546c67,2,28+length+bytes,length,0x4e4f534a])
  let file=new Blob([head,j,pad,new Uint32Array([bytes,0x004e4942]),...bins],{type:'model/gltf-binary'})
  return new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})
}
