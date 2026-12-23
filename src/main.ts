import { Run, type Mode } from './run.ts'
import { Sound } from './sound.ts'
import { Scene } from './render.ts'
import { TUNE as C } from './config.ts'
import { parseSeed } from './world.ts'

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const fmt = new Intl.NumberFormat('fr-FR')
const panel = $<HTMLDialogElement>('panel')
const canvas = $<HTMLCanvasElement>('land')
const scene = new Scene(canvas)
const sound = new Sound()
const reduced = $<HTMLInputElement>('reduce')
const seed = parseSeed(new URLSearchParams(location.search).get('seed'))
const touch = matchMedia('(pointer:coarse)').matches
const saved = (name: string) => {
  try { return localStorage.getItem('aether.v1.'+name) }
  catch { return null }
}
function store(name: string, value: string) {
  try { localStorage.setItem('aether.v1.'+name,value) } catch { /* Navigation privée */ }
}

type State = 'home' | 'playing' | 'paused' | 'help' | 'over'
let state: State = 'home'
let tourBest = Math.max(0,Number(saved('tourBest')) || 0)
let best = Math.max(0,Number(saved('best')) || 0)
let run = new Run('voyage', seed)
let last = performance.now(), clock = 0, rest = 0
let pointer: number | null = null
reduced.checked = saved('still') === null ? matchMedia('(prefers-reduced-motion:reduce)').matches : saved('still')==='1'
reduced.onchange=()=>store('still', reduced.checked ? '1' : '0')
sound.enabled = saved('audio')==='1'
$('instruction').textContent=touch ? 'Touche' : 'Espace ou clic'

function audioLabel() {
  $('audio').querySelector('use')!.setAttribute('href',sound.enabled?'#sound':'#muted')
  $('audio').title=sound.enabled?'Couper le son':'Activer le son'
  $('audio').setAttribute('aria-label',$('audio').title)
}
function toggleAudio() {
  sound.enabled=!sound.enabled
  if(sound.enabled) {
    sound.start()
    sound.play('spark')
  } else sound.suspend()
  store('audio',sound.enabled?'1':'0')
  audioLabel()
}
function ui(next: State) {
  state=next
  document.body.dataset.state=next
  const home=next==='home'||next==='help'
  if(panel.open) panel.close()
  $('brand').hidden=!home
  $('intro').hidden=$('guide').hidden=!home
  $('stats').hidden=$('stop').hidden=home
  document.querySelector('footer')!.hidden=!home
  $('record').querySelector('span')!.textContent=tourBest?'Traversée · '+fmt.format(tourBest)+' pts':best?'Défi · '+fmt.format(best)+' m':'Solara → Aéria'
  $('toast').hidden=true
  if(next==='playing'||next==='home') {
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if(next==='playing') sound.start()
    else sound.suspend()
    audioLabel()
    last=performance.now()
    rest=0
    return
  }
  run.release()
  run.buffer=0
  pointer=null
  if(next==='paused') sound.suspend()
  const guide=next==='help', ended=next==='over'
  const finish=run.ended==='arrivée'
  $('heading').textContent=finish?'Aéria en vue':guide?'Carnet de voyage':ended?'Fin du voyage':'En pause'
  $('category').textContent=guide?'Aether':(run.time%120>=26 && run.time%120<87?'Aéria':'Solara')+' · '+(run.mode==='zen'?'Zen':run.mode==='tour'?'Traversée':'Défi')
  $('help').hidden=!guide
  $('summary').hidden=guide
  $('back').hidden=guide
  $('resume').querySelector('span')!.textContent=guide?'Compris':ended?'Rejouer':'Reprendre'
  $('resume').querySelector('use')!.setAttribute('href',ended?'#again':'#play')
  $('reason').textContent=!ended?'':finish?('Traversée réussie · '+run.flips+' salto'+(run.flips===1?'':'s')):run.ended==='roche'?'Rocher heurté. Saute juste avant la première lueur.':'Atterrissage manqué. Relâche plus tôt pour te redresser.'
  $('total').textContent=fmt.format(Math.floor(run.x))
  $('points').textContent=run.mode==='zen'?'—':fmt.format(run.score)
  $('crystals').textContent=fmt.format(run.collected)
  $('seed').textContent='Parcours '+seed
  panel.showModal()
  panel.scrollTop=0
}
function start(mode: Mode) {
  run=new Run(mode,seed,name=>sound.play(name))
  ui('playing')
  updateHud()
}
function resume() {
  if(state==='help') ui('home')
  else if(state==='over') start(run.mode)
  else if(state==='paused') ui('playing')
}
function goHome() {
  run=new Run('voyage',seed)
  ui('home')
}

