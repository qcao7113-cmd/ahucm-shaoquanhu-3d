// Map the existing world-space surfaces to wet pavement, weathered concrete,
// sills and glass. The original material and its crater / tree hooks are kept.
function makeSurface(source,role,uniforms){
 const result=source.clone()
 const floor=role==='land',gear=role==='kit'
 const key=source.customProgramCacheKey()
 result.customProgramCacheKey=()=>key+'-weathered-'+role
 result.onBeforeCompile=function(shader,context){
  source.onBeforeCompile.call(this,shader,context)
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='varying vec3 rWorld; varying vec3 rNormal;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 rPosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    rPosition=instanceMatrix*rPosition;
   #endif
   rWorld=(modelMatrix*rPosition).xyz;
   rNormal=inverseTransformDirection(transformedNormal,viewMatrix);
  `)
  shader.fragmentShader=`
   uniform sampler2D rRoad,rRoadN,rGrass,rGrassN,rField,rWall,rWallN,rSky;
   uniform float rTime,rDusk,rTorch;
   varying vec3 rWorld,rNormal;
   float randomCell(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    p3+=dot(p3,p3.yzx+19.19);
    return fract((p3.x+p3.y)*p3.z);
   }
   float blobs(vec2 uv){
    vec2 cell=floor(uv),g=fract(uv);
    g=g*g*(3.-2.*g);
    return mix(mix(randomCell(cell),randomCell(cell+vec2(1.,0.)),g.x),
     mix(randomCell(cell+vec2(0.,1.)),randomCell(cell+vec2(1.)),g.x),g.y);
   }
   vec3 skyLight(vec3 d){
    vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
    vec3 c=texture2D(rSky,uv).rgb;
    return c*mix(vec3(.76,.88,.94),vec3(.33,.33,.42),rDusk);
   }
  `+shader.fragmentShader
  const landscape=`
   vec2 g=rWorld.xz;
   vec3 src=diffuseColor.rgb;
   float rangeToEye=distance(rWorld,cameraPosition);
   float lawnMask=smoothstep(.02,.105,src.g-src.r)*smoothstep(.01,.14,src.g-src.b);
   float lake=smoothstep(.059,.155,src.b-src.r)*smoothstep(.053,.14,src.g-src.r);
   lake*=max(1.-step(1.,length((g-vec2(548.,16.))/vec2(66.,229.))),1.-step(1.,length((g-vec2(108.,37.))/vec2(34.,39.))));
   float roadMask=1.-smoothstep(.034,.078,max(abs(src.r-src.b),abs(src.g-src.b)));
   roadMask=max(roadMask,smoothstep(.19,.3,src.b)*smoothstep(.09,.15,src.r)*(1.-smoothstep(.12,.2,src.b-src.r))*(1.-smoothstep(.005,.05,src.r-src.b)));
   roadMask*=1.-max(lake,lawnMask);
   vec2 uvA=g*.0613;
   vec3 pavement=texture2D(rRoad,uvA).rgb;
   vec3 roadN=texture2D(rRoadN,uvA).rgb;
   vec2 grassUV=g*.079;
   vec3 lawnAlbedo=texture2D(rGrass,grassUV).rgb;
   vec3 patchAlbedo=texture2D(rField,g*.052).rgb;
   float patchwork=smoothstep(.19,.82,blobs(g*.062));
   float cloudShade=blobs(g*.032)*.38+blobs(g*.0032)*.28+.54;
   float aggregate=dot(pavement,vec3(.26,.55,.19));
   vec3 asphalt=(vec3(.024,.028,.031)+aggregate*vec3(1.15,1.24,1.32))*clamp((src.g+.06)*2.18,.65,1.15);
   vec3 grassBase=mix(lawnAlbedo*vec3(.46,.92,.69),patchAlbedo*vec3(.66,1.42,1.53),patchwork);
   grassBase*=cloudShade*(.52+src.g);
   vec3 pathFac=texture2D(rWall,g*.124).rgb;
   vec3 paving=src*(.43+pathFac*2.25)*.72;
   paving*=.87+.17*smoothstep(.01,.044,min(abs(fract(g.x*.46)-.5),abs(fract(g.y*.47)-.5)));
   float stains=blobs(g*.102)*.62+blobs(g*.38)*.28+roadN.b*.1;
   float rain=smoothstep(.45,.68,stains)*roadMask;
   rain=max(rain,.075*roadMask);
   vec2 ripple=texture2D(rGrassN,g*vec2(.013,.041)+vec2(.009,-.019)*rTime).rg-.5;
   ripple+=texture2D(rGrassN,g*vec2(.028,.093)+vec2(-.026,.029)*rTime).rg-.5;
   vec2 perturb=mix((texture2D(rGrassN,grassUV).rg-.5)*.67,(roadN.rg-.5)*.44,roadMask);
   perturb=mix(perturb,ripple*.25,lake);
   vec3 specNormal=normalize(vec3(perturb.x,1.,perturb.y));
   vec3 refl=reflect(normalize(rWorld-cameraPosition),specNormal);
   float fresnel=pow(1.-abs(dot(specNormal,normalize(cameraPosition-rWorld))),3.);
   vec3 skyWet=skyLight(refl);
   vec3 water=vec3(.027,.092,.104)*(1.-.5*rDusk);
   diffuseColor.rgb=mix(mix(mix(paving,asphalt,roadMask),grassBase,lawnMask),water,lake);
   diffuseColor.rgb*=1.-.36*rain;
   float wetFactor=max(rain,lake);
   vec3 reflected=skyWet*(.19+fresnel*.74)*(.43*rain+.92*lake);
   float gloss=mix(.82,.24,wetFactor);
   vec3 mapDetail=specNormal;
  `
  const structure=`
   vec3 src=diffuseColor.rgb;
   vec3 n=normalize(rNormal);
   vec2 tile=abs(n.y)>.55?rWorld.xz:vec2(abs(n.x)>.6?rWorld.z:rWorld.x,rWorld.y);
   float wallSide=1.-step(.6,abs(n.y));
   float pane=wallSide*smoothstep(.026,.078,src.b-src.r)*smoothstep(.02,.065,src.g-src.r);
   float floorH=floor(max(0.,rWorld.y-1.48)/5.05);
   vec2 units=floor(tile*vec2(.17,.198));
   float shade=blobs(tile*.062)*.14+.98;
   vec3 stone=texture2D(rWall,tile*vec2(.12,.099)).rgb;
   vec2 detail=texture2D(rWallN,tile*vec2(.12,.099)).rg-.5;
   float streak=blobs(tile*vec2(1.5,.11));
   float grime=blobs(tile*vec2(.09,.32))*.54+streak*.23+blobs(tile*.8)*.23;
   float stains=1.-smoothstep(.53,.88,grime)*.23;
   float foot=mix(.39,1.,smoothstep(.05,3.65,rWorld.y));
   vec3 base=src*(vec3(.53,.53,.55)+stone*2.03)*shade*stains*foot;
   float seam=smoothstep(.007,.018,abs(fract(tile.y*.198-.318)-.5));
   base*=mix(1.,.84+seam*.16,wallSide);
   vec3 ref=reflect(normalize(rWorld-cameraPosition),n);
   float variation=randomCell(vec2(units.x,floorH));
   float dorms=step(31.,rWorld.y)*max(step(341.,rWorld.x)*step(19.,rWorld.z),step(rWorld.z,-183.));
   float floorRow=floor((rWorld.y-.43)/4.94);
   float litRoom=randomCell(vec2(floor(tile.x*.23)+floor(rWorld.z*.023),floorRow));
   float lamp=mix(step(.73,variation),max(step(.48,litRoom),step(.77,abs(n.x))),dorms)*rDusk;
   float bars=.81+.19*smoothstep(-.4,.01,sin(tile.y*19.));
   vec3 glass=skyLight(ref)*(.135+.49*variation);
   float horizon=smoothstep(-.12,.27,ref.y+blobs(vec2(floor(ref.x*24.),ref.z+.02))*.22);
   glass*=vec3(.64,.81,.91)*mix(.23,1.,horizon);
   vec3 amber=mix(vec3(.88,.54,.22),vec3(.96,1.06,1.18),dorms*step(.34,litRoom))*bars*(.64+variation*.33);
   vec3 reflected=mix(glass,amber,lamp)*pane;
   vec3 mapDetail=normalize(n+vec3(detail.x,detail.y,detail.x)*.52);
   diffuseColor.rgb=mix(base,src*.46,pane);
   float gloss=mix(.87,.19,pane);
  `
  const kit=`
   vec3 src=diffuseColor.rgb;
   vec3 n=normalize(rNormal);
   vec2 pt=abs(n.y)>.58?rWorld.xz:vec2(abs(n.x)>.54?rWorld.z:rWorld.x,rWorld.y);
   float wear=texture2D(rRoad,pt*.33).r;
   float details=texture2D(rWall,pt*.12).g;
   vec3 mapDetail=n;
   diffuseColor.rgb=mix(src,vec3(dot(src,vec3(.25,.66,.09))),.22)*(.57+wear*1.38+details*.88);
   float gloss=clamp(.54+details,.27,.93);
   vec3 reflected=vec3(0.);
  `
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(floor?landscape:gear?kit:structure))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=gloss;')
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=normalize(mix(normal,mat3(viewMatrix)*mapDetail,.72));
   `)
   .replace('#include <opaque_fragment>',`
    vec3 localPos=(viewMatrix*vec4(rWorld,1.)).xyz;
    float radius=length(localPos.xy)/max(1.,-localPos.z);
    float glow=(1.-smoothstep(.14,.28,radius))+.15*(1.-smoothstep(.25,.55,radius));
    float brightness=min(1.,1./(1.+dot(localPos,localPos)*.00034));
    outgoingLight+=reflected;
    outgoingLight+=diffuseColor.rgb*glow*brightness*vec3(1.38,1.35,1.12)*rTorch*smoothstep(1.,6.,-localPos.z);
    outgoingLight*=mix(vec3(.98,1.,1.03),vec3(.83,.86,.98),rDusk);
    #include <opaque_fragment>
   `)
 }
 return result
}
