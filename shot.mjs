// Headless screenshot driver for the local build.
// usage: node shot.mjs <url> <plan.json>
// plan: [{w:1920,h:1080}, {wait:800}, {js:"..."}, {shot:"/tmp/a.png"}, {drag:[x1,y1,x2,y2]}, {click:[x,y]}]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const url = process.argv[2]
const plan = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
  ],
})
const page = await browser.newPage()
const logs = []
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))

let vw = 1440
let vh = 900
for (const step of plan) {
  if (step.w) vw = step.w
  if (step.h) vh = step.h
}
await page.setViewport({ width: vw, height: vh, deviceScaleFactor: 1 })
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
  if (step.click) await page.mouse.click(step.click[0], step.click[1])
  if (step.drag) {
    const [x1, y1, x2, y2] = step.drag
    await page.mouse.move(x1, y1)
    await page.mouse.down()
    const n = 24
    for (let i = 1; i <= n; i += 1) {
      await page.mouse.move(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n)
      await new Promise((r) => setTimeout(r, 12))
    }
    await page.mouse.up()
  }
  if (step.shot) {
    await page.screenshot({ path: step.shot })
    logs.push(`shot: ${step.shot}`)
  }
}
console.log(logs.join('\n'))
await browser.close()