$('tour').onclick=()=>start('tour')
$('start').onclick=()=>start('voyage')
$('zen').onclick=()=>start('zen')
$('stop').onclick=()=>ui('paused')
$('guide').onclick=()=>ui('help')
$('back').onclick=goHome
$('audio').onclick=()=>{ toggleAudio(); $('audio').blur() }
$('resume').onclick=resume
panel.oncancel=e=>{e.preventDefault(); if(state==='over') goHome(); else resume()}

canvas.onpointerdown=(e)=>{
  if(e.button!==0||pointer!==null||state!=='playing')return
  e.preventDefault()
  canvas.setPointerCapture(e.pointerId)
  pointer=e.pointerId
  run.press()
}
function release(e: PointerEvent) {
  if(pointer===e.pointerId) {pointer=null;run.release()}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='KeyM' && !panel.open) toggleAudio()
  if(e.code==='KeyP' || (e.code==='Escape' && !panel.open)) {
    if(state==='playing') {e.preventDefault();ui('paused')}
    else if(state==='paused') resume()
    return
  }
  if(e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement)return
  if(e.code==='Space'||e.code==='ArrowUp'||e.code==='Enter') {
    e.preventDefault()
    if(state==='home')start('tour')
    else if(state==='playing')run.press()
    else resume()
  }
})
window.addEventListener('keyup',e=>{
  if(['Space','ArrowUp','Enter'].includes(e.code))run.release()
})
function leave(){
  if(state==='playing')ui('paused')
  sound.suspend()
}
window.addEventListener('blur',leave)
document.addEventListener('visibilitychange',()=>{if(document.hidden) leave()})
window.addEventListener('resize',()=>scene.resize())

function setText(id:string,text:string) {
  if($(id).textContent!==text)$(id).textContent=text
}
function updateHud() {
  $('timer').hidden=run.mode!=='tour'
  if(run.mode==='tour')setText('timer',Math.max(0,Math.ceil(60-run.time))+' s')
  setText('meters',fmt.format(Math.floor(run.x))+' m')
  setText('score',run.mode==='zen'?'Zen':fmt.format(run.score)+' pts')
  setText('chain',run.ready?'Envol':run.chain>1&&run.mode!=='zen'?'Série ×'+run.chain:'')
  $('charge').style.transform='scaleX('+run.flow/C.flowGoal+')'
  const hint = run.x<34 && run.jumped===0 ? (touch?'Touche pour sauter':'Espace ou clic pour sauter') :
    run.x<65 && !run.cleared && run.time>2.2 ? 'Saute avant les éclats' : ''
  const stage=run.time%120
  const info=stage>27&&stage<30?'Aéria  ·  La mer des étoiles':stage>89&&stage<92?'Solara':run.time>7&&run.time<10?'Maintiens pour un salto':run.mode==='tour'&&run.time>54?'Arrivée dans '+Math.ceil(60-run.time)+' s':''
  const line = run.time<run.bannerUntil?run.banner:hint||info
  $('toast').hidden=!line
  setText('toast',line)
}

function frame(now:number) {
  const dt=Math.max(0,Math.min(.1,(now-last)/1000))
  last=now
  const active = state==='playing'||state==='home'
  if(active)clock+=dt
  if(state==='playing') {
    rest+=dt
    while(rest>=C.step && !run.ended){run.step();rest-=C.step}
    updateHud()
    if(run.ended) {
      if(run.mode==='tour'){
        tourBest=Math.max(tourBest,run.score)
        store('tourBest',String(tourBest))
      }else{
        best=Math.max(best,Math.floor(run.x))
        store('best',String(best))
      }
      ui('over')
    } else sound.music(run.flow)
  }
  if(active||scene.scale===0) {
    scene.draw(run,clock,dt,state==='home'||state==='help',reduced.checked)
  }
  requestAnimationFrame(frame)
}
ui('home')
requestAnimationFrame(frame)
