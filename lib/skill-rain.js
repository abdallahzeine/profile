// Drops skill chips on the closing section. They bump into the real elements
// there, slide off and pile up at the sides, where they can be grabbed and thrown.
const RELEASE_MS = 1800
const SETTLE_LIMIT_MS = 5000
const HOLD_MS = 5000
const FADE_MS = 700
// Limits on a dragged chip, so it cannot be pulled through solid things.
const MAX_PULL_PX = 45
const MAX_SPEED = 38
const STEP_MS = 1000 / 60
const MIN_SIDE_PX = 100
const WALL = 200
// How much of the side space the chips may fill before some stay home.
const FILL = 0.6

const contentHalf = () => 35 * parseFloat(getComputedStyle(document.documentElement).fontSize)

const sideWidth = (width) => width / 2 - contentHalf()

// Phones and small windows have no empty sides for the chips to land in.
export const hasRoomForRain = (stage) => sideWidth(stage.clientWidth) >= MIN_SIDE_PX

// The things chips collide with: [data-solid] text, measured by its glyphs
// rather than its full-width block, [data-solid="box"] panels, and the docks.
function findSolids(stage) {
  const texts = Array.from(stage.parentElement.querySelectorAll('[data-solid=""], [data-solid="true"]'), (element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return { measure: () => range.getBoundingClientRect(), radius: 4 }
  })
  const boxes = [...stage.parentElement.querySelectorAll('[data-solid="box"]'), ...document.querySelectorAll('[data-color-mode-foreground]')]
    .map((element) => ({ measure: () => element.getBoundingClientRect(), radius: 16 }))
  return [...texts, ...boxes].filter(({ measure }) => measure().width > 0)
}

// Narrower sides get smaller chips, and only as many as fit.
function pickChips(chips, side, height) {
  const scale = Math.min(1, Math.max(0.7, side / 220))
  let room = 2 * side * height * 0.6 * FILL
  return chips
    .map((element) => ({
      element,
      scale,
      width: element.offsetWidth * scale,
      height: element.offsetHeight * scale,
      order: Math.random(),
    }))
    .filter(({ width }) => width < side * 0.95)
    .sort((a, b) => a.order - b.order)
    .filter((chip) => {
      room -= chip.width * chip.height
      return room > 0
    })
}

