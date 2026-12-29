import puppeteer from 'puppeteer-core'
const [url, out] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width:390, height:844, deviceScaleFactor:2, isMobile:true, hasTouch:true })
await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36')
await page.goto(url, { waitUntil:'networkidle2', timeout:60000 })
await new Promise(r=>setTimeout(r,800))
// Harsh simulation: rewrite every painted background-color AND strip every CSS
// gradient, the way the most aggressive force-dark engines behave. Raster
// images are left alone, which is what these engines do.
await page.evaluate(() => {
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el)
    const bg = cs.backgroundColor
    const m = bg.match(/rgba?\(([^)]+)\)/)
    if (m) { const p=m[1].split(',').map(Number); const a=p.length>3?p[3]:1; if (a>0.05) el.style.setProperty('background-color','#101010','important') }
    if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) el.style.setProperty('background-image','none','important')
  }
})
await new Promise(r=>setTimeout(r,400))
const boxes = await page.evaluate(() => {
  const c=(el)=>{ if(!el) return null; const r=el.getBoundingClientRect(); return {x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2)} }
  return { dot:c(document.querySelector('[data-dot]')), dot2:c(document.querySelectorAll('[data-dot]')[1]),
           chip:c([...document.querySelectorAll('button[aria-pressed="true"]')].find(b=>['S','M','L','XL'].includes(b.textContent.trim()))) }
})
await page.screenshot({ path: out })
console.log(JSON.stringify(boxes))
await browser.close()
