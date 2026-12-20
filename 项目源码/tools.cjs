// Build tools only. Both exported HTML files work without Node or Chrome automation.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),shots=path.join(root,'实机预览')
fs.mkdirSync(shots,{recursive:true})
const paths=[__dirname,process.env.NODE_PATH,path.join(process.env.USERPROFILE||'','.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules')].filter(Boolean)
const {chromium}=require(require.resolve('playwright',{paths}))
const executablePath=[process.env.BROWSER_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&fs.existsSync(p))
const browserOptions={headless:true,executablePath,args:['--enable-unsafe-swiftshader','--disable-background-networking']}
module.exports={root,shots,chromium,browserOptions}
