// Software development figures. Same contract as the math figures: a factory
// returning draw(ctx, t) in a 400×400 box centred on the origin.
import {
  INK, PAPER, SHADE, TAU, arrow, box, clamp, code, dot, label, lerp, path, pick, rand, range, ring,
  smooth, thin,
} from './tools'

const ink = (alpha) => `rgba(51, 51, 54, ${alpha})`

function fillBox(ctx, x, y, width, height, alpha) {
  ctx.fillStyle = PAPER
  box(ctx, x, y, width, height, 'fill')
  ctx.fillStyle = ink(alpha)
  box(ctx, x, y, width, height, 'fill')
  ctx.fillStyle = INK
  box(ctx, x, y, width, height)
}

function tick(ctx, x, y, size = 9) {
  path(ctx, [[x - size, y], [x - size * 0.25, y + size * 0.7], [x + size, y - size * 0.7]])
}

function gitGraph() {
  const main = 50
  const feature = -35
  const fix = 110
  const commits = [
    { x: -170, y: main, from: [] },
    { x: -115, y: main, from: [0] },
    { x: -70, y: feature, from: [1] },
    { x: -40, y: main, from: [1] },
    { x: -10, y: feature, from: [2] },
    { x: 20, y: fix, from: [3] },
    { x: 50, y: feature, from: [4] },
    { x: 80, y: main, from: [3, 5] },
    { x: 145, y: main, from: [7, 6] },
  ].map((commit) => ({ ...commit, hash: Math.random().toString(16).slice(2, 6) }))
  return (ctx, t) => {
    const progress = Math.min(commits.length, (t % 13) * 1.1 + 1)
    commits.forEach(({ x, y, from }, i) => {
      const grown = smooth(clamp(progress - i))
      if (!grown) return
      for (const parent of from) {
        const { x: px, y: py } = commits[parent]
        const curve = range(13).map((k) => {
          const s = (k / 12) * grown
          return [lerp(px, x, s), lerp(py, y, smooth(s))]
        })
        path(ctx, curve)
      }
    })
    commits.forEach(({ x, y, hash, from }, i) => {
      const grown = smooth(clamp((progress - i) * 2 - 1))
      if (!grown) return
      ctx.fillStyle = PAPER
      dot(ctx, x, y, 11 * grown)
      ctx.fillStyle = INK
      ring(ctx, x, y, 11 * grown)
      if (from.length > 1) dot(ctx, x, y, 6 * grown)
      if (grown === 1) code(ctx, hash, x, y + (y === feature ? -20 : 32), 13)
    })
    code(ctx, 'main', 172, main - 18, 15)
    if (progress > 3) code(ctx, 'feature', -70, feature - 42, 15)
    code(ctx, progress > 8.5 ? 'git merge feature' : 'git commit', 0, 175, 20)
  }
}

function apiRequest() {
  const [method, table, status] = pick([
    ['GET', 'projects', '200 OK'], ['POST', 'orders', '201 Created'], ['GET', 'users', '200 OK'],
  ])
  const sql = method === 'GET' ? `SELECT * FROM ${table}` : `INSERT INTO ${table} …`
  const stops = [-140, 0, 140, 0, -140]
  const captions = [`${method} /api/${table}`, sql, 'rows', status]
  return (ctx, t) => {
    const progress = (t * 0.9) % 4
    const leg = Math.floor(progress)
    const packet = lerp(stops[leg], stops[leg + 1], smooth(progress - leg))
    const active = (stop) => Math.max(0, 1 - Math.abs(packet - stop) / 60)
    thin(ctx, () => path(ctx, [[-140, 0], [140, 0]]), 0.8, [7, 7])

    fillBox(ctx, -182, -36, 84, 60, 0.08 + 0.3 * active(-140))
    path(ctx, [[-160, 42], [-120, 42]])
    path(ctx, [[-140, 24], [-140, 42]])
    fillBox(ctx, -42, -48, 84, 96, 0.08 + 0.3 * active(0))
    code(ctx, '{ }', 0, 9, 26)

    ctx.beginPath()
    ctx.ellipse(140, -38, 38, 12, 0, Math.PI, TAU)
    ctx.ellipse(140, 38, 38, 12, 0, 0, Math.PI)
    ctx.fillStyle = PAPER
    ctx.fill()
    ctx.fillStyle = ink(0.08 + 0.3 * active(140))
    ctx.fill()
    ctx.fillStyle = INK
    path(ctx, [[102, -38], [102, 38]])
    path(ctx, [[178, -38], [178, 38]])
    for (const [y, from, to] of [[-38, 0, TAU], [-12, 0, Math.PI], [13, 0, Math.PI], [38, 0, Math.PI]]) {
      ctx.beginPath()
      ctx.ellipse(140, y, 38, 12, 0, from, to)
      ctx.stroke()
    }

    dot(ctx, packet, -64, 8)
    thin(ctx, () => path(ctx, [[packet, -64], [packet, -40]]), 0.7)
    code(ctx, 'client', -140, 78, 16)
    code(ctx, 'api', 0, 78, 16)
    code(ctx, 'db', 140, 78, 16)
    code(ctx, captions[leg], 0, 140, 21)
  }
}

