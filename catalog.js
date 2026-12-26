const initialMix = ['dash', 'windup', 'hitstop', 'particles', 'knockback']
const featureGroups = [
  ['出招', 'Attack'],
  ['打击反馈', 'Impact'],
  ['镜头与时间', 'Camera & time'],
]
const featureIds = 'dash windup recovery hitstop knockback particles shake zoom slow-motion'.split(' ')
const featureData = [
  [
    '冲刺',
    'Dash',
    '短时间冲到对手面前。',
    'Close the gap in a quick burst.',
    '冲刺距离',
    'Dash distance',
    70,
    0,
    80,
    5,
    '像素',
    'px',
    '用 180 毫秒冲到对手面前，移动',
    'Dash toward the enemy in 180 ms over ',
  ],
  [
    '攻击前摇',
    'Windup',
    '出手前先蓄力，给对手反应时间。',
    'Telegraph the blow before it lands.',
    '蓄力时间',
    'Windup',
    560,
    160,
    900,
    20,
    '毫秒',
    'ms',
    '挥锤前蓄力',
    'Telegraph the swing for ',
  ],
  [
    '攻击后摇',
    'Recovery',
    '出招后要收回武器，才能再次行动。',
    'Finish the swing before acting again.',
    '收招时间',
    'Recovery',
    640,
    160,
    960,
    20,
    '毫秒',
    'ms',
    '击中后用这段时间收锤，期间禁止再次攻击，持续',
    'Lock the next attack while recovering for ',
  ],
  [
    '命中停顿',
    'Hit stop',
    '击中的一瞬间，双方短暂停住。',
    'Freeze both fighters briefly on impact.',
    '停顿时长',
    'Freeze time',
    160,
    0,
    300,
    10,
    '毫秒',
    'ms',
    '命中时让双方定格',
    'Freeze both fighters on contact for ',
  ],
  [
    '击退',
    'Knockback',
    '挨打的敌人会被推开一段距离。',
    'Push the enemy back on impact.',
    '后退距离',
    'Distance',
    52,
    0,
    78,
    2,
    '像素',
    'px',
    '沿攻击方向将敌人击退',
    'Push the enemy back by ',
  ],
  [
    '命中粒子',
    'Hit sparks',
    '从接触点溅出火花，标出打击位置。',
    'Scatter sparks from the point of contact.',
    '火花数量',
    'Spark count',
    20,
    0,
    40,
    2,
    '颗',
    ' sparks',
    '从锤头与敌人的接触点溅出火花，共',
    'Emit at the contact point ',
  ],
  [
    '镜头震动',
    'Screen shake',
    '命中时画面轻颤，然后迅速稳定。',
    'Jolt the view on impact, then settle quickly.',
    '震动幅度',
    'Amplitude',
    5,
    0,
    8,
    1,
    '像素',
    'px',
    '命中后让镜头震动并在 250 毫秒内衰减，振幅',
    'Damp the camera shake over 250 ms from ',
  ],
  [
    '镜头推近',
    'Punch-in',
    '击中时拉近画面，突出交锋瞬间。',
    'Frame the impact more tightly for a moment.',
    '放大幅度',
    'Zoom boost',
    28,
    0,
    50,
    2,
    '%',
    '%',
    '击中时短暂放大画面',
    'On impact increase camera zoom by ',
  ],
  [
    '慢动作',
    'Slow motion',
    '放慢击中后的动作，看清受力过程。',
    'Slow the follow-through to show the force.',
    '播放速度',
    'Speed',
    40,
    20,
    100,
    5,
    '%',
    '%',
    '命中后 0.8 秒内把动作速度降到原速的',
    'For 0.8 s after impact, reduce motion speed to ',
  ],
]

const referenceValues = [0, 160, 160, 0, 0, 0, 0, 0, 100]
let viewport,
  cycle = 0
