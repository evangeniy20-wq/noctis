import fs from 'node:fs'
const read=(p,encoding='utf8')=>fs.readFileSync(p,encoding)
fs.mkdirSync('worker',{recursive:true})
fs.writeFileSync('worker/index.js',read('server.mjs')+'\nconst html='+JSON.stringify(read('web/index.html'))+',js='+JSON.stringify(read('web/app.js')+'\n'+read('web/v2.js')+'\n'+read('web/v3.js'))+',city='+JSON.stringify(read('web/city.webp','base64')))
const files=['extra.css','manifest.webmanifest','apple.png','icon.png','icon192.png']
fs.appendFileSync('worker/index.js','\nconst assets='+JSON.stringify(Object.fromEntries(files.map(f=>['/'+f,[read('web/'+f,'base64'),f.endsWith('png')?'image/png':f.endsWith('css')?'text/css':'application/manifest+json']]))))
