// Unités du monde : mètre, seconde, radian. L’axe vertical pointe vers le haut.
export const TUNE = {
  step: 1 / 120,
  cruise: 14.5,
  minSpeed: 12,
  maxSpeed: 22,
  gravity: 18.5,
  impulse: 10.2,
  wingImpulse: 12,
  spinDelay: 0.14,
  spinSpeed: Math.PI * 2 / 0.8,
  buffer: 0.12,
  perfectAngle: 0.26,
  tumbleAngle: 1.24,
  comboWindow: 5.2,
  flowGoal: 100,
  firstRock: 54,
  pitch: 62,
  defaultSeed: 728194
} as const

export const TAU = Math.PI * 2
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const angle = (n: number) => Math.atan2(Math.sin(n), Math.cos(n))
