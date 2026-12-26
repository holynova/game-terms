const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const url = pathToFileURL(__dirname + '/index.html').href
const film = require('node:fs').existsSync(__dirname + '/film.js')
async function test(browser, width) {
  const mobile = width < 800
  const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: mobile, offline: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(4500)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text) => (window.lastCopy = text) },
    })
    const start = AudioBufferSourceNode.prototype.start,
      hit = OscillatorNode.prototype.start
    window.noise = window.impacts = 0
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.noise++
      return start.apply(this, args)
    }
    OscillatorNode.prototype.start = function (...args) {
      window.impacts++
      return hit.apply(this, args)
    }
  })
  await page.goto(url)
  const go = async (hash) =>
    page.evaluate(
      (h) =>
        new Promise((resolve) => {
          if (location.hash === h) return resolve()
          window.addEventListener('hashchange', () => resolve(), { once: true })
          location.hash = h
        }),
      hash,
    )
  assert.equal(await page.locator('.tile').count(), 112)
  if (mobile) await page.click('[data-act=categories]')
  await page.click('.choices section button')
  assert.ok((await page.locator('.tile').count()) > 3)
  if (mobile) await page.click('[data-act=categories]')
  await page.click('[data-act="filter:all"]')
  await page.fill('#search', film ? '接不上' : '太飘')
  const match = film ? 'continuity' : 'jump-arc'
  await page.click('a.open[href="#' + match + '"]')
  await page.waitForSelector('h1')
  assert.equal(await page.innerText('h1'), film ? '连戏' : '跳跃弧线')
  await page.click('#shareBtn')
  await page.waitForSelector('#shareDialog[open] #shareDownload:enabled')
  assert.ok(await page.evaluate(() => document.querySelector('#shareCanvas').width >= 600))
  await page.click('#shareClose')
  await page.click('.detail [data-act=home]')
  assert.equal(await page.inputValue('#search'), film ? '接不上' : '太飘')
  await page.click('[data-act="add:' + match + '"]')
  await page.click('.teaser')
  await page.waitForSelector('[data-part="' + match + '"]')
  await page.click('[data-act="add:' + match + '"]')
  const term = film ? 'establishing' : 'hitstop'
  const val = film ? '3' : '220'
  await page.fill('#value-' + term, val)
  if (film) await page.click('[data-act="down:establishing"]')
  await page.reload()
  assert.equal(await page.inputValue('#value-' + term), val)
  if (film) assert.equal(await page.locator('[data-part]').first().getAttribute('data-part'), 'medium-shot')
  else assert.equal(await page.locator('.item.lit').count(), 5)
  await page.click('[data-act=write]')
  await page.click('#prompt [data-act=copy]')
  assert.match(await page.evaluate(() => window.lastCopy), film ? /建立镜头 · 3 秒/ : /220毫秒/)
  await page.click('[data-act=preset]')
  await go(film ? '#learn-foley' : '#learn-hitstop')
  if (!film) {
    await page.click('[data-act=compare]')
    assert.equal(await page.locator('.base').count(), 0)
    await page.click('[data-act=compare]')
    await page.waitForSelector('.base canvas')
  }
  await page.click('#listen')
  await page.waitForFunction(() => window.impacts > 0)
  if (film) assert.ok(await page.evaluate(() => window.noise > 0))
  await page.click('[data-act=play]')
  if (film) await page.click('[data-act=nextFrame]')

  await go('#studio-1')
  if (film) {
    await page.click('.strip button:nth-child(3)')
    await page.click('.flip')
    assert.match(await page.innerText('.advice'), /换了边/)
    await page.selectOption('.coffee select', '5')
    await page.click('[data-do=left]')
    await page.fill('.duration', '3')
    await page.click('[data-do=copy]')
    assert.match(await page.evaluate(() => window.lastCopy), /02 · 3s.*杯子/)
    await page.click('[data-do=room]')
    await page.waitForFunction(() => document.querySelector('.position').value > 1.15)
    await page.click('[data-do=cup]')
    await page.waitForFunction(() => window.impacts > 3)
    await page.reload()
    assert.match(await page.innerText('.coffee pre'), /02 · 3s.*杯子/)
  } else {
    await page.click('.kitten-start')
    if (mobile) {
      await page.tap('[data-k=J]')
      await page.waitForFunction(() => document.querySelector('.kitten-mode').textContent.includes('录制中'))
    } else {
      await page.keyboard.down('ArrowRight')
      await page.waitForFunction(() => document.querySelector('.kitten-coins').textContent.includes('1/'))
      await page.keyboard.press('Space')
      await page.keyboard.up('ArrowRight')
    }
    await page.fill('[data-key=buffer]', '160')
    await page.click('[data-act=replay]')
    await page.waitForFunction(() => document.querySelector('.kitten-mode').textContent.includes('重放'))
    await page.click('[data-act=copy]')
    assert.match(await page.evaluate(() => window.lastCopy), /160ms/)
  }
  for (let i = 1; i <= 7; i++) {
    await go('#studio-' + i)
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('#studio canvas').width > 0 &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
      'studio-' + i,
    )
  }
  await page.click('[data-act=language]')
  assert.equal(await page.getAttribute('html', 'lang'), 'en')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.click('.detail [data-act=home]')
  await page.waitForSelector('.tile')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'PASS gallery, share, composition, symptom search, audio events, practice, copy, return')
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const w of [1380, 360]) await test(browser, w)
  } finally {
    await browser.close()
  }
})()