const melee = [42, 0, 280, 120]
const framing = {
  hitstop: melee,
  windup: melee,
  recovery: melee,
  knockback: [44, 0, 330, 127],
  particles: [31, 0, 320, 134],
  hitbox: [52, 0, 260, 120],
  'active-frames': [57, 0, 266, 120],
  hitstun: melee,
  iframes: [52, 16, 292, 107],
  parry: [48, 16, 280, 107],
  charge: [30, 12, 314, 116],
  dot: [39, 16, 254, 111],
  cooldown: [9, 15, 338, 110],
  dash: [51, 44, 264, 77],
  'damage-numbers': melee,
  squash: [58, 15, 268, 106],
  'chip-bar': [28, 0, 320, 126],
}
function drawStrike(out, values, t, story, tile) {
  const val = (i) => values[featureIds[i]] ?? referenceValues[i]
  const [dash, wind, rec, hold, kick, count, shake, zoom, speed] = referenceValues.map((_, i) => val(i))
  const hit = 1.32,
    elapsed = t - hit,
    after = Math.max(0, elapsed - hold / 1000)
  const u = elapsed < 0 ? elapsed : (Math.min(0.8, after) * speed) / 100 + Math.max(0, after - 0.8)
  const start = hit - wind / 1000
  const pos = (at) => 135 - dash * (1 - clamp((at - start + 0.18) / 0.18))
  const phase = attackPhase(u, wind / 1000, rec / 1000, 0.08, 0.07)
  const k = clamp(u / 0.48),
    back = kick * (1 - (1 - k) ** 2)
  const j = elapsed >= 0 ? shake * clamp(1 - elapsed / 0.25) : 0
  const z = 1 + zoom * 0.01 * clamp(1 - Math.abs(elapsed - 0.13) / 0.36)
  const w = out.canvas.width,
    h = out.canvas.height,
    viewH = tile ? 114 : 126,
    r = h / viewH
  const center = 184 + back * 0.32 - dash * 0.34 * (1 - clamp((t - start + 0.18) / 0.48))
  if (ctx.canvas.width !== w || ctx.canvas.height !== h) {
    ctx.canvas.width = w
    ctx.canvas.height = h
  }
  ctx.save()
  ctx.fillStyle = '#4caecd'
  ctx.fillRect(0, 0, w, h)
  ctx.imageSmoothingEnabled = true
  ctx.translate(w / 2, h / 2)
  ctx.scale(r * z, r * z)
  ctx.translate(-center + j * Math.sin(126 * elapsed), -66 + j * 0.65 * Math.cos(elapsed * 99))
  landscape(0, 1, ctx, stage.zone, true)
  ground()
  if (story) {
    const success = back >= 40
    const t0 = clamp((u - 0.43) / 0.53),
      jump = success ? 4 * t0 * (1 - t0) : 0
    // The cat takes shelter above the trail. Crossing the marker resolves the encounter.
    ledge(ctx, 0, 86, 52, stage.zone)
    kitten(ctx, 67, 52 - jump * 15, jump ? 6 : -1)
    box(239, 101, 2, 9, gold)
    box(234, 111, 12, 2, '#d8892f')
    if (success && t0 > 0.5) {
      Frames.sprite(ctx, 'guild', 7, 83, 20 - jump * 5, 12)
    }
  }
  const rushing = dash && t > start - 0.18 && t < start
  if (dash && t > start - 0.18 && t < start + 0.13) {
    for (let n = 4; n > 0; n--) {
      ctx.save()
      ctx.globalAlpha = (5 - n) * 0.115 * clamp((start + 0.13 - t) / 0.13)
      fighter(pos(t - n * 0.042), 106, 1, 0, 'dash')
      ctx.restore()
    }
  }
  monster(199 + back, 106 - 4 * k * (1 - k) * kick * 0.3, 1, u, u, 106)
  fighter(pos(t), 106, 1, phase, rushing ? 'dash' : 'hammer')
  if (u >= 0 && u < 0.1) {
    const f = 1 - u * 10
    shine(199, 70, 34 * f, '#ffbe47')
    for (const a of [0.18, 1.84, 3.32, 4.98]) splinter(199, 70, a, 28 * f, 3 * f, '#fffbd8')
  }
  spark(199, 70, u, 67, count)
  ctx.restore()
  out.drawImage(ctx.canvas, 0, 0)
}

