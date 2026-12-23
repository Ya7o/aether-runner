import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { buildPage } from '../tools/build.mjs'

test('le HTML embarque tous ses modules et le moteur livré est exécutable',async()=>{
  const page=await buildPage()
  assert.equal(page,await buildPage())
  assert.ok(!page.includes('/*STYLE*/') && !page.includes('/*MODULES*/'))
  assert.doesNotMatch(page,/(src|href)=["']https?:/i)
  const { imports }=JSON.parse(page.match(/<script type="importmap">(.*?)<\/script>/)![1])
  for (const [id,url] of Object.entries(imports)) {
    const source=Buffer.from((url as string).split(',')[1],'base64').toString('utf8')
    for (const ref of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      assert.ok(imports[ref[1]], String(id)+' → '+ref[1])
    }
  }
  assert.ok(imports['aether/main.ts'])
  const hooks=registerHooks({
    resolve(specifier,context,next) {
      return imports[specifier] ? {url:imports[specifier],shortCircuit:true} : next(specifier,context)
    }
  })
  try {
    const id='aether/run.ts'
    const {Run}=await import(id)
    const r=new Run('voyage',55)
    for(let i=0;i<800;i++) r.step()
    assert.equal(r.ended,'roche')
  } finally { hooks.deregister() }
})

test('la démo contient les trois peintures, la police et le moteur graphique',async()=>{
  const page=await buildPage()
  assert.equal(page.match(/<img [^>]+src="data:image\/webp;base64,UklGR/g)?.length,3)
  assert.ok(page.includes('data:font/woff2;base64,d09GM'))
  assert.ok(page.includes('8.14.3'))
  assert.doesNotMatch(page,/ASSET\(|\/\*PIXI\*\//)
})
