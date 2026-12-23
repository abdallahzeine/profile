// Math figures. Each factory rolls its own random parameters and returns
// draw(ctx, t), with t in seconds. Figures draw in a 400×400 box centred on
// the origin, y pointing down.
import {
  INK, SHADE, TAU, arrow, dot, gauss, label, lerp, path, pick, plot, project, rand, range,
  ring, signed, smooth, surface, sway, thin,
} from './tools'

function unitCircle() {
  const speed = rand(0.9, 1.5)
  return (ctx, t) => {
    const angle = t * speed
    const x = -110 + 80 * Math.cos(angle)
    const y = -80 * Math.sin(angle)
    thin(ctx, () => {
      path(ctx, [[-200, 0], [200, 0]])
      path(ctx, [[-110, -105], [-110, 105]])
      path(ctx, [[x, y], [0, y]])
    }, 0.6, [6, 6])
    ctx.fillStyle = SHADE
    ctx.beginPath()
    ctx.moveTo(-110, 0)
    ctx.lineTo(x, 0)
    ctx.lineTo(x, y)
    ctx.fill()
    ctx.fillStyle = INK
    ring(ctx, -110, 0, 80)
    path(ctx, [[-110, 0], [x, y]])
    plot(ctx, 0, 200, 4, (px) => -80 * Math.sin(angle - px / 32))
    dot(ctx, x, y)
    dot(ctx, 0, y)
    label(ctx, 'y = sin θ', 20, 150)
  }
}

function fourier() {
  const square = Math.random() < 0.5
  const terms = range(Math.floor(rand(3, 7))).map((i) => {
    const n = square ? 2 * i + 1 : i + 1
    return { n, r: (square ? 76 : 58) / n }
  })
  const heightAt = (angle) => terms.reduce((sum, { n, r }) => sum + r * Math.sin(n * angle), 0)
  return (ctx, t) => {
    const angle = t * 1.1
    let x = -110
    let y = 0
    for (const { n, r } of terms) {
      const [cx, cy] = [x, y]
      thin(ctx, () => ring(ctx, cx, cy, r), 0.6)
      x += r * Math.cos(n * angle)
      y -= r * Math.sin(n * angle)
      path(ctx, [[cx, cy], [x, y]])
    }
    thin(ctx, () => path(ctx, [[x, y], [10, y]]), 0.7, [6, 6])
    plot(ctx, 10, 200, 2, (px) => -heightAt(angle - (px - 10) / 30))
    dot(ctx, x, y)
    dot(ctx, 10, y)
    label(ctx, square ? 'Σ sin((2n−1)x) / (2n−1)' : 'Σ sin(nx) / n', 10, 160)
  }
}

function normalDistribution() {
  const bins = 25
  const samples = range(1900).map(() => Math.floor(((gauss() + 3.2) / 6.4) * bins))
  const bell = (x) => 100 - 153 * Math.exp(-((x / 56) ** 2) / 2)
  return (ctx, t) => {
    const counts = new Array(bins).fill(0)
    const shown = Math.min(samples.length, Math.floor(30 + t * 75))
    for (let i = 0; i < shown; i++) if (samples[i] >= 0 && samples[i] < bins) counts[samples[i]]++
    const width = 360 / bins
    ctx.fillStyle = SHADE
    counts.forEach((count, i) => {
      const height = (count / shown) * 1500
      ctx.fillRect(-180 + i * width, 100 - height, width - 2, height)
    })
    ctx.fillStyle = INK
    plot(ctx, -180, 180, 4, bell)
    arrow(ctx, -190, 100, 195, 100)
    for (const [k, name] of [[-2, '−2σ'], [-1, '−σ'], [0, 'μ'], [1, 'σ'], [2, '2σ']]) {
      thin(ctx, () => path(ctx, [[k * 56, 100], [k * 56, bell(k * 56)]]), 0.7, [6, 6])
      label(ctx, name, k * 56, 126, 20)
    }
    label(ctx, `X ~ N(μ, σ²),  n = ${shown}`, 0, 165)
  }
}