function buildTerm(row, slot) {
  const [value, min, max, step] = row.slice(6, 10)
  return {
    id: featureIds[slot],
    slot,
    featured: true,
    name: row.slice(0, 2),
    definition: row.slice(2, 4),
    category: featureGroups[Math.floor(slot / 3)],
    label: row.slice(4, 6),
    value,
    min,
    max,
    step,
    units: row.slice(10, 12),
    prompt: row.slice(12),
    baseline: referenceValues[slot],
  }
}
function formatValue(term, v) {
  const unit = term.units
    ? tr(...term.units)
    : tr(
        { ms: '毫秒', px: '像素', 'px/s²': '像素/秒²', 'px/s': '像素/秒', s: '秒', m: '米', RPM: '发/分' }[
          term.unit
        ] ?? term.unit,
        term.unit,
      )
  return v + (/^[a-z]/i.test(unit) ? ' ' : '') + unit
}
function stageTime(term) {
  return term.featured ? 3.6 : 3
}
function thumbTime(term) {
  const posters = {
    'jump-arc': 0.68,
    gravity: 1.08,
    squash: 1.68,
    height: 1.13,
    'active-frames': 1.055,
    iframes: 1.46,
    parry: 1.055,
    flash: 1.055,
    charge: 1.42,
    hitbox: 1.04,
    hurtbox: 1.04,
    'crit-damage': 1.08,
    'wave-clear': 0.73,
    'last-hit': 1.48,
    turnaround: 1.94,
    retry: 0.72,
    rejection: 1.97,
    cancel: 1.91,
    'chip-bar': 1.55,
    telegraph: 1.32,
    'fast-fall': 1.4,
    'air-control': 1.73,
    'pickup-fly': 1.38,
    reload: 1.16,
    'tower-range': 1.17,
    'speed-lines': 0.53,
    vignette: 1.4,
  }
  if (posters[term.id]) return posters[term.id]
  return term.featured ? [1.07, 1.12, 1.68, 1.39, 1.56, 1.43, 1.37, 1.42, 1.74][term.slot] : 1.26
}
function segmentsFor(term) {
  return term.featured ? tr(['出手', '命中', '收招'], ['Swing', 'Hit', 'Return']) : []
}
function drawDemo(el, term, t, seconds, values, base = false, segment = null) {
  setStage(term.id, t)
  const out = el.getContext('2d')
  if (term.featured) {
    const selected = segment?.ids || [term.id]
    const settings = base ? {} : Object.fromEntries(selected.map((id) => [id, values[id]]))
    drawStrike(out, settings, t, !!segment, el.hasAttribute('data-thumb'))
    return
  }
  // Preserve circles, trajectories and hitboxes with one scale on both axes.
  // The extra 10 units above and below the field carry scenery past the safe area.
  const [x, y, w, h] = framing[term.id] || [0, 0, 384, 140]
  const aspect = el.width / el.height
  const width = Math.min(384, Math.max(w, h * aspect))
  const height = width / aspect
  const left = Math.min(384 - width, Math.max(0, x + (w - width) / 2))
  const top = Math.min(150 - height, Math.max(-10, y + (h - height) / 2))
  const scale = el.hasAttribute('data-thumb') ? 2 : 3
  viewport = { left, top, width, height, scale }
  if (ctx.canvas.width !== 384 * scale || ctx.canvas.height !== 160 * scale) {
    ctx.canvas.width = 384 * scale
    ctx.canvas.height = 160 * scale
  }
  ctx.save()
  try {
    ctx.scale(scale, scale)
    ctx.translate(0, 10)
    ctx.imageSmoothingEnabled = true
    landscape()
    term.draw(t, base ? term.baseline : values[term.id])
  } finally {
    ctx.restore()
  }
  out.imageSmoothingEnabled = true
  out.drawImage(
    ctx.canvas,
    left * scale,
    (top + 10) * scale,
    width * scale,
    height * scale,
    0,
    0,
    el.width,
    el.height,
  )
}
function sequence(list) {
  // The nine combat settings are simultaneous layers. Other mechanics have independent scenes.
  const layers = list.filter((t) => t.featured)
  const result = list.filter((t) => !t.featured).map((term) => ({ term, seconds: 3, ids: [term.id] }))
  if (layers.length) result.unshift({ term: layers[0], seconds: 3.6, ids: layers.map((t) => t.id) })
  return result
}
function sceneName(list) {
  return list.every((t) => t.featured) ? tr('守住山道', 'Guard the pass') : tr('招式与机制', 'Mechanics reel')
}
function cue(segment, index, t, values) {
  if (!segment.term.featured) return tr(...segment.term.name) + ' · ' + summary(segment.term)
  if (t < 2.65)
    return tr('把野兽击退到黄线外，保护小猫。', 'Knock the beast past the gold mark to protect the cat.')
  return segment.ids.includes('knockback') && values.knockback >= 40
    ? tr('野兽退过黄线，小猫安全了。', 'The cat is safe.')
    : tr('野兽还在黄线内。试试击退 40 像素。', 'Try 40 pixels of knockback.')
}
function makePrompt(list, values, mix) {
  const layers = list.filter((t) => t.featured)
  const text = []
  if (layers.length) {
    text.push(
      tr('在横版游戏中，战士挥锤击中山道上的野兽。', 'A warrior strikes a beast on a mountain trail.'),
    )
    for (const term of layers)
      text.push(
        tr(...term.name) +
          tr('，', ', ') +
          tr(...term.prompt) +
          formatValue(term, values[term.id]) +
          tr('。', '.'),
      )
    if (mix)
      text.push(
        tr(
          '野兽被击退至少 40 像素时，让木架上的小猫跳起来，头顶冒出一颗心。',
          'When the beast retreats at least 40 pixels, let the cat jump and show a heart.',
        ),
      )
  }
  for (const term of list.filter((t) => !t.featured)) {
    text.push(
      (text.length ? '\n' : '') +
        tr(...term.name) +
        ' · ' +
        tr(...term.prompt).replaceAll('$', formatValue(term, values[term.id])),
    )
  }
  text.push(
    tr(
      '把数值做成可调参数，用相同输入对照修改前后的效果。',
      'Expose the settings and replay identical inputs before and after tuning.',
    ),
  )
  return text.join('\n')
}

