import { clamp, mix } from './config.ts'
import { noise } from './world.ts'
import { disc, polygon, sky } from './sky.ts'
import type { Run } from './run.ts'

type Pen = CanvasRenderingContext2D
function traveler(c: Pen, t: number, run: Run) {
  c.save()
  c.rotate(-run.rotation)
  const crouch = run.impact > 0 ? Math.sin(Math.PI * run.impact/.21) : 0
  // Une lame fendue et une voile en éventail forment la silhouette du voyageur.
  if (run.wing) {
    for(let i=0;i<5;i++){
      const d = 19 + i*8
      polygon(c, i%2 ? '#f8a940' : '#ffe990',-4,-28,-d,-40-i*7,-d+3,-27-i*6,-4,-12)
    }
  }
  polygon(c,'#190f31',-29,-7,-13,-5,18,-5,30,-10,23,-3,11,0,-13,0,-22,-2)
  polygon(c,'#ffe093',-29,-7,14,-5,30,-10,23,-6,9,-3,-18,-4)
  c.scale(1,1-crouch*.21)
  polygon(c,'#18112d',-9,-22,4,-21,14,-16,11,-7,15,-5,6,-5,6,-13,-1,-15,-11,-6,-6,-5,-19,-5,-14,-13)
  polygon(c,'#231735',-6,-37,6,-36,10,-29,20,-28,10,-25,2,-27,4,-18,-12,-12,-22,-14,-13,-24)
  polygon(c,'#48858b',-5,-35,7,-34,3,-23,-10,-15,-20,-14,-10,-23)
  polygon(c,'#193d52',-6,-32,7,-33,-2,-23,-17,-18)
  polygon(c,'#ffd891',-1,-31,2,-30,-7,-17,-10,-16)
  for(let i=0;i<2;i++){
    c.beginPath()
    for(let j=0;j<=46;j++){
      const x=j*1.6, y=-34+Math.sin(j*.19-t*4+i)*j*.13-i*4
      c.lineTo(-x,y)
    }
    for(let j=46;j>=0;j--){
      const x=j*1.6, y=-34+Math.sin(j*.19-t*4+i)*j*.13-i*4
      c.lineTo(-x,y+(1-j/46)*(i ? 4 : 7))
    }
    c.fillStyle=i ? '#ffe19a' : '#fc642b'
    c.fill()
  }
  polygon(c,'#251637',-5,-44,0,-50,8,-49,14,-43,12,-36,6,-32,-5,-35)
  polygon(c,'#fff1c1',-8,-48,4,-54,11,-50,16,-44,4,-45,0,-36,-8,-34,-6,-43)
  polygon(c,'#eda356',0,-44,-8,-34,-12,-35,-6,-45)
  polygon(c,'#f9b844',-5,-37,10,-34,8,-31,-7,-32)
  disc(c,10,-41,1.3,'#fff6b8')
  c.restore()
}

function rock(c: Pen, x: number, y: number, w: number, h: number) {
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  polygon(c,'#21152f',-1,.13,-.77,-.32,-.24,-1.03,.12,-.86,.34,-.38,.71,-.64,1,.13)
  polygon(c,'#71314b',-.91,-.02,-.24,-1.03,-.33,-.28,.05,0)
  polygon(c,'#ffb96a',-1,.04,-.77,-.32,-.24,-1.03,.12,-.86,-.2,-.89,-.62,-.28)
  polygon(c,'#e08155',.25,-.28,.71,-.64,.52,-.19)
  c.restore()
}

export class Scene {
  c: Pen
  w = 0
  h = 0
  camera = 0
  scale = 0
  constructor(canvas: HTMLCanvasElement) {
    this.c = canvas.getContext('2d', {alpha:false})!
    this.resize()
  }
  resize() {
    this.w = innerWidth
    this.h = innerHeight
    const ratio = Math.min(2, devicePixelRatio, 2200/this.w)
    this.c.canvas.width = Math.round(this.w*ratio)
    this.c.canvas.height = Math.round(this.h*ratio)
    this.c.setTransform(ratio,0,0,ratio,0,0)
    this.scale = 0
  }

