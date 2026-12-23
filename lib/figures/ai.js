// AI figures. Same contract as the math figures: a factory returning
// draw(ctx, t) in a 400×400 box centred on the origin.
import {
  INK, PAPER, SHADE, TAU, arrow, clamp, dot, gauss, label, lerp, path, pick, plot, project, rand,
  range, ring, smooth, surface, sway, thin,
} from './tools'

const ink = (alpha) => `rgba(51, 51, 54, ${alpha})`

function gradientDescent() {
  const [a, b, c] = [rand(2, 3), rand(2, 3), rand(0, TAU)]
  const height = (x, y) => 60 * (x * x + y * y) + 20 * Math.sin(a * x + c) * Math.cos(b * y) - 40
  const start = rand(0, TAU)
  let [x, y, vx, vy] = [0.95 * Math.cos(start), 0.95 * Math.sin(start), 0, 0]
  const steps = range(190).map(() => {
    const point = [x, y]
    const e = 0.01
    vx = vx * 0.94 - (0.00003 * (height(x + e, y) - height(x - e, y))) / (2 * e)
    vy = vy * 0.94 - (0.00003 * (height(x, y + e) - height(x, y - e))) / (2 * e)
    x += vx
    y += vy
    return point
  })
  const spin = rand(0, TAU)
  return (ctx, t) => {
    const at = surface(ctx, height, spin + t * 0.18)
    const trail = steps.slice(0, 1 + Math.floor((t % 7) * 30)).map((step) => {
      const [sx, sy] = at(...step)
      return [sx, sy - 5]
    })
    ctx.lineWidth = 5
    path(ctx, trail)
    dot(ctx, ...trail.at(-1), 10)
    label(ctx, 'θ ← θ − η∇L(θ)', 0, 175)
  }
}

function attention() {
  const count = 6
  const scores = range(count).map(() => range(count).map(() => rand(0, 3)))
  const at = (i) => -165 + i * 66
  return (ctx, t) => {
    const focus = t / 1.6
    const from = Math.floor(focus) % count
    const to = (from + 1) % count
    const blend = smooth(focus % 1)
    const row = scores[from].map((score, i) => Math.exp(lerp(score, scores[to][i], blend)))
    const total = row.reduce((sum, value) => sum + value, 0)
    const queryX = lerp(at(from), at(to), blend)
    row.forEach((value, i) => {
      const weight = value / total
      ctx.save()
      ctx.lineWidth = 1 + weight * 16
      ctx.globalAlpha *= 0.3 + 0.7 * weight
      ctx.beginPath()
      ctx.moveTo(queryX, 66)
      ctx.bezierCurveTo(queryX, 0, at(i), 0, at(i), -62)
      ctx.stroke()
      ctx.restore()
      ctx.fillStyle = SHADE
      ctx.fillRect(at(i) - 20, -92 - weight * 110, 40, weight * 110)
      ctx.fillStyle = INK
      ctx.strokeRect(at(i) - 20, -92, 40, 30)
      ring(ctx, at(i), 92, 20)
      label(ctx, `x${'₁₂₃₄₅₆'[i]}`, at(i), 99, 20)
    })
    ring(ctx, queryX, 92, 26)
    label(ctx, 'softmax(QKᵀ / √d) V', 0, 160)
  }
}

// Forward pass lights the nodes left to right, then the gradient flows back.
function neuralNetwork() {
  const layers = [3, pick([4, 5, 6]), pick([4, 5]), 2]
  const nodes = layers.map((size, i) => range(size).map((j) => (
    { x: -165 + i * 110, y: -15 + (j - (size - 1) / 2) * 50, phase: rand(0, TAU) }
  )))
  return (ctx, t) => {
    const cycle = (t * 1.1) % 7
    const backward = cycle > 3.5
    const signal = backward ? 7 - cycle : cycle
    nodes.slice(0, -1).forEach((layer, i) => {
      const progress = signal - i
      for (const a of layer) {
        for (const b of nodes[i + 1]) {
          thin(ctx, () => path(ctx, [[a.x, a.y], [b.x, b.y]]), 0.5)
          if (progress > 0 && progress < 1) dot(ctx, lerp(a.x, b.x, progress), lerp(a.y, b.y, progress), 3.5)
        }
      }
    })
    nodes.forEach((layer, i) => {
      const lit = Math.max(0, 1 - Math.abs(signal - i) * 1.4)
      for (const { x, y, phase } of layer) {
        ctx.fillStyle = PAPER
        dot(ctx, x, y, 17)
        ctx.fillStyle = ink(0.12 + 0.1 * Math.sin(t + phase) + 0.5 * lit)
        dot(ctx, x, y, 17)
        ring(ctx, x, y, 17)
      }
    })
    ctx.fillStyle = INK
    label(ctx, backward ? '∂L/∂W = δ aᵀ' : 'a = σ(Wx + b)', 0, 175)
  }
}

