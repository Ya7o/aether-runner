import { clamp } from './config.ts'
import { noise } from './world.ts'

// Adaptateur minimal pour le paquet autonome PixiJS fourni dans vendor.
interface Sprite {
  x:number; y:number; width:number; height:number; alpha:number; visible:boolean
  blendMode:string
}
interface Engine {
  init(options:Record<string,unknown>):Promise<void>
  stage:{addChild(sprite:Sprite):void}
  renderer:{resize(w:number,h:number):void}
  render():void
}
declare const PIXI: {
  Application:new()=>Engine
  Sprite:{from(source:HTMLCanvasElement|HTMLImageElement):Sprite}
}
type Source = HTMLCanvasElement | HTMLImageElement

export function phase(time:number) {
  const u=time%120
  const p=clamp(Math.min((u-23)/6,(90-u)/7),0,1)
  return p*p*(3-2*p)
}

function glow() {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=48
  const c=sheet.getContext('2d')!
  const grad=c.createRadialGradient(24,24,0,24,24,24)
  grad.addColorStop(0,'#fffae8')
  grad.addColorStop(.14,'#ffe5a0e0')
  grad.addColorStop(.35,'#ffc45c4a')
  grad.addColorStop(1,'#ffb76500')
  c.fillStyle=grad
  c.fillRect(0,0,48,48)
  return sheet
}

// Permet une composition verticale sur téléphone sans étirer la peinture.
function extend(img:HTMLImageElement,night:boolean) {
  const sheet=document.createElement('canvas')
  sheet.width=img.width
  const top=Math.round(img.height*.62)
  sheet.height=top+Math.round(img.height*1.35)
  const c=sheet.getContext('2d')!
  c.drawImage(img,0,top)
  const grad=c.createLinearGradient(0,0,0,top+img.height*.17)
  grad.addColorStop(0,night?'#101533':'#03202c')
  grad.addColorStop(.79,night?'#222b63':'#014647')
  grad.addColorStop(1,night?'#222b6300':'#01464700')
  c.fillStyle=grad
  c.fillRect(0,0,sheet.width,top+img.height*.17)
  const horizon=c.createLinearGradient(0,top+img.height*.85,0,top+img.height)
  horizon.addColorStop(0,night?'#948acf00':'#e99e6b00')
  horizon.addColorStop(1,night?'#948acf':'#e99e6b')
  c.fillStyle=horizon
  c.fillRect(0,top+img.height*.85,sheet.width,img.height*.5)
  return sheet
}

export class Sky {
  layer?:HTMLCanvasElement
  app?:Engine
  c?:CanvasRenderingContext2D
  pieces:Source[]=[]
  sprites:Sprite[]=[]
  w=0
  h=0
  constructor(){
    if(typeof Image!=='undefined') void this.load().catch(()=>this.fallback())
  }
  async load(){
    const imgs=await Promise.all(['day','night','arches'].map(async id=>{
      const img=document.getElementById(id) as HTMLImageElement
      await img.decode()
      return img
    }))
    this.pieces=[extend(imgs[0],false),extend(imgs[1],true),imgs[2],glow()]
    const layer=document.createElement('canvas')
    const app=new PIXI.Application()
    await app.init({canvas:layer,preference:'webgl',background:0x12313e,autoStart:false,
      width:innerWidth,height:innerHeight,resolution:Math.min(devicePixelRatio,1.5),events:false})
    for(let i=0;i<83;i++) {
      const sprite=PIXI.Sprite.from(this.pieces[Math.min(i,3)])
      if(i>=3)sprite.blendMode='add'
      app.stage.addChild(sprite)
      this.sprites.push(sprite)
    }
    layer.addEventListener('webglcontextlost',()=>this.fallback(),{once:true})
    this.app=app
    this.mount(layer,'webgl')
  }
  mount(layer:HTMLCanvasElement,mode:string){
    this.layer?.remove()
    layer.id='sky'
    layer.setAttribute('aria-hidden','true')
    this.layer=layer
    document.body.prepend(layer)
    document.body.dataset.renderer=mode
    this.w=this.h=0
  }
  fallback(){
    this.app=undefined
    const layer=document.createElement('canvas')
    this.c=layer.getContext('2d')!
    this.mount(layer,'canvas')
  }
  place(i:number,x:number,y:number,w:number,h:number,a:number) {
    if(this.app){
      const s=this.sprites[i]
      s.visible=a>0
      s.x=x;s.y=y;s.width=w;s.height=h;s.alpha=a
    }else if(this.c&&a>0){
      this.c.globalAlpha=a
      this.c.drawImage(this.pieces[Math.min(3,i)],x,y,w,h)
    }
  }
  draw(w:number,h:number,x:number,t:number,night:number,home:boolean,still:boolean) {
    if(!this.layer||!this.pieces.length)return
    if(this.w!==w||this.h!==h){
      this.w=w;this.h=h
      if(this.app)this.app.renderer.resize(w,h)
      else {this.layer.width=w;this.layer.height=h}
    }
    const portrait=h>w*1.05
    const d=still?0:x
    const ratio=this.pieces[0].width/this.pieces[0].height*1.97
    const height=Math.max(w/ratio,h*(portrait ? .62:.87))
    const width=height*ratio
    const top=portrait?h*.205:Math.min(0,h*.24-height*.28)
    const offset=Math.min(width-w,Math.max(0,width*.766-w*(portrait ? .64:.76)+Math.sin(d*.003)*w*.15))
    const drift=still?0:Math.sin(t*.38)*h*.003
    this.place(0,-offset,top-.62*height+drift,width,height*1.97,1)
    const whale=clamp(width*(portrait ? .41:.5)-w*.53+Math.sin(d*.003-1.6)*w*.21,0,width-w)
    this.place(1,-whale,top-.62*height-drift,width,height*1.97,night)
    const len=Math.max(w,h)
    const distance=w+len*.5
    const sx=w+len*.25-((d*len*.0029)%distance)
    const size=len*(portrait ? .3:.24)
    this.place(2,sx-size*.5,h*(.45+.06*Math.sin(d*.008))+drift*2,size,size*2/3,
      home||still?0:clamp(x/50,0,1)*.68)
    for(let i=0;i<80;i++){
      const depth=noise(93,i)
      const u=(noise(53,i)*w-d*(.4+depth*2.7)-t*depth*7)%w
      const v=h*(.04+noise(44,i)*.77)+Math.sin(t*.7+i)*11
      const size=(2+depth*depth*11)*clamp(h/720,.7,1.4)
      this.place(i+3,u<0?u+w:u,v,size,size,.39+.35*Math.sin(i*3+t*1.1))
    }
    if(this.app){
      try{this.app.render()}catch{this.fallback()}
    }
  }
}
