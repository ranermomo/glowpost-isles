// SPDX-License-Identifier: MIT
// These are unedited browser screenshots after genuine mouse clicks in the playable game.
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFileSync,statSync,writeFileSync,mkdirSync}=require('node:fs');
const {resolve,join,extname}=require('node:path');
(async()=>{
  const root=resolve(__dirname,'../game'),shots=resolve(__dirname,'../screenshots');mkdirSync(shots,{recursive:true});
  const server=createServer((req,res)=>{
    const name=decodeURIComponent(req.url.split('?')[0]),file=resolve(root,'.'+name);
    if(!file.startsWith(root+'/')&&file!==root){res.writeHead(403).end();return;}
    try{res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[extname(file)]||'application/octet-stream');res.end(readFileSync(name==='/'?join(root,'index.html'):file));}catch{res.writeHead(404).end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  try {
    const context=await browser.newContext({viewport:{width:1280,height:920},deviceScaleFactor:1});
    const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);await context.setOffline(true);
    const shotPlan=[{name:'1-lantern-post.jpg',chapter:0,finds:[0,2,5]},{name:'2-glass-garden.jpg',chapter:1,finds:[0,2,5]},{name:'3-tide-library.jpg',chapter:2,finds:[0,1,8,3]}],manifest=[];
    for(const shot of shotPlan) {
      if(shot.chapter)await page.locator(`[data-level="${shot.chapter}"]`).click();
      const differences=await page.evaluate(chapter=>Levels[chapter].differences,shot.chapter);
      for(const [n,index] of shot.finds.entries()) {
        const d=differences[index],box=await page.locator(n%2?'#stage-b':'#stage-a').boundingBox();
        await page.mouse.click(box.x+d.x*box.width/600,box.y+d.y*box.height/500);await page.waitForTimeout(450);
      }
      await page.mouse.move(8,8);await page.waitForTimeout(850);
      const file=join(shots,shot.name);await page.screenshot({path:file,type:'jpeg',quality:91,fullPage:false});
      const remaining=await page.locator('#remaining').textContent(),bytes=statSync(file).size;
      if(bytes>262144)throw new Error(`${shot.name} exceeds the official 256 KiB limit`);
      manifest.push({file:'screenshots/'+shot.name,viewport:[1280,920],bytes,chapter:shot.chapter+1,found:shot.finds.length,remaining:Number(remaining),method:'Chromium page.screenshot, JPEG quality 91; actual mouse clicks; offline after initial local load; no image editing.'});
    }
    if(errors.length)throw new Error(errors.join('\n'));
    writeFileSync(resolve(__dirname,'../shots.json'),JSON.stringify(manifest,null,2)+'\n');console.log(JSON.stringify(manifest,null,2));await context.close();
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exit(1);});
