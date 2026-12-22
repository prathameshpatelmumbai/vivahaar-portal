const {chromium}=require('@playwright/test');
const fs=require('node:fs'), assert=require('node:assert/strict');
const server=require('./serve.cjs');
(async()=>{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try {
 const page=await browser.newPage();page.setDefaultTimeout(8000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(/^https:\/\/fonts\./,r=>r.abort());
 const url='http://127.0.0.1:'+server.address().port+'/index.html';
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 const click=s=>page.locator(s).first().click(),nav=name=>click('[data-view="'+name+'"]'), action=name=>click('[data-action="'+name+'"]');
 await click('#dash-create-btn');await page.locator('#f-headline').fill('Portal test couple');
 await action('draft');await click('#detail-continue-btn');assert.equal(await page.locator('#f-headline').inputValue(),'Portal test couple');
 await action('publish');const share=await page.locator('#modal-body a').getAttribute('href');await click('#modal-close');
 const fresh=await browser.newPage();await fresh.goto(share);assert.equal(await fresh.locator('.invite-headline').innerText(),'Portal test couple');await fresh.close();
 await action('style');await page.locator('#modal-body select').selectOption('#173B35');await click('#modal-body form button');
 for (const kind of ['qr','card']) {
   const [download]=await Promise.all([page.waitForEvent('download',{timeout:20000}),action(kind)]);
   const bytes=fs.readFileSync(await download.path());assert.ok(bytes.length>1000);
   if (kind==='qr') {
     await page.addScriptTag({path:require.resolve('jsqr')});
     const result=await page.evaluate(async data=>{
       const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();
       const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
       const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
       return jsQR(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data;
     },bytes.toString('base64'));
     assert.equal(result,share);
   } console.log(kind,download.suggestedFilename(),bytes.length);
 }
 await click('#modal-close');await nav('orders');
 await page.locator('#orders-search').fill('Portal test couple');assert.equal(await page.locator('tbody tr').count(),1);
 const [csv]=await Promise.all([page.waitForEvent('download'),action('csv')]);assert.match(fs.readFileSync(await csv.path(),'utf8'),/Portal test couple/);
 await click('[data-open-order]');await action('review');await page.reload();assert.equal(await page.locator('[data-action=review]').isDisabled(),true);
 await action('approval');assert.match(await page.locator('#modal-body a').getAttribute('href'),/wa.me/);await click('#modal-close');
 await nav('templates');await click('[data-top-format="AR Link"]');await click('[data-preview-tpl]');await click('#modal-close');await click('[data-use-tpl]');
 await click('[data-input-mode=ocr]');await click('[data-ocr-preset=ocr-corporate]');await click('#apply-ocr-btn');assert.equal(await page.locator('#f-headline').inputValue(),'Meridian Nexus 2027');
 await click('[data-input-mode=ocr]');
 const {zipSync,strToU8}=require('fflate');
 const doc=zipSync({'word/document.xml':strToU8('<w:document xmlns:w="urn:w"><w:p><w:t>Title: Test imported event</w:t></w:p><w:p><w:t>Venue: Sea Hall</w:t></w:p></w:document>')});
 await page.locator('#ocr-file-input').setInputFiles({name:'test.docx',mimeType:'application/octet-stream',buffer:Buffer.from(doc)});
 await click('#apply-ocr-btn');assert.equal(await page.locator('#f-headline').inputValue(),'Test imported event');assert.equal(await page.locator('#f-venue').inputValue(),'Sea Hall');
 await click('[data-input-mode=ocr]');
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=200;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';ctx.font='44px Arial';ctx.fillText('Title: Garden Wedding',35,80);ctx.fillText('Venue: Green Hall',35,150);return c.toDataURL().split(',')[1];});
 await page.locator('#ocr-file-input').setInputFiles({name:'scan.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('#apply-ocr-btn').click({timeout:60000});assert.match(await page.locator('#f-headline').inputValue(),/Garden Wedding/i);
 await click('[data-input-mode=ocr]');
 const {jsPDF}=require('jspdf');const pdf=new jsPDF();pdf.text(['Title: Summer Party','Venue: Lake Hall'],10,20);
 await page.locator('#ocr-file-input').setInputFiles({name:'invite.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf.output('arraybuffer'))});
 await click('#apply-ocr-btn');assert.equal(await page.locator('#f-venue').inputValue(),'Lake Hall');
 await nav('ar-studio');
 const cameraPage=await browser.newPage();
 await cameraPage.goto(await page.locator('.copy-link-text').first().getAttribute('href'));
 await cameraPage.getByRole('button',{name:'Camera experience'}).click();
 await cameraPage.waitForFunction(()=>document.querySelector('video').readyState>=2);
 await cameraPage.getByRole('button',{name:'Close camera'}).click();
 assert.equal(await cameraPage.locator('video').evaluate(v=>v.srcObject),null);await cameraPage.close();
 await click('#ar-create-btn');assert.equal(await page.locator('[data-pick-tpl][aria-pressed=true]').innerText(),'AR Wedding Book');
 await nav('profile');await page.locator('#p-owner').fill('Test Owner');await action('profile');await page.reload();assert.equal(await page.locator('.ws-owner').innerText(),'Test Owner');
 await nav('overview');await action('credits');await click('#modal-body form button');assert.equal(await page.locator('#topbar-credits').innerText(),'450');
 await page.locator('#global-search').fill('Portal test couple');await click('.search-results button');assert.match(await page.locator('h1').innerText(),/ORD-/);
 await nav('overview');
 await click('#view-orders-chart-link');assert.match(await page.locator('#modal-body').innerText(),/Jul 2026/);await click('#modal-close');
 await page.locator('#est-invite-num').fill('99');assert.equal(await page.locator('#est-invite-range').inputValue(),'99');
 await action('plan');await page.locator('[name=plan]').selectOption('Pro');await click('#modal-body form button');assert.match(await page.locator('.plan-title').innerText(),/Pro/);
 await action('help');await page.keyboard.press('Escape');
 await action('notifications');await click('[data-jump]');assert.match(await page.locator('h1').innerText(),/ORD-/);
 await nav('tools');await action('domain');await page.locator('[name=host]').fill('invites.example.org');await click('#modal-body form button');assert.match(await page.locator('main').innerText(),/invites.example.org/);
 await nav('templates');await click('[data-top-format="Invitation Link"]');
 await click('[data-fav-tpl=royal-wedding]');await click('#tpl-fav-toggle');await click('#tpl-clear-filters');await page.locator('#tpl-com-select').selectOption('Sikh');assert.equal(await page.locator('[data-use-tpl]').count(),1);
 await nav('studio');await click('[data-studio-tab=published]');
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);await click('[data-copy-text]');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),share);
 await page.setViewportSize({width:390,height:844});
 for(const view of ['overview','templates','studio','ar-studio','orders','events','tools','profile']){
  await click('#menu-toggle');await nav(view);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Mobile overflow '+view);
 }
 assert.deepEqual(errors,[]);console.log('Desktop and mobile flows passed.');
} finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
