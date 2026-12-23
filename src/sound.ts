import type { Cue } from './run.ts'

// Les notes commencent au geste, les accords suivent une horloge séparée.
export class Sound {
  context?: AudioContext
  master?: GainNode
  enabled = false
  phrase = 0
  next = 0
  gem = 0

  start() {
    if (!this.enabled) return
    try {
      if (!this.context) {
        this.context = new AudioContext()
        this.master = this.context.createGain()
        this.master.gain.value = 0.24
        this.master.connect(this.context.destination)
      }
      void this.context.resume().catch(() => { this.enabled = false })
    } catch { this.enabled = false }
  }

  suspend() { void this.context?.suspend().catch(() => {}) }

  private tone(hz: number, duration: number, gain: number, delay = 0, end = hz) {
    const ctx = this.context
    if (!ctx || !this.master || !this.enabled) return
    const osc = ctx.createOscillator(), envelope = ctx.createGain()
    const at = ctx.currentTime + delay
    osc.frequency.setValueAtTime(hz, at)
    osc.frequency.exponentialRampToValueAtTime(end, at + duration)
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(gain, at + Math.min(0.25, duration * 0.08))
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    osc.connect(envelope).connect(this.master)
    osc.start(at)
    osc.stop(at + duration + 0.01)
  }

  play(name: Cue) {
    if (name === 'spark') this.tone([659.25, 830.61, 987.77][this.gem++ % 3], 0.48, 0.21)
    if (name === 'jump' || name === 'wing') {
      this.tone(185, 0.3, 0.16, 0, 415)
      if (name === 'wing') [330, 494, 740, 988].forEach((n, i) => this.tone(n, 2, 0.19, i * 0.11))
    }
    if (name === 'touch' || name === 'perfect' || name === 'flip') this.tone(150, 0.18, 0.4, 0, 55)
    if (name === 'perfect' || name === 'flip') this.tone(494, 1, 0.18)
    if (name === 'flip') this.tone(740, 1.4, 0.22, 0.1)
    if (name === 'end' || name === 'miss') this.tone(196, 0.55, 0.34, 0, 73)
  }

  music(flow: number) {
    if (!this.context || !this.enabled || this.context.currentTime < this.next) return
    this.next = this.context.currentTime + 2.4
    const [root, lead] = [[110, 329.63], [82.41, 246.94], [92.5, 277.18], [73.42, 220]][this.phrase++ % 4]
    this.tone(root, 4.5, 0.19)
    this.tone(root * 1.5, 4, 0.12, 0.25)
    this.tone(lead, 2.3, 0.09, 0.5)
    if (flow >= 45) this.tone(lead * 2, 1.9, 0.1, 1.2)
  }
}
