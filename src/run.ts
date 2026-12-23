import { TUNE as C, TAU, clamp, angle } from './config.ts'
import { World, type Gate } from './world.ts'

export type Mode = 'voyage' | 'zen' | 'tour'
export type Cue = 'jump' | 'spark' | 'wing' | 'touch' | 'perfect' | 'flip' | 'miss' | 'end'
export type Reason = 'roche' | 'rotation' | 'arrivée'

export class Run {
  world: World
  mode: Mode
  cue: (name: Cue) => void
  gates: Gate[] = []
  nextGate = 0
  time = 0
  x = 0
  y: number
  vx: number = C.cruise
  vy = 0
  grounded = true
  held = false
  buffer = 0
  air = 0
  turn = 0
  rotation = 0
  launchSlope = 0
  wing = false
  flow = 0
  collected = 0
  bonus = 0
  chain = 0
  chainLeft = 0
  flips = 0
  jumped = 0
  cleared = 0
  misses = 0
  flash = 0
  impact = 0
  ended: Reason | null = null
  banner = ''
  bannerUntil = 0

  constructor(mode: Mode, seed: number, cue: (name: Cue) => void = () => {}) {
    this.mode = mode
    this.world = new World(seed)
    this.cue = cue
    this.y = this.world.height(0)
    this.rotation = Math.atan(this.world.slope(0))
    this.fill()
  }

  get score() { return Math.floor(this.x) + this.bonus }
  get ready() { return this.flow >= C.flowGoal }

  private fill() {
    while (this.gates.length && this.gates[0].x < this.x - 100) this.gates.shift()
    while (!this.gates.length || this.gates[this.gates.length - 1].x < this.x + 180) {
      this.gates.push(this.world.gate(this.nextGate++))
    }
  }

  press() {
    if (this.ended || this.held) return
    this.held = true
    if (this.grounded) this.jump()
    else if (this.vy < 0 && this.y - this.world.height(this.x) < 1.3) this.buffer = C.buffer
  }

  release() { this.held = false }

  private jump() {
    this.wing = this.ready
    if (this.wing) {
      this.flow = 0
      this.show('Envol solaire')
    }
    this.jumped++
    this.grounded = false
    this.turn = this.air = this.buffer = 0
    this.launchSlope = this.world.slope(this.x)
    this.vy = this.launchSlope * this.vx + (this.wing ? C.wingImpulse : C.impulse)
    this.cue(this.wing ? 'wing' : 'jump')
  }

  private show(message: string) {
    this.banner = message
    this.bannerUntil = this.time + 1.1
  }

  private reward(points: number, flow: number) {
    this.bonus += points * Math.max(1, this.chain)
    if (!this.ready && (this.flow += flow) >= C.flowGoal) {
      this.flow = C.flowGoal
      this.show('Envol prêt')
    }
  }

  private fail(reason: Reason) {
    this.misses++
    this.chainLeft = this.chain = this.buffer = 0
    this.flow = Math.max(0, this.flow - 32)
    this.vx = C.minSpeed
    this.flash = 0.4
    if (this.mode !== 'voyage') {
      this.cue('miss')
      if (this.mode==='tour') this.show(reason==='roche'?'Saute juste avant les éclats':'Relâche plus tôt')
    }
    else {
      this.ended = reason
      this.cue('end')
    }
  }

  private land(target: number) {
    const error = Math.abs(angle(this.rotation - target))
    const flips = Math.floor((this.turn + 0.32) / TAU)
    this.grounded = true
    this.wing = false
    this.vy = 0
    this.rotation = target
    this.impact = 0.21
    if (error > C.tumbleAngle) return this.fail('rotation')
    if (error <= C.perfectAngle) {
      this.chain = Math.min(5, this.chain + 1)
      this.chainLeft = C.comboWindow
      this.flips += flips
      this.vx = Math.min(C.maxSpeed, this.vx + 0.65 + flips * 0.55)
      this.show(flips ? (flips === 1 ? 'Salto' : flips + ' saltos') : 'Réception parfaite')
      this.reward(20 + 70 * flips, 10 + flips * 14)
      this.cue(flips ? 'flip' : 'perfect')
    } else {
      this.vx = Math.max(C.minSpeed, this.vx - 1.6)
      this.chain = this.chainLeft = 0
      this.cue('touch')
    }
  }

  private interact() {
    for (const gate of this.gates) {
      const dx = this.x - gate.x
      if (dx < -6 || dx > 6) continue
      for (const spark of gate.sparks) {
        if (this.grounded || spark.taken || Math.abs(spark.x - this.x) > 0.9) continue
        if (Math.abs(spark.y - this.y - 0.5) < 1.45) {
          spark.taken = true
          this.collected++
          this.reward(15, 8)
          this.cue('spark')
        }
      }
      if (gate.passed) continue
      // À vitesse maximale, un pas parcourt moins de 19 cm pour un obstacle de 164 cm.
      if (Math.abs(dx) < 0.82 && this.y - this.world.height(this.x) < gate.h * (1 - 0.53 * Math.abs(dx))) {
        gate.passed = true
        this.fail('roche')
        return
      }
      if (dx > 0.82) {
        gate.passed = true
        this.cleared++
        this.reward(35, 7)
      }
    }
  }

  step() {
    if (this.ended) return
    const dt = C.step
    this.time += dt
    this.impact = Math.max(0, this.impact - dt)
    this.flash = Math.max(0, this.flash - dt)
    this.chainLeft = Math.max(0, this.chainLeft - dt)
    if (!this.chainLeft) this.chain = 0
    if (this.grounded && this.buffer > 0) this.jump()
    this.buffer = Math.max(0, this.buffer - dt)
    if (this.grounded) {
      const accel = (C.cruise - this.vx) * 0.56 - 11 * this.world.slope(this.x)
      this.vx = clamp(this.vx + accel * dt, C.minSpeed, C.maxSpeed)
    }
    this.x += dt * this.vx
    const floor = this.world.height(this.x)
    const target = Math.atan(this.world.slope(this.x))
    if (this.grounded) {
      this.y = floor
      this.rotation = target
    } else {
      this.air += dt
      this.vy -= dt * C.gravity
      this.y += dt * this.vy
      if (this.held && this.air > C.spinDelay) {
        this.turn += dt * C.spinSpeed
        this.rotation = Math.atan(this.launchSlope) + this.turn
      } else if (!this.held) {
        // Freinage vers la pente la plus proche, sans récompenser un tour interrompu à mi-course.
        const correction = clamp(angle(target - this.rotation), -7 * dt, 7 * dt)
        this.rotation += correction
        this.turn = Math.max(0, this.turn + correction)
      }
      if (this.y <= floor) {
        this.y = floor
        this.land(target)
      }
    }
    if (!this.ended) this.interact()
    if(this.mode==='tour' && this.time>=60-dt/2){
      this.time=60
      this.ended='arrivée'
      this.cue('wing')
    }
    this.fill()
  }
}
