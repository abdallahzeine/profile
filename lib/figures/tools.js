// Shared drawing and random helpers for the background figures.
export const TAU = Math.PI * 2
export const INK = '#333336'
export const PAPER = '#F4F3EE'
export const SHADE = 'rgba(51, 51, 54, 0.22)'

export const rand = (min, max) => min + Math.random() * (max - min)
export const pick = (list) => list[Math.floor(Math.random() * list.length)]
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const lerp = (a, b, k) => a + (b - a) * k
export const clamp = (value) => Math.min(1, Math.max(0, value))
export const smooth = (k) => k * k * (3 - 2 * k)
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random())
// 0 → 1 → 0 with eased ends, once per period.
export const sway = (t, period) => (1 - Math.cos((t / period) * TAU)) / 2
export const signed = (value, digits = 2) => value.toFixed(digits).replace('-', '−')

export function path(ctx, points) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.stroke()
}

export function plot(ctx, from, to, step, fn) {
  ctx.beginPath()
  for (let x = from; x <= to; x += step) ctx.lineTo(x, fn(x))
  ctx.stroke()
}

export function ring(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.stroke()
}

export function dot(ctx, x, y, r = 6) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

export function arrow(ctx, x1, y1, x2, y2) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = (turn) => [x2 - 12 * Math.cos(angle + turn), y2 - 12 * Math.sin(angle + turn)]
  path(ctx, [[x1, y1], [x2, y2]])
  path(ctx, [head(0.45), [x2, y2], head(-0.45)])
}

export function label(ctx, text, x, y, size = 24, align = 'center') {
  ctx.font = `italic ${size}px "Cambria Math", Cambria, Georgia, serif`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

export function code(ctx, text, x, y, size = 18, align = 'center') {
  ctx.font = `500 ${size}px ui-monospace, Consolas, Menlo, monospace`
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

export function box(ctx, x, y, width, height, paint = 'stroke') {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, 6)
  ctx[paint]()
}

export function thin(ctx, draw, alpha = 0.45, dash = []) {
  ctx.save()
  ctx.lineWidth = 1.6
  ctx.globalAlpha *= alpha
  ctx.setLineDash(dash)
  draw()
  ctx.restore()
}

// Turn a point around the vertical axis, then tip it toward the viewer.
export function project(x, y, z, yaw, pitch = 0.55) {
  const across = x * Math.cos(yaw) - y * Math.sin(yaw)
  const depth = x * Math.sin(yaw) + y * Math.cos(yaw)
  return [across, depth * Math.sin(pitch) - z * Math.cos(pitch)]
}

// Wireframe of height(x, y) over [-1, 1]². Returns the point projector.
export function surface(ctx, height, yaw) {
  const steps = range(19).map((i) => -1 + i / 9)
  const at = (x, y) => project(x * 125, y * 125, height(x, y), yaw)
  ctx.save()
  ctx.lineWidth = 1.6
  ctx.globalAlpha *= 0.75
  for (const a of steps) {
    path(ctx, steps.map((b) => at(a, b)))
    path(ctx, steps.map((b) => at(b, a)))
  }
  ctx.restore()
  return at
}
