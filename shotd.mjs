// Mobile-emulation screenshot driver: real iPhone UA, touch, 3x DPR.
// usage: node shotm.mjs <url> <plan.json>
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const url = process.argv[2]
const plan = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars", "--force-dark-mode", "--enable-features=WebContentsForceDark', '--use-gl=swiftshader'],
})
const page = await browser.newPage()
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])
await page.setUserAgent(UA)
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
const logs = []
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
for (const step of plan) {
  if (step.wait) await new Promise((r) => setTimeout(r, step.wait))
  if (step.js) {
    try {
      const v = await page.evaluate(`(async () => { ${step.js} })()`)
      if (v !== undefined && v !== null) logs.push(`js: ${JSON.stringify(v)}`)
    } catch (e) {
      logs.push(`jserror: ${e.message}`)
    }
  }
  if (step.tap) await page.touchscreen.tap(step.tap[0], step.tap[1])
  if (step.shot) {
    await page.screenshot({ path: step.shot })
    logs.push(`shot: ${step.shot}`)
  }
}
console.log(logs.join('\n'))
await browser.close()
