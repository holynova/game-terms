// Each mechanic keeps a fixed location in both panes, including the baseline.
const stage = { id: '', time: 0, zone: 0 }
function setStage(id, time) {
  stage.id = id
  stage.time = time
  const zones = {
    dash: 1,
    windup: 0,
    recovery: 3,
    hitstop: 2,
    knockback: 0,
    particles: 2,
    shake: 3,
    zoom: 1,
    'slow-motion': 0,
    buffer: 1,
    coyote: 0,
    gravity: 2,
    height: 3,
    'jump-arc': 4,
    'fast-fall': 4,
    'wall-slide': 4,
    hitbox: 1,
    hurtbox: 1,
    parry: 2,
    flash: 2,
    telegraph: 2,
    afterimage: 2,
    'speed-lines': 3,
    'blob-shadow': 3,
    'chip-bar': 0,
    vignette: 4,
    occlusion: 1,
  }
  stage.zone = zones[id] ?? (id.charCodeAt(0) + id.length) % 4
}
function landscape(scroll = 0, depth = 1, c = ctx, zone = stage.zone, combat = false) {
  // Draw to the actual camera bounds. Padding keeps the dash and camera shake fully painted.
  const tr = c.getTransform(),
    sx = c.canvas.width / tr.a
  const x = -tr.e / tr.a,
    y = -tr.f / tr.d,
    h = c.canvas.height / tr.d
  const drift = scroll * (1 - depth * 0.85)
  c.save()
  c.translate(combat ? -36 : x - 1, combat ? -12 : y - 1)
  const key = zone === 4 ? 'range' : 'land',
    index = zone === 4 ? 3 : zone
  const wide = combat ? 456 : sx + 2,
    high = combat ? 164 : h + 2
  const moving =
    c !== ctx || ['lookahead', 'deadzone', 'damping', 'speed-lines', 'parallax'].includes(stage.id)
  if (!moving) Frames.cover(c, key, index, wide, high, 1, 0.5, zone === 2 ? 0.04 : 0.33)
  else {
    // Mirrored repeats meet at identical texels without ever reversing camera velocity.
    const span = wide * 1.52
    for (let i = Math.floor(drift / span); i <= Math.floor((drift + wide) / span); i++) {
      c.save()
      c.translate(i * span - drift, 0)
      if (i % 2) {
        c.translate(span, 0)
        c.scale(-1, 1)
      }
      Frames.cover(c, key, index, span + 0.5, high, 1, 0.5, 0.42)
      c.restore()
    }
  }
  const tone = c.createLinearGradient(0, 0, 0, high)
  tone.addColorStop(0, '#09153020')
  tone.addColorStop(0.54, '#ffefd609')
  tone.addColorStop(1, '#15213461')
  c.fillStyle = tone
  c.fillRect(0, 0, wide, high)
  c.restore()
}
function ledge(c, x, w, y, zone, offset = 0) {
  const type = zone === 4 ? 2 : zone
  c.save()
  c.beginPath()
  c.rect(x, y - 2, w, 165)
  c.clip()
  const g = c.createLinearGradient(0, y, 0, y + 39)
  g.addColorStop(0, ['#846246', '#354944', '#334661', '#66322a'][type])
  g.addColorStop(1, '#111526')
  c.fillStyle = g
  c.fillRect(x, y + 3, w, 155)
  const span = 384
  for (let j = x - (((offset % span) + span) % span); j < x + w; j += span) {
    Frames.sprite(c, 'platform', type, j, y - 1.6, 32, 0, 0, span + 0.3)
  }
  c.restore()
}
function ground(x = 0, w = 384, y = 106) {
  const full = x === 0 && w === 384
  ledge(ctx, full ? -128 : x, full ? 640 : w, y, stage.zone, full ? 256 : 0)
}
function scrollingGround(scroll, depth = 1) {
  ledge(ctx, 0, 384, 106, stage.zone, scroll)
  if (!['parallax', 'speed-lines'].includes(stage.id)) return
  for (let i = -2; i < 7; i++) {
    const x = i * 98 - ((scroll * (1 - depth * 0.35)) % 98)
    ctx.save()
    ctx.translate(x, 108)
    box(-1, -17, 2, 17, '#433134')
    box(-3, -18, 6, 8, '#67432b')
    box(-2, -17, 4, 5, '#ffd06f')
    shine(0, -15, 10, '#feb561b8')
    ctx.restore()
  }
}

function masonry(x, y, w, h) {
  const nx = Math.max(1, Math.round(w / 38)),
    ny = Math.max(1, Math.round(h / 35))
  Frames.shadow(ctx, x + w / 2, y + h, w * 0.66, 6)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++)
      Frames.sprite(ctx, 'guild', 5, x + (i * w) / nx, y + (j * h) / ny, h / ny + 0.6, 0, 0, w / nx + 0.6)
}
function scout(x, y, angle, guard, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  Frames.shadow(ctx, 1, 1, size * 0.77, size * 0.65, 0.85)
  Frames.sprite(ctx, 'guild', guard ? 4 : 3, 0, 0, size, 0.41, 0.5)
  ctx.restore()
}

function fieldPlate(key, index, anchor = 0.5) {
  ctx.save()
  ctx.translate(0, -10)
  Frames.cover(ctx, key, index, 384, 160, 1, 0.5, anchor)
  ctx.restore()
}

function pennant(x, y, color) {
  ctx.save()
  ctx.translate(x, y)
  box(-1, -38, 2, 38, '#4c342e')
  disc(0, -38, 2.1, '#fbd578')
  const wind = 1.65 * Math.sin(stage.time * 6 + x)
  ctx.beginPath()
  ctx.moveTo(0, -36)
  ctx.bezierCurveTo(8, -39, 14, -31, 22, -36 + wind)
  ctx.lineTo(16, -30 + wind)
  ctx.lineTo(22, -25 + wind)
  ctx.bezierCurveTo(14, -20, 8, -28, 0, -25)
  ctx.closePath()
  ctx.lineWidth = 0.75
  ctx.strokeStyle = '#4c342e'
  ctx.stroke()
  ctx.fillStyle = color
  ctx.fill()
  splinter(7, -30, Math.PI / 2, 4, 2, '#fff7d7')
  ctx.restore()
}