function convolution() {
  const cell = 28
  const input = range(7).map(() => range(7).map(() => (Math.random() < 0.45 ? rand(0.4, 0.8) : rand(0, 0.15))))
  const output = range(25).map((i) => range(9).reduce((sum, k) =>
    sum + input[Math.floor(i / 5) + Math.floor(k / 3)][(i % 5) + (k % 3)], 0) / 9)
  const shade = (ctx, value, x, y) => {
    ctx.fillStyle = ink(value)
    ctx.fillRect(x, y, cell, cell)
    thin(ctx, () => ctx.strokeRect(x, y, cell, cell), 0.7)
  }
  return (ctx, t) => {
    const position = (t * 2.6) % 25
    const step = Math.floor(position)
    const row = Math.floor(step / 5)
    const slide = step % 5 < 4 ? smooth(Math.max(0, (position - step) * 2 - 1)) : 0
    const column = (step % 5) + slide
    input.forEach((values, j) => values.forEach((value, i) => shade(ctx, value, -195 + i * cell, -100 + j * cell)))
    output.forEach((value, i) => shade(ctx, i <= step ? value * 1.3 : 0, 55 + (i % 5) * cell, -72 + Math.floor(i / 5) * cell))
    const [kx, ky] = [-195 + column * cell, -100 + row * cell]
    const [ox, oy] = [55 + column * cell, -72 + row * cell]
    thin(ctx, () => {
      path(ctx, [[kx + cell * 3, ky], [ox, oy]])
      path(ctx, [[kx + cell * 3, ky + cell * 3], [ox, oy + cell]])
    }, 0.8, [6, 6])
    ctx.lineWidth = 5
    ctx.strokeRect(kx, ky, cell * 3, cell * 3)
    ctx.strokeRect(ox, oy, cell, cell)
    ctx.fillStyle = INK
    label(ctx, '(f ∗ g)[i, j]', 0, 150)
  }
}

function kMeans() {
  const centres = range(3).map((i) => {
    const angle = (i / 3) * TAU + rand(-0.4, 0.4)
    return [105 * Math.cos(angle), 85 * Math.sin(angle) - 15]
  })
  const points = range(54).map((i) => centres[i % 3].map((value) => value + gauss() * 27))
  const nearest = (means, point) => {
    const distances = means.map((mean) => Math.hypot(mean[0] - point[0], mean[1] - point[1]))
    return distances.indexOf(Math.min(...distances))
  }
  const history = [range(3).map(() => [rand(-60, 60), rand(-60, 60)])]
  for (let i = 0; i < 6; i++) {
    const means = history[i]
    history.push(means.map((mean, k) => {
      const group = points.filter((point) => nearest(means, point) === k)
      if (!group.length) return mean
      return [0, 1].map((axis) => group.reduce((sum, point) => sum + point[axis], 0) / group.length)
    }))
  }
  return (ctx, t) => {
    const progress = Math.min(5.999, t / 1.4)
    const step = Math.floor(progress)
    const blend = smooth(progress - step)
    const means = history[step].map((mean, k) => mean.map((value, axis) => lerp(value, history[step + 1][k][axis], blend)))
    for (const point of points) {
      thin(ctx, () => path(ctx, [point, means[nearest(means, point)]]), 0.4)
      dot(ctx, ...point, 4)
    }
    ctx.lineWidth = 5
    for (const [x, y] of means) {
      path(ctx, [[x - 10, y - 10], [x + 10, y + 10]])
      path(ctx, [[x - 10, y + 10], [x + 10, y - 10]])
    }
    label(ctx, 'min Σ ‖x − μₖ‖²', 0, 185)
  }
}

// Points settle out of pure noise into a shape, then dissolve again.
function diffusion() {
  const shapes = {
    spiral: (s) => [28 + s * 95, s * TAU * 2],
    rose: (s) => [125 * Math.cos(3 * s * Math.PI), s * Math.PI],
    ring: (s) => [s < 0.6 ? 118 : 55, s * TAU * 5],
  }
  const shape = shapes[pick(Object.keys(shapes))]
  const points = range(320).map((i) => {
    const [r, angle] = shape(i / 320)
    return { x: r * Math.cos(angle), y: r * Math.sin(angle) - 15, nx: gauss() * 75, ny: gauss() * 70 - 15, phase: rand(0, TAU) }
  })
  return (ctx, t) => {
    const noise = 1 - smooth(clamp(sway(t, 12) * 1.25))
    for (const { x, y, nx, ny, phase } of points) {
      const jitter = noise * 6
      dot(
        ctx,
        lerp(x, nx, noise) + jitter * Math.sin(t * 7 + phase),
        lerp(y, ny, noise) + jitter * Math.cos(t * 6 + phase),
        3.2,
      )
    }
    label(ctx, `p(xₜ₋₁ | xₜ),  t = ${Math.round(noise * 1000)}`, 0, 175)
  }
}

