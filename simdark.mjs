import puppeteer from 'puppeteer-core'
const [url, out] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36')
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 800))
// Simulate the one behaviour that matters here: an engine that rewrites every
// background-color to a dark one and leaves background-image alone.
// Rewrite the background colour of every element that actually paints one,
// the way a force-dark engine does: transparent elements are left alone.
await page.evaluate(() => {
  for (const el of document.querySelectorAll('*')) {
    const bg = getComputedStyle(el).backgroundColor
    const m = bg.match(/rgba?\(([^)]+)\)/)
    if (!m) continue
    const parts = m[1].split(',').map(Number)
    const alpha = parts.length > 3 ? parts[3] : 1
    if (alpha < 0.05) continue
    el.style.setProperty('background-color', '#101010', 'important')
  }
})
await new Promise(r => setTimeout(r, 500))
const boxes = await page.evaluate(() => {
  const c = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) } }
  return {
    dot: c(document.querySelector('[data-dot]')),
    chip: c([...document.querySelectorAll('button[aria-pressed="true"]')].find(b => ['S','M','L','XL'].includes(b.textContent.trim()))),
    bag: c([...document.querySelectorAll('button')].find(b => b.textContent.includes('Add to bag'))),
  }
})
await page.screenshot({ path: out })
console.log(JSON.stringify(boxes))
await browser.close()
