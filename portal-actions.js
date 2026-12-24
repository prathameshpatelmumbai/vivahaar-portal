window.createPortalActions = function({state,esc,render,setView,dialog,close,toast}) {
  const {studio,orders,publishedInvites,templates,monthlyOrders} = STUDIO_DATA;
  const {fieldsFor,link,download} = Invitation;
  const storageKey='vivahaar.workspace.v1';
  const customDemoOrders=orders.filter(o=>o.demoCustom),customDemoInvites=publishedInvites.filter(i=>i.demoCustom);
  let editing=null;
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
    if (saved) {
      Object.assign(studio,saved.studio);
      orders.splice(0,orders.length,...saved.orders);
      publishedInvites.splice(0,publishedInvites.length,...saved.invites);
      state.favorites=new Set(saved.favorites);
      for(const o of customDemoOrders)if(!orders.some(x=>x.id===o.id))orders.push(o);
      for(const i of customDemoInvites)if(!publishedInvites.some(x=>x.id===i.id))publishedInvites.push(i);
    }
  } catch { toast('Saved workspace could not be loaded.'); }
  function persist() {
    try {localStorage.setItem(storageKey,JSON.stringify({studio,orders,invites:publishedInvites,favorites:[...state.favorites]}));}
    catch {throw new Error('Browser storage is full or unavailable. Changes are available for this session.');}
  }
  function start(id=null) {editing=id;}
  function remember() {
    try {sessionStorage.setItem('vivahaar.composer',JSON.stringify({editing,templateId:state.activeTemplateId,form:state.form,wizard:state.wizard}));}
    catch { /* Explicit saves still report storage failures. */ }
  }
  function resume() {
    try {
      const draft=JSON.parse(sessionStorage.getItem('vivahaar.composer'));
      const tpl=templates.find(t=>t.id===draft?.templateId);
      if (!tpl) return;
      editing=orders.some(o=>o.id===draft.editing)?draft.editing:null;
      state.activeTemplateId=tpl.id;
      state.form={...tpl.defaults,...draft.form}; if(draft.wizard)state.wizard=draft.wizard;
    } catch { /* A fresh tab starts with the default template. */ }
  }
  const selected=()=>orders.find(o=>o.id===state.selectedOrderId);
  const guestAnchor=(url,label)=>'<a class="btn" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(label)+'</a>';
  const publishCost=()=>publishedInvites.some(i=>i.orderId===editing)?0:50;
  function saveInvitation(publish) {
    const tpl=templates.find(t=>t.id===state.activeTemplateId);
    const fields=publish&&state.wizardController?state.wizardController.cleanForPublish():{...state.form};
    if(publish&&Number(studio.credits)<publishCost())return toast('Not enough credits. Add credits before publishing.');
    for (const key of ['headline','date','venue']) {
      if (publish && !String(fields[key]||'').trim()) {
        state.inputMode='form'; if(state.wizardController)state.wizardController.focusField(key);else render();
        return toast('Complete the '+key+' field before publishing.');
      }
    }
    const url=link({templateId:tpl.id,fields});
    if (publish && url.length>1900) return toast('Shorten the invitation text to fit a scannable QR code.');
    let order=orders.find(o=>o.id===editing);
    if (!order) {
      const id='ORD-'+(Math.max(0,...orders.map(o=>Number(o.id.slice(4))||0))+1);
      order={id,created:new Date().toISOString(),email:'',payment:'Pending',deliveryStatus:'Not delivered',photosCount:0,videoCount:0,music:'None',qrCode:'QR-'+id.slice(4)};
      orders.unshift(order);
    }
    Object.assign(order,{fields,templateId:tpl.id,templateName:tpl.name,client:fields.headline||'Untitled invitation',occasion:fields.occasion,venue:fields.venue,language:fields.language,date:fields.date,phone:fields.rsvp,category:tpl.category,product:order.customOrder?order.product:tpl.format,packageTier:order.customOrder?order.packageTier:tpl.format==='AR Link'?'Signature AR':'Standard',amount:order.customOrder?order.amount:tpl.price,platformCharge:order.customOrder?order.platformCharge:Math.round(tpl.price*.12),updated:'Just now',status:publish?'Live':'Draft'});
    order.personalisation=state.wizard?{voice:state.wizard.voice,voiceText:state.wizard.voiceText,voiceSection:state.wizard.voiceSection,guestName:state.wizard.guestName,domain:state.wizard.domain}:{};
    editing=order.id; remember();
    if (publish) {
      studio.credits-=publishCost();
      let inv=publishedInvites.find(i=>i.orderId===order.id);
      if (!inv) {inv={id:'INV-'+order.id,orderId:order.id,views:0,rsvps:0}; publishedInvites.unshift(inv);}
      Object.assign(inv,{fields,title:fields.headline,occasion:tpl.category,templateId:tpl.id,dateLabel:INVITE_RENDER.formatDate(fields.date)+' · '+fields.time,phone:fields.rsvp,arStatus:tpl.format==='AR Link'?'Active':null});
      state.publishedQuery=''; state.publishedOccasion='All';
    }
    persist();
    if (!publish) return setView('order-detail',{orderId:order.id});
    setView('studio',{studioTab:'published'});
    dialog('Invitation ready',guestAnchor(link(order,tpl.format==='AR Link'),'Open invitation')+'<p class="panel-sub">Use Copy or Download QR to share this version.'+(location.protocol==='file:'?' Host the site to share links across devices.':'')+'</p>');
  }
  let documentsPromise;
  function documents() {
    if (!documentsPromise) documentsPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script'); script.src='vendor/documents.js';
      script.onload=()=>resolve(window.StudioDocuments);
      script.onerror=()=>{documentsPromise=null;reject(new Error('Document tools could not load. Try again.'));};
      document.head.append(script);
    });
    return documentsPromise;
  }
  async function upload(input) {
    const files=Array.from(input instanceof File?[input]:input||[]);
    if(!files.length)return;
    if(files.length>12||files.some(f=>!/\.(jpe?g|png|webp|docx|pdf)$/i.test(f.name)||f.size>15*1024*1024))return toast('Select up to 12 supported files (15 MB each).');
    const job={name:files.length===1?files[0].name:files.length+' invitation files',meta:'Preparing your documents…',extracted:[],busy:true};
    state.uploadedOcrFile=job;render();let last=0;
    try{
      const doc=await documents();
      const result=await doc.extractBatch(files,{language:state.ocrLanguage,onProgress:message=>{
        job.meta=message;if(state.uploadedOcrFile===job&&Date.now()-last>450){last=Date.now();const node=document.querySelector('#ocr-progress');if(node)node.textContent=message;}
      }});
      if(!result.text.trim())throw Error('No readable text found. Try a clearer image.');
      const parsed=InviteOCR.map(result.text,{language:state.ocrLanguage});
      Object.assign(job,{extracted:parsed.rows,schedule:parsed.schedule,unmapped:parsed.unmapped,text:result.text,pages:result.pages});
      job.meta=parsed.rows.length+' fields • '+parsed.schedule.length+' ceremonies • '+result.pages.length+' pages. Review values before applying.';
    }catch(err){job.meta='Import could not finish: '+(err?.message||'Try a clearer image or manual entry.');}
    finally{job.busy=false;if(state.uploadedOcrFile===job)render();}
  }
  function formDialog(title,html,onSave,label='Save') {
    dialog(title,'<form class="action-form">'+html+'<button class="btn primary">'+label+'</button></form>');
    document.querySelector('#modal-body form').onsubmit=e=>{e.preventDefault();onSave(new FormData(e.target));try {persist();close();render();toast('Workspace updated.');} catch(err) {toast(err.message);}};
  }
  async function copy(value) {
    try {await navigator.clipboard.writeText(value);toast('Link copied.');}
    catch {dialog('Copy invitation link','<input class="input" aria-label="Invitation URL" readonly value="'+esc(value)+'">');document.querySelector('#modal-body input').select();}
  }
  async function readCustomOCR(input,language,onProgress){
    const files=Array.from(input||[]);if(!files.length||files.length>12||files.some(f=>!/\.(jpe?g|png|webp|pdf|docx)$/i.test(f.name)||f.size>15*1024*1024))throw Error('Select up to 12 supported invitation files (15 MB each).');
    const doc=await documents(),result=await doc.extractBatch(files,{language,onProgress});if(!result.text.trim())throw Error('No readable text found. Try a clearer document.');return result;
  }
  function submitCustomLinkOrder(brief){
    const ar=brief.kind==='ar',tpl=templates.find(t=>t.id===(ar?'ar-wedding-book':'royal-wedding')),main=brief.events.main,client=(brief.headline||[brief.bride,brief.groom].filter(Boolean).join(' & ')).trim(),venue=[main.venue,main.address].filter(Boolean).join(', '),old=orders.find(o=>o.id===brief.editingId&&o.customOrder&&ar===/\bAR\b/i.test(o.product));
    const id=old?.id||'ORD-'+(Math.max(0,...orders.map(o=>Number(o.id.slice(4))||0))+1);
    const fields={...Object.fromEntries(Object.keys(tpl.defaults).map(k=>[k,k==='schedule'?'[]':''])),headline:client,bride:brief.bride,groom:brief.groom,brideParents:brief.brideParents,groomParents:brief.groomParents,hosts:brief.hosts,community:brief.community,language:brief.language,occasion:main.title,date:main.date,time:main.time,venue,directions:main.map,mainNote:main.note,rsvp:brief.rsvp,subtitle:brief.message,note:'',guestNameEnabled:brief.addons.guestName?'yes':''};
    fields.schedule=JSON.stringify(Object.entries(brief.events||{}).filter(([k,e])=>k!=='main'&&e.date&&e.time&&e.venue&&e.address).map(([k,e])=>({name:e.title,date:e.date,time:e.time,venue:[e.venue,e.address].filter(Boolean).join(', '),note:e.note||''})));
    const order={...old,id,client,occasion:main.title,date:main.date,venue,phone:brief.rsvp,email:old?.email||'',category:'Wedding',product:ar?'Custom AR Link':'Custom Invitation Link',packageTier:'Custom quote',templateId:tpl.id,templateName:tpl.name,language:brief.language,amount:old?.amount||0,platformCharge:old?.platformCharge||0,payment:old?.payment||'Quote Pending',status:old?.status||'Draft',deliveryStatus:old?.deliveryStatus||'Not delivered',updated:'Just now',created:old?.created||new Date().toISOString(),qrCode:'QR-'+id.slice(4),photosCount:(brief.mediaSummary.images?.length||0)+(brief.mediaSummary.bride?.length||0)+(brief.mediaSummary.groom?.length||0),videoCount:(brief.mediaSummary.videos?.length||0)+(brief.videoLinks?.length||0),music:brief.mediaSummary.music?.length?'Reference uploaded':brief.musicPreference,fields,customOrder:true,quotePending:old?.quotePending??true,requirements:brief.design,customBrief:brief,referenceRef:brief.mediaRef,personalisation:{...old?.personalisation,guestName:brief.addons.guestName,domain:brief.addons.domain,voiceRequested:brief.addons.voice}};
    const index=old?orders.indexOf(old):-1;if(index>=0)orders[index]=order;else orders.unshift(order);
    try{persist();}catch(err){if(index>=0)orders[index]=old;else orders.shift();throw err;}
    setView('order-detail',{orderId:id});return id;
  }
  function placeCustomOrder(ar){
    const product=ar?'Custom AR Link':'Custom Invitation Link',tpl=templates.find(t=>t.id===(ar?'ar-wedding-book':'royal-wedding'));
    const labels='<div class="custom-order-note">Create a local order request for your studio. No payment is collected and no request is sent externally.</div><label>Client / Couple Name *<input class="input" name="client" required maxlength="100" placeholder="Client or couple name"></label><label>Event / Occasion *<input class="input" name="occasion" required maxlength="80" placeholder="Wedding ceremony"></label><label>Event Date<input class="input" name="date" type="date"></label><label>Venue<input class="input" name="venue" maxlength="180"></label><label>Contact / RSVP Phone<input class="input" name="phone" type="tel" maxlength="25"></label><label>Design Requirements<textarea class="input" name="requirements" rows="4" maxlength="600" placeholder="Theme, colors, animations, special requests"></textarea></label>';
    return formDialog('Place '+product+' Order',labels,data=>{
      const id='ORD-'+(Math.max(0,...orders.map(o=>Number(o.id.slice(4))||0))+1),client=String(data.get('client')).trim(),occasion=String(data.get('occasion')).trim(),date=String(data.get('date')),venue=String(data.get('venue')).trim(),phone=String(data.get('phone')).trim(),requirements=String(data.get('requirements')).trim(),fields={...Object.fromEntries(Object.keys(tpl.defaults).map(k=>[k,k==='schedule'?'[]':k==='language'?'English':''])),headline:client,occasion,date,venue,rsvp:phone,note:requirements};
      const order={id,client,occasion,date,venue,phone,email:'',category:tpl.category,product,packageTier:'Custom quote',templateId:tpl.id,templateName:tpl.name,language:'English',amount:0,platformCharge:0,payment:'Quote Pending',status:'Draft',deliveryStatus:'Not delivered',updated:'Just now',created:new Date().toISOString(),qrCode:'QR-'+id.slice(4),photosCount:0,videoCount:0,music:'None',fields,customOrder:true,quotePending:true,requirements};
      orders.unshift(order);state.selectedOrderId=id;setView('order-detail',{orderId:id});
    },'Save Custom Order Request');
  }

  function creditsCheckout(){
    const methods=[
      {id:'gpay',name:'Google Pay',detail:'UPI app',brand:'<span class="pay-brand google"><b>G</b><small>Pay</small></span>'},
      {id:'phonepe',name:'PhonePe',detail:'UPI app',brand:'<span class="pay-brand phonepe">फो</span>'},
      {id:'superpay',name:'SuperPay',detail:'UPI app option',brand:'<span class="pay-brand superpay">S<span>✦</span></span>'},
      {id:'upi',name:'Other UPI',detail:'Any UPI app',brand:'<span class="pay-brand upi">UPI<span>›</span></span>'},
      {id:'card',name:'Credit / Debit card',detail:'Visa · Mastercard · RuPay',brand:'<span class="pay-brand card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h5"/></svg></span>'}
    ];
    const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
    const shield='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
    let credits=100,method='gpay',settled=false;
    const body=()=>document.querySelector('#modal-body');
    dialog('Top up your credits','<div class="pay-checkout"><div class="pay-preview-notice">'+shield+'<span><strong>Demo checkout</strong> · No money is collected. Do not enter real payment details.</span></div><div class="pay-layout"><div class="pay-main"><div class="pay-step"><span>01</span><div><h4>Choose your credits</h4><p>Illustrative pricing: ₹1 per demo credit.</p></div></div><div class="pay-packs">'+[100,350,1000].map(n=>'<button type="button" class="pay-pack" data-pay-pack="'+n+'" aria-pressed="'+(n===100)+'"><span>'+n.toLocaleString('en-IN')+' credits</span><strong>'+money(n)+'</strong><small>'+Math.floor(n/50)+' invitations*</small></button>').join('')+'</div><label class="pay-custom">Custom credits <input type="number" id="pay-credit-input" min="1" max="10000" step="1" value="100" inputmode="numeric" aria-label="Custom credits"></label><div class="pay-step payment"><span>02</span><div><h4>Payment method</h4><p>Choose how you would like to pay.</p></div></div><div class="pay-methods" role="group" aria-label="Payment methods">'+methods.map(m=>'<button type="button" class="pay-method" data-pay-method="'+m.id+'" aria-pressed="'+(m.id===method)+'">'+m.brand+'<span><strong>'+m.name+'</strong><small>'+m.detail+'</small></span><i aria-hidden="true"></i></button>').join('')+'</div><div class="pay-method-hint" id="pay-method-hint" aria-live="polite"></div></div><aside class="pay-summary"><div class="pay-summary-top"><span class="pay-wallet-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="5" width="20" height="15" rx="3"/><path d="M2 8V6l16-4v3M16 11h6v5h-6a2.5 2.5 0 0 1 0-5z"/><circle cx="17" cy="13.5" r=".4"/></svg></span><span class="pay-summary-label">VIVAHAAR WALLET</span><p>Current credit balance</p><strong class="pay-balance">'+Number(studio.credits).toLocaleString('en-IN')+' <small>credits</small></strong></div><div class="pay-summary-bottom"><h4>Order summary</h4><div class="pay-line"><span>Credits to add</span><strong id="pay-summary-credits"></strong></div><div class="pay-line"><span>New demo balance</span><strong id="pay-summary-balance"></strong></div><div class="pay-line"><span>Selected method</span><strong id="pay-summary-method"></strong></div><div class="pay-total"><span>Demo total</span><strong id="pay-summary-total"></strong></div><button type="button" class="btn primary pay-confirm" id="pay-confirm"></button><button type="button" class="pay-cancel" id="pay-cancel">Cancel checkout</button><p class="pay-footnote">'+shield+'<span>Payment simulation only. No bank connection or transaction.</span></p></div></aside></div><p class="pay-credit-caption">*Based on 50 credits per new invitation. Pricing is for demonstration only.</p></div>');
    document.querySelector('#preview-modal .modal-dialog').classList.add('payment-modal');
    const input=body().querySelector('#pay-credit-input');
    const update=()=>{
      const valid=Number.isInteger(credits)&&credits>=1&&credits<=10000;
      body().querySelectorAll('[data-pay-pack]').forEach(b=>b.setAttribute('aria-pressed',valid&&Number(b.dataset.payPack)===credits?'true':'false'));
      body().querySelectorAll('[data-pay-method]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.payMethod===method?'true':'false'));
      const chosen=methods.find(m=>m.id===method);
      body().querySelector('#pay-summary-credits').textContent=valid?'+'+credits.toLocaleString('en-IN'):'—';
      body().querySelector('#pay-summary-balance').textContent=valid?(Number(studio.credits)+credits).toLocaleString('en-IN'):'—';
      body().querySelector('#pay-summary-method').textContent=chosen.name;
      body().querySelector('#pay-summary-total').textContent=valid?money(credits):'—';
      body().querySelector('#pay-method-hint').textContent=method==='card'?'Card checkout preview · A live gateway would securely collect card details. This demo never asks for a card number, CVV or OTP.':'UPI checkout preview · A live gateway would open the selected app or show a payable QR. No UPI ID or PIN is needed in this demo.';
      const btn=body().querySelector('#pay-confirm');btn.disabled=!valid||settled;btn.textContent=valid?'Simulate payment · '+money(credits):'Enter 1–10,000 credits';
    };
    body().querySelectorAll('[data-pay-pack]').forEach(b=>b.addEventListener('click',()=>{credits=Number(b.dataset.payPack);input.value=credits;update();}));
    body().querySelectorAll('[data-pay-method]').forEach(b=>b.addEventListener('click',()=>{method=b.dataset.payMethod;update();}));
    input.addEventListener('input',()=>{credits=input.valueAsNumber;update();});
    body().querySelector('#pay-cancel').addEventListener('click',close);
    body().querySelector('#pay-confirm').addEventListener('click',()=>{
      if(settled||!Number.isInteger(credits)||credits<1||credits>10000)return;
      settled=true;const previous=Number(studio.credits);studio.credits=previous+credits;
      try{persist();}catch(err){studio.credits=previous;settled=false;update();toast(err.message);return;}
      render();
      dialog('Demo top-up complete','<div class="pay-success"><div class="pay-success-check">✓</div><span class="pay-success-tag">SIMULATION COMPLETE</span><h2>Credits added!</h2><p>Only your browser’s demo wallet has been updated. No payment was made.</p><div class="pay-receipt"><div><span>Demo method</span><strong>'+esc(methods.find(m=>m.id===method).name)+'</strong></div><div><span>Illustrative amount</span><strong>'+money(credits)+'</strong></div><div><span>Credits added</span><strong>+'+credits.toLocaleString('en-IN')+'</strong></div><div><span>Available credits</span><strong>'+studio.credits.toLocaleString('en-IN')+'</strong></div></div><button type="button" class="btn primary" id="pay-done">Done</button></div>');
      document.querySelector('#preview-modal .modal-dialog').classList.add('payment-modal');
      body().querySelector('#pay-done').addEventListener('click',close);
    });
    update();
  }
  async function act(el) {
    const action=el.dataset.action;
    const order=selected();
    const inv=publishedInvites.find(i=>i.id===el.closest('[data-invite]')?.dataset.invite);
    const ar=state.view==='ar-studio'||el.closest('[data-qr-kind]')?.dataset.qrKind==='ar';
    const toneKey=ar?'arTone':'tone';
    if(action==='custom-link-order')return setView('custom-link-order');
    if(action==='custom-ar-order')return setView('custom-ar-order');
    if(action==='mark-delivered'&&order?.customOrder&&publishedInvites.some(i=>i.orderId===order.id)){order.deliveryStatus='Delivered';order.status='Delivered';order.updated='Just now';persist();render();toast('Custom order marked delivered in this workspace.');return;}
    if (action==='draft'||action==='publish') {
      if (state.inputMode==='ocr') return toast('Apply the extracted fields or switch to Form Editor before saving.');
      return saveInvitation(action==='publish');
    }
    if (action==='credits') return creditsCheckout();
    if (action==='plan') return formDialog('Workspace plan','<label>Demo plan<select class="input" name="plan"><option>Standard</option><option '+(studio.plan==='Pro'?'selected':'')+'>Pro</option></select></label><p class="panel-sub">This selection applies to the local workspace. No subscription charge.</p>',data=>{studio.plan=data.get('plan');},'Save plan');
    if (action==='domain') return formDialog('Custom domain settings','<label>Preferred hostname<input class="input" required name="host" pattern="[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}" value="'+esc(studio.customDomain)+'"></label><p class="panel-sub">At your DNS provider, add the record supplied by your hosting service. Save the preferred hostname here for reference.</p>',data=>{studio.customDomain=data.get('host').toLowerCase();});
    if (action==='help') return dialog('Studio guide','<ol><li>Choose a template in the gallery.</li><li>Customize its fields or import a document. Review the card preview.</li><li>Save a draft to My Orders or generate a guest link.</li><li>Open Published to copy the link or export a QR code and PDF.</li></ol>');
    if (action==='notifications') {
      const pending=orders.filter(o=>['Draft','In Review'].includes(o.status));
      return dialog('Orders awaiting review',pending.map(o=>'<button class="btn" data-jump="'+esc(o.id)+'">'+esc(o.id+' · '+o.client+' · '+o.status)+'</button>').join('')||'All caught up.');
    }
    if (action==='profile') {
      const ids={business:'biz',owner:'owner',whatsappNumber:'phone',gstin:'gst',city:'city'};
      const changes={};
      for (const [key,id] of Object.entries(ids)) {
        const input=document.querySelector('#p-'+id);changes[key]=input.value.trim();
        if (!changes[key] && key!=='gstin') {input.focus();return toast('Complete the '+input.labels[0].textContent+' field.');}
      }
      Object.assign(studio,changes);persist();render();return toast('Business profile saved.');
    }
    if (action==='review') {order.status='In Review';order.updated='Just now';persist();render();return toast('Order moved to review.');}
    if (action==='approval') {
      const text='Please review this invitation and reply with your approval or changes: '+link(order);
      return dialog('Request client approval',guestAnchor('https://wa.me/'+order.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(text),'Open WhatsApp draft')+'<p class="panel-sub">Review the message in WhatsApp and send it to the client.</p>');
    }
    if (action==='csv') {
      const rows=[...document.querySelectorAll('#view-root table tr')].map(tr=>Array.from(tr.cells).slice(0,-1).map(td=>{
        const value=td.innerText.trim().replace(/^[=+@-]/,"'$&");
        return '"'+value.replaceAll('"','""')+'"';
      }).join(',')).filter(Boolean);
      download(new Blob(['\uFEFF'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}),'studio-orders.csv');return;
    }
    if (!inv) return;
    const qrUrl=link(inv,ar),styleKey=ar?'arQrStyle':'qrStyle';
    if(action==='style')return StudioUI.openQRCustomizer({inv,ar,url:qrUrl,dialog,close,toast,onApply:next=>{const old=inv[styleKey];inv[styleKey]=next;try{persist();render();}catch(error){if(old)inv[styleKey]=old;else delete inv[styleKey];throw error;}}});
    const svg=StudioUI.qrSvg(qrUrl,StudioUI.qrStyleFor(inv,ar));
    if((action==='qr'||action==='card')&&!await StudioUI.verifyQr(qrUrl,svg))return toast('QR is not scannable with this design. Customize it or reset to plain black.');
    if(action==='qr'){
      const blob=await StudioUI.qrPng(svg);download(blob,inv.id+'-qr.png');
    } else if (action==='card') {
      dialog('Invitation card','<div class="export-card">'+INVITE_RENDER.renderFullCard(inv.templateId,fieldsFor(inv))+svg+'</div>');
      await (await documents()).card(document.querySelector('.export-card'),inv.id);
      toast('PDF downloaded.');
    }
  }
  document.addEventListener('click',async e=>{
    const el=e.target.closest('[data-action],[data-copy-text],[data-jump]');
    if (!el || el.disabled) return;
    try {
      if (el.dataset.jump) {close();setView('order-detail',{orderId:el.dataset.jump});}
      else if (el.dataset.copyText) await copy(el.dataset.copyText);
      else {el.disabled=true;try {await act(el);} finally {el.disabled=false;}}
    } catch(err) {toast(err.message || 'This action could not finish. Try again.');}
  });
  return {persist,start,upload,remember,resume,publishCost,readCustomOCR,submitCustomLinkOrder};
};