function quickSort() {
  const values = range(16).map((i) => i + 1).sort(() => Math.random() - 0.5)
  const frames = []
  const sort = (low, high) => {
    if (low >= high) return
    let edge = low
    for (let i = low; i < high; i++) {
      if (values[i] < values[high]) {
        ;[values[i], values[edge]] = [values[edge], values[i]]
        edge++
      }
      frames.push({ values: [...values], pivot: high, at: i })
    }
    ;[values[edge], values[high]] = [values[high], values[edge]]
    frames.push({ values: [...values], pivot: edge, at: edge })
    sort(low, edge - 1)
    sort(edge + 1, high)
  }
  sort(0, values.length - 1)
  frames.push({ values: [...values], pivot: -1, at: -1 })
  return (ctx, t) => {
    const { values: bars, pivot, at } = frames[Math.min(frames.length - 1, Math.floor((t % 13) * 7))]
    bars.forEach((value, i) => {
      const [x, height] = [-176 + i * 22, value * 14]
      ctx.fillStyle = ink(i === pivot ? 0.85 : i === at ? 0.5 : 0.2)
      ctx.fillRect(x, 100 - height, 18, height)
      thin(ctx, () => ctx.strokeRect(x, 100 - height, 18, height), 0.8)
    })
    ctx.fillStyle = INK
    path(ctx, [[-184, 100], [184, 100]])
    label(ctx, pivot < 0 ? 'sorted ✓' : 'quicksort,  O(n log n)', 0, 145)
  }
}

function treeSearch() {
  const keys = range(15).reduce((list) => [...list, (list.at(-1) ?? 0) + Math.ceil(rand(1, 8))], [])
  // Heap positions hold the sorted keys in order, which is a balanced BST.
  const nodes = []
  const place = (index, low, high, depth) => {
    if (low > high) return
    const middle = (low + high) / 2
    nodes[index] = { key: keys[middle], x: (middle - 7) * 25, y: -115 + depth * 68 }
    place(2 * index + 1, low, middle - 1, depth + 1)
    place(2 * index + 2, middle + 1, high, depth + 1)
  }
  place(0, 0, 14, 0)
  const targets = range(5).map(() => Math.floor(rand(7, 15)))
  const route = (leaf) => {
    const steps = [leaf]
    while (steps[0] > 0) steps.unshift(Math.floor((steps[0] - 1) / 2))
    return steps
  }
  return (ctx, t) => {
    const round = t / 3
    const target = targets[Math.floor(round) % targets.length]
    const steps = route(target)
    const reached = (round % 1) * 5.5
    nodes.forEach(({ x, y }, i) => {
      if (i === 0) return
      const parent = nodes[Math.floor((i - 1) / 2)]
      thin(ctx, () => path(ctx, [[parent.x, parent.y], [x, y]]), 0.7)
    })
    steps.slice(1).forEach((index, i) => {
      const [from, to] = [nodes[steps[i]], nodes[index]]
      const grown = clamp(reached - i)
      ctx.lineWidth = 5
      if (grown) path(ctx, [[from.x, from.y], [lerp(from.x, to.x, grown), lerp(from.y, to.y, grown)]])
      ctx.lineWidth = 3
    })
    nodes.forEach(({ key, x, y }, i) => {
      const on = steps.indexOf(i) >= 0 && reached >= steps.indexOf(i)
      ctx.fillStyle = PAPER
      dot(ctx, x, y, 17)
      ctx.fillStyle = on ? INK : ink(0.1)
      dot(ctx, x, y, 17)
      ring(ctx, x, y, 17)
      ctx.fillStyle = on ? PAPER : INK
      code(ctx, String(key), x, y + 5, 15)
    })
    ctx.fillStyle = INK
    label(ctx, `search(${nodes[target].key}),  O(log n)`, 0, 150)
  }
}