function waveEquation() {
  const [frequency, spin] = [rand(7, 11), rand(0, TAU)]
  return (ctx, t) => {
    surface(ctx, (x, y) => {
      const r = Math.hypot(x, y)
      return (38 * Math.sin(r * frequency - t * 3)) / (1 + 2 * r)
    }, spin + t * 0.12)
    label(ctx, '∂²u/∂t² = c²∇²u', 0, 165)
  }
}

function lorenz() {
  let [x, y, z] = [rand(-8, 8), rand(-8, 8), rand(15, 30)]
  const points = range(4600).map(() => {
    const step = 0.008
    const [dx, dy, dz] = [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z]
    x += dx * step
    y += dy * step
    z += dz * step
    return [x, y, z]
  })
  const spin = rand(0, TAU)
  return (ctx, t) => {
    const end = Math.min(points.length, 500 + Math.floor(t * 170))
    const trail = points.slice(0, end).map(([px, py, pz]) =>
      project(px * 6.5, py * 6.5, (pz - 25) * 6.5, spin + t * 0.2, 0.15))
    ctx.lineWidth = 2
    path(ctx, trail)
    dot(ctx, ...trail.at(-1), 8)
    label(ctx, 'ẋ = σ(y − x)', 0, 185)
  }
}

function bezier() {
  const anchors = [[-170, 110], [-110, -140], [100, -150], [170, 100]]
    .map(([x, y]) => ({ x: x + rand(-25, 25), y: y + rand(-20, 20), phase: rand(0, TAU) }))
  const reduce = (points, s) => points.slice(1)
    .map(([x, y], i) => [lerp(points[i][0], x, s), lerp(points[i][1], y, s)])
  return (ctx, t) => {
    const controls = anchors.map(({ x, y, phase }) =>
      [x + 18 * Math.sin(t + phase), y + 18 * Math.cos(t * 0.8 + phase)])
    const curveAt = (s) => reduce(reduce(reduce(controls, s), s), s)[0]
    const s = sway(t, 7)
    let level = controls
    while (level.length > 1) {
      const points = level
      thin(ctx, () => path(ctx, points), 0.7)
      points.forEach(([x, y]) => dot(ctx, x, y, 4.5))
      level = reduce(points, s)
    }
    ctx.lineWidth = 4
    path(ctx, range(41).map((i) => curveAt((i / 40) * s)))
    dot(ctx, ...level[0], 8)
    label(ctx, `B(t),  t = ${s.toFixed(2)}`, 0, 175)
  }
}

function tesseract() {
  const axes = [1, 2, 4, 8]
  const corners = range(16).map((i) => axes.map((bit) => (i & bit ? 1 : -1)))
  const edges = range(16).flatMap((i) => axes.filter((bit) => !(i & bit)).map((bit) => [i, i | bit]))
  const speed = rand(0.45, 0.7)
  const turn = (a, b, angle) =>
    [a * Math.cos(angle) - b * Math.sin(angle), a * Math.sin(angle) + b * Math.cos(angle)]
  return (ctx, t) => {
    const points = corners.map(([x0, y0, z0, w0]) => {
      const [x1, w] = turn(x0, w0, t * speed)
      const [y, z1] = turn(y0, z0, t * speed * 0.6)
      const [x, z] = turn(x1, z1, 0.5)
      const scale = (230 / (3.2 - w)) * (4 / (4.5 - z))
      return [x * scale, y * scale - 15]
    })
    for (const [a, b] of edges) path(ctx, [points[a], points[b]])
    points.forEach(([x, y]) => dot(ctx, x, y, 5))
    label(ctx, '[−1, 1]⁴ ⊂ ℝ⁴', 0, 190)
  }
}

function tangentLine() {
  const [a, b, c] = [rand(0.8, 1.2), rand(1.7, 2.4), rand(0, TAU)]
  const f = (x) => Math.sin(a * x + c) + 0.45 * Math.sin(b * x)
  const slope = (x) => a * Math.cos(a * x + c) + 0.45 * b * Math.cos(b * x)
  return (ctx, t) => {
    const x = lerp(-2.6, 2.6, sway(t, 11))
    const m = slope(x)
    const reach = 85 / Math.hypot(1, m)
    const [sx, sy] = [x * 60, -f(x) * 60]
    thin(ctx, () => {
      arrow(ctx, -190, 0, 190, 0)
      arrow(ctx, 0, 125, 0, -125)
    }, 0.8)
    plot(ctx, -185, 185, 4, (px) => -f(px / 60) * 60)
    thin(ctx, () => path(ctx, [[sx, sy], [sx, 0]]), 0.8, [6, 6])
    ctx.lineWidth = 4
    path(ctx, [[sx - reach, sy + m * reach], [sx + reach, sy - m * reach]])
    dot(ctx, sx, sy, 8)
    label(ctx, `f′(x) = ${signed(m)}`, 0, 165)
  }
}