// The full library keeps its IDs. Featured examples share the same setting.
const storageKey = 'game-terms'
let language = 0
try {
  language = Number(localStorage.getItem(storageKey + '-lang') === 'en')
} catch {}
const tr = (zh, en) => (language ? en : zh)
const library = featureData.map(buildTerm)
for (const t of terms) {
  if (featureIds.includes(t.id)) continue
  library.push({ ...t, name: [t.name[0].replace(/ (TTK|RPM)$/, ''), t.name[1]] })
}
const book = new Map(library.map((t) => [t.id, t]))
const categories = [...new Map(terms.map((t) => [t.category[0], t.category])).values()]
const original = new Map(terms.map((t) => [t.id, t]))
const normalize = (s) => s.toLowerCase().replace(/[\s‐‑–—-]/g, '')
function lookup(query) {
  const searchText = (s) => normalize(s).replace(/[，,。.？！?!’']/g, '')
  const q = searchText(query)
  if (q) {
    const pinned = new Set()
    // A lesson question should surface its demos, even if the words aren't in a definition.
    const chinese = /[\u4e00-\u9fff]/.test(q)
    if (q.length >= (chinese ? 2 : 4)) {
      for (const [zh, en, ids] of lessons) {
        if ([zh, en].some((title) => searchText(title).includes(q))) {
          for (const id of ids.split(' ')) pinned.add(id)
        }
      }
    }
    for (const [words, ids] of aliases) {
      if (words.split(' ').some((w) => q.includes(normalize(w)) || (chinese && w.includes(q))))
        for (const id of ids.split(' ')) pinned.add(id)
    }
    const found = library.filter((t) =>
      [t.id, ...t.name, ...t.category, ...t.definition, ...(original.get(t.id)?.name || [])].some((s) =>
        searchText(s).includes(q),
      ),
    )
    const exact = found.filter((t) => [t.id, ...t.name].some((x) => searchText(x) === q))
    return [...new Set([...exact, ...[...pinned].map((id) => book.get(id)).filter(Boolean), ...found])]
  }
  return query.trim() ? [] : library
}
function summary(t) {
  if (!language && t.id === 'ttk') return '从第一发命中到目标倒下用了多久。'
  if (!language && t.id === 'rpm') return '持续开火一分钟能打出多少发。'
  const s = tr(...t.definition)
  return s.match(/^.*?(?:[。！？]|[.!?](?=\s|$))/)?.[0] || s
}
