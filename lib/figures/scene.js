import { aiFigures } from './ai'
import { mathFigures } from './math'
import { softwareFigures } from './software'
import { INK, TAU, clamp, lerp, rand, smooth } from './tools'

// One figure arrives or leaves per beat, so the number on screen follows
// 2 3 4 5 4 3 2 3 …, between MIN_FIGURES and MAX_FIGURES.
const MIN_FIGURES = 2
const MAX_FIGURES = 5
const BEAT_SECONDS = 1.8
const RISE_BEATS = MAX_FIGURES - MIN_FIGURES
const CYCLE_BEATS = 2 * RISE_BEATS
const FADE_SECONDS = 0.9
// How fast each figure plays its own animation.
const PLAYBACK_RATE = 1.4

// Each figure dives toward the viewer, orbiting the centre as it spins.
// BASE_SIZE is a size-1 figure as a share of the screen height.
const BASE_SIZE = 0.252
const ZOOM_START = 0.8
const ZOOM_END = 1.55
// Figures grow less than they travel, so each stays near its default size.
const GROW_START = 0.9
const GROW_END = 1.25
const ORBIT_SPEED = 0.12
const SPIN = 0.7
// Consecutive figures sit a golden angle apart, so neighbours never bunch up.
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

// How many beats a figure arriving on this beat stays, or 0 if none arrives.
// Figures arrive on the first half of a cycle and the oldest one leaves on each
// beat of the second half. MIN_FIGURES are always waiting ahead of a newcomer,
// so it is that many departures further down the line.
function lifetimeAt(beat) {
  const step = beat % CYCLE_BEATS
  if (step === 0 || step > RISE_BEATS) return 0
  const departure = step - 1 + MIN_FIGURES
  const cyclesAhead = Math.floor(departure / RISE_BEATS)
  return cyclesAhead * CYCLE_BEATS + RISE_BEATS + (departure % RISE_BEATS) + 1 - step
}

// Deals figures at random, but only from the half that was seen longest ago.
function createDeck(figures) {
  const queue = figures
    .map((figure) => [Math.random(), figure])
    .sort(([a], [b]) => a - b)
    .map(([, figure]) => figure)
  return () => {
    const [figure] = queue.splice(Math.floor(Math.random() * (queue.length / 2)), 1)
    queue.push(figure)
    return figure
  }
}

// Returns a function that hands out { draw, size } figures, alternating AI and
// math, plus any extra sets given.
export function createDealer(...extraSets) {
  const decks = [aiFigures, mathFigures, ...extraSets].map(createDeck)
  let dealt = Math.floor(Math.random() * decks.length)
  return () => {
    const { create, size } = decks[dealt++ % decks.length]()
    return { draw: create(), size }
  }
}

// Paints one figure at animation time t, in the canvas's current units.
export function paintFigure(ctx, draw, t, { x, y, size, rotation, alpha }) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(rotation)
  ctx.scale(size / 400, size / 400)
  ctx.strokeStyle = INK
  ctx.fillStyle = INK
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  draw(ctx, t)
  ctx.restore()
}

// Returns draw(ctx, width, height, dt, pointer): advances the scene by dt
// seconds and paints it. The pointer offset is in the same units as width.
export function createScene() {
  const deal = createDealer(softwareFigures)
  const firstAngle = rand(0, TAU)
  // Open at a random moment of the second cycle: each visit starts differently,
  // and the first cycle has already brought in the figures that carry over.
  const opened = rand(1, 2) * CYCLE_BEATS * BEAT_SECONDS
  let time = opened
  let nextBeat = 0
  let dealt = 0
  let active = []

  const enter = (lifetime) => {
    const born = nextBeat * BEAT_SECONDS
    const life = lifetime * BEAT_SECONDS
    // Beats before the opening moment may bring figures that are already gone.
    if (time < born + life + FADE_SECONDS) {
      active.push({
        ...deal(),
        born,
        life,
        angle: firstAngle + dealt * GOLDEN_ANGLE,
        distance: rand(0.52, 0.6),
        spin: dealt % 2 ? SPIN : -SPIN,
        tilt: rand(-0.15, 0.15),
      })
    }
    dealt += 1
  }

  return (ctx, width, height, dt, pointer) => {
    time += dt
    while (time >= nextBeat * BEAT_SECONDS) {
      const lifetime = lifetimeAt(nextBeat)
      if (lifetime) enter(lifetime)
      nextBeat += 1
    }
    active = active.filter(({ born, life }) => time - born < life + FADE_SECONDS)

    ctx.clearRect(0, 0, width, height)
    const opening = smooth(clamp((time - opened) / FADE_SECONDS))
    const base = Math.min(height, width * 1.2) * BASE_SIZE
    for (const { draw, size, born, life, angle, distance, spin, tilt } of active) {
      const age = time - born
      const progress = age / (life + FADE_SECONDS)
      const zoom = lerp(ZOOM_START, ZOOM_END, progress)
      const orbit = angle + time * ORBIT_SPEED
      // Nearer figures shift more with the cursor, which separates the depths.
      const parallax = lerp(0.4, 1.6, progress)

      paintFigure(ctx, draw, age * PLAYBACK_RATE, {
        x: (width / 2) * (1 + distance * zoom * Math.cos(orbit)) + pointer.x * parallax,
        y: (height / 2) * (1 + distance * zoom * Math.sin(orbit)) + pointer.y * parallax,
        size: base * size * lerp(GROW_START, GROW_END, progress),
        // Centred so the figure is upright halfway through its stay.
        rotation: tilt + spin * (progress - 0.5),
        alpha: opening * smooth(clamp(age / FADE_SECONDS)) * smooth(clamp((life + FADE_SECONDS - age) / FADE_SECONDS)),
      })
    }
  }
}
