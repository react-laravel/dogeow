import { getBandEnergy, smoothTowards } from './audioData'
import { frameDecay, type VisualizerFrame } from './frame'
import { paletteColor } from './palette'

interface PulseParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  hueShift: number
}

export interface PulseState {
  particles: PulseParticle[]
  bass: number
  /** 低音能量的慢速平均，用于判断节拍 */
  bassAverage: number
  cooldown: number
  mid: number
  treble: number
}

export const createPulseState = (): PulseState => ({
  particles: [],
  bass: 0,
  bassAverage: 0,
  cooldown: 0,
  mid: 0,
  treble: 0,
})

const MAX_PARTICLES = 220
const REDUCED_MAX_PARTICLES = 0

/** 判断当前帧是否为低音节拍：能量明显高于近期平均且过了冷却时间 */
export function isBeat(bass: number, average: number, cooldown: number) {
  return cooldown <= 0 && bass > 0.35 && bass > average * 1.18
}

function spawnBurst(
  state: PulseState,
  cx: number,
  cy: number,
  radius: number,
  strength: number,
  random: () => number
) {
  const count = Math.round(18 + strength * 36)
  for (let i = 0; i < count && state.particles.length < MAX_PARTICLES; i++) {
    const angle = random() * Math.PI * 2
    const speed = 60 + random() * 220 * (0.4 + strength)
    state.particles.push({
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 1 + random() * 2.6,
      hueShift: (random() - 0.5) * 70,
    })
  }
}

/** 低音光环：随低音跳动的光环与节拍时迸发的粒子，外圈细环分别响应中频和高频 */
export function drawPulse(frame: VisualizerFrame, state: PulseState, random = Math.random) {
  const { ctx, width, height, frequency, palette, deltaSeconds, reducedMotion } = frame

  // 每帧完全清除：光晕用叠加混合绘制，保留残影会让它越叠越亮、盖住歌词
  ctx.globalCompositeOperation = 'source-over'
  ctx.clearRect(0, 0, width, height)

  const rawBass = getBandEnergy(frequency, 0, 0.05)
  state.bass = smoothTowards(state.bass, rawBass, 0.7, 0.12)
  state.bassAverage = state.bassAverage * 0.96 + rawBass * 0.04
  state.mid = smoothTowards(state.mid, getBandEnergy(frequency, 0.05, 0.3), 0.5, 0.1)
  state.treble = smoothTowards(state.treble, getBandEnergy(frequency, 0.3, 0.7), 0.5, 0.1)
  state.cooldown = Math.max(0, state.cooldown - deltaSeconds)

  const cx = width / 2
  const cy = height / 2
  const minSide = Math.min(width, height)
  const pulseAmount = reducedMotion ? 0.05 : 0.32
  const radius = minSide * 0.14 * (1 + state.bass * pulseAmount)

  if (!reducedMotion && isBeat(rawBass, state.bassAverage, state.cooldown)) {
    spawnBurst(state, cx, cy, radius, rawBass, random)
    state.cooldown = 0.16
  }

  // 中心光晕（普通混合，不参与叠加发光）：中间保持较暗，最亮处落在主环附近，避免盖住居中的歌词
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 2.4)
  halo.addColorStop(0, paletteColor(palette, 0.04 + state.bass * 0.08))
  halo.addColorStop(0.42, paletteColor(palette, 0.16 + state.bass * 0.22, 0, 4))
  halo.addColorStop(0.6, paletteColor(palette, 0.06 + state.bass * 0.08))
  halo.addColorStop(1, paletteColor(palette, 0))
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 2.4, 0, Math.PI * 2)
  ctx.fill()

  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'

  // 粒子
  const drag = frameDecay(0.97, deltaSeconds)
  const fade = deltaSeconds * 0.9
  const maxParticles = reducedMotion ? REDUCED_MAX_PARTICLES : MAX_PARTICLES
  if (state.particles.length > maxParticles) {
    state.particles.length = maxParticles
  }
  let alive = 0
  for (const particle of state.particles) {
    particle.x += particle.vx * deltaSeconds
    particle.y += particle.vy * deltaSeconds
    particle.vx *= drag
    particle.vy *= drag
    particle.life -= fade
    if (particle.life <= 0) continue

    // 沿速度方向画一小段拖尾，代替整屏残影
    ctx.strokeStyle = paletteColor(palette, particle.life * 0.9, particle.hueShift, 15)
    ctx.lineWidth = particle.size * (0.6 + particle.life * 0.6)
    ctx.beginPath()
    ctx.moveTo(particle.x - particle.vx * 0.035, particle.y - particle.vy * 0.035)
    ctx.lineTo(particle.x, particle.y)
    ctx.stroke()
    state.particles[alive++] = particle
  }
  state.particles.length = alive

  // 主环
  ctx.lineWidth = 2 + state.bass * 4
  ctx.strokeStyle = paletteColor(palette, 0.9, 0, 20)
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.stroke()

  // 中频 / 高频细环
  const rings = [
    { energy: state.mid, scale: 1.55, hueShift: 30 },
    { energy: state.treble, scale: 2.05, hueShift: 60 },
  ]
  ctx.lineWidth = 1.2
  for (const ring of rings) {
    ctx.strokeStyle = paletteColor(palette, 0.2 + ring.energy * 0.7, ring.hueShift, 10)
    ctx.beginPath()
    ctx.arc(cx, cy, radius * ring.scale * (1 + ring.energy * 0.12), 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.globalCompositeOperation = 'source-over'
}
