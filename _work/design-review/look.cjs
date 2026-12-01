const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage(); for(const w of [1440,390]){await page.setViewportSize({width:w,height:w===390?844:900});for(const file of ['index.html','about-me.html','catalog.html']){await page.goto(pathToFileURL(path.resolve(file)).href);await page.screenshot({path:path.join(__dirname,process.argv[2]+'-'+file+'-'+w+'.jpg'),type:'jpeg'});console.log(file,w,await page.evaluate(()=>document.documentElement.scrollWidth));}} await browser.close();})();
