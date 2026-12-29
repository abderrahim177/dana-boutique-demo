import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader']})
const p = await b.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true})
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())})
await p.goto(process.argv[2],{waitUntil:'networkidle2',timeout:60000})
await p.evaluate(async()=>{const h=document.body.scrollHeight;for(let y=0;y<h;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}})
await new Promise(r=>setTimeout(r,800))
const info = await p.evaluate(()=>({
  height: document.body.scrollHeight,
  h2: [...document.querySelectorAll('h2')].map(x=>x.textContent.trim().slice(0,40)),
  buttons: [...document.querySelectorAll('button')].map(x=>x.textContent.trim().slice(0,40)).slice(0,40),
  swatches: document.querySelectorAll('button[data-swatch]').length,
  mannequinImgs: [...document.querySelectorAll('img')].filter(i=>i.alt&&i.alt.includes('mannequin')).length,
}))
console.log(JSON.stringify(info,null,1)); console.log('ERRORS', errs.slice(0,6))
await b.close()