function embeddings() {
  const [man, woman, royal] = [[-0.75, -0.55, -0.7], [0.55, -0.75, -0.55], [0.15, 0.35, 1.35]]
  const add = (a, b) => a.map((value, i) => value + b[i])
  const words = { man, woman, king: add(man, royal), queen: add(woman, royal) }
  const others = range(26).map(() => [rand(-1.2, 1.2), rand(-1.2, 1.2), rand(-1, 1)])
  const spin = rand(0, TAU)
  return (ctx, t) => {
    const at = ([x, y, z]) => project(x * 100, y * 100, z * 95 + 15, spin + t * 0.3, 0.4)
    const joined = smooth(clamp((t % 6) / 2.5))
    thin(ctx, () => others.forEach((point) => dot(ctx, ...at(point), 4)), 0.5)
    const connect = (from, to, progress) => {
      const target = at(words[to])
      const origin = at(words[from])
      if (progress > 0.05) arrow(ctx, ...origin, lerp(origin[0], target[0], progress), lerp(origin[1], target[1], progress))
    }
    connect('man', 'king', 1)
    connect('woman', 'queen', joined)
    thin(ctx, () => {
      path(ctx, [at(man), at(woman)])
      path(ctx, [at(words.king), at(words.queen)])
    }, 0.8, [6, 6])
    for (const [word, point] of Object.entries(words)) {
      const [x, y] = at(point)
      dot(ctx, x, y, 7)
      label(ctx, word, x, y + (word === 'king' || word === 'queen' ? -14 : 28), 22)
    }
    label(ctx, 'king − man + woman ≈ queen', 0, 180, 22)
  }
}

function nextToken() {
  const sentences = [
    ['The', 'model', 'learns', 'to', 'predict', 'the', 'next', 'word'],
    ['Attention', 'is', 'all', 'you', 'need'],
    ['I', 'think', 'therefore', 'I', 'am'],
    ['Deep', 'networks', 'learn', 'from', 'data'],
  ]
  const words = pick(sentences)
  const decoys = ['banana', 'seven', 'blue', 'maybe', 'cat', 'under', 'of', 'run']
  const rounds = words.slice(1).map((word) => {
    const start = Math.floor(rand(0, decoys.length))
    const options = [word, ...range(3).map((i) => decoys[(start + i) % decoys.length])]
    const top = rand(0.55, 0.85)
    const shares = [top, (1 - top) * 0.55, (1 - top) * 0.3, (1 - top) * 0.15]
    return options.map((option, i) => ({ option, share: shares[i] }))
  })
  return (ctx, t) => {
    const progress = (t / 1.7) % rounds.length
    const step = Math.floor(progress)
    const grow = smooth(clamp((progress - step) * 2))
    const shown = words.slice(0, step + 1)
    label(ctx, `${shown.slice(-4).join(' ')}${progress - step < 0.5 ? ' ▁' : ''}`, 0, -110, 30)
    rounds[step].forEach(({ option, share }, i) => {
      const y = -60 + i * 44
      label(ctx, option, -55, y + 22, 22, 'right')
      ctx.fillStyle = ink(i === 0 ? 0.5 : 0.22)
      ctx.fillRect(-40, y, 190 * share * grow, 28)
      ctx.fillStyle = INK
      ctx.strokeRect(-40, y, 190 * share * grow, 28)
      label(ctx, (share * grow).toFixed(2), -28 + 190 * share * grow, y + 21, 18, 'left')
    })
    label(ctx, 'P(wₜ | w₁, …, wₜ₋₁)', 0, 160)
  }
}

function lossCurve() {
  const [wobble, turn] = [rand(0, TAU), rand(0.45, 0.6)]
  const noise = (x, seed) => 5 * Math.sin(x * 60 + seed) * Math.sin(x * 23 + seed * 2)
  const train = (x) => -100 + 185 * (1 - Math.exp(-4.2 * x)) + noise(x, wobble)
  const held = (x) => -90 + 150 * (1 - Math.exp(-4.6 * x)) - 190 * Math.max(0, x - turn) ** 2 + noise(x, wobble + 2)
  return (ctx, t) => {
    const progress = clamp((t % 11) / 8)
    const end = -165 + 335 * progress
    const curve = (fn) => plot(ctx, -165, end, 3, (px) => fn((px + 165) / 335))
    arrow(ctx, -170, 110, 185, 110)
    arrow(ctx, -170, 110, -170, -125)
    curve(train)
    thin(ctx, () => {
      ctx.lineWidth = 3
      curve(held)
    }, 0.85, [9, 8])
    dot(ctx, end, train(progress), 7)
    dot(ctx, end, held(progress), 7)
    if (progress > turn) {
      const x = -165 + 335 * turn
      thin(ctx, () => path(ctx, [[x, 110], [x, -90]]), 0.8, [4, 7])
      label(ctx, 'early stop', x, -100, 20)
    }
    label(ctx, `loss,  epoch ${Math.round(progress * 100)}`, 0, 150)
  }
}

