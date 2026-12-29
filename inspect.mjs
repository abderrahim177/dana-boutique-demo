import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--use-gl=swiftshader'] })
const p = await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
await p.goto(process.argv[2], {waitUntil:'networkidle2'})
await new Promise(r=>setTimeout(r,700))
const out = await p.evaluate(() => {
  const d = document.querySelector('[data-dot]')
  const cs = getComputedStyle(d)
  const chip = [...document.querySelectorAll('button[aria-pressed="true"]')].find(b=>['S','M','L','XL'].includes(b.textContent.trim()))
  const ccs = chip ? getComputedStyle(chip) : null
  return {
    dotClass: d.className, dotBgImage: cs.backgroundImage, dotBgColor: cs.backgroundColor,
    dotVar: d.style.getPropertyValue('--flat'),
    chipClass: chip ? chip.className : null, chipBgImage: ccs ? ccs.backgroundImage : null,
    sheetHasFlat: [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => r.selectorText === '.flat-surface') } catch(e){ return false } }),
  }
})
console.log(JSON.stringify(out,null,1)); await b.close()
