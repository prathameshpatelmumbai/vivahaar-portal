window.createPortalActions = function({state,esc,render,setView,dialog,close,toast}) {
  const {studio,orders,publishedInvites,templates,monthlyOrders} = STUDIO_DATA;
  const {fieldsFor,link,download} = Invitation;
  const storageKey='vivahaar.workspace.v1';
  let editing=null;
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
    if (saved) {
      Object.assign(studio,saved.studio);
      orders.splice(0,orders.length,...saved.orders);
      publishedInvites.splice(0,publishedInvites.length,...saved.invites);
      state.favorites=new Set(saved.favorites);
    }
  } catch { toast('Saved workspace could not be loaded.'); }
  function persist() {
    try {localStorage.setItem(storageKey,JSON.stringify({studio,orders,invites:publishedInvites,favorites:[...state.favorites]}));}
    catch {throw new Error('Browser storage is full or unavailable. Changes are available for this session.');}
  }
  function start(id=null) {editing=id;}
  function remember() {
    try {sessionStorage.setItem('vivahaar.composer',JSON.stringify({editing,templateId:state.activeTemplateId,form:state.form}));}
    catch { /* Explicit saves still report storage failures. */ }
  }
  function resume() {
    try {
      const draft=JSON.parse(sessionStorage.getItem('vivahaar.composer'));
      const tpl=templates.find(t=>t.id===draft?.templateId);
      if (!tpl) return;
      editing=orders.some(o=>o.id===draft.editing)?draft.editing:null;
      state.activeTemplateId=tpl.id;
      state.form={...tpl.defaults,...draft.form};
    } catch { /* A fresh tab starts with the default template. */ }
  }
  const selected=()=>orders.find(o=>o.id===state.selectedOrderId);
  const guestAnchor=(url,label)=>'<a class="btn" target="_blank" rel="noopener" href="'+esc(url)+'">'+esc(label)+'</a>';
  function saveInvitation(publish) {
    const tpl=templates.find(t=>t.id===state.activeTemplateId);
    const fields={...state.form};
    for (const key of ['headline','date','venue','rsvp']) {
      if (publish && !String(fields[key]||'').trim()) {
        state.inputMode='form'; render();
        document.querySelector('[data-field="'+key+'"]').focus();
        return toast('Complete the '+key+' field before publishing.');
      }
    }
    const url=link({templateId:tpl.id,fields});
    if (publish && url.length>1900) return toast('Shorten the invitation text to fit a scannable QR code.');
    let order=orders.find(o=>o.id===editing);
    if (!order) {
      const id='ORD-'+(Math.max(...orders.map(o=>Number(o.id.slice(4))||0))+1);
      order={id,created:new Date().toISOString(),email:'',payment:'Pending',deliveryStatus:'Not delivered',photosCount:0,videoCount:0,music:'None',qrCode:'QR-'+id.slice(4)};
      orders.unshift(order);
    }
    Object.assign(order,{fields,templateId:tpl.id,templateName:tpl.name,client:fields.headline||'Untitled invitation',occasion:fields.occasion,venue:fields.venue,language:fields.language,date:fields.date,phone:fields.rsvp,category:tpl.category,product:tpl.format,packageTier:tpl.format==='AR Link'?'Signature AR':'Standard',amount:tpl.price,platformCharge:Math.round(tpl.price*.12),updated:'Just now',status:publish?'Live':'Draft'});
    editing=order.id; remember();
    if (publish) {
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
  async function upload(file) {
    if (!file) return;
    if (!/\.(jpe?g|png|webp|docx|pdf)$/i.test(file.name)||file.size>15*1024*1024) return toast('Choose a supported document of 15 MB or less.');
    const job={name:file.name,meta:'Reading document…',extracted:[]};
    state.uploadedOcrFile=job; render();
    try {
      const raw=(await (await documents()).extract(file)).trim();
      if (!raw) throw new Error('No readable text found.');
      const lines=raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
      const labels={headline:/^(?:headline|couple|title|name)\s*:/i,venue:/^(?:venue|address|location)\s*:/i,occasion:/^(?:occasion|event)\s*:/i,rsvp:/^(?:phone|rsvp|contact)\s*:/i,note:/^(?:note|attire)\s*:/i};
      for (const [key,re] of Object.entries(labels)) {
        const line=lines.find(s=>re.test(s));
        if (line) job.extracted.push({key,field:key,value:line.replace(re,'').trim()});
      }
      for (const [key,re] of [['date',/\b\d{4}-\d{2}-\d{2}\b/],['time',/\b(?:[01]\d|2[0-3]):[0-5]\d\b/]]) {
        const result=raw.match(re);
        if (result) job.extracted.push({key,field:key,value:result[0]});
      }
      if (!job.extracted.some(row=>row.key==='headline')) job.extracted.unshift({key:'headline',field:'Headline',value:lines[0]});
      job.text=raw;
      job.meta='Review detected text and edit the fields before publishing.';
    } catch {job.meta='Could not read this file. Try a clearer image or enter details manually.';}
    if (state.uploadedOcrFile===job) render();
  }
  function formDialog(title,html,onSave,label='Save') {
    dialog(title,'<form class="action-form">'+html+'<button class="btn primary">'+label+'</button></form>');
    document.querySelector('#modal-body form').onsubmit=e=>{e.preventDefault();onSave(new FormData(e.target));try {persist();close();render();toast('Workspace updated.');} catch(err) {toast(err.message);}};
  }
  async function copy(value) {
    try {await navigator.clipboard.writeText(value);toast('Link copied.');}
    catch {dialog('Copy invitation link','<input class="input" aria-label="Invitation URL" readonly value="'+esc(value)+'">');document.querySelector('#modal-body input').select();}
  }
  async function act(el) {
    const action=el.dataset.action;
    const order=selected();
    const inv=publishedInvites.find(i=>i.id===el.closest('[data-invite]')?.dataset.invite);
    const ar=state.view==='ar-studio';
    const toneKey=ar?'arTone':'tone';
    if (action==='draft'||action==='publish') {
      if (state.inputMode==='ocr') return toast('Apply the extracted fields or switch to Form Editor before saving.');
      return saveInvitation(action==='publish');
    }
    if (action==='credits') return formDialog('Add demo credits','<label>Credits to add<input class="input" name="amount" type="number" min="1" max="10000" value="100" required></label><p class="panel-sub">Demo balance for this browser. No payment is collected.</p>',data=>{studio.credits+=Number(data.get('amount'));},'Add credits');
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
    if (action==='style') return formDialog('QR appearance','<label>Ink colour<select class="input" name="tone">'+[['#181512','Espresso'],['#8E2942','Garnet'],['#173B35','Forest']].map(([c,n])=>'<option value="'+c+'" '+(inv[toneKey]===c?'selected':'')+'>'+n+'</option>').join('')+'</select></label>',data=>{inv[toneKey]=data.get('tone');});
    const svg=StudioUI.qrSvg(link(inv,ar),inv[toneKey] || (ar?'#8E2942':'#181512'));
    if (action==='qr') {
      const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="1200" height="1200" '));
      await img.decode();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1200;
      canvas.getContext('2d').drawImage(img,0,0,1200,1200);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve));download(blob,inv.id+'-qr.png');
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
  return {persist,start,upload,remember,resume};
};
