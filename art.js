const $ = (s) => document.querySelector(s)
const ctx = $('#scene').cloneNode().getContext('2d')
const ink = '#151c2d',
  red = '#e74729',
  gold = '#ffce64'
function box(x, y, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}
function disc(x, y, r, c) {
  if (r <= 0) return
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = c
  ctx.fill()
}
function pill(x, y, w, h, r, fill, line) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  if (line) {
    ctx.lineWidth = 0.65
    ctx.strokeStyle = line
    ctx.stroke()
  }
}
function tag(text, x, y, color = ink) {
  ctx.save()
  const size = window.innerWidth < 780 && viewport.width >= 300 ? 11 : 9
  ctx.font = '600 ' + size + 'px system-ui, sans-serif'
  const w = Math.min(viewport.width - 5, Math.ceil(ctx.measureText(text).width) + 13)
  const { left, top, width, height } = viewport
  x = Math.max(left + 2, Math.min(left + width - w - 2, x - w / 2))
  y = Math.max(top + 1, Math.min(top + height - 17, y))
  pill(x, y, w, 16, 4, color === ink ? '#101728e8' : color, '#fffae453')
  ctx.fillStyle = '#fffcef'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, x + w / 2, y + 7.8, w - 10)
  ctx.restore()
}
function kitten(c, x, y, pose, size = 21) {
  const idle = pose < 0
  Frames.sprite(c, idle ? 'cast' : 'run', idle ? 3 : pose, x, y, size, 0.59)
}
function hero(x, y, alpha = 1) {
  const { id, time } = stage
  const fixed = ['telegraph', 'offscreen', 'preview', 'rejection'].includes(id)
  const running = ['lookahead', 'deadzone', 'damping', 'parallax', 'speed-lines'].includes(id)
  let pose = fixed ? -1 : Math.floor(Math.abs(running ? time * 10 : x / 8)) % 4
  if (y > 0 && y < 103 && !running) pose = y < 56 ? 6 : 5
  if ((id === 'response' && x <= 80) || (id === 'retry' && time > 1.2) || (id === 'damping' && time >= 1.5))
    pose = -1
  ctx.save()
  ctx.globalAlpha *= alpha
  if (y >= 104 && id !== 'blob-shadow') Frames.shadow(ctx, x, y, 14, 2.2)
  if ((id === 'wall-jump' && time > 0.7) || (id === 'deadzone' && Math.cos((time * Math.PI) / 2) < 0)) {
    ctx.translate(2 * x, 0)
    ctx.scale(-1, 1)
  }
  if (id === 'turnaround') pose = Math.floor(time * 11) % 4
  if (id === 'squash') pose = time < 0.51 ? 4 : time < 1 ? 5 : time < 1.48 ? 7 : time < 1.84 ? 8 : -1
  kitten(ctx, x, y, pose, id === 'collider' ? 20 : 24)
  ctx.restore()
}
Frames.ready(() => kitten($('#logo').getContext('2d'), 50, 80, -1, 80))
function foe(x, y = 106) {
  monster(x - 15, y, 0.5, 0, -1)
}
function shine(x, y, r, color) {
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  box(x - r, y - r, r * 2, r * 2, g)
  ctx.restore()
}
function splinter(x, y, a, len, w, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(-len, 0)
  ctx.lineTo(0, -w)
  ctx.lineTo(len * 0.24, 0)
  ctx.lineTo(0, w)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}
function spark(x, y, t, r, count = 16) {
  if (t < 0 || t > 0.5 || !count || !r) return
  const life = 1 - 2 * t
  ctx.save()
  ctx.globalAlpha *= life
  shine(x, y, r * life, '#ff9a26')
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 - 0.35,
      d = (0.16 + Math.sqrt(t)) * r * (0.88 + 0.72 * Math.sin(i * 3.1) ** 2)
    splinter(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d + 51 * t * t,
      a,
      (4 + (i % 11)) * life,
      (0.65 + (i % 3) * 0.55) * life,
      ['#ff7426', '#fffada', '#ffc54e'][i % 3],
    )
  }
  ctx.restore()
}

function trailPoint(x, y) {
  disc(x, y, 1.7, '#081729b8')
  disc(x, y, 1.05, '#fff4c3')
}
