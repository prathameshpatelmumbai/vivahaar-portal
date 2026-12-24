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
 await nav('templates');await click('[data-use-tpl=royal-wedding]');await click('.wiz-advanced summary');await page.locator('#f-headline').fill('Portal test couple');await click('[data-wiz-section=main]');await page.locator('#f-date').fill('2027-03-10');await page.locator('#f-venue').fill('Test Hall, Thane');
 await action('draft');await click('#detail-continue-btn');await click('.wiz-advanced summary');assert.equal(await page.locator('#f-headline').inputValue(),'Portal test couple');await click('[data-wiz-step="3"]');
 await action('publish');const share=await page.locator('#modal-body a').getAttribute('href');await click('#modal-close');
 const fresh=await browser.newPage();await fresh.goto(share);assert.equal(await fresh.locator('.invite-headline').innerText(),'Portal test couple');await fresh.close();
 await action('style');await page.locator('#qr-primary-picker').fill('#173B35');await page.locator('#qr-secondary-picker').fill('#173B35');await click('[data-monogram=none]');await click('[data-frame=none]');await page.waitForFunction(()=>!document.querySelector('#qr-apply')?.disabled,undefined,{timeout:30000});await click('#qr-apply');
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
 const customOrders=await page.evaluate(()=>JSON.parse(localStorage.getItem('vivahaar.workspace.v1')).orders.filter(o=>o.customOrder||o.demoCustom||/\bcustom(?:ized)?\b/i.test(o.product||'')).map(o=>o.id));
 assert.equal(await page.locator('[data-order-status="In Review"]').count(),0);
 const customTab=page.locator('[data-order-status="Custom Orders"]');assert.equal(await customTab.innerText(),'Custom Orders ('+customOrders.length+')');await customTab.click();
 assert.equal(await customTab.getAttribute('aria-pressed'),'true');assert.deepEqual((await page.locator('tbody tr td:first-child strong').allTextContents()).sort(),customOrders.sort());
 await click('[data-order-status=All]');
 await page.locator('#orders-search').fill('Portal test couple');assert.equal(await page.locator('tbody tr').count(),1);
 const [csv]=await Promise.all([page.waitForEvent('download'),action('csv')]);assert.match(fs.readFileSync(await csv.path(),'utf8'),/Portal test couple/);
 await click('[data-open-order]');await action('review');await page.reload();assert.equal(await page.locator('[data-action=review]').isDisabled(),true);
 await action('approval');assert.match(await page.locator('#modal-body a').getAttribute('href'),/wa.me/);await click('#modal-close');
 await nav('templates');await click('[data-top-format="AR Link"]');await click('[data-preview-tpl]');await click('#modal-close');await click('[data-use-tpl]');
 await click('#ocr-review-toggle');await click('[data-ocr-preset=ocr-corporate]');await click('#apply-ocr-btn');assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.headline),'Meridian Nexus 2027');
 await click('#ocr-review-toggle');
 const {zipSync,strToU8}=require('fflate');
 const doc=zipSync({'word/document.xml':strToU8('<w:document xmlns:w="urn:w"><w:p><w:t>Title: Test imported event</w:t></w:p><w:p><w:t>Venue: Sea Hall</w:t></w:p></w:document>')});
 await page.locator('#ocr-file-input').setInputFiles({name:'test.docx',mimeType:'application/octet-stream',buffer:Buffer.from(doc)});
 await click('#apply-ocr-btn');assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.headline),'Test imported event');assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.venue),'Sea Hall');
 await click('#ocr-review-toggle');
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1000;c.height=200;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';ctx.font='44px Arial';ctx.fillText('Title: Garden Wedding',35,80);ctx.fillText('Venue: Green Hall',35,150);return c.toDataURL().split(',')[1];});
 await page.locator('#ocr-file-input').setInputFiles({name:'scan.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await page.locator('#apply-ocr-btn').click({timeout:60000});assert.match(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.headline),/Garden Wedding/i);
 await click('#ocr-review-toggle');
 const {jsPDF}=require('jspdf');const pdf=new jsPDF();pdf.text(['Title: Summer Party','Venue: Lake Hall'],10,20);
 await page.locator('#ocr-file-input').setInputFiles({name:'invite.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf.output('arraybuffer'))});
 await click('#apply-ocr-btn');assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.venue),'Lake Hall');
 await nav('ar-studio');
 const cameraPage=await browser.newPage();
 await cameraPage.goto(await page.locator('.copy-link-text').first().getAttribute('href'));
 await cameraPage.getByRole('button',{name:'Camera experience'}).click();
 await cameraPage.waitForFunction(()=>document.querySelector('video').readyState>=2);
 await cameraPage.getByRole('button',{name:'Close camera'}).click();
 assert.equal(await cameraPage.locator('video').evaluate(v=>v.srcObject),null);await cameraPage.close();
 await click('#ar-create-btn');assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).templateId),'ar-wedding-book');
 await nav('profile');await page.locator('#p-owner').fill('Test Owner');await page.locator('#p-biz').fill('Fictional Test Studio');await page.locator('#p-color').fill('#336677');await page.locator('#p-email').fill('test@studio.example');await page.locator('#p-address').fill('Example address, Thane');await page.locator('#p-language').selectOption('Marathi');await page.locator('#p-white-label').uncheck();await page.locator('#p-co-brand').check();
 const logo=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#336677"/></svg>');await page.locator('#bp-logo-file').setInputFiles({name:'test.svg',mimeType:'image/svg+xml',buffer:logo});await page.locator('#bp-logo img').waitFor();await click('#bp-save-brand');await page.reload();assert.equal(await page.locator('.ws-owner').innerText(),'Test Owner');assert.equal(await page.locator('.ws-studio').innerText(),'Fictional Test Studio');assert.equal(await page.locator('#p-color').inputValue(),'#336677');assert.equal(await page.locator('#p-language').inputValue(),'Marathi');assert.equal(await page.locator('#p-white-label').isChecked(),false);assert.equal(await page.locator('#p-co-brand').isChecked(),true);await page.locator('#bp-logo img').waitFor();
 await page.locator('#p-email-notify').uncheck();await page.locator('#p-notify-phone').fill('+91 90000 00000');await page.locator('#bp-notify-form button[type=submit]').click();await page.reload();assert.equal(await page.locator('#p-email-notify').isChecked(),false);assert.equal(await page.locator('#p-notify-email').isDisabled(),true);assert.equal(await page.locator('#p-notify-phone').inputValue(),'+91 90000 00000');
 await click('#bp-password');assert.match(await page.locator('#modal-body').innerText(),/authentication is connected/);await click('#modal-close');await click('#bp-view-plans');assert.match(await page.locator('#modal-body').innerText(),/Standard/);await click('#modal-close');
 await page.locator('.bp-plan-actions [data-action=plan]').click();await page.locator('#modal-body select').selectOption('Pro');await page.locator('#modal-body form button').click();assert.match(await page.locator('.bp-plan-heading').innerText(),/Pro plan/);assert.match(await page.locator('.bp-plan-stat').first().innerText(),/70%/);await page.reload();assert.match(await page.locator('.bp-plan-heading').innerText(),/Pro plan/);
 await click('#bp-logo-remove');await click('#bp-save-brand');await page.reload();assert.equal(await page.locator('#bp-logo img').count(),0);
 await nav('overview');await click('.dash-top-up');await click('#pay-confirm');await click('#pay-done');assert.equal(await page.locator('#topbar-credits').textContent(),'400');
 await nav('orders');await page.locator('#global-search').fill('Portal test couple');await click('.search-results button');assert.match(await page.locator('h1').innerText(),/ORD-/);
 await nav('overview');
 assert.equal(await page.locator('.dash-metric').count(),4);assert.equal(await page.locator('.dash-delivered-row').count(),2);
 assert.equal(await page.locator('#est-invite-range').count(),0);
 await action('plan');await page.locator('[name=plan]').selectOption('Pro');await click('#modal-body form button');assert.match(await page.locator('.plan-title').innerText(),/Pro/);
 await action('help');await page.keyboard.press('Escape');
 await action('notifications');await click('[data-jump]');assert.match(await page.locator('h1').innerText(),/ORD-/);
 assert.equal(await page.locator('[data-view=tools]').count(),0);await page.evaluate(()=>location.hash='#tools');await page.waitForFunction(()=>location.hash==='#overview');assert.equal(await page.locator('.dashboard-reference').count(),1);
 await nav('templates');await click('[data-top-format="Invitation Link"]');
 await click('[data-fav-tpl=royal-wedding]');await click('#tpl-fav-toggle');await click('#tpl-clear-filters');await page.locator('#tpl-com-select').selectOption('Sikh');assert.equal(await page.locator('[data-use-tpl]').count(),1);
 await nav('studio');
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);await click('[data-copy-text]');assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),share);
 await page.setViewportSize({width:390,height:844});
 for(const view of ['overview','templates','studio','ar-studio','orders','events','profile']){
  await click('#menu-toggle');await nav(view);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Mobile overflow '+view);
 }
 assert.deepEqual(errors,[]);console.log('Desktop and mobile flows passed.');
} finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
