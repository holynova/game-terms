const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: 'reduce',
      viewport: { width: 360, height: 820 },
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.stack || e.message))
    await page.goto(pathToFileURL(__dirname + '/index.html').href)
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 820 })
      const results = await page.evaluate(async (english) => {
        const failures = []
        const q = (s) => document.querySelector(s)
        const sample = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        sample.canvas.width = 64
        sample.canvas.height = 27
        const check = (ok, msg) => {
          if (!ok) failures.push(location.hash + ' ' + msg)
        }
        if (english) q('[data-act=language]').click()
        check(
          book.size === 112 && library.length === book.size && terms.every((t) => book.has(t.id)),
          'missing or duplicate term',
        )
        check(language === Number(english), 'wrong locale')
        check(new Set(library.map((t) => tr(...t.name))).size === book.size, 'duplicate title')
        check(
          aliases.every(([, ids]) => ids.split(' ').every((id) => book.has(id))),
          'broken search alias',
        )
        for (const term of library) {
          await new Promise((done, fail) => {
            const timer = setTimeout(() => fail(new Error('navigation failed: ' + term.id)), 3000)
            window.addEventListener(
              'hashchange',
              () => {
                clearTimeout(timer)
                done()
              },
              { once: true },
            )
            location.hash = term.id
          })
          try {
            check(q('h1').textContent === tr(...term.name), 'title')
            check(document.documentElement.scrollWidth <= innerWidth, 'overflow')
            const slider = q('[data-value]')
            if (slider) {
              for (const v of [slider.min, slider.max]) {
                slider.value = v
                slider.dispatchEvent(new Event('input', { bubbles: true }))
              }
            }
            const seek = q('#seek')
            const frames = new Set()
            for (const pos of [80, 420, 730]) {
              seek.value = pos
              seek.dispatchEvent(new Event('input', { bubbles: true }))
              sample.drawImage(q('.live canvas'), 0, 0, 64, 27)
              frames.add(sample.canvas.toDataURL())
            }
            check(frames.size > 1, 'no motion')
            q('[data-act=write]').click()
            const text = q('textarea').value
            check(
              text.includes(tr(...term.name)) && !/undefined|NaN|\$/.test(text),
              'prompt ' + text.slice(0, 70),
            )
            q('#prompt').close()
          } catch (e) {
            failures.push(term.id + ' ' + e.message)
          }
        }
        return { count: library.length, failures }
      }, width > 400)
      assert.deepEqual(errors.slice(0, 6), [])
      assert.deepEqual(results.failures, [])
      console.log(width, results.count, 'PASS term routes, animations, layout and prompts')
    }
  } finally {
    await browser.close()
  }
})()
