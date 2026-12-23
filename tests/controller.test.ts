import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Faux adaptateur d'affichage. Il exerce le cycle d'entrée sans navigateur ni GPU.
test('accueil, aide, clavier, suspension, reprise, collision, relance et mode zen',async()=>{
  const html=await readFile('src/index.html','utf8')
  const ids=new Set(Array.from(html.matchAll(/ id="(.*?)"/g),match=>match[1]))
  const noop=()=>{}
  const elements=new Map()
  const listeners=new Map()
  const values=new Map()
  const ctx=new Proxy({} as Record<string,unknown>,{
    get(target,key:string){
      if(key.startsWith('create'))return ()=>({addColorStop:noop})
      return target[key]??noop
    }
  })
  const element=(key:string)=>{
    if(!elements.has(key)) elements.set(key,{
      dataset:{},style:{},setAttribute:noop,blur:noop,
      querySelector:(selector:string)=>element(key+' '+selector),
      getContext:()=>ctx,setPointerCapture:noop,
      open:false,close(){this.open=false},showModal(){this.open=true}
    })
    return elements.get(key)
  }
  let frame: (time:number)=>void=noop
  let now=performance.now()+200
  const advance=(n:number)=>{for(let i=0;i<n;i++)frame(now+=50)}
  const emit=(code:string)=>listeners.get('keydown')({code,preventDefault:noop})
  const listen=(key:string,callback:unknown)=>listeners.set(key,callback)
  const body=element('body')
  Object.assign(globalThis,{
    window:{addEventListener:listen},innerWidth:1000,innerHeight:630,devicePixelRatio:1,
    localStorage:{ getItem:(s:string)=>values.get(s)??null,setItem:(s:string,v:string)=>values.set(s,v) },
    matchMedia:()=>({matches:false}),location:{search:'?seed=15'},
    HTMLElement:class {},HTMLButtonElement:class {},HTMLInputElement:class {},
    Path2D:class { lineTo(){} },
    document:{
      body,addEventListener:listen,querySelector:element,
      getElementById:(key:string)=>{assert.ok(ids.has(key),'Élément manquant '+key);return element(key)}
    },
    requestAnimationFrame:(callback:typeof frame)=>{frame=callback}
  })
  await import('../src/main.ts')
  advance(2)
  assert.equal(body.dataset.state,'home')
  element('guide').onclick()
  assert.equal(body.dataset.state,'help')
  element('resume').onclick()
  element('start').onclick()
  advance(5)
  assert.equal(body.dataset.state,'playing')
  emit('Space')
  advance(1)
  listeners.get('keyup')({code:'Space'})
  advance(30)
  assert.equal(element('toast').textContent,'Réception parfaite')
  listeners.get('blur')()
  const distance=element('meters').textContent
  advance(100)
  assert.equal(element('meters').textContent,distance)
  assert.equal(body.dataset.state,'paused')
  emit('KeyP')
  advance(85)
  assert.equal(body.dataset.state,'over')
  assert.equal(values.get('aether.v1.best'),'53')
  element('resume').onclick()
  assert.equal(body.dataset.state,'playing')
  element('stop').onclick()
  element('back').onclick()
  element('zen').onclick()
  advance(120)
  assert.equal(body.dataset.state,'playing')
  assert.equal(element('score').textContent,'Zen')
  element('land').onpointerdown({button:0,pointerId:1,preventDefault:noop})
  element('land').onpointerup({pointerId:1})
  advance(33)
  assert.equal(element('toast').textContent,'Réception parfaite')
  element('stop').onclick()
  element('back').onclick()
  emit('Space')
  advance(1210)
  assert.equal(body.dataset.state,'over')
  assert.equal(element('heading').textContent,'Aéria en vue')
  assert.ok(Number(values.get('aether.v1.tourBest'))>0)
  assert.equal(values.get('aether.v1.best'),'53')
})
