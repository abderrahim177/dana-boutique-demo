import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--use-gl=swiftshader'] })
const p = await b.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
await p.goto(process.argv[2], {waitUntil:'networkidle2'})
await new Promise(r=>setTimeout(r,700))
await p.addStyleTag({content:'*{background-color:#101010 !important}'})
await new Promise(r=>setTimeout(r,400))
const out = await p.evaluate(() => {
  const dots=[...document.querySelectorAll('[data-dot]')]
  return dots.map(d=>{const cs=getComputedStyle(d); const r=d.getBoundingClientRect(); return {id:d.dataset.dot, bg:cs.backgroundImage, color:cs.backgroundColor, rect:{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width)}}})
})
console.log(JSON.stringify(out,null,1)); await b.close()
