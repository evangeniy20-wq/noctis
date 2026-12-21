import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync('web/index.html','utf8')
 .replace('<html lang="ru">','<html lang="ru" data-static><head><base href="./web/">')
 .replaceAll('href="/','href="./')
 .replace('href="./manifest.webmanifest"','href="../manifest.webmanifest"')
 .replace('<header>','</head><body><header>')
 .replace('<script src="app.js"></script></html>','<script src="app.js"></script><script src="v2.js"></script><script src="v3.js"></script></body></html>')
writeFileSync('index.html',html.replace(/(extra[.]css|app[.]js|v2[.]js|v3[.]js)"/g,'$1?v=300"'))
const manifest=JSON.parse(readFileSync('web/manifest.webmanifest','utf8'))
manifest.start_url=manifest.scope='./'
manifest.icons.forEach(icon=>icon.src='./web'+icon.src)
writeFileSync('manifest.webmanifest',JSON.stringify(manifest,null,2))
