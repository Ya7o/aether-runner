import { noise } from './world.ts'
import { TAU, mix } from './config.ts'

type Pen = CanvasRenderingContext2D
const wrap = (n: number, width: number) => ((n % width) + width) % width

export function polygon(c: Pen, color: string, ...points: number[]) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1])
  c.closePath()
  c.fill()
}

export function disc(c: Pen, x: number, y: number, r: number, fill: string | CanvasGradient) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

function arc(c: Pen, r: number, start: number, end: number, width: number, color: string) {
  c.beginPath()
  c.arc(0, 0, r, start, end)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function star(c: Pen, x: number, y: number, size: number, color: string) {
  polygon(c, color, x, y-size, x+size*.19, y-size*.19, x+size*.68, y,
    x+size*.19, y+size*.19, x, y+size, x-size*.19, y+size*.19,
    x-size*.68, y, x-size*.19, y-size*.19)
}

// Cadran suspendu. Les claveaux s'écartent sur le flanc exposé au vent.
function sundial(c: Pen, x: number, y: number, r: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(r / 200, r / 200)
  const glow = c.createRadialGradient(0, 0, 32, 0, 0, 380)
  glow.addColorStop(0, '#ffefafcc')
  glow.addColorStop(.38, '#ffc28173')
  glow.addColorStop(1, '#ffb16200')
  disc(c, 0, 0, 380, glow)
  const sun = c.createLinearGradient(0, -89, 0, 88)
  sun.addColorStop(0, '#fffcdc')
  sun.addColorStop(1, '#ffdb88')
  disc(c, 0, 2, 91, sun)
  arc(c, 104, 0, TAU, 1, '#fff5b9ab')
  arc(c, 134, -.47, 4.5, 1.4, '#ffe4a3b8')
  arc(c, 215, 0, TAU, 1, '#ffd9a382')
  arc(c, 230, 3.35, 5.84, 0.8, '#ffd9a388')
  for (let j = 0; j < 40; j++) {
    const a = j * TAU / 40
    if (j === 25 || j === 27 || j === 33 || j === 34 || j === 38) continue
    const n = noise(11, j)
    const lift = [26, 32, 35, 37].includes(j) ? (j === 26 ? 33 : 12) + Math.sin(t*.5+j)*5 : 0
    const radius = 178 + lift + n*4
    const thickness = j % 5 === 0 ? 34 : 24 + n * 4
    const from = a + .005, to = a + TAU / 40 - .004
    arc(c, radius + 5, from, to, thickness + 3, '#743f59')
    arc(c, radius, from, to, thickness, j%5===0 ? '#a85648' : n > .53 ? '#b76551' : '#9a514d')
    arc(c, radius - thickness*.44, from, to, 4.5, '#ffc47a')
    arc(c, radius - 5, from, to, 1.5, '#e78f59')
    if (j%5 === 0) {
      const b = (from+to)/2
      star(c, Math.cos(b)*radius, Math.sin(b)*radius, 8, '#ffdf8d')
    }
  }
  for (let i=0; i<17; i++) {
    const a = 3.9 + noise(877,i)*2.46, h = noise(522,i)
    const d = 170 + 95 * h + 5*Math.sin(i+t*.45)
    c.save()
    c.translate(d*Math.cos(a),d*Math.sin(a))
    c.rotate(a)
    const s = 1.3 + noise(319,i)*5.5
    polygon(c,'#97525e',-s,-s, s,-s*.75, s*.6,s*1.6,-s*.7,s)
    c.restore()
  }
  c.rotate(.05*Math.sin(t*.1))
  for (const a of [3.41, 5.11, 5.82]) {
    const d = a === 5.11 ? 230 : 215
    star(c, d*Math.cos(a), d*Math.sin(a), a===5.11 ? 13 : 7, '#fff4bd')
  }
  c.restore()
}

// Pics anguleux à deux versants. La graine visuelle est indépendante du parcours.
function cliffs(c: Pen, w: number, h: number, x: number, i: number, unit: number, lit: string, dark: string) {
  const pitch = unit * (.29 + .04*i)
  const scroll = x * unit * (0.0015 + .0021*i)
  const base = h*(.69 + .036*i)
  const start = Math.floor(scroll/pitch)-2
  for (let j = start; j < start + w/pitch+5; j++) {
    const n = noise(33+i, j), n2 = noise(867+i, j)
    const left = j*pitch - scroll
    const peak = left + pitch*(.32+n*.5)
    const height = unit * (.085 + .27*n2) * (1-i*.11)
    const y = base-height, span = pitch*(.12+noise(212+i,j)*.53)
    const edge = peak+span*(.12+noise(15+i,j)*.64)
    polygon(c,lit, left-pitch*.5,base, peak-span,y+height*.45,peak-span*.45,y+height*.32,
      peak-span*.2,y+7,peak,y,edge,y+3,edge+2,y+height*.17,edge+span*.28,y+height*.21,
      edge+span*.47,y+height*.5,left+pitch*1.6,base)
    polygon(c,dark, left-pitch*.5,base,peak-span,y+height*.45,peak-span*.45,y+height*.32,
      peak-span*.2,y+7,peak,y,peak-span*.05,y+height*.26,peak+span*.16,y+height*.34,
      peak-span*.26,y+height*.77,peak+span*.5,y+height*.55,peak+pitch*.45,base)
  }
}

function ruins(c: Pen, w: number, h: number, x: number, u: number) {
  const spacing = u*1.8
  const p = wrap(.87*w - x*u*.0105 + u*.72,spacing) - u*.72
  for (let j=p; j<w+u*.36; j+=spacing) {
    c.save()
    c.translate(j,h*.71)
    c.scale(u/800,u/800)
    for (let k=0;k<6;k++) {
      const a = -160+k*82, y = -118+k*3
      c.fillStyle = '#9b4752'
      c.beginPath()
      c.moveTo(a,y)
      c.lineTo(a+83,y+2)
      c.lineTo(a+83,76)
      c.lineTo(a+74,76)
      c.lineTo(a+74,y+62)
      c.bezierCurveTo(a+74,y+4,a+9,y+4,a+9,y+62)
      c.lineTo(a+9,76)
      c.lineTo(a,76)
      c.fill()
      polygon(c, '#f0804e',a,y,a+82,y+2,a+82,y+5,a,y+3)
    }
    for (const [px, py, width] of [[-170,-149,22],[-13,-213,37],[34,-172,21],[239,-136,18]]) {
      polygon(c, '#813d52',px-5,25,px+2,py+10, px+width*.47,py,px+width,py+7,px+width+4,25)
      polygon(c, '#e47851',px-5,25,px+2,py+10,px+width*.47,py,px+width*.31,py+62,px+width*.23,25)
      polygon(c, '#813d52',px-4,py+21,px+width+3,py+21,px+width+1,py+26,px-4,py+26)
    }
    c.restore()
  }
}

export function sky(c: Pen, w: number, h: number, x: number, t: number, light: number, zen: boolean) {
  const portrait = h > w*1.05
  const u = Math.min(h, w*1.13)
  const cx = w * (portrait ? .725 : .71) - u*.055*Math.sin(x*.003)
  const cy = h * (portrait ? .53 : .42)
  const grad = c.createLinearGradient(0,0,0,h*.82)
  const dawn = ['#372951','#8a4567','#e67f65','#ffbc75','#ffdd98']
  const dusk = ['#171c46','#514982','#ad648a','#f99f76','#f8ca87']
  const a = zen ? .55 : .5-.5*Math.cos(x*.0041)
  for (const [i,stop] of [0,.28,.53,.74,1].entries()) {
    const channels = [1,3,5].map(k=>mix(parseInt(dawn[i].slice(k,k+2),16),parseInt(dusk[i].slice(k,k+2),16),a))
    grad.addColorStop(stop,'rgb('+channels.join(',')+')')
  }
  c.fillStyle = grad
  c.fillRect(0,0,w,h)
  for (let i=0;i<82;i++) {
    const px = noise(179,i)*w, py = noise(257,i)*h*.44
    c.globalAlpha = .23+.46*noise(33,i)+.09*Math.sin(t+i)
    if (i%10) disc(c,px,py,.35+noise(4,i)*.95,'#fff0c8')
    else star(c,px,py,2+noise(1,i)*3,'#fff0c8')
  }
  c.globalAlpha = 1
  sundial(c,cx,cy,u*(portrait ? .21 : .235),t)
  for (let i=0;i<24;i++) {
    const px=wrap(noise(809,i)*(w+u)-x*u*.0011-t*(1+i%3),w+u)-u*.5
    const py=h*(.16+noise(898,i)*.45)
    const dx=u*(.12+noise(743,i)*.37), dy=u*(.002+noise(111,i)*.012)
    polygon(c, i%2 ? '#ffcc952e' : '#ffebbf25',px-dx*.4,py+dy*.5,px+dx*.38,py-dy*.31,
      px+dx*.47,py-dy,px+dx*.69,py,px+dx,py+dy*.1,px+dx*.25,py+dy*.6)
  }
  for (let i=0;i<7;i++) {
    const bx=wrap(w*.47+i*u*.034-t*5,w+120)-60, by=h*.405 -u*.029*Math.sin(.63*i)+3*Math.sin(.77*t+i)
    const size = u*(.006+noise(107,i)*.009)
    const wing = (Math.sin(t*2.35+i)+.5)*.45
    polygon(c,'#623048',bx-size,by-size*wing,bx,by,bx+size,by-size*wing*.75,bx,by+size*.25)
  }
  cliffs(c,w,h,x,0,u,'#ec9776','#d77d6e')
  cliffs(c,w,h,x,1,u,'#dc7757','#b95456')
  const haze = c.createLinearGradient(0,h*.45,0,h*.69)
  haze.addColorStop(0,'#ffb26100')
  haze.addColorStop(1,'#ffab5d85')
  c.fillStyle=haze
  c.fillRect(0,h*.45,w,h*.36)
  ruins(c,w,h,x,u)
  for (let i=0;i<4;i++) {
    const base=h*(.665+i*.046)
    const freq=(3.1+i*.7)/u
    const wave = (px:number) => base+u*(.038*Math.sin(px*freq+x*.033*(i+1)+i*4.2)+.037*Math.sin(px*freq*.55+i*2+x*.011*(i+1)))
    c.fillStyle=['#f18a50','#d86141','#b8403b','#832b42'][i]
    c.beginPath()
    for(let px=-8;px<w+9;px+=8) c.lineTo(px,wave(px))
    c.lineTo(w,h); c.lineTo(0,h); c.fill()
    c.strokeStyle= i<2 ? '#ffc06ac4' : '#ef8353ad'
    c.lineWidth=1.6
    c.stroke()
  }
  if (light > .1) {
    c.fillStyle='rgba(255,215,119,'+(light*.055)+')'
    c.fillRect(0,0,w,h)
  }
}
