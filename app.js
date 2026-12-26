Frames.ready(() => {
  const icons = {
    play: '<path d="M6 4v16l14-8z" fill="currentColor"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    tick: '<path d="m4 12 5 5L20 6"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    stack: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    flag: '<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
    next: '<path d="M5 5v14l11-7zM19 5v14"/>',
    prev: '<path d="M19 5v14L8 12zM5 5v14"/>',
  }
  function ico(key, size = 18) {
    return (
      '<svg aria-hidden="true" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      icons[key] +
      '</svg>'
    )
  }
  function sigil(i) {
    return (
      '<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      [
        'M2 8h8M5 12h9M2 16h7M14 5l7 7-7 7',
        'M4 18l12-12M11 5l7 7 3-3-7-7zM2 6l4 1M7 2l1 3',
        'M3 12a9 9 0 1 0 3-7L3 8M3 2v6h6',
        'M8 6v12M16 6v12M2 12h2M20 12h2',
        'M2 12h14m-5-5 5 5-5 5m9-12v14',
        'M12 2l2 7 8 3-8 2-2 8-3-8-7-2 7-3z',
        'M1 12h4l3-8 5 16 4-11 2 3h4',
        'M3 3l6 6m-5 0h5V4m12 17-6-6m0 5v-5h5M3 21l6-6m-5 0h5v5M21 3l-6 6m5 0h-5V4',
        'M3 12a9 9 0 1 0 9-9M12 6v6l4 2M3 5h4M1 9h4',
      ][i] +
      '"/></svg>'
    )
  }

  const q = (s) => document.querySelector(s),
    many = (s) => [...document.querySelectorAll(s)]
  const num = (n) => String(n).padStart(2, '0')
  const name = (t) => tr(...t.name)
  const valueOf = (t) => formatValue(t, values[t.id])
  const siteName = () => tr('游戏手感图鉴', 'Game Feel')
  const mixName = () => tr('组合招式', 'Combine')
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
  const defaults = () => Object.fromEntries(library.map((t) => [t.id, t.value]))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let values = defaults(),
    items = initialMix.slice(),
    filter = 'all',
    query = ''
  let view,
    selected,
    dispose,
    gridScroll = 0,
    railScroll = 0,
    hover,
    hoverStart = 0
  let clock = 0,
    paused = reduced.matches,
    compare = true,
    speed = 1,
    lastFrame = 0,
    parts = [],
    total = 0,
    previousTime = -1
  const storage = storageKey + '-composition-v1'
  let beforePreset = null
  const isPreset = () =>
    items.length === initialMix.length &&
    initialMix.every((id, i) => items[i] === id && values[id] === book.get(id).value)
  try {
    const saved = JSON.parse(localStorage.getItem(storage))
    if (Array.isArray(saved?.items)) {
      items = [...new Set(saved.items.filter((id) => book.has(id)))]
      for (const [id, v] of Object.entries(saved.values || {})) {
        const t = book.get(id)
        if (t && Number.isFinite(v) && v >= t.min && v <= t.max) values[id] = v
      }
      const prior = saved.beforePreset
      if (
        isPreset() &&
        Array.isArray(prior?.items) &&
        prior.items.every((id) => book.has(id)) &&
        initialMix.every((id) => {
          const v = prior.values?.[id]
          return Number.isFinite(v) && v >= book.get(id).min && v <= book.get(id).max
        })
      ) beforePreset = prior
    }
  } catch {}
  function save() {
    // A new edit to the example ends undo. Never overwrite an unrelated term's settings.
    if (beforePreset && !isPreset()) {
      beforePreset = null
      const undo = q('[data-act=undoPreset]')
      if (undo) undo.outerHTML = presetButton()
    }
    try {
      localStorage.setItem(storage, JSON.stringify({ items, values, beforePreset }))
    } catch {}
  }
  function btn(action, txt, cls = '', label = '', extra = '') {
    return (
      '<button type="button" data-act="' +
      action +
      '" class="' +
      cls +
      '" ' +
      (label ? 'title="' + esc(label) + '" aria-label="' + esc(label) + '"' : '') +
      ' ' +
      extra +
      '>' +
      txt +
      '</button>'
    )
  }
  const iconBtn = (a, key, label) => btn(a, ico(key), 'icon', label)
  function brand() {
    return (
      '<a class="brand" href="#start">' +
      '<canvas width="92" height="80" id="cat"></canvas>' +
      '<b>' +
      siteName() +
      '</b></a>'
    )
  }
  function header() {
    return (
      '<header>' +
      brand() +
      '<div class="tabs">' +
      btn('home', tr('查词典', 'Dictionary'), !lesson && (view === 'grid' || view === 'detail') ? 'on' : '') +
      btn('learn', tr('按问题学', 'Guides'), lesson ? 'on' : '') +
      btn(
        'mix',
        '<span class="fullName">' +
          mixName() +
          '</span><span class="shortName">' +
          tr('组合', 'Mix') +
          '</span><em class="amount">' +
          items.length +
          '</em>',
        view === 'mix' ? 'on' : '',
      ) +
      '</div>' +
      btn(
        'language',
        ico('globe', 16) + tr('中文', 'English'),
        'lang',
        tr('切换到英文', 'Switch to Chinese'),
      ) +
      '</header>'
    )
  }
  function footer() {
    const repo = 'https://github.com/holynova/game-terms'
    return (
      '<footer><a href="#studio-1">' +
      tr('小猫跳跃关卡', 'Kitten platformer') +
      ' ↗</a><a id="repoLink" target="_blank" rel="noopener noreferrer" href="' +
      repo +
      '">' +
      tr('源代码', 'Source') + ' v0.10.0' +
      ' ↗</a></footer>'
    )
  }
  const families = sections.map(([zh, en, keys]) => ({
    label: [zh, en],
    groups: keys.split(' ').map((k) => categories.find((g) => g[0].replaceAll(' ', '') === k)),
  }))
  const groupOf = (t) => newGroups[t.id] || original.get(t.id)?.category[0]
  const byCategory = new Map(categories.map(([key]) => [key, []]))
  for (const term of library) byCategory.get(groupOf(term)).push(term)
  const featured = library.filter((t) => t.featured)
  const categoryName = (g) => tr(...g).replace('MOBA 与兵线', '推塔与兵线')
  const paths = lessons.map(([zh, en, keys, cnHints, enHints, task, enTask, exercise], i) => ({
    i,
    question: [zh, en],
    steps: keys.split(' ').map((k) => book.get(k)),
    hints: [cnHints.split('|'), enHints.split('|')],
    task: [task, enTask],
    exercise,
  }))
  const progressKey = 'game-learning'
  let finished = new Set(),
    resume = {},
    last = 0,
    lesson,
    exercise = false
  try {
    const old = JSON.parse(localStorage.getItem(progressKey) || '[]')
    finished = new Set(old.filter((i) => paths[i]))
    const data = JSON.parse(localStorage.getItem(progressKey + '-place')) || {}
    if (paths[data.last]) last = data.last
    else last = paths.findIndex((p) => !finished.has(p.i))
    if (last < 0) last = 0
    if (data.resume && typeof data.resume === 'object') resume = data.resume
  } catch {}
  function remember() {
    try {
      localStorage.setItem(progressKey, JSON.stringify([...finished]))
      localStorage.setItem(progressKey + '-place', JSON.stringify({ last, resume }))
    } catch {}
  }
  function destination(p) {
    const key = resume[p.i]
    if (key === 'practice') return 'practice-' + (p.i + 1)
    return 'learn-' + (p.steps.find((t) => t.id === key) || p.steps[0]).id
  }
  function topicFor(t) {
    return paths.find((p) => p.steps.includes(t))
  }
  function relevant(list) {
    if (!query.trim() || !list.length) return ''
    return relatedLink(topicFor(list[0]), list[0])
  }
  function relatedLink(path, term) {
    if (!path) return ''
    const id = term ? 'learn-' + term.id : destination(path)
    return (
      '<a class="related" href="#' +
      id +
      '">' +
      ico('stack', 17) +
      tr(...path.question) +
      ico('right', 15) +
      '</a>'
    )
  }
  function results() {
    if (query.trim()) return lookup(query)
    if (filter === 'all') return library
    if (filter === 'featured') return featured
    return byCategory.get(filter)
  }
  function resultLabel(list) {
    if (query.trim()) return tr('搜索结果', 'Results') + ' · ' + list.length
    const label =
      filter === 'all'
        ? tr('全部词条', 'All terms')
        : filter === 'featured'
          ? tr('精选', 'Featured')
          : categoryName(categories.find(([key]) => key === filter))
    return label + ' · ' + list.length
  }
  function filters(list) {
    const option = (key, label, entries) => {
      const on = filter === key && !query.trim()
      return btn(
        'filter:' + key,
        '<span>' + label + '</span><small>' + entries.length + '</small>',
        on ? 'current' : '',
        '',
        'aria-pressed="' + on + '"',
      )
    }
    const groups = families.map(
      ({ label, groups }) =>
        '<section><b>' +
        tr(...label) +
        '</b>' +
        groups.map((g) => option(g[0], categoryName(g), byCategory.get(g[0]))).join('') +
        '</section>',
    )
    return (
      '<div class="filterSummary"><span role="status">' +
      resultLabel(list) +
      '</span>' +
      btn(
        'categories',
        tr('分类', 'Categories') + ico('right', 14),
        'soft',
        '',
        'aria-expanded="false" aria-controls="categoryOptions"',
      ) +
      '</div><nav class="choices" id="categoryOptions" aria-label="' +
      tr('术语分类', 'Categories') +
      '">' +
      option('all', tr('全部', 'All'), library) +
      option('featured', tr('精选', 'Featured'), featured) +
      groups.join('') +
      '</nav>'
    )
  }
  function tiles(list) {
    const lead = relevant(list)
    if (!list.length)
      return (
        '<div class="empty">' +
        tr('没找到这个词', 'No terms found') +
        btn('reset', tr('显示全部', 'Show all'), 'soft') +
        '</div>'
      )
    const card = (t) =>
      '<article class="tile"><a class="open" href="#' +
      t.id +
      '"><div class="image">' +
      thumb(t) +
      ('<span class="stat">' + valueOf(t) + '</span>') +
      '</div><div class="caption"><em>' +
      num(library.indexOf(t) + 1) +
      '</em>' +
      name(t) +
      '</div></a>' +
      addBtn(t, true) +
      '</article>'
    return lead + '<div class="tiles">' + list.map(card).join('') + '</div>'
  }
  function gallery() {
    const list = results()
    return (
      '<main class="directory rail"><div class="chooser">' +
      searchBar() +
      filters(list) +
      '</div><div id="results">' +
      tiles(list) +
      '</div>' +
      teaser() +
      '</main>'
    )
  }
  function pathMenu() {
    return (
      '<nav class="syllabus" aria-label="' +
      tr('按问题学', 'Guides') +
      '"><div class="score">' +
      tr('学习进度', 'Progress') +
      '<em>' +
      finished.size +
      ' / ' +
      paths.length +
      '</em></div>' +
      paths
        .map(
          (p) =>
            '<a href="#' +
            destination(p) +
            '" ' +
            (lesson === p ? 'aria-current="step"' : '') +
            '><em>' +
            (finished.has(p.i) ? ico('tick', 16) : num(p.i + 1)) +
            '</em>' +
            tr(...p.question) +
            '</a>',
        )
        .join('') +
      '</nav>'
    )
  }
  function lessonPage() {
    const p = lesson
    const step = p.steps.indexOf(selected)
    const next = p.steps[step + 1]
    const link = (href, label, cls) => '<a class="' + cls + '" href="#' + href + '">' + label + '</a>'
    const stops = [
      ...p.steps.map((t, i) => ['learn-' + t.id, num(i + 1), name(t)]),
      ['practice-' + (p.i + 1), ico('flag', 16), tr('动手练习', 'Try it')],
    ]
    const current = exercise ? p.steps.length : step
    const navigation = `<nav class="steps" aria-labelledby="stepsTitle">
      <div class="stepsCaption">
        <strong id="stepsTitle">${tr('本课学习点', 'Lesson topics')}</strong>
        <span>${tr('点击切换演示', 'Select a demo')}</span>
      </div>
      <div class="stepLinks">
        ${stops
          .map(
            ([href, marker, label], i) =>
              `<a href="#${href}"${current === i ? ' aria-current="step"' : ''}>
                <span aria-hidden="true">${marker}</span>${label}</a>`,
          )
          .join('')}
      </div>
    </nav>`
    const title =
      '<div class="pathTitle"><h2>' +
      tr(...p.question) +
      '</h2>' +
      btn('topics', ico('grid', 14) + tr('换问题', 'Topics'), 'soft', '', 'aria-expanded="false"') +
      '</div>'
    const content = selected
      ? '<div class="headline"><div><h1>' +
        name(selected) +
        '</h1><p>' +
        summary(selected) +
        '</p></div><div class="actions">' +
        addBtn(selected) +
        promptBtn() +
        '</div></div>' +
        player() +
        tune(selected) +
        '<div class="extras"><a href="#' +
        selected.id +
        '">' +
        tr('在词典中查看', 'In dictionary') +
        '</a><button hidden id="listen">' +
        tr('试听', 'Listen') +
        '</button></div>'
      : '<div id="studio"></div>'
    const task = '<div class="exercise">' + tr(...p.task) + '</div>'
    const forward = exercise
      ? btn(
          'done',
          (finished.has(p.i) ? tr('已完成', 'Completed') : tr('完成练习', 'Finish')) +
            (p.i + 1 < paths.length ? tr('，下一题', ' & next') : tr('，回词典', ' & return')) +
            ico('right', 16),
          'primary',
        )
      : link(
          next ? 'learn-' + next.id : 'practice-' + (p.i + 1),
          (next ? tr('下一步 · ', 'Next · ') + name(next) : tr('动手练习', 'Try it')) + ico('right', 16),
          'primary',
        )
    return (
      '<main class="learning">' +
      pathMenu() +
      '<div class="lesson">' +
      title +
      navigation +
      (exercise ? task : '') +
      content +
      '<div class="advance">' +
      (exercise
        ? btn(
            'unmark',
            finished.has(p.i) ? tr('标为未完成', 'Mark incomplete') : tr('回看上一步', 'Review last step'),
            'soft',
          )
        : '<span>' + p.hints[language][step] + '</span>') +
      forward +
      '</div>' +
      teaser() +
      '</div></main>'
    )
  }

  function searchBar() {
    const placeholder = tr('搜术语或问题', 'Search all')
    return (
      '<label class="search">' +
      ico('search', 17) +
      '<input type="search" id="search" enterkeyhint="search" aria-label="' +
      tr('搜索全部术语和问题', 'Search all terms and questions') +
      '" placeholder="' +
      placeholder +
      '" value="' +
      esc(query) +
      '"><kbd>/</kbd></label>'
    )
  }
  function addBtn(t, mini = false) {
    const yes = items.includes(t.id),
      label = yes ? tr('移出组合', 'Remove') : tr('加入组合', 'Add')
    return btn(
      'add:' + t.id,
      ico(yes ? (mini ? 'tick' : 'close') : 'plus', 16) + (mini ? '' : label),
      (mini ? 'mini ' : 'secondary ') + (yes ? 'chosen' : ''),
      label + ' · ' + name(t),
      'aria-pressed="' + yes + '"',
    )
  }
  function thumb(t) {
    return '<canvas data-thumb="' + t.id + '" width="576" height="240" aria-hidden="true"></canvas>'
  }
  function teaser() {
    const layers = items.filter((id) => book.get(id).featured).length
    const clips = items.length - layers
    const labels = [
      isPreset() && tr('示例', 'Example'),
      layers && tr(layers === 1 ? '1 项招式效果' : layers + ' 项叠加', layers + (layers === 1 ? ' effect' : ' effects')),
      clips && tr(clips + ' 段独立演示', clips + (clips === 1 ? ' separate demo' : ' separate demos')),
    ].filter(Boolean)
    return btn(
      'mix',
      ico('stack', 19) +
        '<strong>' +
        mixName() +
        '</strong><span>' +
        (labels.join(' · ') || tr('挑几个词试试', 'Pick a few terms')) +
        '</span>' +
        ico('right', 16),
      'teaser',
    )
  }

  const promptBtn = () => btn('write', ico('copy', 16) + tr('提示词', 'Prompt'), 'primary')
  function tune(t) {
    return (
      '<div class="tune"><label for="value-' +
      t.id +
      '">' +
      tr(...t.label) +
      '</label><input type="range" id="value-' +
      t.id +
      '" data-value="' +
      t.id +
      '" min="' +
      t.min +
      '" max="' +
      t.max +
      '" step="' +
      t.step +
      '" value="' +
      values[t.id] +
      '"><output data-out="' +
      t.id +
      '">' +
      valueOf(t) +
      '</output>' +
      (view === 'detail'
        ? btn(
            'compare',
            '<i></i>' + tr('对比', 'Compare'),
            'switch ' + (compare ? 'checked' : ''),
            '',
            'role="switch" aria-checked="' + compare + '"',
          )
        : '') +
      '</div>'
    )
  }
  function player() {
    const pair = compare && view === 'detail'
    const panel = (base) =>
      '<div class="screen ' +
      (base ? 'base' : 'live') +
      '"><canvas width="1440" height="600" aria-label="' +
      (base ? tr('原始', 'Original') : view === 'mix' ? mixName() : name(selected)) +
      '"></canvas>' +
      (pair
        ? '<small>' +
          (base ? tr('原始', 'Original') : tr('调整后', 'Tuned')) +
          '<b data-stat>' +
          formatValue(selected, base ? selected.baseline : values[selected.id]) +
          '</b></small>'
        : '') +
      '</div>'
    const segments =
      view === 'detail'
        ? segmentsFor(selected).map((label) => [label, 1])
        : parts.map((p) => [p.term.featured ? tr('重击', 'Strike') : name(p.term), p.seconds])
    const cuts =
      segments.length > 1
        ? '<div class="cuts">' +
          segments
            .map(([label, length]) => '<span style="flex:' + length + '">' + label + '</span>')
            .join('') +
          '</div>'
        : ''
    return (
      '<div class="player ' +
      (pair ? 'pair' : '') +
      '"><div class="screens">' +
      (pair ? panel(true) : '') +
      panel() +
      '</div><div class="transport">' +
      iconBtn('play', paused ? 'play' : 'pause', tr('播放或暂停', 'Play or pause')) +
      iconBtn('replay', 'replay', tr('从头播放', 'Restart')) +
      '<div class="track"><input type="range" min="0" max="1000" id="seek" aria-label="' +
      tr('播放进度', 'Timeline') +
      '">' +
      cuts +
      '</div><time></time>' +
      btn('speed', speed + '×', 'speed', tr('播放速度', 'Playback speed')) +
      '</div></div>'
    )
  }
  function neighbors() {
    const list = results()
    return list.includes(selected) ? list : library
  }
  function detail() {
    const t = selected,
      list = neighbors()
    const nav =
      '<div class="navButtons">' +
      iconBtn('back', 'left', tr('上一词', 'Previous term')) +
      '<em>' +
      num(list.indexOf(t) + 1) +
      ' / ' +
      num(list.length) +
      '</em>' +
      iconBtn('next', 'right', tr('下一词', 'Next term')) +
      '</div>'
    return (
      '<main class="gallery"><div class="detail"><div class="bar">' +
      btn('home', ico('grid', 16) + tr('返回词典', 'Dictionary'), 'soft') +
      nav +
      '</div>' +
      '<div class="headline"><div><h1>' +
      name(t) +
      '</h1><p>' +
      summary(t) +
      '</p></div><div class="actions">' +
      addBtn(t) +
      promptBtn() +
      '</div></div>' +
      player() +
      tune(t) +
      '<div class="extras"><button hidden id="listen">' +
      tr('试听', 'Listen') +
      '</button>' +
      btn('share', tr('分享词条', 'Share'), '', '', 'id="shareBtn"') +
      '</div>' +
      relatedLink(topicFor(t), t) +
      teaser() +
      '</div></main>'
    )
  }

  function presetButton() {
    return beforePreset
      ? btn('undoPreset', ico('replay', 15) + tr('撤销重置', 'Undo reset'), 'secondary chosen')
      : btn('preset', ico('replay', 15) + tr('恢复示例', 'Reset'), 'soft')
  }
  function composer() {
    const list = items.map((id) => book.get(id))
    const layers = list.filter((t) => t.featured)
    const clips = list.filter((t) => !t.featured)
    const row = (t) => {
      return (
        '<div class="item" data-part="' +
        t.id +
        '">' +
        (t.featured
          ? sigil(t.slot)
          : btn('previewPart:' + t.id, thumb(t) + ico('play', 15), 'clipPreview', tr('播放', 'Play') + ' · ' + name(t))) +
        '<div class="stackInfo"><b>' +
        name(t) +
        '</b>' +
        tune(t) +
        '</div>' +
        iconBtn('add:' + t.id, 'close', tr('移除', 'Remove') + ' · ' + name(t)) +
        '</div>'
      )
    }
    const spare = library.filter((t) => t.featured && !items.includes(t.id))
    return (
      '<main class="compose"><div class="comboHead"><h1>' +
      (list.length ? sceneName(list) : mixName()) +
      '</h1>' +
      presetButton() +
      (list.length ? promptBtn() : '') +
      '</div>' +
      '<div class="composeGrid"><div class="output">' +
      (list.length
        ? player()
        : '<div class="empty">' + tr('组合是空的，选一个效果开始吧。', 'Choose an effect to start your mix.') +
          btn('home', ico('grid', 16) + tr('去词典选词', 'Browse dictionary'), 'primary') + '</div>') +
      '<div class="cue"></div></div><div class="editor">' +
      (layers.length
        ? '<h2>' + tr('同一招内叠加', 'Effects in one strike') +
          (clips.length ? btn('previewPart:' + layers[0].id, ico('play', 13) + tr('播放', 'Play'), 'soft') : '') +
          '</h2>' + layers.map(row).join('')
        : '') +
      (clips.length ? '<h2>' + tr('独立演示，依次播放', 'Separate demos in sequence') + '</h2>' + clips.map(row).join('') : '') +
      '<div class="spare">' +
      spare.map((t) => btn('add:' + t.id, ico('plus', 14) + name(t), 'soft')).join('') +
      (list.length ? btn('home', ico('grid', 14) + tr('去选词', 'Browse'), 'soft') : '') +
      '</div></div></div></main>'
    )
  }
  function studio() {
    return (
      '<main class="detail"><div class="bar">' +
      btn('home', ico('grid') + tr('返回词典', 'Dictionary'), 'soft') +
      '</div><div id="studio"></div></main>'
    )
  }
  function shade(el) {
    el.style.setProperty('--pct', (100 * (+el.value - +el.min)) / (+el.max - +el.min) + '%')
  }
  function drawThumb(el, time) {
    const t = book.get(el.dataset.thumb)
    drawDemo(el, t, time ?? thumbTime(t), stageTime(t, values), values)
  }
  let lazy
  function showThumbs() {
    hover = null
    lazy?.disconnect()
    // Leave offscreen canvases unpainted until their row approaches the viewport.
    lazy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || !e.target.isConnected) continue
          if (e.target !== hover) drawThumb(e.target)
          lazy.unobserve(e.target)
        }
      },
      { rootMargin: '400px' },
    )
    many('[data-thumb]').forEach((el) => {
      if (view === 'grid') lazy.observe(el)
      else drawThumb(el)
    })

    const underPointer = q('.tile:hover')
    if (underPointer) preview({ target: underPointer })
  }
  function preview(e) {
    if (view !== 'grid' || e.pointerType === 'touch') return
    const tile = e.target.closest('.tile')?.querySelector('canvas')
    if (!tile || tile === hover || reduced.matches) return
    if (hover) drawThumb(hover)
    hover = tile
    hoverStart = performance.now()
  }
  function stopPreview(e) {
    if (!hover) return
    const from = e.target.closest('.tile')
    if (!from?.contains(hover) || (e.relatedTarget instanceof Node && from.contains(e.relatedTarget))) return
    if (e.type === 'pointerout' && from.matches(':focus-within') && from.querySelector(':focus-visible'))
      return
    if (e.type === 'focusout' && from.matches(':hover')) return
    drawThumb(hover)
    hover = null
  }

  function timeline() {
    parts =
      view === 'mix'
        ? sequence(
            items.map((id) => book.get(id)),
            values,
          )
        : view === 'detail'
          ? [{ term: selected, seconds: stageTime(selected, values), ids: [selected.id] }]
          : []
    total = parts.reduce((sum, p) => sum + p.seconds, 0)
    if (clock >= total) clock = 0
  }
  function paint() {
    if (!total) return
    let t = clock,
      index = 0
    while (index < parts.length - 1 && t >= parts[index].seconds) t -= parts[index++].seconds
    const part = parts[index],
      term = part.term
    const live = q('.live canvas'),
      base = q('.base canvas')
    if (base) drawDemo(base, term, t, part.seconds, values, true)
    drawDemo(live, term, t, part.seconds, values, false, view === 'mix' ? part : null)
    const seek = q('#seek')
    seek.value = (1000 * clock) / total
    shade(seek)
    q('time').textContent = clock.toFixed(1) + ' / ' + total.toFixed(1) + tr(' 秒', ' s')
    q('.live').classList.toggle(
      'freeze',
      part.ids.includes('hitstop') && t >= 1.32 && t < 1.32 + values.hitstop / 1000,
    )
    if (view === 'mix') {
      many('.item').forEach((el) => el.classList.toggle('lit', part.ids.includes(el.dataset.part)))
      const message = cue(part, index, t, values)
      if (q('.cue').textContent !== message) q('.cue').textContent = message
    } else if (!paused) window.fx.sync(term.id, t, previousTime)
    previousTime = t
  }
  function playback(on) {
    paused = !on
    if (paused) window.fx.stop()
    q('[data-act=play]').innerHTML = ico(paused ? 'play' : 'pause')
  }
  function replay() {
    cycle = 0
    clock = 0
    previousTime = -1
    playback(true)
    paint()
  }
  function loop(now) {
    const dt = Math.min(0.08, (now - lastFrame) / 1000)
    if (dt >= 1 / 36) {
      lastFrame = now
      if (!document.hidden && !q('dialog[open]')) {
        if (total && !paused) {
          clock += dt * speed
          if (clock >= total) {
            clock %= total
            cycle++
          }
          paint()
        }
        if (view === 'grid' && hover && hover.isConnected && !reduced.matches) {
          const term = book.get(hover.dataset.thumb)
          const elapsed = Math.max(0, now - hoverStart) / 1000
          drawThumb(hover, elapsed % stageTime(term, values))
        }
      }
    }
    requestAnimationFrame(loop)
  }
  function render(scroll = 0) {
    dispose?.()
    dispose = null
    window.fx.stop()
    previousTime = -1
    document.body.classList.toggle('story', view === 'mix')
    document.documentElement.lang = tr('zh-CN', 'en')
    document.title =
      (view === 'detail' ? name(selected) + ' · ' : view === 'mix' ? mixName() + ' · ' : '') + siteName()
    timeline()
    q('#app').innerHTML =
      header() + (lesson ? lessonPage() : { grid: gallery, detail, mix: composer, studio }[view]()) + footer()
    q('#cat').getContext('2d').drawImage(q('#logo'), 0, 0)
    showThumbs()
    many('input[type=range]').forEach(shade)
    if (lesson) document.title = tr(...lesson.question) + ' · ' + siteName()
    if (view === 'studio')
      dispose = window.mountPractice(q('#studio'), !!language, lesson ? lesson.i : +location.hash.at(-1) - 1)
    if (view === 'detail') window.fx.attach(q('#listen'), selected.id, replay)
    paint()
    window.scrollTo(0, scroll)
  }
  function route() {
    many('dialog[open]').forEach((dialog) => dialog.close())
    const focusedStep = document.activeElement.closest('.steps a')
    cycle = 0
    if (view === 'grid') {
      gridScroll = scrollY
      railScroll = q('.choices').scrollTop
    }
    const id = location.hash === '#guide' ? destination(paths[last]) : location.hash.slice(1)
    exercise = /^practice-[1-7]$/.test(id)
    selected = book.get(id.replace(/^learn-/, ''))
    lesson = exercise
      ? paths[Number(id.at(-1)) - 1]
      : id.startsWith('learn-') && selected
        ? topicFor(selected)
        : null
    if (lesson) {
      last = lesson.i
      if (exercise) selected = book.get(lesson.exercise)
      resume[last] = exercise ? 'practice' : selected.id
      remember()
    }
    view = selected
      ? 'detail'
      : lesson || /^studio-[1-7]$/.test(id)
        ? 'studio'
        : id === 'mix'
          ? 'mix'
          : 'grid'
    clock = selected && reduced.matches ? thumbTime(selected) : 0
    paused = reduced.matches
    render(view === 'grid' ? gridScroll : 0)
    if (focusedStep && lesson) q('.steps [aria-current]')?.focus({ preventScroll: true })
    if (view === 'grid') q('.choices').scrollTop = id === 'start' ? 0 : railScroll
  }

  function go(id) {
    if (location.hash === '#' + id) route()
    else location.hash = id
  }
  function toggle(id) {
    if (items.includes(id)) items = items.filter((k) => k !== id)
    else {
      items.push(id)
      const priority = [
        'dash',
        'windup',
        'hitstop',
        'particles',
        'knockback',
        'shake',
        'zoom',
        'slow-motion',
        'recovery',
      ]
      items.sort((a, b) => (priority.indexOf(a) + 1 || 99) - (priority.indexOf(b) + 1 || 99))
    }
    save()
    const t = book.get(id)
    const added = items.includes(id)
    const addedText = t.featured ? tr('已加入招式', 'Added to strike') : tr('已加入独立演示', 'Added as a separate demo')
    notify(added ? addedText : tr('已移出组合', 'Removed from mix'))
    if (view === 'mix') {
      clock = 0
      render(scrollY)
      return
    }
    const selector = '[data-act="add:' + id + '"]'
    const focused = q(selector) === document.activeElement
    q(selector).outerHTML = addBtn(t, view === 'grid')
    if (focused) q(selector).focus({ preventScroll: true })
    q('.amount').textContent = items.length
    q('.teaser').outerHTML = teaser()
  }
  function notify(text) {
    const el = q('#toast')
    el.textContent = text
    el.classList.add('show')
    clearTimeout(notify.timer)
    notify.timer = setTimeout(() => el.classList.remove('show'), 1200)
  }
  function showPrompt() {
    const mix = view === 'mix'
    const list = mix ? items.map((id) => book.get(id)) : [selected]
    const el = q('#prompt'),
      previous = el.querySelector('textarea'),
      title = tr('提示词', 'Prompt')
    window.fx.stop()
    el.innerHTML =
      '<div class="bar"><strong id="prompt-title">' +
      title +
      '</strong>' +
      iconBtn('dismiss', 'close', tr('关闭', 'Close')) +
      '</div><textarea spellcheck="false" aria-label="' +
      title +
      '" rows="' +
      Math.min(12, 5 + list.length * 2) +
      '"></textarea>' +
      btn('copy', ico('copy', 16) + tr('复制', 'Copy'), 'primary')
    el.setAttribute('aria-labelledby', 'prompt-title')
    // Keep an interrupted edit only when the source terms, settings and language still match.
    const input = el.querySelector('textarea')
    input.defaultValue = makePrompt(list, values, mix)
    if (previous?.defaultValue === input.defaultValue && previous.value.trim()) input.value = previous.value
    el.showModal()
  }
  async function copyPrompt() {
    const el = q('#prompt textarea')
    try {
      await navigator.clipboard.writeText(el.value)
    } catch {
      if (!el.closest('dialog[open]')) return
      el.select()
      if (!document.execCommand('copy')) {
        q('[data-act=copy]').textContent = tr('请手动复制', 'Copy manually')
        return
      }
    }
    if (!el.closest('dialog[open]')) return
    q('#prompt').close()
    notify(tr('已复制', 'Copied'))
  }
  function share() {
    const t = selected,
      i = num(library.indexOf(t) + 1)
    window.fx.stop()
    const service = window.GameShare
    service.open({
      id: t.id,
      en: !!language,
      title: name(t),
      altTitle: '',
      category: categoryName(categories.find(([key]) => key === groupOf(t))),
      indexLabel: i + ' / ' + library.length,
      numberLabel: i,
      definition: summary(t),
      paramLabel: tr(...t.label),
      paramValue: valueOf(t),
      sourceCanvas: q('.live canvas'),
    })
  }
  function setFilter(key) {
    const position = key === 'all' ? 0 : q('.choices').scrollTop
    query = ''
    filter = key
    render()
    q('.choices').scrollTop = position
    const toggle = q('[data-act=categories]')
    const target = toggle.offsetWidth ? toggle : q('.choices .current')
    target.focus({ preventScroll: true })
  }
  document.addEventListener('click', (e) => {
    // Only an explicit home action clears the directory. Back can also land on #start.
    if (e.target.closest('.brand') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      if (view === 'grid') {
        e.preventDefault()
        setFilter('all')
      } else {
        query = ''
        filter = 'all'
        gridScroll = railScroll = 0
      }
      return
    }
    if (e.target.closest('.syllabus a[aria-current]')) {
      q('.learning').classList.remove('choosing')
      q('[data-act=topics]').setAttribute('aria-expanded', 'false')
    }
    const button = e.target.closest('[data-act]')
    if (!button || button.closest('#studio')) return
    const [act, id] = button.dataset.act.split(':')
    switch (act) {
      case 'home':
        if (view === 'grid') setFilter('all')
        else go('terms')
        break
      case 'learn':
        go(!lesson && selected && topicFor(selected) ? 'learn-' + selected.id : destination(paths[last]))
        break
      case 'topics':
        button.setAttribute('aria-expanded', String(q('.learning').classList.toggle('choosing')))
        break
      case 'done': {
        finished.add(lesson.i)
        resume[lesson.i] = lesson.steps[0].id
        const target = paths[lesson.i + 1]
        if (!target) last = 0
        remember()
        go(target ? destination(target) : 'terms')
        break
      }
      case 'unmark':
        if (finished.has(lesson.i)) {
          finished.delete(lesson.i)
          remember()
          render(scrollY)
        } else go('learn-' + lesson.steps.at(-1).id)
        break
      case 'mix':
        go('mix')
        break
      case 'language':
        language = 1 - language
        try {
          localStorage.setItem(storageKey + '-lang', tr('zh', 'en'))
        } catch {}
        render(scrollY)
        break
      case 'categories':
        button.setAttribute('aria-expanded', button.getAttribute('aria-expanded') !== 'true')
        break
      case 'filter':
        setFilter(id)
        break
      case 'reset':
        setFilter('all')
        break

      case 'back':
      case 'next': {
        const list = neighbors()
        go(list[(list.indexOf(selected) + (act === 'next' ? 1 : -1) + list.length) % list.length].id)
        break
      }
      case 'play':
        playback(paused)
        break
      case 'replay':
        replay()
        break
      case 'speed':
        speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1
        button.textContent = speed + '×'
        break
      case 'compare':
        compare = !compare
        render(scrollY)
        q('[data-act=compare]').focus({ preventScroll: true })
        break
      case 'add':
        toggle(id)
        break
      case 'previewPart': {
        const index = parts.findIndex((part) => part.ids.includes(id))
        if (index < 0) break
        clock = parts.slice(0, index).reduce((sum, part) => sum + part.seconds, 0.001)
        playback(true)
        paint()
        q('.output').scrollIntoView({ block: 'nearest' })
        break
      }
      case 'preset':
        if (isPreset()) {
          notify(tr('当前已是示例组合', 'Already using the example'))
          break
        }
        beforePreset = {
          items: items.slice(),
          values: Object.fromEntries(initialMix.map((id) => [id, values[id]])),
        }
        items = initialMix.slice()
        for (const key of items) values[key] = book.get(key).value
        clock = 0
        save()
        render()
        q('[data-act=undoPreset]').focus({ preventScroll: true })
        notify(tr('已恢复示例，编辑前可撤销', 'Example restored. Undo before editing.'))
        break
      case 'undoPreset':
        if (!beforePreset) break
        items = beforePreset.items
        for (const key of initialMix) values[key] = beforePreset.values[key]
        beforePreset = null
        clock = 0
        save()
        render()
        q('[data-act=preset]').focus({ preventScroll: true })
        notify(tr('已还原组合和参数', 'Mix and settings restored'))
        break
      case 'share':
        share()
        break
      case 'write':
        showPrompt()
        break
      case 'dismiss':
        q('#prompt').close()
        break
      case 'copy':
        copyPrompt()
        break
    }
  })

  document.addEventListener('input', (e) => {
    const el = e.target
    if (el.id === 'search') {
      query = el.value
      const active = q('.choices .current')
      if (active) {
        active.classList.remove('current')
        active.setAttribute('aria-pressed', 'false')
      }
      if (!query.trim()) {
        const chosen = many('.choices button').find((b) => b.dataset.act === 'filter:' + filter)
        chosen.classList.add('current')
        chosen.setAttribute('aria-pressed', 'true')
      }
      window.scrollTo(0, 0)
      const list = results()
      q('[data-act=categories]').setAttribute('aria-expanded', 'false')
      q('.filterSummary [role=status]').textContent = resultLabel(list)
      q('#results').innerHTML = tiles(list)
      showThumbs()
      return
    }
    if (el.id === 'seek') {
      playback(false)
      clock = Math.min(total - 0.001, (+el.value * total) / 1000)
      paint()
      return
    }
    const id = el.dataset.value
    if (!id) return
    values[id] = +el.value
    const t = book.get(id)
    shade(el)
    save()
    q('[data-out="' + id + '"]').textContent = valueOf(t)
    const stat = q('.live [data-stat]')
    if (stat) stat.textContent = valueOf(t)
    timeline()
    const idx = parts.findIndex((p) => p.ids.includes(id))
    if (idx >= 0) {
      const start = parts.slice(0, idx).reduce((s, p) => s + p.seconds, 0)
      clock = start + (paused ? Math.min(parts[idx].seconds - 0.001, thumbTime(t)) : 0)
    }
    paint()
  })

  document.addEventListener('pointerover', preview)
  document.addEventListener('pointerout', stopPreview)
  document.addEventListener('focusin', preview)
  document.addEventListener('focusout', stopPreview)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.fx.stop()
  })
  document.addEventListener('keydown', (e) => {
    if (e.target.id === 'search' && e.key === 'Enter' && !e.isComposing) e.target.blur()
    if (e.key === 'Escape' && e.target.closest('.chooser')) {
      const toggle = q('[data-act=categories][aria-expanded=true]')
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false')
        toggle.focus()
        e.preventDefault()
        return
      }
    }
    if (
      q('dialog[open]') ||
      view === 'studio' ||
      e.target.closest('input,select,textarea') ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    )
      return
    if (e.key === '/' && q('#search')) {
      e.preventDefault()
      q('#search').focus()
    }
    if (e.key === 'Escape' && view !== 'grid') go('terms')
    if (!total || e.target.closest('button,a')) return
    if (e.key === ' ') {
      e.preventDefault()
      playback(paused)
    }
  })
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.addEventListener('hashchange', route)
  route()
  requestAnimationFrame(loop)
})