function shortestPath() {
  const nodes = range(9).map((i) => ({
    x: -140 + (i % 3) * 140 + rand(-28, 28),
    y: -125 + Math.floor(i / 3) * 105 + rand(-20, 20),
  }))
  const edges = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8], [0, 4], [4, 8]]
    .map(([a, b]) => ({ a, b, cost: Math.ceil(rand(1, 10)) }))
  const cost = nodes.map((_, i) => (i ? Infinity : 0))
  const previous = []
  const visited = []
  while (visited.length < nodes.length) {
    const next = range(9).filter((i) => !visited.includes(i)).sort((a, b) => cost[a] - cost[b])[0]
    visited.push(next)
    for (const { a, b, cost: weight } of edges) {
      const neighbour = a === next ? b : b === next ? a : -1
      if (neighbour >= 0 && cost[next] + weight < cost[neighbour]) {
        cost[neighbour] = cost[next] + weight
        previous[neighbour] = next
      }
    }
  }
  const route = [8]
  while (route[0] !== 0) route.unshift(previous[route[0]])
  return (ctx, t) => {
    const time = t % 12
    const explored = visited.slice(0, 1 + Math.floor(time * 1.6))
    const done = clamp((time - 5.5) / 1.5) * (route.length - 1)
    for (const { a, b, cost: weight } of edges) {
      const [from, to] = [nodes[a], nodes[b]]
      thin(ctx, () => path(ctx, [[from.x, from.y], [to.x, to.y]]), 0.6)
      code(ctx, String(weight), (from.x + to.x) / 2 + 9, (from.y + to.y) / 2 - 5, 14)
    }
    ctx.lineWidth = 7
    route.slice(1).forEach((index, i) => {
      const [from, to] = [nodes[route[i]], nodes[index]]
      const grown = clamp(done - i)
      if (grown) path(ctx, [[from.x, from.y], [lerp(from.x, to.x, grown), lerp(from.y, to.y, grown)]])
    })
    ctx.lineWidth = 3
    nodes.forEach(({ x, y }, i) => {
      ctx.fillStyle = PAPER
      dot(ctx, x, y, 16)
      ctx.fillStyle = ink(explored.includes(i) ? 0.4 : 0.06)
      dot(ctx, x, y, 16)
      ring(ctx, x, y, 16)
    })
    ctx.fillStyle = INK
    label(ctx, done ? `shortest path = ${cost[8]}` : 'Dijkstra', 0, 160)
  }
}

function pipeline() {
  const stages = ['build', 'test', 'scan', 'deploy']
  return (ctx, t) => {
    const progress = (t % 8) / 1.4
    stages.forEach((stage, i) => {
      const x = -150 + i * 100
      const done = clamp(progress - i)
      if (i) {
        thin(ctx, () => path(ctx, [[x - 72, 0], [x - 28, 0]]), 0.7)
        if (done) arrow(ctx, x - 72, 0, x - 32, 0)
      }
      ctx.fillStyle = ink(done === 1 ? 0.25 : 0.05)
      dot(ctx, x, 0, 27)
      ctx.fillStyle = INK
      thin(ctx, () => ring(ctx, x, 0, 27), 0.7)
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(x, 0, 27, -Math.PI / 2, -Math.PI / 2 + TAU * done)
      if (done) ctx.stroke()
      if (done === 1) tick(ctx, x, 0, 11)
      ctx.lineWidth = 3
      code(ctx, stage, x, 58, 17)
    })
    code(ctx, progress > stages.length ? 'deployed to production' : 'git push origin main', 0, 115, 20)
  }
}