function riemannSum() {
  const [a, c] = [rand(1.2, 2), rand(0, TAU)]
  const f = (x) => 1.3 + 0.6 * Math.sin(a * x + c) + 0.12 * x
  return (ctx, t) => {
    const n = Math.round(lerp(4, 44, sway(t, 14)))
    const width = 5 / n
    let area = 0
    for (let i = 0; i < n; i++) {
      const height = f((i + 0.5) * width)
      const box = [-170 + i * width * 68, 95 - height * 85, width * 68, height * 85]
      area += height * width
      ctx.fillStyle = SHADE
      ctx.fillRect(...box)
      thin(ctx, () => ctx.strokeRect(...box), 0.8)
    }
    ctx.fillStyle = INK
    plot(ctx, -170, 170, 4, (px) => 95 - f((px + 170) / 68) * 85)
    arrow(ctx, -190, 95, 195, 95)
    label(ctx, `∫ f(x) dx ≈ ${area.toFixed(3)},  n = ${n}`, 0, 145)
  }
}

function taylorSeries() {
  const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1))
  const partial = (x, terms) => range(terms)
    .reduce((sum, k) => sum + ((-1) ** k * x ** (2 * k + 1)) / factorial(2 * k + 1), 0)
  return (ctx, t) => {
    const progress = (t / 1.5) % 7
    const terms = 1 + Math.floor(progress)
    const blend = smooth(Math.min(1, (progress % 1) * 2))
    thin(ctx, () => {
      arrow(ctx, -195, 0, 195, 0)
      arrow(ctx, 0, 125, 0, -125)
    }, 0.8)
    thin(ctx, () => plot(ctx, -190, 190, 4, (px) => -60 * Math.sin(px / 25)), 0.9, [7, 7])
    ctx.save()
    ctx.beginPath()
    ctx.rect(-195, -130, 390, 260)
    ctx.clip()
    ctx.lineWidth = 4
    plot(ctx, -190, 190, 3, (px) => -60 * lerp(partial(px / 25, terms - 1), partial(px / 25, terms), blend))
    ctx.restore()
    label(ctx, `sin x ≈ x − x³/3! + …   (${terms} term${terms > 1 ? 's' : ''})`, 0, 165)
  }
}

function linearMap() {
  const targets = range(3).map(() => {
    const angle = rand(-0.9, 0.9)
    const [sx, sy, shear] = [rand(0.6, 1.4), rand(0.6, 1.3), rand(-0.7, 0.7)]
    return [sx * Math.cos(angle), -sy * Math.sin(angle) + shear, sx * Math.sin(angle), sy * Math.cos(angle)]
  })
  const stops = [[1, 0, 0, 1], ...targets]
  return (ctx, t) => {
    const progress = t / 3
    const from = stops[Math.floor(progress) % stops.length]
    const to = stops[(Math.floor(progress) + 1) % stops.length]
    const blend = smooth(Math.min(1, (progress % 1) * 1.4))
    const [a, b, c, d] = from.map((value, i) => lerp(value, to[i], blend))
    const at = (x, y) => [(a * x + b * y) * 42, -(c * x + d * y) * 42 - 15]
    thin(ctx, () => {
      for (let k = -3; k <= 3; k++) {
        path(ctx, [at(k, -3), at(k, 3)])
        path(ctx, [at(-3, k), at(3, k)])
      }
    }, 0.7)
    ctx.fillStyle = SHADE
    ctx.beginPath()
    for (const corner of [[0, 0], [1, 0], [1, 1], [0, 1]]) ctx.lineTo(...at(...corner))
    ctx.fill()
    ctx.fillStyle = INK
    ctx.lineWidth = 5
    arrow(ctx, ...at(0, 0), ...at(1, 0))
    arrow(ctx, ...at(0, 0), ...at(0, 1))
    label(ctx, `det A = ${signed(a * d - b * c)}`, 0, 185)
  }
}

