// Validate the same single-file pages that are given to players.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const root=path.join(__dirname,'..')
const manifest=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const expected=Array.from(manifest.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1])
assert.ok(expected.includes('ride.js')&&expected.includes('campus.js'))
for(const [name,attrs] of [
 ['少荃湖校区.html',''],
 ['少荃湖骑行记.html',' data-play'],
 ['少荃湖骑行记·写实3D.html',' data-play data-realism']
]){
 const html=fs.readFileSync(path.join(root,name),'utf8')
 assert.ok(html.includes('<body'+attrs+'>'),name+' mode')
 assert.doesNotMatch(html,/<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"|<img\b[^>]*\bsrc="(?!data:)/i)
 assert.match(html,/data:image\/jpeg;base64,\/9j\//)
 const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
 assert.equal(scripts.length,expected.length,name+' embedded scripts')
 for(const [i,source] of scripts.entries()){
  const file=expected[i]
  if(source.trim()!==fs.readFileSync(path.join(__dirname,file),'utf8').trim())throw Error(name+' stale: '+file)
  new vm.Script(source,{filename:file})
 }
 console.log('OK',name,scripts.length,'scripts')
}