// Returns a function that ends the rain at once. onDone runs when it ends by
// itself.
export function startSkillRain(Matter, stage, chips, onDone) {
  const { Bodies, Body, Composite, Constraint, Engine } = Matter
  const { clientWidth: width, clientHeight: height } = stage
  const reach = contentHalf()

  const engine = Engine.create({ gravity: { x: 0, y: 1.3 } })
  const { top } = stage.getBoundingClientRect()
  const solids = findSolids(stage).map(({ measure, radius }) => {
    const rect = measure()
    const body = Bodies.rectangle(0, 0, rect.width, rect.height, { isStatic: true, chamfer: { radius } })
    return { measure, body }
  })
  // Follow the elements: some are still animating in, and the docks stay with
  // the window while the page scrolls.
  const placeSolids = () => {
    const bounds = stage.getBoundingClientRect()
    for (const { measure, body } of solids) {
      const rect = measure()
      Body.setPosition(body, { x: rect.x + rect.width / 2 - bounds.x, y: rect.y + rect.height / 2 - bounds.y })
    }
  }
  placeSolids()
  const walls = [-WALL / 2, width + WALL / 2].map((x) => Bodies.rectangle(x, 0, WALL, 6 * height, { isStatic: true }))
  // Set afterwards: Matter gives every static body full friction on creation.
  for (const body of [...solids.map((solid) => solid.body), ...walls]) body.friction = 0
  const floor = Bodies.rectangle(width / 2, height + WALL / 2, width + 2 * WALL, WALL, { isStatic: true })
  Composite.add(engine.world, [...solids.map((solid) => solid.body), ...walls, floor])

  const drops = pickChips(chips, sideWidth(width), height).map((chip, i, all) => {
    const x = chip.width / 2 + Math.random() * (width - chip.width)
    // Start above both the window and the section.
    const y = Math.min(-top, 0) - 60
    const body = Bodies.rectangle(x, y, chip.width, chip.height, {
      angle: (Math.random() - 0.5) * 0.8,
      chamfer: { radius: 8 },
      friction: 0.35,
      frictionAir: 0.012,
      restitution: 0.3,
    })
    return { ...chip, body, releaseAt: (i / all.length) * RELEASE_MS, released: false }
  })

  let frame
  let previous = performance.now()
  let pending = 0
  let elapsed = 0
  // When the chips came to rest or were last touched; they leave HOLD_MS later.
  let idleSince = null
  let grabbed = null

  const step = () => {
    elapsed += STEP_MS
    for (const drop of drops) {
      const { body } = drop
      if (!drop.released && elapsed >= drop.releaseAt) {
        drop.released = true
        drop.element.style.visibility = 'visible'
        Composite.add(engine.world, body)
      }
      // A chip resting on the content slides outward until it drops off the side.
      const across = body.position.x - width / 2
      if (drop.released && drop !== grabbed?.drop && Math.abs(across) < reach && Math.abs(body.velocity.y) < 1) {
        Body.applyForce(body, body.position, { x: (across < 0 ? -1 : 1) * 0.0004 * body.mass, y: 0 })
      }
    }
    if (grabbed) {
      const { drop: { body }, spring, pointer } = grabbed
      const pull = Math.hypot(pointer.x - body.position.x, pointer.y - body.position.y)
      const reach = Math.min(1, MAX_PULL_PX / (pull || 1))
      spring.pointA.x = body.position.x + (pointer.x - body.position.x) * reach
      spring.pointA.y = body.position.y + (pointer.y - body.position.y) * reach
      if (body.speed > MAX_SPEED) Body.setSpeed(body, MAX_SPEED)
      idleSince = elapsed
    }
    Engine.update(engine, STEP_MS)
    const resting = elapsed > RELEASE_MS && drops.every(({ body }) => body.speed < 0.15)
    if (idleSince === null && (resting || elapsed > RELEASE_MS + SETTLE_LIMIT_MS)) idleSince = elapsed
  }

  const listeners = new AbortController()
  const { signal } = listeners
  const toStage = (event) => {
    const bounds = stage.getBoundingClientRect()
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
  }
  const release = () => {
    if (!grabbed) return
    Composite.remove(engine.world, grabbed.spring)
    grabbed.drop.element.style.zIndex = ''
    grabbed = null
  }
  for (const drop of drops) {
    const { element, body } = drop
    element.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      event.preventDefault()
      release()
      element.setPointerCapture(event.pointerId)
      element.style.zIndex = 1
      const pointer = toStage(event)
      const spring = Constraint.create({
        pointA: { ...pointer },
        bodyB: body,
        pointB: { x: pointer.x - body.position.x, y: pointer.y - body.position.y },
        length: 0,
        stiffness: 0.07,
        damping: 0.1,
      })
      Composite.add(engine.world, spring)
      grabbed = { drop, spring, pointer }
    }, { signal })
    element.addEventListener('pointermove', (event) => {
      if (grabbed?.drop === drop) grabbed.pointer = toStage(event)
    }, { signal })
    // Fires after pointerup and pointercancel alike.
    element.addEventListener('lostpointercapture', release, { signal })
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    listeners.abort()
    Engine.clear(engine)
    for (const { element } of drops) element.removeAttribute('style')
  }

  const tick = (now) => {
    pending = Math.min(pending + now - previous, 100)
    previous = now
    placeSolids()
    for (; pending >= STEP_MS; pending -= STEP_MS) step()

    const fade = idleSince === null ? 0 : Math.max(0, (elapsed - idleSince - HOLD_MS) / FADE_MS)
    if (fade >= 1) {
      stop()
      onDone()
      return
    }
    for (const { element, body, scale } of drops) {
      element.style.transform = `translate(${body.position.x}px, ${body.position.y}px) translate(-50%, -50%) rotate(${body.angle}rad) scale(${scale})`
      element.style.opacity = 1 - fade
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)

  return stop
}
