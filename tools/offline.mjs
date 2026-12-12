// Build a second, portable edition using the same Vite compilation as the website.
import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const compiled = await build({
  configFile:false,
  base:'./',
  logLevel:'warn',
  build:{
    write:false,
    assetsInlineLimit:5_000_000,
    modulePreload:false,
    cssCodeSplit:false,
    chunkSizeWarningLimit:1200
  }
})
const output=compiled.output
const code=output.filter(item=>item.type==='chunk')
if(code.length!==1)throw Error('Offline edition needs a single script.')
const css=output.find(item=>item.fileName.endsWith('.css')).source
let html=output.find(item=>item.fileName.endsWith('index.html')).source
const data=async(name,mime)=>'data:'+mime+';base64,'+(await readFile('public/'+name)).toString('base64')
const crest=await data('crest.svg','image/svg+xml')
const textures={}
for(const name of ['sky','meadow','ashlar','cliff'])textures[name]=await data(name+'.webp','image/webp')
const notices=await Promise.all(['node_modules/three/LICENSE','node_modules/lucide/LICENSE','public/CINZEL-OFL.txt','public/NOTO-OFL.txt'].map(p=>readFile(p,'utf8')))
html=html.replace(/<script type="module"[^>]+><\/script>/,'')
  .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
  .replaceAll('./crest.svg',crest)
  .replace('</head>',()=>'<script type="application/json" id="bundled">'+JSON.stringify({textures,crest})+'</script></head>')
  .replace('</body>',()=>'<script type="module">'+code[0].code.replaceAll('</script','<\\/script')+'</script></body>')
html+='\n<!-- Open source notices\n'+notices.join('\n').replaceAll('--','—')+'\n-->'
await writeFile('霍格沃茨地图.html',html)
console.log('霍格沃茨地图.html • '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB')
