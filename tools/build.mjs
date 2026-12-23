import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function buildPage() {
  const imports = {}
  // Les modules restent isolés. La table résout aussi les imports depuis des URL data:
  // afin que le jeu s'ouvre par double-clic dans un navigateur moderne.
  for (const file of (await readdir('src')).sort()) {
    if (!file.endsWith('.ts')) continue
    const source = await readFile('src/' + file, 'utf8')
    const js = stripTypeScriptTypes(source)
      .replace(/(from\s+|import\s+)(['"])\.\/([\w-]+\.ts)\2/g, '$1$2aether/$3$2')
    imports['aether/' + file] = 'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
  }
  const css = await readFile('src/style.css', 'utf8')
  const html = await readFile('src/index.html', 'utf8')
  const pixi = (await readFile('vendor/pixi.min.js','utf8')).split('//# sourceMappingURL=')[0]
  const licenses = await Promise.all(['PIXI','CINZEL'].map(name=>readFile('vendor/'+name+'-LICENSE.txt','utf8')))
  const assets = {}
  for(const name of ['solara.webp','aeria.webp','arches.webp','cinzel.woff2']){
    assets[name]=(await readFile('art/'+name)).toString('base64')
  }
  return html.replace('/*STYLE*/', () => css)
    .replace(/ASSET\(([^)]+)\)/g, (_,file)=>assets[file])
    .replace('/*PIXI*/',()=>pixi)
    .replace('<!--LICENSES-->',()=>'<script type="text/plain">'+licenses.join('\n')+'</script>')
    .replace('/*MODULES*/', () => JSON.stringify({ imports }))
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const page = await buildPage()
  await mkdir('dist', { recursive: true })
  await writeFile('dist/index.html', page)
  console.log('dist/index.html · ' + Buffer.byteLength(page) + ' octets · autonome')
}
