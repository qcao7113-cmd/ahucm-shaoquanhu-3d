// Alternate articulated rain gear reuses the original joint animation.
function createOutfits({characters,mk,B,S,beam3,piece,bakeRigid,uniforms}){
 const normal=[],replacement=[],profile=[]
 for(const [i,actor] of characters.entries()){
  // 奶龙自带校服，写实画风里也保持原样，不套雨衣。
  if(actor.dragon)continue
  const {head,body,guard,arms,legs}=actor,main=i<2
  const coat=guard?0x656a5d:main?0x3f5146:[0x3e536e,0xb48c65,0x718d75,0x704347,0xe6d7c0,0x3b414c,0x51808b][i%7]
  const pants=0x303940,black=0x161d24,boots=0x332f29,cloth=0x273031,metal=0x697570
  const bright=guard?0xcab550:0xad6d3a,leather=0x534b3b
  function attach(parent){
   for(const child of parent.children)if(child.isMesh)normal.push(child)
   const rig=mk(parent);replacement.push(rig);return rig
  }
  profile.push([body,head])
  const jacket=attach(body)
  function taper(p,c,a,b,r,f=1.03){
   const span=new V(...b).sub(new V(...a))
   const geo=geom('rain-'+f,()=>new T.CylinderGeometry(f,1,1,main?16:9))
   const o=piece(p,geo,c,...a,r,span.length(),r)
   o.position.addScaledVector(span,.5)
   o.quaternion.setFromUnitVectors(new V(0,1,0),span.normalize())
   return o
  }
  const skin=[0xc79779,0xdfb192,0xd7a482,0xe1b996][i%4],hair=[0x2c221f,0x392721,0x191c20][i%3]
  const soft=(p,c,x,y,z,w,h,d)=>piece(p,geom('campus-soft',()=>new T.SphereGeometry(1,11,9)),c,x,y,z,w,h,d)
  if(!main){
   taper(jacket,coat,[0,1.96,.31],[0,3.18,.19],.528,1.12).scale.z=.354
   soft(jacket,coat,0,3.12,.19,.701,.25,.365)
   soft(jacket,pants,0,1.98,.31,.543,.286,.341)
   taper(jacket,skin,[0,3.21,.2],[0,3.65,.129],.187,.85)
   soft(jacket,coat,0,3.28,.25,.376,.16,.289)
   B(jacket,0xc6bfb1,0,2.64,-.14,.025,1.14,.024).rotation.x=-.09
   const face=mk(body,0,3.83,.105);replacement.push(face)
   soft(face,skin,0,0,0,.319,.426,.334)
   soft(face,skin,0,-.132,-.057,.273,.282,.287)
   soft(face,skin,0,-.081,-.334,.052,.085,.064)
   soft(face,0x985a4a,0,-.226,-.312,.093,.014,.012)
   soft(face,hair,0,.163,.056,.354,.338,.369)
   soft(face,hair,0,.034,.17,.319,.329,.242)
   soft(face,hair,.056,.218,-.163,.318,.16,.199).rotation.z=i%2?.24:-.19
   if(i%3!==0){
    soft(face,hair,0,.176,.376,.179,.186,.18)
    soft(face,hair,0,-.131,.433,.143,.374,.156).rotation.x=.16
   }
   for(let k of [-1,1]){
    soft(face,hair,k*.286,.119,-.069,.072,.193,.196)
    soft(face,skin,k*.307,-.068,0,.057,.091,.062)
    soft(face,0x3a2922,k*.119,-.035,-.31,.046,.021,.019)
    soft(face,hair,k*.119,.016,-.302,.079,.014,.017).rotation.z=-.09*k
   }
   if(i%4!==0){
    const bag=i%2?0x64483a:0x263249
    soft(jacket,bag,0,2.61,.658,.486,.583,.234)
    B(jacket,bag,0,2.503,.787,.73,.592,.215)
    B(jacket,0xad9b86,0,2.676,.901,.623,.029,.026)
    for(let k of [-1,1]){
     beam3(jacket,bag,[k*.353,3.31,.21],[k*.375,2.97,-.12],.066)
     beam3(jacket,bag,[k*.353,3.31,.21],[k*.365,2.8,.71],.073)
    }
   }
  }else{
  // Rain jacket, collar and webbing
  taper(jacket,coat,[0,2.02,.31],[0,3.23,.188],.485,1.24).scale.z*=.72
  S(jacket,coat,0,3.17,.19,.696,.224,.374)
  S(jacket,pants,0,1.986,.306,.54,.305,.357)
  taper(jacket,black,[0,3.12,.2],[0,3.82,.096],.219,.92)
  S(jacket,coat,0,3.28,.36,.477,.292,.394)
  taper(jacket,cloth,[0,3.2,.19],[0,3.52,.155],.338,.94)
  B(jacket,black,0,2.077,.282,1.018,.14,.689)
  B(jacket,metal,0,2.076,-.072,.227,.092,.039)
  B(jacket,cloth,0,2.711,.136,.986,.859,.716)
  B(jacket,coat,0,2.72,-.206,.955,.698,.111)
  B(jacket,black,0,2.835,-.275,.559,.288,.028)
  B(jacket,bright,0,2.84,-.298,.264,.057,.021)
  for(let k of [-1,1]){
   beam3(jacket,leather,[k*.331,3.29,.19],[k*.337,3,-.253],.095)
   beam3(jacket,leather,[k*.331,3.29,.19],[k*.361,2.54,.714],.105)
   B(jacket,black,k*.54,2.073,.266,.127,.284,.29)
   B(jacket,leather,k*.545,2.11,.266,.156,.128,.336)
   B(jacket,bright,k*.49,2.452,.66,.124,.22,.145)
  }
  if(main){
   B(jacket,cloth,0,2.661,.756,.924,1.11,.453)
   S(jacket,leather,0,3.134,.784,.474,.182,.229)
   B(jacket,leather,0,2.652,.885,.885,1.028,.278)
   for(let k of [-1,1]){
    B(jacket,black,k*.304,2.679,1.035,.074,1.007,.043)
    B(jacket,metal,k*.305,2.781,1.077,.103,.11,.048)
    B(jacket,cloth,k*.512,2.396,.798,.175,.464,.392)
    B(jacket,metal,k*.52,2.716,.796,.093,.182,.138)
    for(let v of [-1,1])B(jacket,leather,k*.41+v*.1,2.42,-.34,.167,.35,.134)
   }
   B(jacket,black,0,2.385,1.046,.72,.37,.087)
   for(let j=0;j<3;j++)B(jacket,leather,0,2.259+.118*j,1.109,.678,.065,.055)
   B(jacket,black,0,2.948,1.044,.42,.24,.046)
   B(jacket,bright,0,2.956,1.076,.159,.054,.034)
   B(jacket,bright,0,2.956,1.076,.055,.162,.034)
   taper(jacket,black,[-.52,2.92,.75],[-.52,3.716,.66],.022)
  }
  // A separate full helmet with visor and ear cushions.
  const mask=mk(body,0,3.933,.074);replacement.push(mask)
  S(mask,black,0,-.093,-.022,.37,.51,.401)
  S(mask,guard?0x243641:0x4d574b,0,.129,.011,.416,.469,.45)
  S(mask,black,0,.14,-.059,.428,.155,.49)
  S(mask,0x17232a,0,-.011,-.209,.377,.23,.318)
  S(mask,0x3c5761,0,-.024,-.267,.351,.177,.276)
  S(mask,0x849b9b,.082,.034,-.493,.144,.018,.052)
  S(mask,black,0,-.298,-.281,.266,.194,.18)
  for(let k of [-1,1]){
   S(mask,cloth,k*.379,-.106,.041,.107,.217,.151)
   B(mask,leather,k*.411,.105,0,.079,.163,.301)
   B(mask,black,k*.256,-.261,-.288,.128,.163,.157).rotation.y=k*.31
   beam3(mask,cloth,[k*.18,.536,.22],[k*.183,.219,.399],.039)
  }
  B(mask,black,0,.21,.44,.339,.128,.044)
  B(mask,bright,0,.21,.482,.234,.063,.023)
  if(!guard){
   // The cycle helmet follows the riding animation; the student's civilian
   // face and haircut are on the same joint as the rest of the outfit.
   const face=mk(body,0,3.86,.09);replacement.push(face)
   soft(face,skin,0,.024,0,.336,.423,.33)
   soft(face,skin,0,-.125,-.071,.274,.284,.292)
   soft(face,skin,0,-.073,-.337,.054,.091,.068)
   soft(face,0x8f5144,0,-.216,-.316,.087,.017,.014)
   for(const k of [-1,1]){
    soft(face,skin,k*.312,-.062,.013,.062,.094,.059)
    soft(face,0x3a2922,k*.124,-.019,-.317,.049,.024,.014)
    soft(face,hair,k*.125,.024,-.319,.078,.017,.016).rotation.z=-k*.11
   }
   const styles=[0x211c1b,0x703f28,0x2a2226].map((color,index)=>{
    const cut=mk(face)
    soft(cut,color,0,.168,.061,.366,.362,.381)
    soft(cut,color,0,.057,.196,.316,.35,.239)
    for(let k of [-1,1])soft(cut,color,k*.305,.128,-.077,.064,.166,.163)
    if(index===1){
     for(let j=-3;j<=3;j++)soft(cut,color,j*.091,.325-.011*j*j,-.098,.085,.191,.243).rotation.z=-.48
     soft(cut,color,.08,.223,-.237,.284,.154,.164).rotation.z=.25
    }else if(index===2){
     soft(cut,color,0,.186,.402,.256,.231,.229)
     soft(cut,0x9f4339,0,.134,.507,.207,.141,.112)
     soft(cut,color,0,-.099,.542,.176,.371,.169).rotation.x=-.19
     soft(cut,color,-.132,.221,-.18,.213,.151,.177).rotation.z=-.33
    }else soft(cut,color,.048,.245,-.165,.321,.171,.199).rotation.z=.16
    return cut
   })
   actor.realHead=(on=actor.realOn,ride=actor.riding)=>{
    actor.realOn=on
    mask.visible=!!on&&ride
    face.visible=!!on&&!ride
    styles.forEach((cut,j)=>cut.visible=j===(actor.cut||0))
   }
  }
  }
  for(const {leg,lower,k} of legs){
   const thigh=attach(leg),calf=attach(lower)
   if(!main){
    taper(thigh,pants,[-k*.19,.03,-.075],[-k*.18,-.816,-.04],.23,.76)
    soft(thigh,pants,-k*.18,-.782,-.03,.175,.185,.177)
    taper(calf,pants,[-k*.18,.018,-.04],[-k*.168,-.948,0],.18,.76)
    soft(calf,i%2?0xeee5d5:0x48525f,-k*.168,-.936,-.151,.174,.157,.341)
    B(calf,0xbcbcb3,-k*.168,-1.037,-.15,.331,.075,.579)
    continue
   }
   taper(thigh,pants,[-k*.118,.02,-.036],[-k*.079,-.84,-.03],.242,.84)
   S(thigh,pants,-k*.08,-.748,-.023,.227,.246,.212)
   B(thigh,cloth,k*.094,-.429,-.03,.151,.396,.355)
   B(thigh,coat,k*.094,-.331,-.03,.162,.169,.369)
   taper(calf,pants,[-k*.08,-.059,0],[-k*.066,-.762,.009],.222,.69)
   S(calf,leather,-k*.09,-.067,-.154,.174,.253,.096)
   taper(calf,boots,[-k*.064,-.582,.003],[-k*.064,-.993,-.017],.17,1.09)
   S(calf,boots,-k*.064,-.936,-.128,.196,.161,.357)
   B(calf,black,-k*.064,-1.033,-.13,.364,.103,.626)
   if(main)for(let j=0;j<4;j++)B(calf,leather,-k*.064,-.679-j*.072,-.163-j*.025,.219,.028,.04)
  }
  for(const {arm,hand,k} of arms){
   const upper=attach(arm),lower=attach(hand)
   if(!main){
    soft(upper,coat,0,.05,0,.196,.239,.227)
    taper(upper,coat,[0,.06,0],[k*.181,-.724,.127],.194,.84)
    soft(upper,coat,k*.186,-.687,.119,.169,.17,.167)
    taper(lower,coat,[-k*.03,.02,0],[-k*.089,-.655,-.236],.164,.72)
    soft(lower,skin,-k*.089,-.778,-.269,.101,.18,.123)
    continue
   }
   S(upper,coat,0,.051,0,.218,.267,.236)
   taper(upper,coat,[0,.052,0],[k*.22,-.69,.12],.212,.82)
   taper(upper,guard?bright:cloth,[k*.051,-.14,.026],[k*.123,-.367,.075],.22,.96)
   B(upper,bright,k*.264,-.259,.036,.039,.107,.173)
   S(upper,cloth,k*.206,-.672,.123,.188,.19,.194)
   taper(lower,coat,[0,-.036,0],[0,-.654,-.221],.179,.74)
   taper(lower,black,[0,-.57,-.188],[0,-.716,-.235],.153,.97)
   S(lower,black,0,-.796,-.247,.139,.182,.143)
   S(lower,leather,0,-.836,-.312,.135,.107,.107)
  }
 }
 for(const rig of replacement){
  bakeRigid(rig)
  rig.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}})
 }
 return on=>{
  for(const o of normal)o.visible=!on
  for(const [,head] of profile)head.visible=!on
  for(const rig of replacement)rig.visible=on
  characters[0].realHead?.(on)
 }
}