function lissajous() {
  const [a, b] = pick([[3, 2], [5, 4], [3, 4], [5, 3], [5, 2]])
  return (ctx, t) => {
    const at = (s) => [145 * Math.sin(a * s + t * 0.35), 130 * Math.sin(b * s) - 15]
    path(ctx, range(301).map((i) => at((i / 300) * TAU)))
    const [x, y] = at(t * 0.7)
    thin(ctx, () => {
      path(ctx, [[x, -160], [x, 130]])
      path(ctx, [[-165, y], [165, y]])
    }, 0.8, [6, 6])
    dot(ctx, x, y, 8)
    label(ctx, `x = sin(${a}t + δ),  y = sin ${b}t`, 0, 175)
  }
}

function phyllotaxis() {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return (ctx, t) => {
    const count = Math.min(260, 30 + Math.floor(t * 32))
    for (let i = 0; i < count; i++) {
      const r = 9.2 * Math.sqrt(i)
      const angle = i * golden + t * 0.25
      dot(ctx, r * Math.cos(angle), r * Math.sin(angle) - 15, 2 + i / 100 + Math.sin(t * 2 - r / 16))
    }
    label(ctx, 'φ = (1 + √5) / 2', 0, 175)
  }
}

function doublePendulum() {
  const rate = 1 / 120
  const g = 9.8
  const slope = ([a, b, va, vb]) => {
    const delta = a - b
    const base = 3 - Math.cos(2 * delta)
    return [
      va,
      vb,
      (-3 * g * Math.sin(a) - g * Math.sin(a - 2 * b)
        - 2 * Math.sin(delta) * (vb * vb + va * va * Math.cos(delta))) / base,
      (2 * Math.sin(delta) * (2 * va * va + 2 * g * Math.cos(a) + vb * vb * Math.cos(delta))) / base,
    ]
  }
  const nudge = (from, by, k) => from.map((value, i) => value + by[i] * k)
  let state = [rand(1.6, 2.8) * pick([-1, 1]), rand(1.2, 3), 0, 0]
  const frames = range(2700).map(() => {
    // Fourth-order Runge–Kutta: cheaper methods visibly gain energy.
    const k1 = slope(state)
    const k2 = slope(nudge(state, k1, rate / 2))
    const k3 = slope(nudge(state, k2, rate / 2))
    const k4 = slope(nudge(state, k3, rate))
    state = state.map((value, i) => value + (rate / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
    const joint = [80 * Math.sin(state[0]), 80 * Math.cos(state[0]) - 30]
    return [joint, [joint[0] + 80 * Math.sin(state[1]), joint[1] + 80 * Math.cos(state[1])]]
  })
  return (ctx, t) => {
    const now = Math.min(frames.length - 1, Math.floor(t * 110))
    const [joint, tip] = frames[now]
    thin(ctx, () => path(ctx, frames.slice(Math.max(0, now - 260), now + 1).map((frame) => frame[1])), 0.8)
    ctx.lineWidth = 4
    path(ctx, [[0, -30], joint, tip])
    dot(ctx, 0, -30, 5)
    dot(ctx, ...joint, 11)
    dot(ctx, ...tip, 11)
    label(ctx, 'L = T − V', 0, 190)
  }
}

// size: default scale, tuned by eye. Figures with small text or a lot of empty
// space run larger; solid or full-width ones smaller.
export const mathFigures = [
  { create: unitCircle, size: 0.95 },
  { create: fourier, size: 1.05 },
  { create: normalDistribution, size: 1.05 },
  { create: waveEquation, size: 1.1 },
  { create: lorenz, size: 1.1 },
  { create: bezier, size: 0.9 },
  { create: tesseract, size: 0.95 },
  { create: tangentLine, size: 0.95 },
  { create: riemannSum, size: 1 },
  { create: taylorSeries, size: 0.95 },
  { create: linearMap, size: 0.9 },
  { create: lissajous, size: 0.9 },
  { create: phyllotaxis, size: 0.95 },
  { create: doublePendulum, size: 1.05 },
]
