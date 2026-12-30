import {build} from 'vite'
import fs from 'node:fs'
await build({base:'./',build:{cssCodeSplit:false,chunkSizeWarningLimit:5500,rollupOptions:{output:{inlineDynamicImports:true,entryFileNames:'game.js',assetFileNames:'[name][extname]'}}}})
// Workers Builds only publishes dist. Keep the standalone file for local builds.
if (!process.env.CF_WORKER && !process.env.CF_PAGES) {
let html=fs.readFileSync('dist/index.html','utf8').replace(/<script[^>]+><\/script>/, '').replace(/<link[^>]+>/,()=>'<style>'+fs.readFileSync('dist/style.css','utf8')+'</style>')
html=html.replace('<html lang="ko">','<html lang="ko"><meta charset="utf-8">').replace('</html>','')
html+='<script type="module">'+fs.readFileSync('dist/game.js','utf8').replaceAll('</script','<\\/script')+'</script></html>'
fs.writeFileSync('../학생총회 시뮬레이션.html',html)
}

