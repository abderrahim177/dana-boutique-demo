import puppeteer from 'puppeteer-core'
const [url, outDir] = process.argv.slice(2)
const pieces=[['Flared midi dress','dress'],['Satin flared skirt','skirt'],['Relaxed button shirt','shirt'],['Zip-front jacket','jacket'],['Slip dress','slip'],['Satin V-neck top','top']]
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader'] })
const page = await browser.newPage()
await page.setViewport({ width:390, height:844, deviceScaleFactor:2, isMobile:true, hasTouch:true })
await page.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1')
await page.goto(url, { waitUntil:'networkidle2', timeout:60000 })
const wait=(ms)=>new Promise(r=>setTimeout(r,ms))
const report=[]
for (const [nm,slug] of pieces) {
  await page.evaluate(async (n) => {
    const h=document.body.scrollHeight; for(let y=0;y<h;y+=500){window.scrollTo(0,y); await new Promise(r=>setTimeout(r,40))}
    const b=[...document.querySelectorAll('button')].find(x=>x.textContent&&x.textContent.includes(n)); if(b) b.click()
    window.scrollTo(0,0)
  }, nm)
  await wait(900)
  const info = await page.evaluate(() => {
    const dots=[...document.querySelectorAll('[data-dot]')]
    return dots.map(d=>{const r=d.getBoundingClientRect(); const cs=getComputedStyle(d); return {id:d.dataset.dot, hex:d.dataset.hex||null, bg:cs.backgroundColor, x:Math.round(r.x+r.width/2), y:Math.round(r.y+r.height/2), w:Math.round(r.width)}})
  })
  await page.screenshot({ path: `${outDir}/hero-${slug}.png` })
  report.push({piece:nm, dots:info})
}
console.log(JSON.stringify(report))
await browser.close()
