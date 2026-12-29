import puppeteer from 'puppeteer-core'
const url = process.argv[2]
const outDir = process.argv[3] || '/tmp'
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader'] })
const page = await browser.newPage()
await page.setUserAgent(UA)
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
const wait = (ms) => new Promise(r => setTimeout(r, ms))
const pieces = [['Flared midi dress','dress'],['Satin flared skirt','skirt'],['Relaxed button shirt','shirt'],['Zip-front jacket','jacket'],['Slip dress','slip'],['Satin V-neck top','top']]
const data = []
await page.evaluate(async () => { const h=document.body.scrollHeight; for(let y=0;y<h;y+=400){window.scrollTo(0,y); await new Promise(r=>setTimeout(r,60))} window.scrollTo(0,0) })
await wait(800)
for (const [nm, slug] of pieces) {
  const clicked = await page.evaluate((n) => {
    const all = [...document.querySelectorAll('button')]
    const b = all.find(x => x.textContent && x.textContent.includes(n))
    if (!b) return { ok: false, count: all.length }
    b.click()
    return { ok: true, text: b.textContent.trim().slice(0, 40) }
  }, nm)
  console.log('rail', nm, JSON.stringify(clicked))
  await wait(500)
  for (let i = 0; i < 3; i++) {
    const swRes = await page.evaluate((idx) => { const sw=[...document.querySelectorAll('button[data-swatch]')]; if(!sw[idx]) return {ok:false,n:sw.length}; sw[idx].click(); return {ok:true,label:sw[idx].getAttribute('aria-label')} }, i)
    if (!swRes.ok) { console.log('swatch miss', nm, i, JSON.stringify(swRes)); continue }
    await wait(560)
    const info = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img')].filter(im => im.alt && im.alt.includes('shown on the mannequin'))
      const vis = imgs.map(im => ({ im, o: parseFloat(getComputedStyle(im).opacity) })).filter(x => x.o > 0.9)
      const img = vis[0] && vis[0].im
      const r = img ? img.getBoundingClientRect() : null
      const pressed = [...document.querySelectorAll('button[data-swatch]')].find(b => b.getAttribute('aria-pressed') === 'true')
      const tile = document.querySelector('[role="img"][aria-label*="fabric detail"]')
      const panel = img ? img.closest('div').parentElement.getBoundingClientRect() : null
      return {
        src: img ? img.currentSrc.split('/').pop() : null,
        natural: img ? [img.naturalWidth, img.naturalHeight] : null,
        box: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
        pressed: pressed ? pressed.getAttribute('aria-label') : null,
        swatchHex: pressed ? pressed.getAttribute('data-swatch') : null,
        label: (() => { const el = [...document.querySelectorAll('span')].find(s => /^(Dusty rose|Burgundy|Chocolate|Camel|Fuchsia|Rust|Cream|Sand|Blush|Taupe|Plum|Wine|Magenta)$/.test(s.textContent.trim())); return el ? el.textContent.trim() : null })(),
        tile: tile ? (getComputedStyle(tile).backgroundImage.match(/[^/]+\.(webp|png|jpg)/) || [])[0] : null,
        panel: panel ? { top: Math.round(panel.top + window.scrollY), h: Math.round(panel.height) } : null,
      }
    })
    const colour = swRes.label
    data.push({ piece: nm, colour, ...info })
    if (i === 0) {
      const p = info.panel
      const clip = { x: 0, y: Math.max(0, p.top - 60), width: 390, height: Math.min(844, p.h + 90) }
      await page.screenshot({ path: `${outDir}/phone-${slug}.png`, clip, captureBeyondViewport: true })
    }
  }
}
console.log(JSON.stringify(data, null, 0))
await browser.close()