function dockerLayers() {
  const layers = ['FROM python:3.12', 'WORKDIR /app', 'COPY . .', 'RUN pip install', 'CMD gunicorn']
  return (ctx, t) => {
    const progress = (t % 9) * 1.1
    layers.forEach((layer, i) => {
      const landed = clamp(progress - i)
      if (!landed) return
      const y = 72 - i * 46 - 90 * (1 - smooth(landed)) ** 2
      ctx.save()
      ctx.globalAlpha *= landed
      fillBox(ctx, -125, y, 250, 38, 0.08 + i * 0.06)
      code(ctx, layer, 0, y + 25, 18)
      ctx.restore()
    })
    path(ctx, [[-160, 116], [160, 116]])
    code(ctx, 'docker build -t app .', 0, 155, 20)
  }
}

function sqlJoin() {
  const names = ['Ali', 'Sara', 'Omar', 'Lina']
  const orders = range(5).map((i) => ({ id: 101 + i, user: Math.floor(rand(1, 5)) }))
  const cell = (ctx, x, y, text, alpha) => {
    ctx.fillStyle = ink(alpha)
    ctx.fillRect(x, y, 64, 32)
    ctx.fillStyle = INK
    thin(ctx, () => ctx.strokeRect(x, y, 64, 32), 0.8)
    code(ctx, text, x + 32, y + 21, 14)
  }
  return (ctx, t) => {
    const active = Math.floor(t / 1.2) % orders.length
    const grown = smooth(clamp(((t / 1.2) % 1) * 2))
    const { user } = orders[active]
    code(ctx, 'users', -126, -118, 18)
    code(ctx, 'orders', 126, -118, 18)
    ;['id', 'name'].forEach((title, i) => cell(ctx, -190 + i * 64, -105, title, 0.25))
    ;['user_id', 'id'].forEach((title, i) => cell(ctx, 62 + i * 64, -105, title, 0.25))
    names.forEach((name, i) => {
      const alpha = i + 1 === user ? 0.45 * grown : 0
      cell(ctx, -190, -73 + i * 32, String(i + 1), alpha)
      cell(ctx, -126, -73 + i * 32, name, alpha)
    })
    orders.forEach(({ id, user: owner }, i) => {
      const alpha = i === active ? 0.45 : 0
      cell(ctx, 62, -73 + i * 32, String(owner), alpha)
      cell(ctx, 126, -73 + i * 32, String(id), alpha)
    })
    const [y1, y2] = [-57 + active * 32, -57 + (user - 1) * 32]
    ctx.lineWidth = 4
    path(ctx, range(21).map((k) => {
      const s = (k / 20) * grown
      return [lerp(62, -62, s), lerp(y1, y2, smooth(s))]
    }))
    dot(ctx, 62, y1, 5)
    code(ctx, 'JOIN orders ON user_id = users.id', 0, 135, 18)
  }
}

function loadBalancer() {
  const servers = range(4).map((i) => ({ y: -115 + i * 72, phase: rand(0, TAU) }))
  return (ctx, t) => {
    servers.forEach(({ y }) => thin(ctx, () => path(ctx, [[-60, -7], [90, y]]), 0.6))
    thin(ctx, () => path(ctx, [[-195, -7], [-60, -7]]), 0.6)
    // One request leaves every half second, and each goes to the next server.
    for (let request = Math.floor(t * 2); request >= Math.max(0, t * 2 - 4); request--) {
      const progress = (t * 2 - request) / 3.6
      const { y } = servers[request % servers.length]
      if (progress < 0.45) dot(ctx, lerp(-195, -60, progress / 0.45), -7, 6)
      else if (progress < 1) dot(ctx, lerp(-60, 90, (progress - 0.45) / 0.55), lerp(-7, y, (progress - 0.45) / 0.55), 6)
    }
    ctx.fillStyle = PAPER
    dot(ctx, -60, -7, 32)
    ctx.fillStyle = SHADE
    dot(ctx, -60, -7, 32)
    ctx.fillStyle = INK
    ring(ctx, -60, -7, 32)
    code(ctx, 'LB', -60, 0, 20)
    servers.forEach(({ y, phase }, i) => {
      const load = 0.5 + 0.35 * Math.sin(t * 1.3 + phase)
      fillBox(ctx, 90, y - 24, 100, 48, 0.05)
      ctx.fillStyle = ink(0.35)
      ctx.fillRect(102, y + 4, 76 * load, 9)
      ctx.fillStyle = INK
      code(ctx, `api-${i + 1}`, 140, y - 4, 15)
    })
    label(ctx, 'round robin', 0, 165)
  }
}

