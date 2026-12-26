const { chromium } = require(process.env.PLAYWRIGHT || 'playwright')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const url = pathToFileURL(__dirname + '/index.html').href

async function test(browser, touch) {
  const page = await browser.newPage({
    offline: true, hasTouch: touch, isMobile: touch, viewport: { width: touch ? 390 : 1280, height: 844 },
  })
  page.setDefaultTimeout(3500)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const run = page.locator('.kitten-bar [data-act=replay]')
  const press = selector => touch ? page.tap(selector) : page.click(selector)
  await page.goto(url + '#practice-1')
  await press('.kitten-prompt summary')
  await press('.kitten-more summary')
  assert.ok(await run.isDisabled())
  assert.ok(await page.isVisible('.kitten-start'))
  assert.equal(await page.isVisible('.kitten-touch'), touch)
  const knobs = await page.$$eval('.kitten-knob input[type=range]', inputs => inputs.map(el =>
    [el.value, parseFloat(el.nextElementSibling.textContent), el.validity.valid]))
  assert.ok(knobs.length === 10 && knobs.every(([value, shown, valid]) => +value === shown && valid))
  await page.fill('[data-key=buffer]', '160')
  await page.waitForFunction(() => document.querySelector('.kitten-prompt pre').textContent.includes('160ms'))
  assert.ok(await page.isVisible('.kitten-start'))
  await press('.kitten-start')
  if (touch) await press('[data-k=J]')
  else await page.keyboard.press('Space')
  await page.waitForFunction(() => document.querySelector('.kitten-mode').textContent.includes('录制中'))
  await page.focus('.kitten-more summary')
  await page.keyboard.press('Space')
  await page.waitForSelector('.kitten-more:not([open])')
  await press('button.lang')
  await run.click()
  await page.waitForSelector('[data-mode=replay]')
  await page.waitForFunction(() => document.querySelector('.kitten-verdict').textContent.includes('instant jump'))
  await page.click('.kitten-bar [data-act=reset]')
  assert.equal(await page.inputValue('[data-key=buffer]'), '160')
  await page.goto(url + '#studio-2')
  await page.waitForSelector('.kitten[data-step="1"]')
  assert.ok(await run.isDisabled())
  await page.goto(url + '#learn-buffer')
  await page.waitForSelector('.stepLinks')
  await page.click('.stepLinks [href="#practice-1"]')
  await run.click()
  await page.waitForSelector('[data-mode=replay]')
  await page.waitForFunction(() => document.querySelector('.kitten-verdict').textContent.includes('instant jump'))
  await page.setViewportSize({ width: 320, height: 740 })
  await page.click('.kitten-more summary')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(touch ? 'Touch' : 'Keyboard', 'PASS practice controls, values, preview, replay after language and route changes')
}
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await test(browser, false)
    await test(browser, true)
  } finally {
    await browser.close()
  }
})()
