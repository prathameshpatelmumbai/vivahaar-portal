const {chromium}=require('playwright'),assert=require('node:assert/strict'),server=require('./serve.cjs');
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
 const balance=()=>page.locator('#topbar-credits').textContent();
 await page.locator('.dash-top-up').click();assert.equal(await page.locator('[data-pay-method]').count(),5);
 for(const method of ['gpay','phonepe','superpay','upi','card']){
  await page.locator('[data-pay-method='+method+']').click();assert.equal(await page.locator('[data-pay-method='+method+']').getAttribute('aria-pressed'),'true');
 }
 assert.match(await page.locator('#pay-method-hint').textContent(),/never asks/);
 await page.locator('[data-pay-pack="350"]').click();assert.equal(await page.locator('#pay-summary-balance').textContent(),'700');
 await page.locator('#pay-cancel').click();assert.equal(await balance(),'350');
 await page.locator('.dash-top-up').click();await page.locator('[data-pay-method=card]').click();
 await page.locator('#pay-credit-input').fill('0');assert.equal(await page.locator('#pay-confirm').isDisabled(),true);
 await page.locator('#pay-credit-input').fill('10001');assert.equal(await page.locator('#pay-confirm').isDisabled(),true);
 await page.locator('#pay-credit-input').fill('75');await page.locator('#pay-confirm').click();assert.match(await page.locator('.pay-success').textContent(),/No payment was made/);await page.locator('#pay-done').click();assert.equal(await balance(),'425');await page.reload();assert.equal(await balance(),'425');
 await page.setViewportSize({width:390,height:844});await page.locator('.dash-top-up').click();await page.locator('[data-pay-method=superpay]').click();assert.equal(await page.locator('#pay-summary-method').textContent(),'SuperPay');assert.equal(await page.locator('.payment-modal').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);await page.keyboard.press('Escape');assert.equal(await balance(),'425');
 await page.setViewportSize({width:1366,height:768});await page.locator('[data-view=templates]').first().click();await page.locator('.credits-plus').click();assert.equal(await page.locator('[data-pay-method]').count(),5);await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);console.log('Payment demo desktop/mobile passed.');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