function callStack() {
  const snapshots = []
  const fib = (n, stack) => {
    const frames = [...stack, { n }]
    snapshots.push(frames)
    const value = n < 2 ? n : fib(n - 1, frames) + fib(n - 2, frames)
    snapshots.push([...stack, { n, value }])
    return value
  }
  const answer = fib(4, [])
  return (ctx, t) => {
    const position = (t * 1.7) % (snapshots.length + 2)
    const frames = snapshots[Math.min(snapshots.length - 1, Math.floor(position))]
    path(ctx, [[-110, -120], [-110, 108], [110, 108], [110, -120]])
    frames.forEach(({ n, value }, i) => {
      const top = i === frames.length - 1
      const drop = top && value === undefined ? 24 * (1 - smooth(clamp((position % 1) * 3))) : 0
      fillBox(ctx, -98, 58 - i * 50 - drop, 196, 42, top ? 0.35 : 0.1)
      code(ctx, value === undefined ? `fib(${n})` : `return ${value}`, 0, 85 - i * 50 - drop, 19)
    })
    label(ctx, `call stack,  fib(4) = ${position >= snapshots.length - 1 ? answer : '…'}`, 0, 150)
  }
}

function terminal() {
  const lines = pick([
    ['$ git add .', '$ git commit -m "ship it"', '$ git push', 'main -> main', '✓ deployed'],
    ['$ python manage.py migrate', 'Applying users.0001... OK', '$ python manage.py test', 'Ran 128 tests', 'OK'],
    ['$ docker compose up -d', '✓ db started', '✓ api started', '$ curl localhost/health', '{"status": "ok"}'],
    ['$ npm run build', '✓ Compiled successfully', '$ npm run deploy', '✓ Live in production'],
  ])
  return (ctx, t) => {
    fillBox(ctx, -185, -130, 370, 240, 0.05)
    path(ctx, [[-185, -98], [185, -98]])
    range(3).forEach((i) => ring(ctx, -165 + i * 20, -114, 5))
    // Commands are typed out; their output appears at once after a pause.
    let budget = (t % 13) * 16
    for (const [i, line] of lines.entries()) {
      const typed = line.startsWith('$')
      const length = typed ? line.length : 8
      const shown = typed ? line.slice(0, Math.floor(budget)) : budget >= length ? line : ''
      const y = -64 + i * 34
      code(ctx, shown, -168, y, 18, 'left')
      if (budget < length || i === lines.length - 1) {
        if (Math.floor(t * 2.5) % 2) ctx.fillRect(-166 + ctx.measureText(shown).width, y - 14, 9, 18)
        break
      }
      budget -= length + 6
    }
    code(ctx, '~/profile', 0, 145, 18)
  }
}

// size: default scale, tuned by eye. Figures with small text or a lot of empty
// space run larger; solid or full-width ones smaller.
export const softwareFigures = [
  { create: gitGraph, size: 1.15 },
  { create: apiRequest, size: 1.15 },
  { create: quickSort, size: 0.95 },
  { create: treeSearch, size: 1.1 },
  { create: shortestPath, size: 1.1 },
  { create: pipeline, size: 1.15 },
  { create: dockerLayers, size: 1 },
  { create: sqlJoin, size: 1.1 },
  { create: loadBalancer, size: 1.1 },
  { create: callStack, size: 1.05 },
  { create: terminal, size: 0.95 },
]
