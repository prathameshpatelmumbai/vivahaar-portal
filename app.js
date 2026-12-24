/* VivahaAR Atelier — Interactive Studio & Portal UI */
(() => {
  const { studio, templates, orders, publishedInvites, monthlyOrders, ocrPresets } = window.STUDIO_DATA;
  const { renderGalleryCover, renderMiniThumb, renderFullCard, formatDate } = window.INVITE_RENDER;

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);

  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  const state = {
    view: 'overview',
    selectedOrderId: 'ORD-7845',
    globalQuery: '',
    // Dashboard estimator
    estInviteCount: 10,
    estArCount: 5,
    // Template gallery filters
    tplFormatTab: 'Invitation Link',
    tplCategory: 'All',
    tplCommunity: 'All',
    tplStyle: 'All',
    tplLang: 'All',
    tplFavOnly: false,
    tplQuery: '',
    favorites: new Set(['royal-wedding']),
    // Studio state
    studioTab: 'published', // 'composer' | 'published'
    publishedSort:'latest', wizard:null,
    inputMode: 'form', // 'form' | 'ocr'
    previewDevice: 'card', // 'card' | 'mobile'
    activeTemplateId: templates[0].id,
    form: { ...templates[0].defaults },
    selectedOcrId: ocrPresets[0].id,
    uploadedOcrFile: null,
    ocrLanguage: 'English',
    publishedQuery: '',
    publishedOccasion: 'All',
    // AR Studio filters
    arQuery: '',
    arOccasion: 'All',
    arStatus: 'All',
    // Orders filters
    orderStatusFilter: 'All',
    orderQuery: '',
    orderSort: 'newest', orderCustomDeliveredOnly:false
  };

  const VIEW_TITLES = {
    overview: 'Dashboard',
    'custom-link-order':'Dashboard','custom-ar-order':'Dashboard',
    templates: 'Template Gallery',
    studio: 'Invitation Studio',
    'ar-studio': 'AR Studio',
    orders: 'My Orders',
    'order-detail': 'Order Details',
    events: 'Event Management',

    profile: 'Business Profile'
  };

  const root = document.getElementById('view-root');
  const topbarTitle = document.getElementById('topbar-title');
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('sidebar-scrim');
  const menuToggle = document.getElementById('menu-toggle');
  const modal = document.getElementById('preview-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function closeMobileNav() {
    menuToggle.setAttribute('aria-expanded','false');
    sidebar.classList.remove('open');
    scrim.classList.remove('open');
  }

  function openPreviewModal(title, templateId, customFields) {
    dialog(title,renderFullCard(templateId, customFields, 'card'));
  }
  let opener;
  function dialog(title,html) {
    modal.querySelector('.modal-dialog').classList.remove('qr-custom-modal','payment-modal');
    if (!modal.classList.contains('open')) opener=document.activeElement;
    modalTitle.textContent=title; modalBody.innerHTML=html;
    modal.classList.add('open');document.querySelector('.app').inert=true;
    modalClose.focus();StudioUI.enter(modal.querySelector('.modal-dialog'));
  }
  function closePreviewModal() {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');document.querySelector('.app').inert=false;
    if (opener?.isConnected) opener.focus();
    else root.focus();
  }
  const actions=createPortalActions({state,esc,render,setView,dialog,close:closePreviewModal,toast:showToast});
  const wizard=createInvitationWizard({state,root,templates,studio,ocrPresets,esc,actions,render,setView,dialog,close:closePreviewModal,toast:showToast});
  state.wizardController=wizard;
  const customLink=createCustomLinkOrderForm({state,root,actions,esc,render,setView,toast:showToast,dialog,close:closePreviewModal});
  const customAR=createCustomLinkOrderForm({state,root,actions,esc,render,setView,toast:showToast,dialog,close:closePreviewModal,ar:true});
  const customFormFor=view=>view==='custom-ar-order'?customAR:view==='custom-link-order'?customLink:null;
  modalClose.addEventListener('click', closePreviewModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePreviewModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePreviewModal();
      closeMobileNav();
    }
  });

  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    scrim.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded',String(sidebar.classList.contains('open')));
  });
  scrim.addEventListener('click', closeMobileNav);

  const search=document.querySelector('#global-search');
  const results=document.createElement('div');
  results.className='search-results'; results.hidden=true;
  search.parentNode.append(results);
  search.addEventListener('input',()=>{
    const q=search.value.trim().toLowerCase();
    const rows=[
      ...orders.filter(o=>[o.id,o.client,o.occasion].some(v=>v.toLowerCase().includes(q))).map(o=>['order',o.id,o.client+' · '+o.id]),
      ...templates.filter(t=>[t.name,t.category,t.style].some(v=>v.toLowerCase().includes(q))).map(t=>['template',t.id,t.name+' · '+t.format])
    ];
    results.innerHTML=rows.map(([type,id,label])=>'<button class="btn" data-kind="'+type+'" data-id="'+esc(id)+'">'+esc(label)+'</button>').join('')||'<p>No matching orders or templates.</p>';
    results.hidden=!q;
  });
  results.addEventListener('click',e=>{
    const b=e.target.closest('button'); if (!b) return;
    if (b.dataset.kind==='order') setView('order-detail',{orderId:b.dataset.id});
    else setView('studio',{templateId:b.dataset.id,studioTab:'composer',inputMode:'form'});
  });
  search.addEventListener('keydown',e=>{
    if (e.key==='Enter'&&!results.hidden) results.querySelector('button')?.click();
    if (e.key==='Escape') results.hidden=true;
  });
  document.addEventListener('pointerdown',e=>{if (!search.parentNode.contains(e.target)) results.hidden=true;});
  function setView(view, opts = {}) {
    if(customFormFor(view))customFormFor(view).start(orders.find(o=>o.id===opts.editCustomId&&o.customOrder&&(view==='custom-ar-order')===/\bAR\b/i.test(o.product))||null);
    if(view==='orders'){state.orderCustomDeliveredOnly=!!opts.customDelivered;if(opts.customDelivered){state.orderStatusFilter='All';state.orderQuery='';}}
    if(view==='studio'&&!opts.studioTab)opts.studioTab='published';
    if (view==='studio' && opts.studioTab==='composer') {
      actions.start(opts.editOrderId || null);
      state.activeTemplateId=opts.templateId || templates[0].id;
      const tpl=templates.find(t=>t.id===state.activeTemplateId)||templates[0];
      state.form=opts.fields?{...tpl.defaults,...opts.fields}:Object.fromEntries(Object.entries(tpl.defaults).map(([k,v])=>[k,k==='occasion'||k==='language'?v:k==='schedule'?'[]':'']));
      state.uploadedOcrFile=null; state.inputMode=opts.inputMode||'form';wizard.fresh();const saved=orders.find(o=>o.id===opts.editOrderId)?.personalisation;if(saved)Object.assign(state.wizard,saved);
    }
    results.hidden=true; search.value='';
    state.view = view;
    if (opts.orderId) state.selectedOrderId = opts.orderId;
    if (opts.studioTab) state.studioTab = opts.studioTab;
    if (opts.inputMode) state.inputMode = opts.inputMode;
    if (opts.templateId) {
      const tpl = templates.find((t) => t.id === opts.templateId);
      if (tpl) {
        state.activeTemplateId = tpl.id;
        if(view!=='studio'||opts.studioTab!=='composer')state.form = opts.fields ? {...tpl.defaults,...opts.fields}:{...tpl.defaults};
      }
    }
    closeMobileNav();
    const hash=view==='order-detail'?view+'/'+state.selectedOrderId:view==='studio'?view+'/'+state.studioTab:customFormFor(view)&&opts.editCustomId?view+'/'+opts.editCustomId:view;
    if (location.hash.slice(1)!==hash) history.pushState(null,'','#'+hash);
    render();
    window.scrollTo({top:0,behavior:'instant'}); StudioUI.enter(root);
  }

  function statusPill(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'live' || s === 'paid' || s === 'completed' || s === 'active') return `<span class="pill pos">${esc(status)}</span>`;
    if (s === 'delivered' || s === 'approved') return `<span class="pill accent">${esc(status)}</span>`;
    if (s === 'partial' || s === 'in review' || s === 'pending') return `<span class="pill warn">${esc(status)}</span>`;
    return `<span class="pill">${esc(status)}</span>`;
  }

  /* ---------- Views ---------- */
  function renderOverview() {
    const delivered=orders.filter(o=>o.deliveryStatus==='Delivered'||o.status==='Delivered').length,pending=orders.filter(o=>['Draft','In Review'].includes(o.status)).length;
    const activeInvites=orders.filter(o=>o.status==='Live').length;
    const icon=(name)=>{const paths={orders:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8M8 17h6"/>',calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18m9 2 1.1 2.4 2.6.3-2 1.8.6 2.6-2.3-1.4-2.3 1.4.6-2.6-2-1.8 2.6-.3z"/>',enquiries:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="8" cy="10" r=".8"/><circle cx="12" cy="10" r=".8"/><circle cx="16" cy="10" r=".8"/>',credits:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v5c0 4 16 4 16 0V5M4 10v5c0 4 16 4 16 0v-5M4 15v4c0 4 16 4 16 0v-4"/>',link:'<path d="M10 15l4-4M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m4 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 1) scale(.9)"/>',cube:'<path d="m12 2 10 6v10l-10 6-10-6V8zm0 12v10M2 8l10 6 10-6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 1-2.3h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7" cy="10" r=".9"/><circle cx="10" cy="7" r=".9"/><circle cx="15" cy="7" r=".9"/><circle cx="18" cy="10" r=".9"/>',qr:'<rect x="2" y="2" width="7" height="7"/><rect x="15" y="2" width="7" height="7"/><rect x="2" y="15" width="7" height="7"/><path d="M15 15h3v3h4v4h-7zM12 3v5M3 12h5M12 12h3M12 20v2"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'};return '<svg class="dash-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.orders)+'</svg>';};
    const metric=(name,label,value,caption,extra='')=>`<article class="dash-metric"><div class="dash-metric-icon">${icon(name)}</div><div class="dash-metric-body"><div class="dash-metric-label">${label}${extra}</div><strong class="dash-metric-number">${value}</strong><span class="dash-metric-caption">${caption}</span></div></article>`;
    const recent=orders.filter(o=>!o.demoCustom).slice().sort((a,b)=>Date.parse(b.created)-Date.parse(a.created)).slice(0,5);
    const custom=orders.filter(o=>isCustomOrder(o)&&(o.deliveryStatus==='Delivered'||o.status==='Delivered')).map(o=>({order:o,inv:publishedInvites.find(i=>i.orderId===o.id)})).filter(x=>x.inv);
    return `<div class="dashboard-reference"><section class="dash-welcome"><h1>Welcome back, ${esc(studio.owner.split(/\s+/)[0])}</h1><p>Here is an overview of what needs your attention today.</p></section><div class="dash-metrics">${metric('orders','Total Orders',orders.length,delivered+' delivered')}${metric('calendar','Active Invitations',activeInvites,pending+' pending approval')}${metric('enquiries','Enquiries',esc(studio.enquiriesCount),esc(studio.enquiriesWindow))}${metric('credits','Credits',esc(studio.credits),'Available credits','<button type="button" class="btn dash-top-up" data-action="credits">＋ Top Up</button>')}</div>
      <section class="dash-custom-banners" aria-label="Place a custom order"><article class="dash-custom-banner"><div class="dash-banner-label">${icon('link')}<h2>Custom Invitation Link</h2></div><button type="button" class="btn" id="dash-create-btn" data-action="custom-link-order">Place Link Order <span>→</span></button></article><article class="dash-custom-banner"><div class="dash-banner-label">${icon('cube')}<h2>Custom AR Experience</h2></div><button type="button" class="btn" id="dash-ar-order-btn" data-action="custom-ar-order">Place AR Order <span>→</span></button></article></section>
      <section class="dash-panel dash-recent"><header><h2>Recent Orders</h2><button type="button" class="dash-view-all" id="view-all-orders-btn">View all orders →</button></header><div class="dash-table-wrap"><table><thead><tr><th>Order ID</th><th>Client</th><th>Product</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>${recent.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.client)}</td><td>${esc(o.product)}${isCustomOrder(o)?'':' – '+esc(o.category)}</td><td>${o.quotePending?'Quote pending':inr(o.amount)}</td><td>${statusPill(o.status)}</td><td><button type="button" class="dash-view-all" data-open-order="${esc(o.id)}">View →</button></td></tr>`).join('')||'<tr><td colspan="6">No recent orders.</td></tr>'}</tbody></table></div></section>
      <section class="dash-panel dash-deliveries"><header><div class="dash-delivery-title"><span class="dash-metric-icon">${icon('orders')}</span><h2>Delivered Custom Orders</h2></div><button type="button" class="dash-view-all" id="view-delivered-custom">View all →</button></header><div class="dash-delivery-list">${custom.map(({order,inv})=>{const ar=/\bar\b/i.test(order.product),url=Invitation.link(inv,ar),label=new URL(url).host+'/guest.html#…';return `<article class="dash-delivered-row" data-invite="${esc(inv.id)}" data-qr-kind="${ar?'ar':'link'}"><div class="dash-client"><h3>${esc(order.client)}</h3><p>${esc(order.product)}${order.demoCustom?' <span class="dash-sample-label">· Demo sample</span>':''}</p></div><span class="dash-ready">Ready</span><div class="dash-copy-group"><a class="dash-copy-link" target="_blank" rel="noopener" href="${esc(url)}" title="${esc(url)}">${icon('link')}<span>${esc(label)}</span></a><button type="button" data-copy-text="${esc(url)}" class="dash-copy" aria-label="Copy invitation link">${icon('copy')}</button></div><button class="btn dash-delivery-action" type="button" data-action="card">${icon('download')} Download Card</button><button class="btn dash-delivery-action" type="button" data-action="style">${icon('palette')} Customize QR</button><button class="btn dash-delivery-action" type="button" data-action="qr">${icon('qr')} Download QR</button></article>`;}).join('')||'<p class="dash-empty">No delivered custom orders yet. Your completed custom invitations will appear here.</p>'}</div></section></div>`;
  }
  function isCustomOrder(o){return Boolean(o.customOrder||o.demoCustom||/\bcustom(?:ized)?\b/i.test(o.product||''));}

  function renderTemplates() {
    const occasions = ['All', 'Wedding', 'Nikah', 'Engagement', 'Birthday', 'Corporate', 'Baby Shower', 'Festive'];
    const communities = ['All', 'Hindu', 'Muslim', 'Sikh', 'Corporate', 'Modern'];
    const styles = ['All', 'Traditional', 'Minimal', 'Floral', 'Vibrant', 'Royal', 'Executive'];
    const langs = ['All', 'English', 'Hindi', 'Marathi', 'Punjabi', 'Gujarati', 'Urdu'];

    const filtered = templates.filter((t) => {
      const fmtMatch = state.tplFormatTab === 'All' || t.format === state.tplFormatTab;
      const catMatch = state.tplCategory === 'All' || t.category === state.tplCategory;
      const comMatch = state.tplCommunity === 'All' || t.community === state.tplCommunity;
      const styMatch = state.tplStyle === 'All' || t.style === state.tplStyle;
      const lngMatch = state.tplLang === 'All' || t.languages.includes(state.tplLang);
      const favMatch = !state.tplFavOnly || state.favorites.has(t.id);
      const q = state.tplQuery.toLowerCase();
      const qMatch = !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.style.toLowerCase().includes(q) || t.defaults.occasion.toLowerCase().includes(q);
      return fmtMatch && catMatch && comMatch && styMatch && lngMatch && favMatch && qMatch;
    });

    return `
      <div class="gallery-hero-title">
        <h1>Template Gallery</h1>
        <p class="sub">Choose a design and start creating your invitation.</p>
      </div>

      <div class="mobile-formats segmented" aria-label="Template format">${['Invitation Link','AR Link'].map(f=>'<button data-mobile-format="'+f+'" aria-pressed="'+(state.tplFormatTab===f)+'">'+f+'</button>').join('')}</div>
      <div class="gallery-search-row">
        <div class="gallery-search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="search" id="tpl-search" value="${esc(state.tplQuery)}" placeholder="Search templates..." aria-label="Search templates">
        </div>
      </div>

      <div class="gallery-filter-bar" role="group" aria-label="Template filters">
        <div class="filter-dd-pill">
          <div class="filter-dd-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <div class="filter-dd-text">
            <span class="filter-dd-label">Occasion</span>
            <select id="tpl-occ-select" class="filter-dd-select" aria-label="Filter by occasion">
              ${occasions.map((o) => `<option value="${esc(o)}" ${state.tplCategory === o ? 'selected' : ''}>${o === 'All' ? 'All Occasions' : esc(o)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="filter-dd-pill">
          <div class="filter-dd-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div class="filter-dd-text">
            <span class="filter-dd-label">Community</span>
            <select id="tpl-com-select" class="filter-dd-select" aria-label="Filter by community">
              ${communities.map((c) => `<option value="${esc(c)}" ${state.tplCommunity === c ? 'selected' : ''}>${c === 'All' ? 'All Communities' : esc(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="filter-dd-pill">
          <div class="filter-dd-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
          </div>
          <div class="filter-dd-text">
            <span class="filter-dd-label">Style</span>
            <select id="tpl-sty-select" class="filter-dd-select" aria-label="Filter by style">
              ${styles.map((s) => `<option value="${esc(s)}" ${state.tplStyle === s ? 'selected' : ''}>${s === 'All' ? 'All Styles' : esc(s)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="filter-dd-pill">
          <div class="filter-dd-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          </div>
          <div class="filter-dd-text">
            <span class="filter-dd-label">Language</span>
            <select id="tpl-lng-select" class="filter-dd-select" aria-label="Filter by language">
              ${langs.map((l) => `<option value="${esc(l)}" ${state.tplLang === l ? 'selected' : ''}>${l === 'All' ? 'All Languages' : esc(l)}</option>`).join('')}
            </select>
          </div>
        </div>

        <button type="button" id="tpl-fav-toggle" class="filter-reset-pill" aria-pressed="${state.tplFavOnly}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>
          <span>${state.tplFavOnly ? 'Saved Only' : 'Saved'}</span>
        </button>
      </div>

      <div class="gallery-count-heading">${filtered.length} ${filtered.length === 1 ? 'Template' : 'Templates'} Found</div>

      ${filtered.length === 0 ? `
        <div class="panel">
          <div class="empty">
            <div>
              <div style="margin-bottom:10px;">No templates match your current filters.</div>
              <button type="button" class="btn sm" id="tpl-clear-filters">Reset All Filters</button>
            </div>
          </div>
        </div>
      ` : `
        <div class="gallery-grid-4">
          ${filtered.map((t) => `
            <article class="template-card">
              ${renderGalleryCover(t, state.favorites.has(t.id))}
              <div class="template-body">
                <div class="template-top">
                  <div class="template-name">${esc(t.name)}</div>
                  <div class="template-price num">${inr(t.price)}</div>
                </div>
                <div class="gallery-tags">
                  <span class="gallery-tag">${esc(t.category)}</span>
                  <span class="gallery-tag">${esc(t.style)}</span>
                </div>
                <div class="gallery-actions-stack">
                  <button type="button" class="btn" data-preview-tpl="${esc(t.id)}">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                    <span>Preview</span>
                  </button>
                  <button type="button" class="btn primary" data-use-tpl="${esc(t.id)}">Use Template</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `}
    `;
  }

  function renderStudio(){
    if(state.studioTab==='composer')return wizard.render();
    const query=state.publishedQuery.trim().toLowerCase();
    let filtered=publishedInvites.filter(inv=>(state.publishedOccasion==='All'||inv.occasion===state.publishedOccasion)&&(!query||[inv.title,inv.orderId,inv.id,inv.occasion].some(x=>String(x||'').toLowerCase().includes(query))));
    if(state.publishedSort==='oldest')filtered=filtered.slice().reverse();
    if(state.publishedSort==='name')filtered=filtered.slice().sort((a,b)=>a.title.localeCompare(b.title));
    if(state.publishedSort==='event-date')filtered=filtered.slice().sort((a,b)=>String(Invitation.fieldsFor(a).date).localeCompare(String(Invitation.fieldsFor(b).date)));
    const icon=(p)=>' <svg class="pub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
    const calendar=icon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>'),pin=icon('<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),doc=icon('<path d="M6 3h9l5 5v13H6zM15 3v6h5M9 12h8M9 16h8"/>'),download=icon('<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'),linkIcon=icon('<path d="m9 15 6-6M8 17l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 7l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.9)"/>');
    return `<div class="published-page"><div class="pub-heading"><h1>Invitation Studio</h1><p>Manage, share and download your published invitations.</p></div><div class="pub-overview"><div class="wiz-card pub-count"><div class="pub-count-icon">${icon('<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>')}</div><div><strong>Total Invitations</strong><b>${publishedInvites.length}</b></div></div><button type="button" id="pub-new-btn" class="btn primary">＋ Create New Invitation</button></div><div class="pub-filters"><label class="pub-search">${icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')}<input type="search" id="pub-search" value="${esc(state.publishedQuery)}" placeholder="Search by couple name, order ID…" aria-label="Search invitations"></label><select id="pub-occasion" class="select-ctrl" aria-label="Filter by occasion">${['All',...new Set(publishedInvites.map(inv=>inv.occasion))].map(o=>`<option value="${esc(o)}" ${state.publishedOccasion===o?'selected':''}>${o==='All'?'All Occasions':esc(o)}</option>`).join('')}</select><select id="pub-sort" class="select-ctrl" aria-label="Sort invitations">${[['latest','Sort: Latest'],['oldest','Sort: Oldest'],['event-date','Sort: Event Date'],['name','Sort: Name A–Z']].map(([key,label])=>`<option value="${key}" ${state.publishedSort===key?'selected':''}>${label}</option>`).join('')}</select></div><div class="pub-list">${filtered.map(inv=>{const href=Invitation.link(inv),fields=Invitation.fieldsFor(inv),order=orders.find(o=>o.id===inv.orderId),venue=inv.fields?.venue||order?.venue||fields.venue||'Venue not recorded',slug=String(inv.title||'invitation').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),display=new URL(href).host+'/guest.html#…';return `<article class="wiz-card pub-row" data-invite="${esc(inv.id)}"><div class="pub-identity">${renderMiniThumb(inv.templateId,inv.title)}<div><h2>${esc(inv.title)}</h2><div class="pub-meta"><span>${calendar} ${esc(inv.dateLabel)}</span><span>${pin} ${esc(venue)}</span><span>${doc} Order ID: ${esc(inv.orderId)}</span></div></div></div><div class="pub-link"><strong>Invitation Link</strong><div class="pub-link-box">${linkIcon}<a class="copy-link-text" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(href)}">${esc(display)}</a><button class="btn sm pub-copy" type="button" data-copy-text="${esc(href)}" aria-label="Copy invitation link">▣</button></div></div><div class="pub-qr">${StudioUI.qrSvg(href,StudioUI.qrStyleFor(inv))}</div><button type="button" class="btn pub-customize" data-action="style">✧ Customize QR</button><div class="pub-downloads"><button type="button" class="btn primary" data-action="qr">${download} Download QR</button><button type="button" class="btn" data-action="card">${download} Download Card</button></div><details class="pub-more"><summary aria-label="More invitation actions">⋮</summary><div><a href="${esc(href)}" target="_blank" rel="noopener">Open invitation</a><button type="button" data-edit-published="${esc(inv.id)}">Edit invitation</button><button type="button" data-copy-text="${esc(href)}">Copy link</button></div></details></article>`;}).join('')||'<div class="wiz-card pub-empty">No published invitations match these filters.</div>'}</div></div>`;
  }

  function renderArStudio() {
    const activeAr = publishedInvites.filter((p) => p.arStatus === 'Active').length;
    const filtered = publishedInvites.filter((inv) => {
      if (!inv.arStatus) return false;
      const occMatch = state.arOccasion === 'All' || inv.occasion === state.arOccasion;
      const stMatch = state.arStatus === 'All' || inv.arStatus === state.arStatus;
      const q = state.arQuery.toLowerCase();
      const qMatch = !q || inv.title.toLowerCase().includes(q) || inv.orderId.toLowerCase().includes(q);
      return occMatch && stMatch && qMatch;
    });

    return `
      <div class="title-row">
        <div>
          <h1>AR Studio</h1>
          <p class="sub">Create, preview, and share AR invitation experiences · ${activeAr} active experiences</p>
        </div>
        <div class="title-actions">
          <button type="button" class="btn primary" id="ar-create-btn">+ Create New AR Experience</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-controls" style="flex:1;">
          <div class="search-box" style="max-width:340px;width:100%;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="search" id="ar-search" value="${esc(state.arQuery)}" placeholder="Search by couple name, order ID, or AR title..." aria-label="Search AR experiences">
          </div>
          <select id="ar-occasion" class="select-ctrl" aria-label="Filter by occasion">
            ${['All', ...new Set(publishedInvites.map(inv=>inv.occasion))].map((o) => `
              <option value="${esc(o)}" ${state.arOccasion === o ? 'selected' : ''}>${o === 'All' ? 'All Occasions' : o}</option>
            `).join('')}
          </select>
          <select id="ar-status" class="select-ctrl" aria-label="Filter by AR status">
            <option value="All" ${state.arStatus === 'All' ? 'selected' : ''}>AR Status: All</option>
            <option value="Active" ${state.arStatus === 'Active' ? 'selected' : ''}>Active Only</option>
            <option value="Draft" ${state.arStatus === 'Draft' ? 'selected' : ''}>Drafts Only</option>
          </select>
        </div>
      </div>

      <div class="studio-list">
        ${!filtered.length ? '<p class="panel">No AR experiences match these filters.</p>' : ''}
        ${filtered.map((inv) => `
          <article class="studio-row-card" data-invite="${esc(inv.id)}">
            <div class="studio-row-identity">
              ${renderMiniThumb(inv.templateId, inv.title)}
              <div>
                <div class="studio-row-title">
                  <span>${esc(inv.title)}</span>
                  ${inv.arStatus === 'Active' ? '<span class="pill pos">LIVE AR</span>' : '<span class="pill">Draft</span>'}
                </div>
                <div class="studio-row-meta">
                  <span>${esc(inv.dateLabel)} · ${esc(inv.phone)}</span>
                  <span class="num">Order ID: #${esc(inv.orderId)}</span>
                </div>
              </div>
            </div>

            <div>
              <div class="link-box-label">AR Experience Link</div>
              <div class="copy-link-group">
                <a class="copy-link-text" target="_blank" rel="noopener" href="${esc(Invitation.link(inv,true))}">Open experience &nearr;</a>
                <button type="button" class="btn sm" data-copy-text="${esc(Invitation.link(inv,true))}">Copy</button>
              </div>
            </div>

            <div class="qr-box">
              ${StudioUI.qrSvg(Invitation.link(inv,true),StudioUI.qrStyleFor(inv,true))}
              <span class="qr-caption">Scan AR</span>
            </div>

            <div class="studio-row-actions">
              <button type="button" class="btn" data-action="style">Customize AR QR</button>
              <div class="studio-btn-col">
                <button type="button" class="btn primary sm" data-action="qr">Download AR QR</button>
                <button type="button" class="btn sm" data-action="card">Download AR Card</button>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function renderOrders() {
    const statuses = ['All', 'Live', 'Delivered', 'Draft', 'Custom Orders'];
    const matchesOrderFilter = (o, filter) => filter === 'All' || (filter === 'Custom Orders' ? isCustomOrder(o) : o.status === filter);
    const filtered = orders
      .filter((o) => {
      if(state.orderCustomDeliveredOnly&&(!isCustomOrder(o)||!(o.deliveryStatus==="Delivered"||o.status==="Delivered")))return false;
        const stMatch = matchesOrderFilter(o, state.orderStatusFilter);
        const q = state.orderQuery.toLowerCase();
        const qMatch = !q || o.id.toLowerCase().includes(q) || o.client.toLowerCase().includes(q) || o.templateName.toLowerCase().includes(q);
        return stMatch && qMatch;
      })
      .sort((a, b) => (state.orderSort === 'amount' ? b.amount - a.amount : Date.parse(b.created)-Date.parse(a.created)));

    return `
      <div class="title-row">
        <div>
          <h1>${state.orderCustomDeliveredOnly?"Delivered Custom Orders":"My Orders"}</h1>
          <p class="sub">Manage client orders, tracking, status updates, and studio earnings (${orders.length} total)</p>
        </div>
        <div class="title-actions">
          <button type="button" class="btn" data-action="csv">Export CSV</button>
          ${state.orderCustomDeliveredOnly?`<button type="button" class="btn" id="clear-delivered-custom">Show all orders</button>`:""}<button type="button" class="btn primary" id="orders-new-btn">+ New Order</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="Order status filter">
          ${statuses.map((st) => {
            const c = orders.filter(o => matchesOrderFilter(o, st)).length;
            return `<button type="button" class="filter-pill" data-order-status="${esc(st)}" aria-pressed="${state.orderStatusFilter === st}">${esc(st)} (${c})</button>`;
          }).join('')}
        </div>
        <div class="toolbar-controls">
          <div class="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="search" id="orders-search" value="${esc(state.orderQuery)}" placeholder="Search Order ID, client, or template..." aria-label="Search orders">
          </div>
          <select id="orders-sort" class="select-ctrl" aria-label="Sort orders">
            <option value="newest" ${state.orderSort === 'newest' ? 'selected' : ''}>Sort: Newest</option>
            <option value="amount" ${state.orderSort === 'amount' ? 'selected' : ''}>Sort: Highest Amount</option>
          </select>
        </div>
      </div>

      <section class="panel" style="padding:0;">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Client</th>
                <th>Product</th>
                <th>Template</th>
                <th class="n">Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th class="n">Action</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr><td colspan="8"><div class="empty" style="margin:16px;">No orders match your current filter.</div></td></tr>
              ` : filtered.map((o) => `
                <tr>
                  <td class="num"><strong>${esc(o.id)}</strong></td>
                  <td>
                    <strong>${esc(o.client)}</strong>
                    <span class="cell-sub">${esc(o.occasion)}</span>
                  </td>
                  <td>${esc(o.product)}</td>
                  <td>${esc(o.templateName)}</td>
                  <td class="n num">${o.quotePending?"Quote pending":inr(o.amount)}</td>
                  <td>${statusPill(o.payment)}</td>
                  <td>${statusPill(o.status)}</td>
                  <td class="n">
                    <button type="button" class="btn sm" data-open-order="${esc(o.id)}">View</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function customBriefPanel(o){
    if(!o.customBrief)return '';const b=o.customBrief,ar=b.kind==='ar'||/\bAR\b/i.test(o.product),entries=Object.entries(b.events||{}).filter(([id,e])=>id==='main'||e.date||e.time||e.venue||e.address||e.note);
    const refs=Object.entries(b.mediaSummary||{}).flatMap(([kind,files])=>files.map((f,i)=>({kind,i,...f})));
    return `<section class="panel custom-brief-review"><div class="panel-head"><div><h2>${ar?'Custom AR Request':'Custom Invitation Request'}</h2><p class="panel-sub">Requirements saved for quotation and design review.</p></div><button type="button" class="btn" id="edit-custom-brief">Edit Order Brief</button></div><div class="detail-kv-grid"><div><div class="kv-item-label">${ar?'AR Experience Type':'Invitation Style'}</div><div class="kv-item-val">${esc(b.style)}</div></div><div><div class="kv-item-label">Community / Tradition</div><div class="kv-item-val">${esc(b.community)}</div></div><div><div class="kv-item-label">Language</div><div class="kv-item-val">${esc(b.language)}</div></div><div><div class="kv-item-label">Music Preference</div><div class="kv-item-val">${esc(b.musicPreference||'Not specified')}</div></div></div>${b.design?`<p class="co-brief-note"><strong>${ar?'AR experience brief':'Design brief'}</strong><br>${esc(b.design)}</p>`:''}
    <div class="co-brief-events"><h3>Ceremony Details</h3>${entries.map(([id,e])=>`<article><strong>${esc(e.title||id)}</strong><span>${esc([e.date,e.time,e.venue,e.address].filter(Boolean).join(' · '))}</span>${e.map?`<a href="${esc(e.map)}" target="_blank" rel="noopener noreferrer">Open map</a>`:''}${e.note?`<p>${esc(e.note)}</p>`:''}</article>`).join('')}</div>
    <div class="co-brief-refs"><h3>References &amp; Add-ons</h3>${refs.map(f=>`<button type="button" class="btn sm" data-brief-download="${esc(f.kind)}:${f.i}">↓ ${esc(f.name)}</button>`).join('')}${(b.videoLinks||[]).map(u=>`<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open reference video ↗</a>`).join('')}${!refs.length&&!b.videoLinks?.length?'<p class="panel-sub">No reference files attached.</p>':''}<p>Requested: ${esc([b.addons?.voice?'AI Voice-over':'',b.addons?.guestName?'Guest Name URL':'',b.addons?.domain?'Custom Domain':''].filter(Boolean).join(', ')||'No add-ons')}</p>${b.notes?`<p class="co-brief-note"><strong>Additional notes</strong><br>${esc(b.notes)}</p>`:''}</div></section>`;
  }
  function renderOrderDetail() {
    const o = orders.find((x) => x.id === state.selectedOrderId) || orders[0];
    const earnings = o.amount - o.platformCharge;

    return `
      <button type="button" class="back-link" id="back-to-orders-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Back to Orders
      </button>

      <div class="title-row">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h1 class="num">${esc(o.id)}</h1>
            ${statusPill(o.status)}
          </div>
          <p class="sub">Created ${esc(o.created)} · Last updated ${esc(o.updated)}</p>
        </div>
        <div class="title-actions">
          <button type="button" class="btn" id="detail-continue-btn">Continue Editing</button>
          ${o.customOrder&&publishedInvites.some(i=>i.orderId===o.id)&&o.deliveryStatus!=="Delivered"?`<button type="button" class="btn primary" data-action="mark-delivered">Mark as Delivered</button>`:""}
          <button type="button" class="btn" data-action="approval">Send for Approval</button>
          <button type="button" class="btn primary" data-action="review" ${o.status==='In Review'?'disabled':''}>${o.status==='In Review'?'In Review':'Mark as In Review'}</button>
        </div>
      </div>

      ${customBriefPanel(o)}
      <div class="grid-main-stack">
        <div class="grid-detail-top">
          <section class="panel">
            <div class="panel-head">
              <h2>Selected Template &amp; Media</h2>
              <button type="button" class="btn sm" id="detail-preview-btn">Preview Template</button>
            </div>
            <div class="studio-row-identity">
              ${renderMiniThumb(o.templateId, o.templateName)}
              <div>
                <div style="font-size:17px;font-weight:600;">${esc(o.templateName)} · ${esc(o.product)}</div>
                <div class="media-chips">
                  <span class="media-chip">Photos (${o.photosCount})</span>
                  <span class="media-chip">Video (${o.videoCount})</span>
                  <span class="media-chip">Music: ${esc(o.music)}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <h2>Order Summary</h2>
            </div>
            <div class="summary-rows">
              <div class="summary-row"><span class="panel-sub">Product</span><strong>${esc(o.product)}</strong></div>
              <div class="summary-row"><span class="panel-sub">Language</span><strong>${esc(o.language)}</strong></div>
              <div class="summary-row"><span class="panel-sub">Package</span><strong>${esc(o.packageTier)}</strong></div>
            </div>
          </section>
        </div>

        <div class="grid-detail-bottom">
          <section class="panel">
            <div class="panel-head">
              <h2>Event Details</h2>
            </div>
            <div class="detail-kv-grid">
              <div><div class="kv-item-label">Client</div><div class="kv-item-val">${esc(o.client)}</div></div>
              <div><div class="kv-item-label">Phone</div><div class="kv-item-val num">${esc(o.phone)}</div></div>
              <div><div class="kv-item-label">Email</div><div class="kv-item-val">${esc(o.email)}</div></div>
              <div><div class="kv-item-label">Event / Occasion</div><div class="kv-item-val">${esc(o.occasion)}</div></div>
              <div><div class="kv-item-label">Product</div><div class="kv-item-val">${esc(o.product)}</div></div>
              <div><div class="kv-item-label">Language</div><div class="kv-item-val">${esc(o.language)}</div></div>
              <div><div class="kv-item-label">Date</div><div class="kv-item-val num">${esc(formatDate(o.date))}</div></div>
              <div><div class="kv-item-label">Venue</div><div class="kv-item-val">${esc(o.venue)}</div></div>
            </div>
          </section>

          <div class="grid-main-stack">
            <section class="panel">
              <div class="panel-head">
                <h2>Payment Details</h2>
                ${statusPill(o.payment)}
              </div>
              <div class="summary-rows">
                <div class="summary-row"><span class="panel-sub">Order Amount</span><span class="num">${o.quotePending?"Quote pending":inr(o.amount)}</span></div>
                <div class="summary-row"><span class="panel-sub">Platform Charge</span><span class="num">−${inr(o.platformCharge)}</span></div>
              </div>
              <div class="earnings-highlight">
                <span>Your Earnings</span>
                <span class="num">${o.quotePending?"Quote pending":inr(earnings)}</span>
              </div>
            </section>

            <section class="panel">
              <div class="panel-head">
                <h2>Delivery &amp; Quick Actions</h2>
              </div>
              <div class="summary-rows">
                <div>
                  <div class="link-box-label">Invitation Link</div>
                  <div class="copy-link-group">
                    <a class="copy-link-text" target="_blank" rel="noopener" href="${esc(Invitation.link(o))}">Open invitation &nearr;</a>
                    <button type="button" class="btn sm" data-copy-text="${esc(Invitation.link(o))}">Copy</button>
                  </div>
                </div>
                <div class="summary-row" style="padding-top:6px;">
                  <span class="panel-sub">QR Code</span>
                  <strong class="num">${esc(o.qrCode)}</strong>
                </div>
                <div class="summary-row">
                  <span class="panel-sub">Delivery Status</span>
                  ${statusPill(o.deliveryStatus)}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function renderEvents() {
    return `
      <div class="title-row">
        <div>
          <h1>Event Management</h1>
          <p class="sub">Client event dates and venues, in chronological order</p>
        </div>
      </div>
      <section class="panel" style="padding:0;">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Event Date</th>
                <th>Client &amp; Occasion</th>
                <th>Venue</th>
                <th>Status</th>
                <th class="n">Action</th>
              </tr>
            </thead>
            <tbody>
              ${[...orders].sort((a,b)=>a.date.localeCompare(b.date)).map((o) => `
                <tr>
                  <td class="num">${esc(formatDate(o.date))}</td>
                  <td><strong>${esc(o.client)}</strong><span class="cell-sub">${esc(o.occasion)}</span></td>
                  <td>${esc(o.venue)}</td>
                  <td>${statusPill(o.status)}</td>
                  <td class="n"><button type="button" class="card-link" data-open-order="${esc(o.id)}">Order ${esc(o.id)}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderProfile() {
    const p = studio;
    const ic = (name) => {
      const paths = {upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',lock:'<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/>',crown:'<path d="M3 7l5 4 4-7 4 7 5-4-2 14H5L3 7z"/>',tag:'<path d="m3 12 9-9h8v8l-9 10z"/><circle cx="16" cy="7" r="1"/>',credits:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v6c0 4 16 4 16 0v-6"/>'};
      return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
    };
    const color = /^#[0-9a-f]{6}$/i.test(p.brandColor||'')?p.brandColor:'#C6A66B';
    const initials = p.business.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase() || 'V';
    const name = p.contactPerson ?? p.owner;
    const email = p.contactEmail ?? 'studio@mehradigital.example';
    const address = p.businessAddress ?? (p.city+', Maharashtra, India');
    const checked = v=>v?'checked':'';
    const star='<span class="bp-required" aria-hidden="true">*</span>';
    const toggle=(id,title,desc,on)=>`<label class="bp-toggle-row" for="${id}"><span><strong>${title}</strong><small>${desc}</small></span><input type="checkbox" class="wiz-switch bp-switch" id="${id}" ${checked(on)}></label>`;
    const field=(id,label,value,opts='')=>`<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" value="${esc(value)}" ${opts}></div>`;
    const plan=p.plan||'Standard';
    const safeLogo=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(p.logoData||'')?p.logoData:'';
    return `
      <div class="title-row bp-title"><h1>Business Profile</h1></div>
      <div class="bp-layout">
        <section class="panel bp-card bp-brand">
          <h2>Your brand</h2>
          <form id="bp-brand-form">
            <div class="bp-logo-line">
              <div id="bp-logo" class="bp-logo" style="color:${color}">${safeLogo?`<img alt="Brand logo" src="${esc(safeLogo)}">`:`<span>${esc(initials)}</span>`}</div>
              <div class="bp-logo-controls"><label class="btn bp-upload" for="bp-logo-file">${ic('upload')} Upload Logo</label><input type="file" id="bp-logo-file" accept="image/jpeg,image/png,image/svg+xml,.jpg,.jpeg,.png,.svg" class="bp-file"><small>JPG, PNG or SVG (max 2 MB)</small><button type="button" id="bp-logo-remove" class="bp-text-btn" ${safeLogo?'':'hidden'}>Remove</button><span id="bp-logo-status" role="status"></span></div>
            </div>
            <div class="bp-fields form-grid">
              <div class="field full"><label for="p-biz">Business name ${star}</label><input class="input" id="p-biz" required maxlength="100" value="${esc(p.business)}"></div>
              <div class="field"><label for="p-color">Brand colour ${star}</label><div class="bp-colour-input"><input id="p-color-picker" type="color" value="${color}" aria-label="Pick brand colour"><input id="p-color" required pattern="#[0-9A-Fa-f]{6}" maxlength="7" value="${color.toUpperCase()}" aria-label="Brand colour hex code"></div></div>
              ${field('p-phone','WhatsApp number '+star,p.whatsappNumber,'type="tel" required maxlength="25" autocomplete="tel"')}
              ${field('p-email','Contact email '+star,email,'type="email" required maxlength="150"')}
              <div class="field"><label for="p-website">Website</label><div class="bp-website"><input id="p-website" class="input" type="url" maxlength="180" value="${esc(p.website||'')}" placeholder="https://yourstudio.in" ${p.websiteRegistered?'readonly':''}>${p.websiteRegistered?ic('lock'):''}</div><small>${p.websiteRegistered?'Domain cannot be changed once registered.':'Optional studio website. Domain registration is not connected.'}</small></div>
              ${field('p-owner','Contact person (optional)',name,'maxlength="100"')}
              <div class="field"><label for="p-language">Preferred language</label><select class="input" id="p-language">${['English','Marathi','Hindi','Gujarati','Tamil','Telugu','Kannada','Bengali','Punjabi','Urdu','Other'].map(l=>`<option ${(p.preferredLanguage||'English')===l?'selected':''}>${l}</option>`).join('')}</select></div>
              <div class="field full"><label for="p-address">Business address ${star}</label><textarea id="p-address" class="input" required maxlength="350" rows="2">${esc(address)}</textarea></div>
            </div>
            <div class="bp-brand-toggles">
              ${toggle('p-white-label','White-label invitations','Save your business branding preference for client-facing invitations.',p.whiteLabel??true)}
              ${toggle('p-co-brand','Co-branded footer','Show “Powered by VivahaAR” in a subtle footer.',p.coBrandedFooter??false)}
              ${toggle('p-subdomain','Custom subdomain','Save your preference for a branded invitation address.',p.customSubdomain??false)}
              <small class="bp-muted">Preferred hostname: ${esc(p.customDomain||'Not set')} <span class="bp-inline-lock">${ic('lock')}</span>. Custom hosting requires a connected service.</small>
            </div>
            <details class="bp-extra"><summary>Additional business details</summary><div class="form-grid">${field('p-gst','GSTIN (optional)',p.gstin||'','maxlength="15"')}${field('p-city','Primary city',p.city||'','maxlength="80"')}</div></details>
            <button type="submit" class="btn navy bp-save" id="bp-save-brand">Save Branding</button>
            <small class="bp-local-note">Settings are saved on this browser. Guest logo hosting and custom domains are not connected.</small>
          </form>
        </section>
        <div class="bp-right">
          <section class="panel bp-card bp-subscription">
            <h2>Subscription</h2><div class="bp-plan-label">Current plan</div>
            <div class="bp-plan-heading">${ic('crown')}<strong>${esc(plan)} plan</strong><span class="bp-active">Active</span></div>
            <div class="bp-plan-stat">${ic('tag')}<span>Template discount</span><b>${plan==='Pro'?'70%':'—'}</b></div>
            <div class="bp-plan-stat">${ic('credits')}<span>Credits</span><b>${esc(p.credits)}</b></div>
            <div class="bp-plan-actions"><button class="btn navy" type="button" data-action="plan">Manage plan</button><button class="btn" type="button" id="bp-view-plans">View plans</button></div>
            <small class="bp-local-note">Demo plan and illustrative discount; no subscription is charged.</small>
          </section>
          <section class="panel bp-card bp-security">
            <h2>Account security</h2><div class="bp-security-row">${ic('lock')}<div><strong>Password</strong><small>Update your account password.</small></div><button type="button" id="bp-password" class="btn">Change password</button></div>
          </section>
          <section class="panel bp-card bp-notification">
            <h2>Notification preferences</h2>
            <form id="bp-notify-form">
              ${toggle('p-email-notify','Email notifications','Receive enquiry notifications on email.',p.emailNotifications??true)}
              ${field('p-notify-email','Email address '+star,p.notificationEmail??email,'type="email" maxlength="150"')}
              <div class="bp-notification-rule"></div>
              ${toggle('p-wa-notify','WhatsApp updates','Receive enquiry notifications on WhatsApp.',p.whatsappNotifications??true)}
              ${field('p-notify-phone','WhatsApp number '+star,p.notificationPhone??p.whatsappNumber,'type="tel" maxlength="25"')}
              <button type="submit" class="btn navy bp-save">Save preferences</button>
              <small class="bp-local-note">Preferences are saved locally; sending notifications requires a backend connection.</small>
            </form>
          </section>
        </div>
      </div>
    `;
  }

  function bindProfile() {
    const el=id=>document.getElementById(id), brand=el('bp-brand-form'), notify=el('bp-notify-form');
    let logo=studio.logoData||'', logoBusy=false, uploadId=0;
    const validPhone=(value)=>/^\+?[0-9 ()-]{7,25}$/.test(value)&&value.replace(/\D/g,'').length>=8&&value.replace(/\D/g,'').length<=15;
    const validatePhone=input=>{input.setCustomValidity(input.value.trim()&&!validPhone(input.value.trim())?'Enter a valid WhatsApp number.':'');};
    const save=(changes,message)=>{const previous={...studio};Object.assign(studio,changes);try{actions.persist();}catch(err){for(const k of Object.keys(changes)){if(k in previous)studio[k]=previous[k];else delete studio[k];}showToast(err.message);return false;}render();showToast(message);return true;};
    const initials=()=>el('p-biz').value.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'V';
    const logoPreview=()=>{const box=el('bp-logo');if(!box)return;box.replaceChildren();if(logo){const img=document.createElement('img');img.src=logo;img.alt='Brand logo';box.append(img);}else{const span=document.createElement('span');span.textContent=initials();box.append(span);}el('bp-logo-remove').hidden=!logo;};
    el('p-biz').addEventListener('input',()=>{if(!logo)logoPreview();});
    const setColor=value=>{el('p-color-picker').value=value;el('bp-logo').style.color=value;};
    el('p-color-picker').oninput=e=>{el('p-color').value=e.target.value.toUpperCase();setColor(e.target.value);};
    el('p-color').oninput=e=>{if(/^#[0-9A-Fa-f]{6}$/.test(e.target.value))setColor(e.target.value);};
    el('bp-logo-remove').onclick=()=>{uploadId++;logoBusy=false;logo='';el('bp-logo-file').value='';el('bp-logo-status').textContent='Logo removed. Save to apply.';logoPreview();el('bp-save-brand').disabled=false;};
    el('bp-logo-file').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      const seq=++uploadId;
      if(file.size>2*1024*1024||!['image/jpeg','image/png','image/svg+xml'].includes(file.type)){el('bp-logo-status').textContent='Choose a JPG, PNG or SVG under 2 MB.';e.target.value='';logoBusy=false;el('bp-save-brand').disabled=false;return;}
      logoBusy=true;el('bp-save-brand').disabled=true;el('bp-logo-status').textContent='Preparing logo…';const url=URL.createObjectURL(file);
      try{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('Invalid image');
        const scale=Math.min(1,320/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        if(seq!==uploadId||!brand.isConnected)return;logo=canvas.toDataURL('image/png');logoPreview();el('bp-logo-status').textContent='Ready to save.';
      }catch{if(seq===uploadId&&brand.isConnected)el('bp-logo-status').textContent='Unable to read this image. Choose another.';}
      finally{URL.revokeObjectURL(url);if(seq===uploadId&&brand.isConnected){logoBusy=false;el('bp-save-brand').disabled=false;}}
    };
    for(const id of ['p-phone','p-notify-phone'])el(id).oninput=()=>validatePhone(el(id));
    brand.onsubmit=e=>{e.preventDefault();if(logoBusy)return;validatePhone(el('p-phone'));if(!brand.reportValidity())return;
      const v=id=>el(id).value.trim(), person=v('p-owner');const changes={business:v('p-biz'),contactPerson:person,owner:person||studio.owner,whatsappNumber:v('p-phone'),contactEmail:v('p-email'),website:v('p-website'),preferredLanguage:v('p-language'),businessAddress:v('p-address'),brandColor:v('p-color').toUpperCase(),logoData:logo,whiteLabel:el('p-white-label').checked,coBrandedFooter:el('p-co-brand').checked,customSubdomain:el('p-subdomain').checked,gstin:v('p-gst'),city:v('p-city')};
      for(const id of ['p-biz','p-address'])if(!v(id)){el(id).focus();return showToast('Complete the required fields.');}
      save(changes,'Branding saved.');
    };
    const syncNotify=()=>{for(const [toggle,input] of [['p-email-notify','p-notify-email'],['p-wa-notify','p-notify-phone']]){el(input).required=el(toggle).checked;el(input).disabled=!el(toggle).checked;if(el(input).disabled)el(input).setCustomValidity('');}};
    el('p-email-notify').onchange=syncNotify;el('p-wa-notify').onchange=syncNotify;syncNotify();
    notify.onsubmit=e=>{e.preventDefault();if(el('p-wa-notify').checked)validatePhone(el('p-notify-phone'));if(!notify.reportValidity())return;save({emailNotifications:el('p-email-notify').checked,whatsappNotifications:el('p-wa-notify').checked,notificationEmail:el('p-notify-email').value.trim(),notificationPhone:el('p-notify-phone').value.trim()},'Notification preferences saved.');};
    el('bp-view-plans').onclick=()=>dialog('Compare workspace plans','<div class="bp-plan-compare"><article><h3>Standard</h3><p>Invitation creation, QR customization and local workspace tools.</p></article><article><h3>Pro</h3><p>Illustrative 70% template discount and premium plan preview.</p></article></div><p class="panel-sub">This is a demo plan comparison. Live billing and discounts are not connected.</p><button type="button" class="btn navy" data-action="plan">Manage demo plan</button>');
    el('bp-password').onclick=()=>dialog('Account security','<p>This portal is a local demonstration without a sign-in or password account. Password changes will become available when account authentication is connected.</p><p class="panel-sub">No password is collected or stored by this demo.</p>');
  }

  function bindDynamicEvents() {
    // Nav items & subitems
    document.querySelectorAll('[data-view]').forEach((btn) => {
      const target = btn.getAttribute('data-view');
      const current = state.view === 'order-detail' ? 'orders' : customFormFor(state.view)?'overview':state.view==='studio'&&state.studioTab==='composer'?'templates':state.view;
      btn.setAttribute('aria-current', target === current ? 'page' : 'false');
    });

    // Open order detail
    root.querySelectorAll('[data-open-order]').forEach((el) => {
      el.addEventListener('click', () => setView('order-detail', { orderId: el.getAttribute('data-open-order') }));
    });

    if(customFormFor(state.view))customFormFor(state.view).bind();
    if(state.view==='profile')bindProfile();
    if(state.view==='overview'){
      document.getElementById('view-all-orders-btn').onclick=()=>setView('orders');
      for(const [id,route] of [['dash-create-btn','custom-link-order'],['dash-ar-order-btn','custom-ar-order']]){const banner=document.getElementById(id)?.closest('.dash-custom-banner');if(banner){banner.style.cursor='pointer';banner.onclick=e=>{if(!e.target.closest('button'))setView(route);};}}
      document.getElementById('view-delivered-custom').onclick=()=>setView('orders',{customDelivered:true});
    }

    if (state.view === 'templates') {
      root.querySelectorAll('[data-mobile-format]').forEach(b=>b.onclick=()=>{state.tplFormatTab=b.dataset.mobileFormat;render();});
      document.getElementById('tpl-occ-select').addEventListener('change', (e) => { state.tplCategory = e.target.value; render(); });
      document.getElementById('tpl-com-select').addEventListener('change', (e) => { state.tplCommunity = e.target.value; render(); });
      document.getElementById('tpl-sty-select').addEventListener('change', (e) => { state.tplStyle = e.target.value; render(); });
      document.getElementById('tpl-lng-select').addEventListener('change', (e) => { state.tplLang = e.target.value; render(); });
      document.getElementById('tpl-fav-toggle').addEventListener('click', () => { state.tplFavOnly = !state.tplFavOnly; render(); });

      const clearBtn = document.getElementById('tpl-clear-filters');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.tplCategory = 'All';
          state.tplCommunity = 'All';
          state.tplStyle = 'All';
          state.tplLang = 'All';
          state.tplFavOnly = false;
          state.tplQuery = '';
          render();
        });
      }

      const tplSearch = document.getElementById('tpl-search');
      tplSearch.addEventListener('input', (e) => {
        state.tplQuery = e.target.value;
        render();
        const el = document.getElementById('tpl-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });

      root.querySelectorAll('[data-fav-tpl]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = b.getAttribute('data-fav-tpl');
          if (state.favorites.has(id)) state.favorites.delete(id);
          else state.favorites.add(id);
          actions.persist();
          render();
        });
      });

      root.querySelectorAll('[data-preview-tpl]').forEach((b) => {
        b.addEventListener('click', () => {
          const tpl = templates.find((t) => t.id === b.getAttribute('data-preview-tpl'));
          if (tpl) openPreviewModal(tpl.name + ' — ' + tpl.category, tpl.id, tpl.defaults);
        });
      });
      root.querySelectorAll('[data-use-tpl]').forEach((b) => {
        b.addEventListener('click', () => setView('studio', { studioTab: 'composer', inputMode: 'form', templateId: b.getAttribute('data-use-tpl') }));
      });
    }

    if(state.view==='studio'){
      if(state.studioTab==='composer')wizard.bind();
      else{
        document.getElementById('pub-new-btn').onclick=()=>setView('templates');
        document.getElementById('pub-occasion').onchange=e=>{state.publishedOccasion=e.target.value;render();};
        document.getElementById('pub-sort').onchange=e=>{state.publishedSort=e.target.value;render();};
        document.getElementById('pub-search').oninput=e=>{state.publishedQuery=e.target.value;render();const el=document.getElementById('pub-search');el?.focus();el?.setSelectionRange(el.value.length,el.value.length);};
        root.querySelectorAll('[data-edit-published]').forEach(el=>el.onclick=()=>{const inv=publishedInvites.find(i=>i.id===el.dataset.editPublished);if(inv)setView('studio',{studioTab:'composer',inputMode:'form',templateId:inv.templateId,editOrderId:inv.orderId,fields:Invitation.fieldsFor(inv)});});
      }
    }

    if (state.view === 'ar-studio') {
      document.getElementById('ar-create-btn').addEventListener('click', () => setView('studio',{studioTab:'composer',inputMode:'form',templateId:'ar-wedding-book'}));
      document.getElementById('ar-occasion').addEventListener('change', (e) => { state.arOccasion = e.target.value; render(); });
      document.getElementById('ar-status').addEventListener('change', (e) => { state.arStatus = e.target.value; render(); });
      const arSearch = document.getElementById('ar-search');
      arSearch.addEventListener('input', (e) => {
        state.arQuery = e.target.value;
        render();
        const el = document.getElementById('ar-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    if (state.view === 'orders') {
      document.getElementById('clear-delivered-custom')?.addEventListener('click',()=>setView('orders'));
      document.getElementById('orders-new-btn').addEventListener('click', () => setView('studio', { studioTab: 'composer' }));
      root.querySelectorAll('[data-order-status]').forEach((b) => {
        b.addEventListener('click', () => { state.orderStatusFilter = b.getAttribute('data-order-status'); render(); });
      });
      document.getElementById('orders-sort').addEventListener('change', (e) => { state.orderSort = e.target.value; render(); });
      const ordSearch = document.getElementById('orders-search');
      ordSearch.addEventListener('input', (e) => {
        state.orderQuery = e.target.value;
        render();
        const el = document.getElementById('orders-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    if (state.view === 'order-detail') {
      const o = orders.find((x) => x.id === state.selectedOrderId) || orders[0];
      document.getElementById('back-to-orders-btn').addEventListener('click', () => setView('orders'));
      document.getElementById('edit-custom-brief')?.addEventListener('click',()=>setView(/\bAR\b/i.test(o.product)?'custom-ar-order':'custom-link-order',{editCustomId:o.id}));
      root.querySelectorAll('[data-brief-download]').forEach(el=>el.onclick=async()=>{try{const [kind,index]=el.dataset.briefDownload.split(':');const files=await VivahaLocalMedia.get(o.referenceRef);const f=files[kind]?.[Number(index)];if(!f?.file)throw Error('Reference file is not stored in this browser.');Invitation.download(f.file,f.name);}catch(err){showToast(err.message);}});
      document.getElementById('detail-preview-btn').addEventListener('click', () => {
        openPreviewModal(o.templateName + ' — ' + o.client, o.templateId, Invitation.fieldsFor(o));
      });
      document.getElementById('detail-continue-btn').addEventListener('click', () => {
        setView('studio', {
          studioTab: 'composer',
          inputMode: 'form',
          templateId: o.templateId,
          editOrderId:o.id, fields:Invitation.fieldsFor(o)
        });
      });
    }

  }

  function render() {
    topbarTitle.textContent = state.view==='studio'&&state.studioTab==='composer'?(state.wizard?.step===3?'Create Invitation':'Template Gallery'):(VIEW_TITLES[state.view]||'Dashboard');
    const topTabs = document.getElementById('topbar-format-tabs');
    const topSearch = document.getElementById('topbar-search-wrap');
    if (topTabs && topSearch) {
      const isGallery = state.view === 'templates';
      topTabs.hidden = !isGallery;
      topSearch.style.display = isGallery||['studio','overview','custom-link-order','custom-ar-order','profile'].includes(state.view)?'none':'';
      document.querySelector('.credits-pill').style.display=['overview','custom-link-order','custom-ar-order'].includes(state.view)?'none':'';
      topTabs.querySelectorAll('[data-top-format]').forEach((tab) => {
        tab.setAttribute('aria-selected', tab.getAttribute('data-top-format') === state.tplFormatTab ? 'true' : 'false');
      });
    }
    document.getElementById('nav-drafts-count').textContent = orders.filter((o) => o.status === 'Draft').length;
    document.getElementById('topbar-credits').textContent = studio.credits;
    document.querySelector('.ws-owner').textContent=studio.owner;
    document.querySelector('.ws-studio').textContent=studio.business;
    document.querySelector('.avatar-circle').textContent=studio.owner.split(/\s+/).map(w=>w[0]).slice(0,2).join('');
    document.querySelector('.plan-title span').textContent=(studio.plan || 'Standard')+' plan';

    if (state.view === 'overview') root.innerHTML = renderOverview();
    else if(customFormFor(state.view))root.innerHTML=customFormFor(state.view).render();
    else if (state.view === 'templates') root.innerHTML = renderTemplates();
    else if (state.view === 'studio') root.innerHTML = renderStudio();
    else if (state.view === 'ar-studio') root.innerHTML = renderArStudio();
    else if (state.view === 'orders') root.innerHTML = renderOrders();
    else if (state.view === 'order-detail') root.innerHTML = renderOrderDetail();
    else if (state.view === 'events') root.innerHTML = renderEvents();

    else if (state.view === 'profile') root.innerHTML = renderProfile();

    if(state.view==='studio' && state.studioTab==='composer') actions.remember();
    bindDynamicEvents();
  }

  // Bind persistent sidebar & topbar buttons
  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.getAttribute('data-view')));
  });
  document.querySelectorAll('.nav-accordion-toggle').forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const key = toggle.getAttribute('data-accordion');
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      const sub = document.querySelector(`.nav-submenu[data-submenu="${key}"]`);
      if (sub) sub.classList.toggle('open', !expanded);
    });
  });
  document.querySelectorAll('[data-top-format]').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.tplFormatTab = tab.getAttribute('data-top-format');
      render();
    });
  });
  function restoreRoute() {
    const [view,arg]=location.hash.slice(1).split('/');
    state.view=Object.hasOwn(VIEW_TITLES,view)?view:'overview';
    if(view==='tools')history.replaceState(null,'','#overview');
    if (view==='order-detail') {
      if (orders.some(o=>o.id===arg)) state.selectedOrderId=arg;
      else state.view='orders';
    }
    if(view==='studio')state.studioTab=arg==='composer'?'composer':'published';
    if(customFormFor(view))customFormFor(view).start(orders.find(o=>o.id===arg&&o.customOrder&&(view==='custom-ar-order')===/\bAR\b/i.test(o.product))||null);
    closePreviewModal();closeMobileNav();results.hidden=true;render();
  }
  window.addEventListener('hashchange',restoreRoute);
  actions.resume();
  restoreRoute();
})();