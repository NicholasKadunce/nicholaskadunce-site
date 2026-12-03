// Renders the 1200x630 link-preview images into public/og/.
// Run from the repo root: node tools/og-images/render.js   (needs Playwright)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{
  const out=path.join(__dirname,'../../public/og');fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});
  for(const v of ['home','resume','article']){
    await p.goto('file://'+path.join(__dirname,'card.html')+'?v='+v,{waitUntil:'networkidle'});
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
    await p.screenshot({path:path.join(out,v+'.png')});console.log('wrote public/og/'+v+'.png');
  }
  await b.close();
})();
