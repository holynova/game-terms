const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const base = pathToFileURL(__dirname + '/index.html').href
const film = require('node:fs').existsSync(__dirname + '/film.js')
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ offline: true, viewport: { width: 1320, height: 880 } })
    p.setDefaultTimeout(3500)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(base)
    assert.equal(await p.locator('.open').count(), 112)
    assert.equal(await p.locator('.choices section button').count(), 15)
    assert.equal(await p.locator('.choices [data-act="filter:featured"] small').textContent(), '9')
    assert.equal(await p.locator('.choices select').count(), 0)
    const counts = await p.evaluate(() => {
      const keys = [...document.querySelectorAll('.choices button')]
        .filter(
          (btn) =>
            btn.dataset.act.startsWith('filter:') &&
            !['filter:all', 'filter:featured'].includes(btn.dataset.act),
        )
        .map((b) => b.dataset.act)
      const ids = []
      for (const key of keys) {
        document.querySelector('[data-act="' + key + '"]').click()
        const cards = '.open'
        if (
          +document.querySelector('.choices .current small').textContent !==
          document.querySelectorAll(cards).length
        )
          throw Error('count mismatch: ' + key)
        ids.push(...[...document.querySelectorAll(cards)].map((a) => a.hash))
      }
      document.querySelector('[data-act="filter:all"]').click()
      return [ids.length, new Set(ids).size]
    })
    assert.deepEqual(counts, [112, 112])
    const id = film ? 'establishing' : 'hitstop'
    const target = 'a.open[href="#' + id + '"]'
    await p.evaluate((id) => {
      const draw = drawDemo
      window.times = []
      drawDemo = function (el, t, time, ...args) {
        if (el.dataset.thumb === id) window.times.push(time)
        return draw(el, t, time, ...args)
      }
    }, id)
    await p.hover(target)

    await p.waitForFunction(
      () => times.filter((x, i) => i > 0 && x < 0.15 && times[i - 1] > 1.8).length >= 2,
      null,
      { timeout: 11000 },
    )
    await p.hover('header .brand')
    const count = await p.evaluate(() => times.length)
    await p.waitForTimeout(220)
    assert.equal(await p.evaluate(() => times.length), count)

    await p.fill('#search', film ? '接不上' : '太飘')
    await p.click('.related')
    await p.waitForSelector('.learning .steps')
    assert.equal(await p.locator('.syllabus a').count(), 7)
    assert.match(await p.textContent('.pathTitle h2'), film ? /穿帮/ : /飘/)
    const second = p.locator('.steps a').nth(1)
    await second.focus()
    await p.keyboard.press('Enter')
    await p.waitForSelector('.steps a:nth-child(2)[aria-current="step"]:focus')
    assert.equal(await second.getAttribute('href'), await p.evaluate(() => location.hash))
    await p.click('.advance a')
    const hash = await p.evaluate(() => location.hash)
    await p.click('.lesson .extras a')
    await p.waitForSelector('.detail')
    await p.click('header [data-act=learn]')
    await p.waitForSelector('.learning')
    assert.equal(await p.evaluate(() => location.hash), hash)
    await p.reload()
    assert.equal(await p.evaluate(() => location.hash), hash)
    console.log('PASS 112 dictionary entries, category counts, hover cycles, search and resume')
    for (const width of [320, 390, 1024, 1366]) {
      await p.setViewportSize({ width, height: 840 })
      await p.goto(base)
      if (width === 320 || width === 1366) await p.click('[data-act=language]')
      const failures = await p.evaluate(async () => {
        const q = (s) => document.querySelector(s)
        const failures = []
        const check = () => {
          if (document.documentElement.scrollWidth > innerWidth)
            failures.push(location.hash + ' width ' + document.documentElement.scrollWidth)
        }
        check()
        const go = (hash) =>
          new Promise((resolve) => {
            if (location.hash === hash) return resolve()
            window.addEventListener('hashchange', () => resolve(), { once: true })
            location.hash = hash
          })
        for (const [i, row] of lessons.entries()) {
          const words = row[2].split(' ')
          for (const w of words) {
            await go('#learn-' + w)
            if (
              q('.steps [aria-current="step"]')?.hash !== '#learn-' + w ||
              q('.lesson h1')?.textContent !== tr(...book.get(w).name) ||
              [...document.querySelectorAll('.steps a')].some(
                (a) => a.offsetHeight < 44 || a.scrollWidth > a.clientWidth,
              ) ||
              !q('.live canvas') ||
              !q('.advance span')?.innerText
            )
              failures.push(w)
            check()
          }
          await go('#practice-' + (i + 1))
          if (!q('[data-act=done]') || !q('#studio canvas,.live canvas')) failures.push('practice' + i)
          check()
        }
        return failures
      })
      console.log(width, failures)
      assert.deepEqual(failures, [])
    }
    await p.setViewportSize({ width: 360, height: 800 })
    await p.goto(base + '#learn-' + (film ? 'establishing' : 'buffer'))
    await p.click('[data-act=topics]')
    await p.click('.syllabus a[aria-current]')
    await p.waitForSelector('.steps')
    await p.click('[data-act=topics]')
    await p.click('.syllabus a:nth-of-type(2)')
    await p.waitForSelector('.syllabus a:nth-of-type(2)[aria-current]', { state: 'attached' })
    await p.goto(base + '#practice-1')
    await p.click('[data-act=done]')
    await p.waitForSelector('.syllabus a:first-of-type svg', { state: 'attached' })
    await p.reload()
    assert.match(await p.innerText('.score em'), /1 \/ 7/)
    assert.deepEqual(errors, [])
    console.log('PASS guided sequences, practice and persistence')
  } finally {
    await b.close()
  }
})()
