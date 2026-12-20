// Standalone offline builds: only Node built-ins, no browser or npm packages.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(path.join(__dirname,f)),html=path.join(root,'少荃湖校区.html')
const source=read('index.html').toString().replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
.replace('src="map.jpg"',()=> 'src="data:image/jpeg;base64,'+read('map.jpg').toString('base64')+'"')
.replace(/<script src="(.*?)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>')
.replace('</head>',()=>'<!-- Three.js\n'+read('vendor/LICENSE')+'\nCannon.js\n'+read('vendor/cannon.LICENSE')+'-->\n</head>')
fs.writeFileSync(html,source)
fs.writeFileSync(path.join(root,'少荃湖骑行记.html'),source.replace('<body>','<body data-play>').replace('<title>少荃湖校区 · 安徽中医药大学</title>','<title>少荃湖骑行记 · 安徽中医药大学</title>'))
const dedicated=path.join(root,'少荃湖骑行记·写实3D.html')
const deluxe=source.replace('<body>','<body data-play data-realism>').replace('<title>少荃湖校区 · 安徽中医药大学</title>','<title>少荃湖骑行记 · 写实 3D</title>')
fs.writeFileSync(dedicated,deluxe)
module.exports={html,dedicated,deluxe}
