const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const base = pathToFileURL(__dirname + '/index.html').href

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      offline: true,
      reducedMotion: 'reduce',
      hasTouch: true,
      viewport: { width: 320, height: 760 },
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(3200)
    const action = (key) => page.locator('[data-act="' + key + '"]')
    const items = () => page.locator('.item').evaluateAll((rows) => rows.map((row) => row.dataset.part))

    await page.goto(base + '#gank')
    assert.equal(await page.inputValue('#value-gank'), '750')
    assert.ok((await page.locator('#value-gank').boundingBox()).width > 280)
    await action('add:gank').tap()
    await page.click('.teaser')
    await page.waitForSelector('[data-part="gank"]')
    await page.fill('#value-hitstop', '270')
    const original = await items()
    await action('preset').tap()
    assert.equal(await page.inputValue('#value-hitstop'), '160')
    await page.reload()
    await action('undoPreset').tap()
    assert.deepEqual(await items(), original)
    assert.equal(await page.inputValue('#value-hitstop'), '270')

    await action('previewPart:gank').tap()
    await page.waitForSelector('.item.lit[data-part="gank"]')
    await action('previewPart:dash').tap()
    assert.equal(await page.locator('.item.lit').count(), 5)
    await action('preset').tap()
    await page.fill('#value-hitstop', '180')
    assert.equal(await action('undoPreset').count(), 0)
    await page.reload()
    assert.equal(await page.inputValue('#value-hitstop'), '180')
    for (const id of await items()) await action('add:' + id).tap()
    assert.equal(await page.locator('.player, [data-act=write]').count(), 0)
    await page.waitForSelector('.empty [data-act=home]')
    await action('preset').tap()
    await action('undoPreset').tap()
    assert.deepEqual(await items(), [])
    await action('add:shake').tap()
    assert.deepEqual(await items(), ['shake'])

    await page.evaluate(() => {
      localStorage.setItem('game-terms-lang', 'en')
      localStorage.setItem('game-terms-composition-v1', JSON.stringify({ items: library.map((t) => t.id) }))
    })
    await page.reload()
    for (const [width, height] of [
      [320, 755],
      [640, 360],
      [1024, 720],
      [1366, 850],
    ]) {
      await page.setViewportSize({ width, height })
      const layout = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        blocked:
          getComputedStyle(document.querySelector('.output')).position === 'sticky' &&
          document.querySelector('.output').offsetHeight > innerHeight - 100,
        clipped: [...document.querySelectorAll('.item .tune')]
          .filter(
            (row) => row.scrollWidth > row.clientWidth + 1 || row.querySelector('input').offsetWidth < 72,
          )
          .map((row) => row.textContent),
      }))
      assert.deepEqual(layout, { overflow: false, blocked: false, clipped: [] }, JSON.stringify(layout))
    }
    assert.deepEqual(errors, [])
    console.log(
      'PASS reset undo, reload, new edits, scene jumps, empty state, 112-item mix and slider reach',
    )
  } finally {
    await browser.close()
  }
})()
