// SPDX-License-Identifier: MIT
// End-to-end checks through the actual UI; development tools are never loaded by the game.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sharp=require('sharp');
const {createServer}=require('node:http');
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs');
const {resolve,join,extname}=require('node:path');

(async()=>{
  const root=resolve(__dirname,'../game'),failures=[],requests=[];
  const server=createServer((req,res)=>{
    const name=decodeURIComponent(req.url.split('?')[0]),file=resolve(root,'.'+name);
    if(!file.startsWith(root+'/')&&file!==root){res.writeHead(403).end();return;}
    try{res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[extname(file)]||'application/octet-stream');res.end(readFileSync(name==='/'?join(root,'index.html'):file));}catch{res.writeHead(404).end();}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
  try {
    const context=await browser.newContext({viewport:{width:1280,height:920},deviceScaleFactor:1});
    await context.route('**/*',route=>{requests.push(route.request().url());return route.request().url().startsWith(origin)?route.continue():route.abort();});
    const page=await context.newPage();page.on('pageerror',error=>failures.push(error.message));
    await page.goto(origin+'/index.html');
    const levels=await page.evaluate(()=>Levels);
    const clickDifference=async(index,panel='a')=>{
      const active=Number((await page.locator('#chapter-number').textContent()).match(/\d+/)[0])-1;
      const difference=levels[active].differences[index],box=await page.locator('#stage-'+panel).boundingBox();
      await page.mouse.click(box.x+difference.x*box.width/600,box.y+difference.y*box.height/500);
    };
    assert.equal(await page.locator('#remaining').textContent(),'07');
    assert.equal(await page.locator('.scene-art>svg').count(),2);
    const afterLoad=requests.length;
    await context.setOffline(true);
    await clickDifference(0);
    assert.equal(await page.locator('#remaining').textContent(),'06');
    assert.equal(await page.locator('.found-ring').count(),2);
    await clickDifference(0,'b');assert.equal(await page.locator('#remaining').textContent(),'06');
    // Keyboard-only find: the seal is at 269,265, within the five-pixel fine movement grid.
    await page.locator('#stage-b').focus();
    await page.keyboard.press('ArrowLeft');
    for(let i=0;i<2;i++)await page.keyboard.press('Shift+ArrowLeft');
    for(let i=0;i<3;i++)await page.keyboard.press('Shift+ArrowDown');
    await page.keyboard.press('Enter');assert.equal(await page.locator('#remaining').textContent(),'05');
    const beforeMiss=await page.locator('#timer').textContent();
    await page.locator('#stage-a').click({position:{x:10,y:10}});
    assert.notEqual(await page.locator('#timer').textContent(),beforeMiss);
    await page.keyboard.press('p');const pausedTime=await page.locator('#timer').textContent();
    await page.waitForTimeout(1050);assert.equal(await page.locator('#timer').textContent(),pausedTime);
    assert(await page.locator('body').evaluate(el=>el.classList.contains('paused')));
    await page.keyboard.press('p');
    await page.keyboard.press('h');assert.equal(await page.locator('#hint-count').textContent(),'2');
    assert.equal(await page.locator('.hint-zone').count(),2);
    await page.keyboard.press('h');assert.equal(await page.locator('#hint-count').textContent(),'2');
    await page.keyboard.press('z');assert.equal(await page.locator('.magnifier.visible').count(),2);
    assert.equal((await page.locator('#lens-a>svg').getAttribute('viewBox')).split(' ')[2],'100');
    await page.keyboard.press('z');
    await page.locator('#sound').click();assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
    await page.locator('#mode').click();assert.match(await page.locator('#timer-label').textContent(),/无时间限制/);
    assert.equal(requests.length,afterLoad,'No requests are made while playing offline');
    await context.setOffline(false);await page.reload();
    assert.equal(await page.locator('#remaining').textContent(),'05');assert.equal(await page.locator('#hint-count').textContent(),'2');
    assert.match(await page.locator('#timer-label').textContent(),/无时间限制/);
    await context.setOffline(true);
    for(let chapter=0;chapter<3;chapter++){
      for(let i=0;i<levels[chapter].differences.length;i++)await clickDifference(i,i%2?'b':'a');
      await page.waitForTimeout(1100);
      assert.equal(await page.locator('#remaining').textContent(),'00');
      assert.equal(await page.locator('.found-ring').count(),levels[chapter].differences.length*2);
      assert(await page.locator('dialog').isVisible());
      if(chapter<2){await page.locator('#next-island').click();assert.equal(await page.locator('#remaining').textContent(),String(levels[chapter+1].differences.length).padStart(2,'0'));}
    }
    assert.match(await page.locator('#dialog-title').textContent(),/Every little light/);
    await page.locator('#keep-looking').click();await page.setViewportSize({width:768,height:900});
    const a=await page.locator('#stage-a').boundingBox(),b=await page.locator('#stage-b').boundingBox();
    assert(Math.abs(a.y-b.y)<1&&b.x>a.x+a.width,'The paired images remain side by side');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    console.log('PASS: 24 finds, both panels, keyboard, misclick, pause, hints, magnifier, audio, persistence, journey completion, 768px layout, zero play-time requests.');
    // Confirm each declared difference really changes visible pixels and its hit area contains them.
    const geometry=[];
    for(let chapter=0;chapter<3;chapter++){
      const original=await page.evaluate(chapter=>Scenes.render(chapter,new Set(),'check'),chapter);
      const pixelsA=await sharp(Buffer.from(original)).ensureAlpha().raw().toBuffer();
      for(const difference of levels[chapter].differences){
        const variant=await page.evaluate(({chapter,id})=>Scenes.render(chapter,new Set([id]),'check'),{chapter,id:difference.id});
        const pixelsB=await sharp(Buffer.from(variant)).ensureAlpha().raw().toBuffer();
        let changed=0,outside=0,maxDistance=0;
        for(let i=0;i<pixelsA.length;i+=4){
          if(Math.max(...[0,1,2].map(channel=>Math.abs(pixelsA[i+channel]-pixelsB[i+channel])))<8)continue;
          changed++;const index=i/4,x=index%600,y=Math.floor(index/600),distance=Math.hypot(x-difference.x,y-difference.y);
          if(distance>difference.r+3)outside++;maxDistance=Math.max(maxDistance,distance);
        }
        assert(changed>8,`${difference.id} must visibly differ`);
        assert(outside/changed<.08,`${difference.id}: too many changed pixels outside its hit area (${outside}/${changed})`);
        geometry.push({chapter:chapter+1,id:difference.id,changedPixels:changed,outsideHitArea:outside,maxDistance:Math.round(maxDistance)});
      }
    }
    console.log('PASS: all 24 illustrated differences visibly change, and their clickable regions contain the changes.');
    // A real clock-driven timeout keeps finds and offers a playable free continuation.
    const timeoutContext=await browser.newContext({viewport:{width:1280,height:920}});
    const timeoutPage=await timeoutContext.newPage();timeoutPage.on('pageerror',error=>failures.push(error.message));
    await timeoutPage.clock.install();await timeoutPage.goto(origin+'/index.html');
    const box=await timeoutPage.locator('#stage-a').boundingBox();
    await timeoutPage.mouse.click(box.x+489*box.width/600,box.y+67*box.height/500);
    await timeoutPage.clock.fastForward(241000);
    assert(await timeoutPage.locator('#continue-free').isVisible());
    await timeoutPage.locator('#continue-free').click();assert.equal(await timeoutPage.locator('#remaining').textContent(),'06');
    assert.match(await timeoutPage.locator('#timer-label').textContent(),/无时间限制/);
    assert.equal(failures.length,0,failures.join('\n'));assert(requests.every(url=>url.startsWith(origin)));
    const report={browser:'Chromium',viewport:[1280,920],findsVerified:24,externalRequests:0,runtimeRequests:0,errors:failures,differenceGeometry:geometry,fileProtocol:'Not exercised: managed Chromium blocks file URLs; game uses classic local scripts and relative references.'};
    mkdirSync(resolve(__dirname,'../test-results'),{recursive:true});writeFileSync(resolve(__dirname,'../test-results/verification.json'),JSON.stringify(report,null,2));
    console.log('PASS: timeout, preserved progress and free continuation. No browser errors.');
    await timeoutContext.close();await context.close();
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exit(1);});
