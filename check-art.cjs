const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-accelerated-2d-canvas'] })
  try {
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(pathToFileURL(__dirname + '/index.html').href)
    await page.waitForSelector('.open', { timeout: 5000 })
    const { count, gaps, unstable } = await page.evaluate(() => {
      const values = Object.fromEntries(library.map((term) => [term.id, term.value]))
      const view = document.createElement('canvas')
      view.width = 336
      view.height = 140
      const context = view.getContext('2d', { willReadFrequently: true })
      function frame(term, time) {
        context.clearRect(0, 0, view.width, view.height)
        drawDemo(view, term, time, stageTime(term, values), values)
        return context.getImageData(0, 0, view.width, view.height).data
      }
      const gaps = [],
        unstable = []
      let count = 0
      for (const term of library) {
        const poster = thumbTime(term, values)
        const before = frame(term, poster)
        for (const pos of [0, 0.12, 0.25, 0.37, 0.499, 0.501, 0.66, 0.8, 0.94, 0.999]) {
          const data = frame(term, pos * stageTime(term, values))
          for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 252) {
              gaps.push([term.id, pos])
              break
            }
          }
          count++
        }
        // Seeking back must restore the same image, even across cuts and filters.
        const after = frame(term, poster)
        if (before.some((channel, i) => Math.abs(after[i] - channel) > 12)) unstable.push(term.id)
      }
      return { count, gaps, unstable }
    })
    assert.deepEqual({ gaps, unstable, errors }, { gaps: [], unstable: [], errors: [] })
    assert.equal(count, 1120)
    console.log(count, 'PASS opaque sampled frames and repeatable posters')
  } finally {
    await browser.close()
  }
})()
