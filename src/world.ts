import { TUNE as C } from './config.ts'

// Accès direct par indice. Les appels du décor ne décalent jamais les obstacles.
export function noise(seed: number, index: number) {
  let n = (seed ^ Math.imul(index + 1, 0x9e3779b1)) >>> 0
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

export function parseSeed(value: string | null) {
  const n = Number(value)
  return value && /^\d+$/.test(value) && n <= 0xffffffff ? n : C.defaultSeed
}

export type Spark = { x: number, y: number, taken: boolean }
export type Gate = { x: number, h: number, passed: boolean, sparks: Spark[] }

export class World {
  seed: number
  constructor(seed: number) { this.seed = seed }

  private phase(i: number) {
    return noise(this.seed, i + 100000) * 1.7
  }

  height(x: number) {
    return 2.3 * Math.cos(x * 0.092 + 0.87)
      + 1.35 * Math.cos(x * 0.122 + this.phase(1))
      + 2.1 * Math.sin(x * 0.037 + this.phase(2))
  }

  slope(x: number) {
    return -2.3 * 0.092 * Math.sin(x * 0.092 + 0.87)
      - 1.35 * 0.122 * Math.sin(x * 0.122 + this.phase(1))
      + 2.1 * 0.037 * Math.cos(x * 0.037 + this.phase(2))
  }

  gate(i: number): Gate {
    const x = C.firstRock + i * C.pitch + (i ? 14 * noise(this.seed, i * 2) - 7 : 0)
    const h = 0.85 + noise(this.seed, i * 2 + 1) * 0.36
    const sparks = [-4, 0, 4].map(dx => ({
      x: x + dx, y: this.height(x + dx) + (dx ? 1.9 : 2.55), taken: false
    }))
    return { x, h, passed: false, sparks }
  }
}
