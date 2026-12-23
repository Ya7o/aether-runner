import { clamp, mix } from './config.ts'
import { noise } from './world.ts'
import { phase, Sky } from './sky.ts'
import type { Run } from './run.ts'

type Pen=CanvasRenderingContext2D
const TAU=Math.PI*2
function dot(c:Pen,x:number,y:number,r:number,fill:string){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
}
function path(c:Pen,color:string,d:string){
  c.fillStyle=color;c.fill(new Path2D(d))
}
function line(c:Pen,color:string,width:number,...points:number[]){
  c.beginPath();c.moveTo(points[0],points[1])
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function traveler(c: Pen, t: number, run: Run) {
  c.save()
  const air=run.grounded?0:Math.min(1,run.air*5)
  const crouch=(run.impact>0?Math.sin(Math.PI*run.impact/.21):0)*8
  const hips=-25+crouch+air*4+Math.sin(t*4)*1.2
  c.rotate(-run.rotation)
  c.lineCap=c.lineJoin='round'
  const ink='#07172b',gold='#ffd77d'
  if(run.wing){
    for(let i=0;i<6;i++){
      c.save();c.translate(-5,-28);c.rotate(.17*i+.08*Math.sin(t*6))
      path(c,i%2?'#ffcd66':'#fff7c0','M0 0Q-42 -19 -82 -6Q-55 2 0 0');c.restore()
    }
  }
  path(c,ink,'M-41 -11 Q-32 -4 13 -5 Q30 -5 43 -15 Q38 -1 19 0 L-26 0 Q-36 -1 -41 -11')
  path(c,gold,'M-40 -9 Q-15 -1 25 -6 Q36 -8 43 -15 Q37 -3 17 -3 L-20 -3 Z')
  line(c,ink,8,-5,hips,-4,-15,-18,-6,-12,-6)
  line(c,ink,8,-3,hips,13+air*3,hips+5,9,-7,16,-6)
  line(c,'#376374',2,0,hips-2,15+air*3,hips+3,11,-11)
  c.translate(-3,hips)
  c.rotate(.11+air*.22+crouch*.02)
  line(c,ink,6,6,-18,17,-9-air*14,28,-10-air*18)
  path(c,ink,'M-9 -16 Q-4 -28 9 -23 L11 -5 L21 2 Q-2 12 -29 3 Q-17 -2 -9 -16')
  path(c,'#087780','M-7 -18 L9 -22 L8 -3 Q-6 7 -26 2 Q-15 -1 -7 -18')
  path(c,'#ffc479','M9 -22 L13 -5 L20 1 L15 1 L9 -3 Z')
  path(c,'#092039','M1 -20 Q6 -13 -14 -9 L-27 -12 Q-10 -12 -6 -20 Z')
  path(c,'#fff6d2','M-9 -23 Q-5 -44 11 -43 Q20 -43 23 -30 L13 -19 Z')
  path(c,'#ecc078','M-10 -24 Q-7 -38 4 -42 Q-4 -33 5 -24 Z')
  path(c,ink,'M7 -29 Q11 -37 23 -33 Q24 -23 14 -21 L8 -22 Z')
  dot(c,18,-30,1.65,'#fff7ac')
  // Les deux pans de tissu se soulèvent au décollage et suivent la rotation.
  for(let k=0;k<2;k++){
    const length=100+18*k
    const strand=(i:number)=>-22-6*k+Math.sin(7*i-t*5+k)*9*i+
      i*(run.vy*1.6+7*Math.sin(t*2.7)-10)
    c.beginPath()
    for(let i=0;i<=40;i++)c.lineTo(13-i*length/40,strand(i/40))
    for(let i=40;i>=0;i--)c.lineTo(13-i*length/40,strand(i/40)+(k?7:4)*(1-i/41))
    c.fillStyle=k?'#ff4924':'#ffb836';c.fill()
  }
  path(c,'#ff5222','M-10 -27 L15 -24 L11 -18 L-7 -20 Z')
  dot(c,6,-21,2.1,'#ffda89')
  c.restore()
}

function rock(c:Pen,x:number,y:number,w:number,h:number){
  c.save();c.translate(x,y);c.scale(w,h)
  path(c,'#160f24','M-1 .16 L-.65 -.68 L-.15 -1.12 L.27 -.9 L.55 -.35 L.82 -.6 L1 .18 Z')
  path(c,'#8e3650','M-.65 -.68 L-.15 -1.12 L-.36 -.28 L-1 .16 Z')
  path(c,'#ff7540','M-1 .13 L-.65 -.68 L-.15 -1.12 L.27 -.9 L-.11 -.96 L-.52 -.55 Z')
  path(c,'#ffac58','M-.15 -.66 L.06 -.35 L-.12 -.1 L-.26 -.32 Z')
  c.restore()
}

function ridges(c:Pen,w:number,h:number,d:number,night:number){
  const u=Math.min(h,w*1.05)
  for(let j=0;j<2;j++){
    const scroll=d*(j?1.9:.7)
    const floor=(x:number)=>h*(.705+.068*j)+u*(.038*Math.sin((x+scroll)/u*5+j*3)+
      .019*Math.cos((x+scroll)/u*11+j)+.009*Math.sin((x+scroll)/u*22))
    const color=(j?['#2d5557','#454578']:['#b97d61','#8176a2'])[night>.5?1:0]
    c.save()
    c.globalAlpha=j ? .77:.43
    c.fillStyle=color
    c.beginPath();c.moveTo(-2,h)
    for(let x=-2;x<w+6;x+=4)c.lineTo(x,floor(x))
    c.lineTo(w+5,h);c.fill()
    const spacing=u*.32
    for(let i=Math.floor(scroll/spacing)-1;i<=(scroll+w)/spacing;i++){
      const origin=i*spacing-scroll
      for(let k=0;k<6;k++){
        const x=origin+noise(i,k)*.1*u
        const height=(.012+.085*noise(i+57,k))*u
        const y=floor(x)
        c.beginPath()
        c.moveTo(x,y-height)
        c.quadraticCurveTo(x-height*.16,y-height*.21,x-height*.065,y+3)
        c.lineTo(x+height*.09,y+3)
        c.quadraticCurveTo(x+height*.12,y-height*.19,x,y-height)
        c.fill()
      }
    }
    c.restore()
  }
}

function swifts(c:Pen,w:number,h:number,t:number,d:number,home:boolean) {
  const size=clamp(h/760,.55,1.4)
  const origin=w*.54+Math.sin(t*.13)*w*.12-(d*1.1)%(w*1.32)
  for(let i=0;i<7;i++){
    const dx=(i-3)*20*size
    const x=(origin+dx+w*1.48)%(w*1.32)-w*.16
    const y=h*(home ? .53:.4)+Math.sin(i*12.3+t*.84)*8+Math.abs(dx)*.24
    c.save();c.translate(x,y);c.scale(size,size*(Math.sin(t*5+i)*.67+.55))
    path(c,'#153044','M-9 -4 Q-4 -5 0 -1 Q5 -6 10 -5 Q5 -4 0 2 Q-3 -2 -9 -4')
    c.restore()
  }
}

export class Scene {
  c:Pen
  w=0
  h=0
  scale=0
  camera=0
  sky=new Sky()
  count=0
  burst=0
  origin={x:0,y:0}
  constructor(canvas:HTMLCanvasElement) {
    this.c=canvas.getContext('2d')!
    this.resize()
  }
  resize(){
    this.w=innerWidth;this.h=innerHeight
    const ratio=Math.min(2,devicePixelRatio,2400/Math.max(this.w,this.h))
    this.c.canvas.width=Math.round(this.w*ratio)
    this.c.canvas.height=Math.round(this.h*ratio)
    this.c.setTransform(ratio,0,0,ratio,0,0)
    this.scale=0
  }
  draw(r: Run, time:number, delta:number, home:boolean, still:boolean){
    const {w,h,c}=this,t=still?0:time
    const portrait=h>w*1.05
    const zoom=Math.min(h/22,w/(portrait?32:48))
    const target=zoom*(still?1:1-(r.vx-14.5)*.014)
    const follow=mix(r.world.height(r.x),r.world.height(r.x+7),.26)+Math.max(0,r.y-r.world.height(r.x))*.36
    if(!this.scale||home||r.time===0){this.scale=target;this.camera=follow}
    this.scale=mix(this.scale,target,1-Math.exp(-delta*3))
    this.camera=mix(this.camera,follow,1-Math.exp(-delta*6))
    const z=this.scale,px=w*(home?(portrait ? .31:.28):(portrait ? .22:.255))
    const y0=h*(home?(portrait ? .745:.76):.724)+this.camera*z
    const screenY=(x:number)=>home&&!portrait
      ? y0-r.world.height(r.x)*z+Math.sin((x-px)*5/w)*h*.081
      : y0-r.world.height(r.x+(x-px)/z)*z
    const night=phase(r.time)
    this.sky.draw(w,h,r.x,t,night,home,still)
    c.clearRect(0,0,w,h)
    const d=still?0:r.x
    swifts(c,w,h,t,d,home)
    ridges(c,w,h,d,night)
    const ground=new Path2D()
    for(let x=-5;x<w+12;x+=4)ground.lineTo(x,screenY(x))
    ground.lineTo(w+12,h+5);ground.lineTo(-5,h+5)
    const ink=c.createLinearGradient(0,h*.53,0,h)
    ink.addColorStop(0,'#1b4c4e');ink.addColorStop(.68,'#092732');ink.addColorStop(1,'#061626')
    c.fillStyle=ink;c.fill(ground)
    c.save();c.clip(ground)
    const unit=clamp(h/680,.6,1.4)
    for(let j=0;j<5;j++){
      c.save();c.translate(0,[0,3,7,13,16][j]*unit)
      c.strokeStyle=['#fff9c1','#ffbc5d','#ec7239','#ee6b331f','#ffca601c'][j]
      c.lineWidth=[7,4,3,14,1][j]*unit;c.stroke(ground);c.restore()
    }
    const offset=r.x*z
    for(let j=0;j<340;j++){
      const x=wrap(noise(257,j)*w-offset,w)
      const depth=noise(444,j)**2
      const y=screenY(x)+(1+depth*94)*unit
      c.fillStyle=depth<.08?'#ffd57499':'#63a7a328'
      c.fillRect(x,y,1+noise(37,j)*6,unit*1.4)
    }
    c.restore()
    // Graminées au bord du chemin, groupées selon les coordonnées du monde.
    const spacing=unit*92
    for(let i=Math.floor(offset/spacing);i<(offset+w)/spacing;i++){
      const origin=i*spacing-offset+noise(i,5)*48*unit
      for(let j=0;j<12;j++){
        const x=origin+noise(i,j)*23*unit,y=screenY(x)
        const height=noise(i+42,j)*unit*13
        c.beginPath()
        c.moveTo(x-1,y+1)
        c.quadraticCurveTo(x,y-height*.4,x-height*noise(i,j+1),y-height)
        c.lineTo(x+1,y+1)
        c.fillStyle=j%3?'#ffc971':'#ffe6a5'
        c.fill()
      }
    }
    if(!home)for(const gate of r.gates){
      const x=px+(gate.x-r.x)*z
      if(x< -6*z||x>w+6*z)continue
      rock(c,x,screenY(x),z,gate.h*z)
      for(const s of gate.sparks)if(!s.taken){
        const a=px+(s.x-r.x)*z,b=y0-s.y*z+Math.sin(t*3+s.x)*1.5
        const rad=clamp(z*.31,5,12)
        c.save();c.translate(a,b);c.scale(rad,rad)
        c.shadowBlur=14;c.shadowColor='#ff8d00'
        path(c,'#c96913','M0 -1.46 L.83 0 L0 1.46 L-.83 0Z')
        path(c,'#fffbb0','M0 -1.25 L.6 0 L0 1.25 L-.6 0Z')
        path(c,'#ffad17','M0 -1 L.5 0 L0 1 Z')
        c.restore()
      }
    }
    const py=y0-r.y*z
    if(!r.collected)this.burst=0
    if(!still&&r.collected>this.count){
      this.burst=.32
      this.origin={x:r.x,y:r.y+.5}
    }
    this.count=r.collected
    if(this.burst>0&&!still){
      const a=px+(this.origin.x-r.x)*z,b=y0-this.origin.y*z
      const u=1-this.burst/.32
      c.globalAlpha=1-u
      for(let i=0;i<12;i++){
        const angle=i*TAU/12
        const reach=z*(.4+u*(1+noise(i,5)))
        dot(c,a+Math.cos(angle)*reach,b+Math.sin(angle)*reach+u*u*z,2,'#fff5b4')
      }
      this.burst=Math.max(0,this.burst-delta)
      c.globalAlpha=1
    }
    if(!still)for(let j=0;j<55;j++){
      const q=wrap(noise(191,j)+t*(home ? .4:.96),1)
      const a=px-q*z*10-z*.35
      const b=(r.grounded?screenY(a):py)-q*noise(49,j)*z*(r.impact>0?3:1.75)
      c.globalAlpha=1-q
      dot(c,a,b,noise(222,j)*2.1+.4,r.ready||r.wing?'#fff7b2':'#ffb863')
    }
    c.globalAlpha=1
    c.save();c.translate(px,py)
    const size=clamp(z/32,portrait ? .58:.49,1.45)*(home?1.39:1)
    c.scale(size,size)
    if(home&&!portrait)c.rotate(Math.atan(h*.405/w)+r.rotation)
    traveler(c,t,r)
    c.restore()
    if(r.flash>0){
      c.fillStyle='rgba(227,70,20,'+r.flash*.34+')'
      c.fillRect(0,0,w,h)
    }
  }
}
function wrap(x:number,width:number){return ((x%width)+width)%width}
