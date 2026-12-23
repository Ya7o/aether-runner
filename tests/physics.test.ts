import test from 'node:test'
import assert from 'node:assert/strict'
import { TUNE as C } from '../src/config.ts'
import { World, parseSeed } from '../src/world.ts'
import { Run } from '../src/run.ts'

const simulate = (run: Run, seconds: number) => {
  for (let i=0; i<Math.round(seconds/C.step); i++) run.step()
}

test('la graine zéro est valide, les chaînes invalides reviennent au parcours initial', () => {
  assert.equal(parseSeed('0'),0)
  assert.equal(parseSeed('4294967295'),4294967295)
  for(const s of ['-1','1.2','abc','',null,'4294967296']) assert.equal(parseSeed(s),C.defaultSeed)
})

test('même graine, mêmes rencontres, indépendamment de l’ordre des appels',()=>{
  const a=new World(25), b=new World(25)
  a.gate(13)
  assert.deepEqual(a.gate(4),b.gate(4))
  assert.notDeepEqual(a.gate(4),new World(26).gate(4))
})

test('la pente analytique correspond à la surface dessinée',()=>{
  const w=new World(C.defaultSeed)
  for(let x=0;x<2000;x+=.71) {
    const derivative=(w.height(x+.001)-w.height(x-.001))/.002
    assert.ok(Math.abs(derivative-w.slope(x))<1e-6)
  }
})

test('une pression brève saute immédiatement et restaure le contact',()=>{
  const r=new Run('voyage',C.defaultSeed)
  r.press(); r.release()
  assert.equal(r.grounded,false)
  simulate(r,.2)
  assert.ok(r.y>r.world.height(r.x)+1)
  simulate(r,1.5)
  assert.equal(r.grounded,true)
  assert.equal(r.ended,null)
  assert.equal(r.flips,0)
  assert.equal(r.chain,1)
  assert.equal(r.flow,10)
})

test('une rotation relâchée et une rotation maintenue donnent des résultats différents',()=>{
  const r=new Run('voyage',C.defaultSeed)
  r.press(); simulate(r,.81); r.release(); simulate(r,.6)
  assert.equal(r.flips,1)
  assert.equal(r.bonus,90)
  const late=new Run('voyage',C.defaultSeed)
  late.press(); simulate(late,1.5)
  assert.equal(late.ended,'rotation')
})

test('le saut anticipé est consommé une seule fois après une réception',()=>{
  const r=new Run('zen',C.defaultSeed)
  r.press();r.release();simulate(r,1.055)
  assert.equal(r.grounded,false)
  r.press();r.release()
  assert.ok(r.buffer > 0)
  simulate(r,.2)
  assert.equal(r.jumped,2)
  assert.equal(r.buffer,0)
  simulate(r,2)
  assert.equal(r.jumped,2)
})

test('le premier rocher arrête le voyage et le score reste figé',()=>{
  const r=new Run('voyage',42)
  simulate(r,6)
  assert.equal(r.ended,'roche')
  const x = r.x, score = r.score
  r.press(); simulate(r,3)
  assert.equal(x,r.x)
  assert.equal(score,r.score)
  assert.equal(r.misses,1)
})

test('en zen les collisions sont comptées et le stockage des rochers est borné',()=>{
  const r=new Run('zen',42)
  for(let i=0;i<120000;i++){
    r.step()
    assert.ok(r.gates.length<=7)
    assert.ok(r.vx>=C.minSpeed&&r.vx<=C.maxSpeed)
  }
  assert.equal(r.ended,null)
  assert.ok(r.misses>200)
  assert.ok(Number.isFinite(r.y))
})

test('l’envol est consommé exactement au prochain saut',()=>{
  const r = new Run('zen',12)
  r.flow=100
  r.press()
  assert.equal(r.flow,0)
  assert.equal(r.wing,true)
  assert.ok(Math.abs(r.vy-r.vx*r.launchSlope-C.wingImpulse)<1e-6)
  r.release()
  simulate(r,2.5)
  assert.equal(r.wing,false)
  r.press()
  assert.equal(r.wing,false)
})

test('la série plafonne à cinq puis expire',()=>{
  const r = new Run('zen',C.defaultSeed)
  for(let i=0;i<6;i++) {
    r.press();r.release()
    for(let n=0;n<400&&!r.grounded;n++) r.step()
  }
  assert.equal(r.chain,5)
  r.gates.forEach(g=>{g.passed=true})
  simulate(r,6)
  assert.equal(r.chain,0)
})

test('32 graines × 5 anticipations × 80 obstacles sans collision',()=>{
  let total=0
  for(const anticipation of [.24,.32,.38,.43,.48]){
    for(let seed=0;seed<32;seed++){
      const r=new Run('voyage',seed)
      while(r.x<5000 && !r.ended){
        const next=r.gates.find(g=>!g.passed)!
        if(r.grounded && next.x-r.x>0 && next.x-r.x < r.vx*anticipation) {
          r.press()
          r.release()
        }
        r.step()
      }
      assert.equal(r.ended,null,'graine '+seed+' anticipation '+anticipation+' à '+r.x)
      assert.ok(r.collected>0)
      total+=r.cleared
    }
  }
  assert.equal(total,12800)
})

test('la traversée dure exactement 60 secondes de simulation, chutes comprises',()=>{
  const r=new Run('tour',728194)
  for(let i=0;i<7199;i++)r.step()
  assert.equal(r.ended,null)
  assert.ok(r.misses>5)
  assert.equal(r.collected,0)
  r.step()
  assert.equal(r.ended,'arrivée')
  const x=r.x
  r.step()
  assert.equal(r.time,60)
  assert.equal(r.x,x)
})

test('un saut à 48 m permet de ramasser les éclats du premier obstacle',()=>{
  const r=new Run('tour',728194)
  while(r.x<48)r.step()
  r.press()
  r.release()
  while(r.x<65)r.step()
  assert.ok(r.collected>=2)
  assert.equal(r.misses,0)
})
