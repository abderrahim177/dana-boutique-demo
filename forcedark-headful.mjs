import puppeteer from 'puppeteer-core'
const [url, out] = process.argv.slice(2)
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false,
  args: ['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader',
         '--force-dark-mode','--enable-features=WebContentsForceDark:calculation_delay_ms/100',
         '--blink-settings=forceDarkModeEnabled=true,forceDarkModeImagePolicy=0'] })
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36')
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise(r => setTimeout(r, 1500))
const boxes = await page.evaluate(() => {
  const c = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x + r.width/2), y: Math.round(r.y + r.height/2) } }
  const dot = document.querySelector('[data-dot]')
  const chip = [...document.querySelectorAll('button[aria-pressed="true"]')].find(b => ['S','M','L','XL'].includes(b.textContent.trim()))
  const bag = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Add to bag'))
  return { dot: c(dot), chip: c(chip), bag: c(bag), scheme: getComputedStyle(document.documentElement).colorScheme }
})
await page.screenshot({ path: out })
console.log(JSON.stringify(boxes))
await browser.close()