  draw(r: Run, time: number, delta: number, home: boolean, still: boolean) {
    const {w,h,c} = this, t = still ? 0 : time
    const portrait = h > w*1.05
    const zoom = Math.min(h/27, w/(portrait ? 34 : 55))
    const target = zoom*(still ? 1 : 1 - (r.vx-14.5)*.014)
    const follow = mix(r.world.height(r.x), r.world.height(r.x + 7),.26) + Math.max(0,r.y-r.world.height(r.x))*.36
    if (!this.scale || home || r.time===0) {
      this.scale=target
      this.camera=follow
    }
    this.scale=mix(this.scale,target,1-Math.exp(-delta*3))
    this.camera=mix(this.camera,follow,1-Math.exp(-delta*6))
    const z=this.scale, px=w*(portrait ? .19 : .245)
    const y0=h*(home ? .79 : portrait ? .72 : .71) + this.camera*z
    const screenY=(x: number) => y0-r.world.height(x)*z
    sky(c,w,h,r.x*(still ? .16 : 1),t,r.flow/100,r.mode==='zen')
    // Un seul contour partagé par le sol, le liseré et les strates.
    const terrain = new Path2D()
    const stride = clamp(z*.27,3,10)
    for (let x=-8; x<w+stride+1; x+=stride) terrain.lineTo(x,screenY(r.x+(x-px)/z))
    terrain.lineTo(w+12,h+5); terrain.lineTo(-12,h+5)
    const ink=c.createLinearGradient(0,h*.53,0,h)
    ink.addColorStop(0,'#72273b')
    ink.addColorStop(.55,'#38182f')
    ink.addColorStop(1,'#180f27')
    c.fillStyle=ink
    c.fill(terrain)
    c.save()
    c.clip(terrain)
    for(let j=0;j<6;j++){
      c.save()
      c.translate(0,[0,3,6,12,22,32][j]*Math.max(.5,h/800))
      c.strokeStyle=['#ffe19f','#e9743f','#a84439','#ff8d4e52','#fa75452b','#ec70412e'][j]
      c.lineWidth=(j<2 ? 5 : j===2 ? 3 : 1)*Math.max(.6,h/800)
      c.stroke(terrain)
      c.restore()
    }
    for(let j=0;j<155;j++) {
      const x=wrapX(noise(257,j)*w-r.x*z,w)
      const y=screenY(r.x+(x-px)/z)+2+noise(444,j)**2*68
      c.fillStyle=j%3 ? '#ffad6e45' : '#270f29c9'
      c.fillRect(x,y,1+noise(77,j)*4,1.3)
    }
    c.restore()
    if (!home) for(const gate of r.gates) {
      const x=px+(gate.x-r.x)*z
      if(x < -6*z || x>w+6*z) continue
      rock(c,x,screenY(gate.x),z,gate.h*z)
      for (const s of gate.sparks) if (!s.taken) {
        const a=px+(s.x-r.x)*z, b=y0-s.y*z+Math.sin(t*3+s.x)*1.5
        const d=clamp(z*.26,4,10)
        disc(c,a,b,d*1.8,'#ffcf723d')
        polygon(c,'#a24e35',a-d*.86,b,a,b-d*1.35,a+d*.86,b,a,b+d*1.35)
        polygon(c,'#fff9af',a-d*.66,b,a,b-d,a+d*.66,b,a,b+d)
        polygon(c,'#ffba33',a,b-d,a+d*.66,b,a,b+d)
      }
    }
    const py=y0-r.y*z
    if(!still) for(let j=0;j<(home ? 17 : 50);j++) {
      const q=wrapX(noise(191,j)+t*(home ? .31 : .95),1)
      const a=px-q*z*(home ? 6 : 8)-z*.35
      const b=(r.grounded ? screenY(r.x+(a-px)/z) : py) - (q*noise(49,j)*2.1)*z
      c.globalAlpha=1-q
      disc(c,a,b,noise(222,j)*2+.6,r.ready||r.wing ? '#fff7b2' : '#ffba65')
    }
    c.globalAlpha=1
    c.save()
    c.translate(px,py)
    const size = clamp(z/28,portrait ? .61 : .56,1.85)*(home ? 1.24 : 1)
    c.scale(size,size)
    traveler(c,t,r)
    c.restore()
    if(r.flash>0 && !still) {
      c.fillStyle='rgba(103,21,59,'+r.flash*.3+')'
      c.fillRect(0,0,w,h)
    }
  }
}

function wrapX(x: number, width: number) { return ((x%width)+width)%width }