// A logistic boundary swings into place while its margin tightens.
function classifier() {
  const angle = rand(0, TAU)
  const [nx, ny] = [Math.cos(angle), Math.sin(angle)]
  const points = range(44).map((i) => {
    const side = i % 2 ? 1 : -1
    const [along, away] = [gauss() * 60, side * (38 + Math.abs(gauss()) * 34)]
    return { x: nx * away - ny * along, y: ny * away + nx * along - 15, side }
  })
  const offset = rand(1.2, 1.9) * pick([-1, 1])
  return (ctx, t) => {
    const learned = smooth(clamp((t % 10) / 5))
    const turned = angle + offset * (1 - learned)
    const [bx, by] = [Math.cos(turned), Math.sin(turned)]
    const boundary = (shift) => [-165, 165].map((s) => [bx * shift - by * s, by * shift + bx * s - 15])
    ctx.lineWidth = 4
    path(ctx, boundary(0))
    const margin = lerp(70, 36, learned)
    thin(ctx, () => {
      path(ctx, boundary(margin))
      path(ctx, boundary(-margin))
    }, 0.8, [7, 7])
    ctx.lineWidth = 3
    let correct = 0
    for (const { x, y, side } of points) {
      if ((bx * x + by * (y + 15)) * side > 0) correct++
      if (side > 0) dot(ctx, x, y, 6)
      else ring(ctx, x, y, 6)
    }
    label(ctx, `ŷ = σ(wᵀx + b),  acc = ${Math.round((correct / points.length) * 100)}%`, 0, 185, 22)
  }
}

function autoencoder() {
  const sizes = [7, 5, 2, 5, 7]
  const values = sizes.map((size) => range(size).map(() => rand(0, TAU)))
  return (ctx, t) => {
    const at = (layer, i) => [-160 + layer * 80, -15 + (i - (sizes[layer] - 1) / 2) * 36]
    const front = (t * 1.3) % 6
    thin(ctx, () => {
      path(ctx, [[-184, -150], [-24, -58], [24, -58], [184, -150], [184, 120], [24, 28], [-24, 28], [-184, 120], [-184, -150]])
    }, 0.8)
    sizes.forEach((size, layer) => range(size).forEach((i) => {
      const [x, y] = at(layer, i)
      if (layer < 4) {
        range(sizes[layer + 1]).forEach((j) => thin(ctx, () => path(ctx, [[x + 13, y], [at(layer + 1, j)[0] - 13, at(layer + 1, j)[1]]]), 0.3))
      }
    }))
    sizes.forEach((size, layer) => range(size).forEach((i) => {
      const [x, y] = at(layer, i)
      const lit = Math.max(0, 1 - Math.abs(front - layer - 0.5))
      // The decoder mirrors the encoder's values: a reconstruction.
      const phase = values[Math.min(layer, 4 - layer)][i]
      ctx.fillStyle = ink(0.3 + 0.2 * Math.sin(phase + t * 0.6) + 0.35 * lit)
      ctx.fillRect(x - 13, y - 13, 26, 26)
      ctx.strokeRect(x - 13, y - 13, 26, 26)
    }))
    ctx.fillStyle = INK
    label(ctx, 'x', -160, 155)
    label(ctx, 'z', 0, 65)
    label(ctx, 'x̂', 160, 155)
    label(ctx, '‖x − x̂‖²', 0, 165)
  }
}

// size: default scale, tuned by eye. Figures with small text or a lot of empty
// space run larger; solid or full-width ones smaller.
export const aiFigures = [
  { create: gradientDescent, size: 1 },
  { create: attention, size: 1.1 },
  { create: neuralNetwork, size: 1 },
  { create: convolution, size: 1.1 },
  { create: kMeans, size: 1.05 },
  { create: diffusion, size: 1 },
  { create: embeddings, size: 1.05 },
  { create: nextToken, size: 1.1 },
  { create: lossCurve, size: 0.95 },
  { create: classifier, size: 1 },
  { create: autoencoder, size: 1.05 },
]
