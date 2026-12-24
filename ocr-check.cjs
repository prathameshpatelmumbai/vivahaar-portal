const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict');
const map=require('./ocr-mapper.js');
const server=require('./serve.cjs');
const fixture=[
 {id:'cream-letterpress',bg:'#f5eddb',ink:'#5e321e',font:'Georgia',lines:['WEDDING INVITATION','Aarav Shah & Riya Patel','Together with their families','Wedding Ceremony','12 February 2027','6:30 PM','Venue: Lotus Garden, Pune','RSVP: +91 98765 43210'],expected:{headline:'Aarav Shah & Riya Patel',date:'2027-02-12',time:'18:30',venue:'Lotus Garden, Pune',rsvp:'+91 98765 43210'}},
 {id:'navy-gold-photo',bg:'#142646',ink:'#ecd4a0',font:'Arial',angle:0.018,lines:['Bride: Anika Desai','Groom: Rohan Mehta','Reception','25/03/2027','7:00 PM','Venue: Pearl Palace, Mumbai','RSVP: 98765 43210'],expected:{headline:'Rohan Mehta & Anika Desai',date:'2027-03-25',time:'19:00',venue:'Pearl Palace, Mumbai',rsvp:'+91 98765 43210'}},
 {id:'marathi-card',language:'Marathi',bg:'#fff2df',ink:'#9b3428',font:'Nirmala UI',lines:['वधू: प्रिया','वर: रोहित','विवाह','दिनांक: १२ फेब्रुवारी २०२७','वेळ: संध्याकाळी ६:३० वाजता','स्थळ: मंगल कार्यालय पुणे','संपर्क: ९८७६५४३२१०'],expected:{headline:'रोहित & प्रिया',date:'2027-02-12',time:'18:30',rsvp:'+91 98765 43210',language:'Marathi'}},
{"id":"hindi-card","language":"Hindi","bg":"#f8e4d6","ink":"#833a35","font":"Nirmala UI","lines":["वधू: सिया","वर: करण","विवाह","दिनांक: २३ मार्च २०२७","समय: शाम ७:३० बजे","स्थळ: कमल हॉल","संपर्क: ९८७६५४३२१०"],"expected":{"headline":"करण & सिया","date":"2027-03-23","time":"19:30","rsvp":"+91 98765 43210","language":"Hindi"}},
 {"id":"gujarati-card","language":"Gujarati","bg":"#e5e9df","ink":"#374935","font":"Nirmala UI","lines":["વધૂ: રિયા","વર: આરવ","લગ્ન","તારીખ: ૨૨ મે ૨૦૨૭","સમય: સાંજે ૬:૩૦ વાગ્યે","સ્થળ: કમળ હોલ","સંપર્ક: ૯૮૭૬૫૪૩૨૧૦"],"expected":{"headline":"આરવ & રિયા","date":"2027-05-22","time":"18:30","rsvp":"+91 98765 43210","language":"Gujarati"}},
  {id:'multicard',bg:'#fff9f0',ink:'#3f342b',font:'Arial',pages:[['Bride: Neha Joshi','Groom: Aditya Rao','Haldi','14 April 2027','10:00 AM','Venue: Sun Court'],['Sangeet','14 April 2027','7:00 PM','Venue: Moon Terrace','Wedding','15 April 2027','11:00 AM','Venue: Royal Hall','RSVP: +91 98765 43210']],expected:{headline:'Aditya Rao & Neha Joshi',date:'2027-04-15',time:'11:00',venue:'Royal Hall',rsvp:'+91 98765 43210'},schedule:['Haldi','Sangeet','Wedding']}
];
(async()=>{
assert.equal(map.getDate('१२ फेब्रुवारी २०२७'),'2027-02-12');
assert.equal(map.getTime('6 PM'),'18:00');
assert.equal(map.getTime('संध्याकाळी ६:३० वाजता'),'18:30');
let sum=0,total=0;await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage();page.setDefaultTimeout(15000);await page.route(/^https:\/\/fonts\./,r=>r.abort());await page.goto(url);
await page.locator('[data-view=templates]').click();await page.locator('[data-use-tpl=royal-wedding]').click();await page.locator('#ocr-review-toggle').click();
let results=[];
for(const f of fixture.filter(x=>!process.argv[2]||x.id===process.argv[2])){
  await page.locator('#ocr-language').selectOption(f.language||'English');
  const files=[];
  for(const lines of f.pages||[f.lines]){
    const buffer=await page.evaluate(cfg=>{
      const c=document.createElement('canvas');c.width=1100;c.height=1350;const x=c.getContext('2d');
      x.fillStyle='#ddd5ca';x.fillRect(0,0,1100,1350);x.save();x.translate(550,675);x.rotate(cfg.angle||0);x.translate(-550,-675);
      x.fillStyle=cfg.bg;x.shadowColor='#4b463c55';x.shadowBlur=20;x.fillRect(30,30,1040,1290);x.shadowBlur=0;
      x.strokeStyle=cfg.ink;x.lineWidth=2;x.strokeRect(58,58,984,1234);x.strokeRect(70,70,960,1210);
      x.fillStyle=cfg.ink;x.textAlign='center';x.textBaseline='middle';
      cfg.lines.forEach((line,i)=>{x.font=(i===0?'bold ':'')+(i===0?54:42)+'px '+cfg.font;x.fillText(line,550,230+i*112,960)});
      if(cfg.angle){const g=x.createLinearGradient(0,0,1100,1350);g.addColorStop(0,'#ffffff09');g.addColorStop(1,'#00000012');x.fillStyle=g;x.fillRect(30,30,1040,1290)}x.restore();
      return c.toDataURL('image/jpeg',.86).split(',')[1];
    },{...f,lines});
    files.push({name:f.id+'-'+files.length+'.jpg',mimeType:'image/jpeg',buffer:Buffer.from(buffer,'base64')});
  }
  await page.locator('#ocr-file-input').setInputFiles(files);
  await page.locator('#apply-ocr-btn').waitFor({state:'visible',timeout:180000});await page.waitForFunction(()=>!document.querySelector('#apply-ocr-btn').disabled,undefined,{timeout:180000}); if(process.argv[2]) console.log('OCR TEXT '+await page.locator('.ocr-results-body pre').textContent()); await page.locator('#apply-ocr-btn').click({timeout:180000});
  const scores={};let matched=0;
  for(const [k,v] of Object.entries(f.expected)){const got=await page.evaluate(key=>JSON.parse(sessionStorage.getItem('vivahaar.composer')).form[key]||'',k);const ok=got.normalize('NFC').replace(/\s+/g,' ').trim()===v.normalize('NFC').replace(/\s+/g,' ').trim();scores[k]={expected:v,actual:got,ok};matched+=Number(ok);total++;sum+=Number(ok)}
  const ceremonies=await page.evaluate(()=>JSON.parse(JSON.parse(sessionStorage.getItem('vivahaar.composer')).form.schedule).map(e=>e.name));
  if(f.schedule){const ok=JSON.stringify(ceremonies)===JSON.stringify(f.schedule);scores.schedule={expected:f.schedule,actual:ceremonies,ok};total++;sum+=Number(ok)}
  results.push({id:f.id,matched,fields:Object.keys(f.expected).length,scores});console.log(JSON.stringify(results.at(-1)));
  if(f.schedule){
    await page.locator('[data-wiz-step="3"]').click();await page.locator('[data-action=publish]').click();const share=await page.locator('#modal-body a').getAttribute('href');const guest=await browser.newPage();await guest.goto(share);assert.match(await guest.locator('.invite-schedule').innerText(),/Sangeet/);await guest.close();
    await page.locator('#modal-close').click();
  }else await page.locator('#ocr-review-toggle').click();
}
console.log('FIELD MATCHES '+sum+'/'+total+' on synthetic photo-style wedding cards');
if(sum/total<.75)process.exitCode=1;
}finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
