import puppeteer from 'puppeteer-core'
const url = process.argv[2]
const widths = [360, 390, 430]
for (const w of widths) {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader',
           '--force-dark-mode','--enable-features=WebContentsForceDark','--blink-settings=forceDarkModeEnabled=true,forceDarkModeImagePolicy=1'] })
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36')
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 })
  await new Promise(r => setTimeout(r, 900))
  const data = await page.evaluate(() => {
    const img = [...document.querySelectorAll('img')].filter(i => i.alt && !i.alt.includes('mannequin'))[0]
    const dots = [...document.querySelectorAll('[data-dot]')]
    const chip = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'M')
    const rect = (el) => el ? el.getBoundingClientRect() : null
    const r = rect(img), d0 = rect(dots[0])
    return {
      img: r ? { x: Math.round(r.x), right: Math.round(r.right), w: Math.round(r.width) } : null,
      dot0: d0 ? { x: Math.round(d0.x), right: Math.round(d0.right) } : null,
      dotColor: dots[0] ? getComputedStyle(dots[0]).backgroundColor : null,
      dotHexes: dots.map(d => d.getAttribute('data-dot')),
      chipBg: chip ? getComputedStyle(chip).backgroundColor : null,
      chipColor: chip ? getComputedStyle(chip).color : null,
      rootScheme: getComputedStyle(document.documentElement).colorScheme,
      overlap: (r && d0) ? Math.max(0, Math.round(r.right - d0.x)) : null,
    }
  })
  console.log(w, JSON.stringify(data))
  await page.screenshot({ path: `/tmp/dark-${w}.png` })
  await browser.close()
}
