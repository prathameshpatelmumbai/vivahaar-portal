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
    studioTab: 'composer', // 'composer' | 'published'
    inputMode: 'form', // 'form' | 'ocr'
    previewDevice: 'card', // 'card' | 'mobile'
    activeTemplateId: templates[0].id,
    form: { ...templates[0].defaults },
    selectedOcrId: ocrPresets[0].id,
    uploadedOcrFile: null,
    publishedQuery: '',
    publishedOccasion: 'All',
    // AR Studio filters
    arQuery: '',
    arOccasion: 'All',
    arStatus: 'All',
    // Orders filters
    orderStatusFilter: 'All',
    orderQuery: '',
    orderSort: 'newest'
  };

  const VIEW_TITLES = {
    overview: 'Dashboard',
    templates: 'Template Gallery',
    studio: 'Invitation Studio',
    'ar-studio': 'AR Studio',
    orders: 'My Orders',
    'order-detail': 'Order Details',
    events: 'Event Management',
    tools: 'Business Tools',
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
    if (view==='studio' && opts.studioTab==='composer') {
      actions.start(opts.editOrderId || null);
      state.activeTemplateId=opts.templateId || templates[0].id;
      state.form={...templates.find(t=>t.id===state.activeTemplateId).defaults};
      state.uploadedOcrFile=null;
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
        state.form = opts.fields ? { ...tpl.defaults, ...opts.fields } : { ...tpl.defaults };
      }
    }
    closeMobileNav();
    const hash=view==='order-detail'?view+'/'+state.selectedOrderId:view==='studio'?view+'/'+state.studioTab:view;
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
    const draftCount = orders.filter((o) => o.status === 'Draft').length;
    const activeInvitesCount = publishedInvites.length;
    const estTotal = state.estInviteCount * 1499 + state.estArCount * 7499;

    return `
      <div class="title-row">
        <div>
          <h1>Welcome back, ${esc(studio.owner.split(/\s+/)[0])}</h1>
          <p class="sub">Here is an overview of ${esc(studio.business)} · ${draftCount} draft orders awaiting approval.</p>
        </div>
        <div class="title-actions">
          <button type="button" class="btn" id="dash-ocr-btn">Import via OCR</button>
          <button type="button" class="btn primary" id="dash-create-btn">+ Create New Invitation</button>
        </div>
      </div>

      <section class="kpis" aria-label="Studio summary metrics">
        <div class="kpi">
          <div class="kpi-icon-well" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-head"><span class="kpi-label">Total Orders</span></div>
            <div class="kpi-value num">${orders.length}</div>
            <div class="kpi-caption"><span class="pos">${orders.filter(o=>['Live','Delivered'].includes(o.status)).length}</span> live or delivered</div>
          </div>
        </div>
        <div class="kpi">
          <div class="kpi-icon-well" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-head"><span class="kpi-label">Active Invitations</span></div>
            <div class="kpi-value num">${activeInvitesCount}</div>
            <div class="kpi-caption">${draftCount} pending review</div>
          </div>
        </div>
        <div class="kpi">
          <div class="kpi-icon-well" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-head"><span class="kpi-label">Enquiries</span></div>
            <div class="kpi-value num">${studio.enquiriesCount}</div>
            <div class="kpi-caption">${esc(studio.enquiriesWindow)}</div>
          </div>
        </div>
        <div class="kpi">
          <div class="kpi-icon-well" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5h5M9.5 12h4M11 12l3 4.5"/></svg>
          </div>
          <div class="kpi-body">
            <div class="kpi-head">
              <span class="kpi-label">Credits</span>
              <button type="button" class="btn sm" data-action="credits">+ Top Up</button>
            </div>
            <div class="kpi-value num">${studio.credits}</div>
            <div class="kpi-caption">Available balance</div>
          </div>
        </div>
      </section>

      <div class="grid-overview">
        <div class="grid-main-stack">
          <section class="panel" style="padding:0;overflow:hidden;">
            <div class="panel-head" style="padding:18px 20px 12px;margin-bottom:0;">
              <h2>Recent Orders</h2>
              <button type="button" class="card-link" id="view-all-orders-btn">View all orders &rarr;</button>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Client</th>
                    <th>Product</th>
                    <th class="n">Amount</th>
                    <th>Status</th>
                    <th class="n">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${orders.slice(0, 5).map((o) => `
                    <tr>
                      <td class="num"><strong>${esc(o.id)}</strong></td>
                      <td>
                        <strong>${esc(o.client)}</strong>
                        <span class="cell-sub">${esc(o.occasion)}</span>
                      </td>
                      <td>${esc(o.product)}</td>
                      <td class="n num">${inr(o.amount)}</td>
                      <td>${statusPill(o.status)}</td>
                      <td class="n">
                        <button type="button" class="card-link" data-open-order="${esc(o.id)}">View &rarr;</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Monthly Order Volume</h2>
                <span class="panel-sub">July – December 2026 · ${monthlyOrders.reduce((a, b) => a + b.value, 0)} orders completed</span>
              </div>
              <button type="button" class="card-link" id="view-orders-chart-link">See details</button>
            </div>
            <div id="overview-chart" class="chart-host"></div>
          </section>
        </div>

        <aside class="grid-main-stack" aria-label="Quick actions and estimator">
          <section class="panel">
            <div class="panel-head" style="margin-bottom:12px;">
              <h2>Quick Actions &amp; Orders</h2>
            </div>
            <div class="action-rows">
              <div class="action-row-card">
                <div>
                  <div class="action-row-title">Customize Template</div>
                  <div class="action-row-desc">Edit wedding, birthday, or corporate invites via form or OCR</div>
                </div>
                <button type="button" class="btn navy sm" id="rail-customize-btn">Place Order &rarr;</button>
              </div>
              <div class="action-row-card">
                <div>
                  <div class="action-row-title">Custom AR Experience</div>
                  <div class="action-row-desc">Create a tailored AR invitation for your client's event</div>
                </div>
                <button type="button" class="btn navy sm" id="rail-ar-btn">Open Studio &rarr;</button>
              </div>
            </div>
          </section>

          <section class="panel">
            <div class="panel-head" style="margin-bottom:6px;">
              <h2>Revenue Estimator</h2>
            </div>
            <p class="panel-sub" style="margin-bottom:14px;">Estimate your potential earnings based on volume</p>
            <div class="estimator-group">
              <div class="slider-row">
                <div class="slider-top">
                  <span class="slider-title">Invitation Link</span>
                  <span class="slider-price num">Price: ₹1,499</span>
                </div>
                <div class="slider-ctrl">
                  <input type="range" id="est-invite-range" min="0" max="100" value="${state.estInviteCount}" aria-label="Number of Invitation Links">
                  <input type="number" id="est-invite-num" class="slider-count" min="0" max="100" value="${state.estInviteCount}" aria-label="Invitation links count">
                </div>
              </div>
              <div class="slider-row">
                <div class="slider-top">
                  <span class="slider-title">AR Link (camera)</span>
                  <span class="slider-price num">Price: ₹7,499</span>
                </div>
                <div class="slider-ctrl">
                  <input type="range" id="est-ar-range" min="0" max="100" value="${state.estArCount}" aria-label="Number of AR Video Links">
                  <input type="number" id="est-ar-num" class="slider-count" min="0" max="100" value="${state.estArCount}" aria-label="AR video links count">
                </div>
              </div>
            </div>
            <div class="estimator-total">
              <span class="estimator-total-label">Estimated Revenue</span>
              <span class="estimator-total-val num" id="est-total-display">${inr(estTotal)}</span>
            </div>
          </section>
        </aside>
      </div>
    `;
  }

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

  function renderStudio() {
    const activeTpl = templates.find((t) => t.id === state.activeTemplateId) || templates[0];
    const activeOcr = state.uploadedOcrFile || ocrPresets.find((p) => p.id === state.selectedOcrId) || ocrPresets[0];

    const filteredPublished = publishedInvites.filter((inv) => {
      const occMatch = state.publishedOccasion === 'All' || inv.occasion === state.publishedOccasion;
      const q = state.publishedQuery.toLowerCase();
      const qMatch = !q || inv.title.toLowerCase().includes(q) || inv.orderId.toLowerCase().includes(q) || inv.id.toLowerCase().includes(q);
      return occMatch && (qMatch || inv.occasion.toLowerCase().includes(q));
    });

    return `
      <div class="title-row">
        <div>
          <h1>Invitation Studio</h1>
          <p class="sub">Customize templates via live form or OCR document scan, or manage ${publishedInvites.length} published invites</p>
        </div>
        <div class="segmented" role="tablist" aria-label="Studio workspace view">
          <button type="button" data-studio-tab="composer" aria-pressed="${state.studioTab === 'composer'}">Create &amp; Customize</button>
          <button type="button" data-studio-tab="published" aria-pressed="${state.studioTab === 'published'}">Published (${publishedInvites.length})</button>
        </div>
      </div>

      ${state.studioTab === 'composer' ? `
        <div class="composer-grid">
          <section class="panel" aria-label="Invitation data editor">
            <div class="panel-head">
              <div>
                <h2>Customize Invitation</h2>
                <span class="panel-sub">Selected template: ${esc(activeTpl.name)} (${esc(activeTpl.category)})</span>
              </div>
              <div class="segmented" role="group" aria-label="Input method">
                <button type="button" data-input-mode="form" aria-pressed="${state.inputMode === 'form'}">Form Editor</button>
                <button type="button" data-input-mode="ocr" aria-pressed="${state.inputMode === 'ocr'}">OCR Document</button>
              </div>
            </div>

            <div class="template-picker-strip" role="group" aria-label="Select template">
              ${templates.map((t) => `
                <button type="button" class="tpl-chip" data-pick-tpl="${esc(t.id)}" aria-pressed="${state.activeTemplateId === t.id}">
                  <span>${esc(t.name)}</span>
                </button>
              `).join('')}
            </div>

            ${state.inputMode === 'form' ? `
              <form id="invite-form" class="form-grid" onsubmit="return false;">
                <div class="field">
                  <label for="f-occasion">Event / Occasion</label>
                  <input class="input" id="f-occasion" data-field="occasion" value="${esc(state.form.occasion)}" placeholder="Wedding Ceremony, 30th Birthday...">
                </div>
                <div class="field">
                  <label for="f-language">Language</label>
                  <select class="select-ctrl" id="f-language" data-field="language" style="height:38px;">
                    ${activeTpl.languages.map((lang) => `
                      <option value="${esc(lang)}" ${state.form.language === lang ? 'selected' : ''}>${esc(lang)}</option>
                    `).join('')}
                  </select>
                </div>
                <div class="field full">
                  <label for="f-headline">Couple, Honoree, or Event Title</label>
                  <input class="input" id="f-headline" data-field="headline" value="${esc(state.form.headline)}" placeholder="e.g. Rohit & Priya or Vanguard Horizon 2027">
                </div>
                <div class="field full">
                  <label for="f-subtitle">Invitation Line / Host Names</label>
                  <textarea class="input" id="f-subtitle" data-field="subtitle" rows="2">${esc(state.form.subtitle)}</textarea>
                </div>
                <div class="field">
                  <label for="f-date">Event Date</label>
                  <input class="input" type="date" id="f-date" data-field="date" value="${esc(state.form.date)}">
                </div>
                <div class="field">
                  <label for="f-time">Start Time</label>
                  <input class="input" type="time" id="f-time" data-field="time" value="${esc(state.form.time)}">
                </div>
                <div class="field full">
                  <label for="f-venue">Venue &amp; City</label>
                  <input class="input" id="f-venue" data-field="venue" value="${esc(state.form.venue)}" placeholder="Hotel, Ballroom, or Residence Address">
                </div>
                <div class="field">
                  <label for="f-rsvp">RSVP Phone</label>
                  <input class="input" id="f-rsvp" data-field="rsvp" value="${esc(state.form.rsvp)}" placeholder="+91 98765 43210">
                </div>
                <div class="field">
                  <label for="f-note">Dress Code / Schedule Note</label>
                  <input class="input" id="f-note" data-field="note" value="${esc(state.form.note)}" placeholder="Attire or arrival note">
                </div>
              </form>
            ` : `
              <div>
                <label class="ocr-dropzone" id="ocr-dropzone" for="ocr-file-input">
                  <input type="file" id="ocr-file-input" class="accessible-file" accept=".pdf,.png,.jpg,.jpeg,.webp,.docx">
                  <div class="ocr-icon-ring" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  </div>
                  <div>
                    <strong>Upload physical card, PDF brief, or handwritten note</strong>
                    <div class="panel-sub" style="margin-top:4px;">Supports JPG, PNG, PDF, and DOCX up to 15 MB · Extracts names, dates, and venues</div>
                  </div>
                  <span class="btn sm">Choose Document</span>
                </label>

                <div class="ocr-presets">
                  <span class="ocr-presets-label">Try a sample document scan to preview OCR extraction:</span>
                  <div class="ocr-preset-row">
                    ${ocrPresets.map((p) => `
                      <button type="button" class="btn sm ${state.selectedOcrId === p.id && !state.uploadedOcrFile ? 'accent' : ''}" data-ocr-preset="${esc(p.id)}">
                        ${esc(p.filename)}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div class="ocr-results">
                  <div class="ocr-results-head">
                    <div>
                      <strong>${esc(state.uploadedOcrFile ? state.uploadedOcrFile.name : activeOcr.filename)}</strong>
                      <div class="panel-sub">${esc(state.uploadedOcrFile ? state.uploadedOcrFile.meta : activeOcr.fileMeta)}</div>
                    </div>
                    <button type="button" class="btn primary sm" id="apply-ocr-btn" ${activeOcr.extracted.length?'':'disabled'}>Apply Extracted Fields</button>
                  </div>
                  <div class="ocr-results-body">
                    ${activeOcr.text ? '<details><summary>Read document text</summary><pre>'+esc(activeOcr.text)+'</pre></details>' : ''}
                    ${activeOcr.extracted.map((row) => `
                      <div class="ocr-field-row">
                        <span class="ocr-field-name">${esc(row.field)}</span>
                        <span class="ocr-field-val">${esc(row.value)}</span>
                        <span class="ocr-conf">${esc(row.confidence)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>
            `}
          </section>

          <aside class="panel preview-panel-sticky" aria-label="Live invitation preview">
            <div class="panel-head">
              <h2>Live Card Preview</h2>
              <div class="segmented" role="group" aria-label="Preview format">
                <button type="button" data-preview-device="card" aria-pressed="${state.previewDevice === 'card'}">Card</button>
                <button type="button" data-preview-device="mobile" aria-pressed="${state.previewDevice === 'mobile'}">Mobile</button>
              </div>
            </div>
            <div class="preview-stage" id="live-preview-stage">
              ${renderFullCard(state.activeTemplateId, state.form, state.previewDevice)}
            </div>
            <div class="preview-actions-bar">
              <button type="button" class="btn" id="reset-form-btn">Reset Defaults</button>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn" data-action="draft">Save Draft</button>
                <button type="button" class="btn primary" data-action="publish">Generate Invite Link</button>
              </div>
            </div>
          </aside>
        </div>
      ` : `
        <div class="toolbar">
          <div class="toolbar-controls" style="flex:1;">
            <div class="search-box" style="max-width:340px;width:100%;">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
              <input type="search" id="pub-search" value="${esc(state.publishedQuery)}" placeholder="Search by couple, event, or order ID..." aria-label="Search published invitations">
            </div>
            <select id="pub-occasion" class="select-ctrl" aria-label="Filter by occasion">
              ${['All', ...new Set(publishedInvites.map(inv=>inv.occasion))].map((o) => `
                <option value="${esc(o)}" ${state.publishedOccasion === o ? 'selected' : ''}>${o === 'All' ? 'All Occasions' : o}</option>
              `).join('')}
            </select>
          </div>
          <button type="button" class="btn primary" id="pub-new-btn">+ Create New Invitation</button>
        </div>

        <div class="studio-list">
          ${!filteredPublished.length ? '<p class="panel">No published invitations match these filters.</p>' : ''}
          ${filteredPublished.map((inv) => `
            <article class="studio-row-card" data-invite="${esc(inv.id)}">
              <div class="studio-row-identity">
                ${renderMiniThumb(inv.templateId, inv.title)}
                <div>
                  <div class="studio-row-title">
                    <span>${esc(inv.title)}</span>
                    <span class="pill">${esc(inv.occasion)}</span>
                  </div>
                  <div class="studio-row-meta">
                    <span>${esc(inv.dateLabel)} · ${esc(inv.phone)}</span>
                    <span class="num">Order ID: #${esc(inv.orderId)} · ${inv.views} views · ${inv.rsvps} RSVPs</span>
                  </div>
                </div>
              </div>

              <div>
                <div class="link-box-label">Invitation Link</div>
                <div class="copy-link-group">
                  <a class="copy-link-text" target="_blank" rel="noopener" href="${esc(Invitation.link(inv))}">Open invitation &nearr;</a>
                  <button type="button" class="btn sm" data-copy-text="${esc(Invitation.link(inv))}">Copy</button>
                </div>
              </div>

              <div class="qr-box">
                ${StudioUI.qrSvg(Invitation.link(inv),inv.tone)}
                <span class="qr-caption">Scan</span>
              </div>

              <div class="studio-row-actions">
                <button type="button" class="btn" data-action="style">Customize QR</button>
                <div class="studio-btn-col">
                  <button type="button" class="btn primary sm" data-action="qr">Download QR</button>
                  <button type="button" class="btn sm" data-action="card">Download Card</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `}
    `;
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
              ${StudioUI.qrSvg(Invitation.link(inv,true),inv.arTone || '#8E2942')}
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
    const statuses = ['All', 'Live', 'Delivered', 'Draft','In Review'];
    const filtered = orders
      .filter((o) => {
        const stMatch = state.orderStatusFilter === 'All' || o.status === state.orderStatusFilter;
        const q = state.orderQuery.toLowerCase();
        const qMatch = !q || o.id.toLowerCase().includes(q) || o.client.toLowerCase().includes(q) || o.templateName.toLowerCase().includes(q);
        return stMatch && qMatch;
      })
      .sort((a, b) => (state.orderSort === 'amount' ? b.amount - a.amount : Date.parse(b.created)-Date.parse(a.created)));

    return `
      <div class="title-row">
        <div>
          <h1>My Orders</h1>
          <p class="sub">Manage client orders, tracking, status updates, and studio earnings (${orders.length} total)</p>
        </div>
        <div class="title-actions">
          <button type="button" class="btn" data-action="csv">Export CSV</button>
          <button type="button" class="btn primary" id="orders-new-btn">+ New Order</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="Order status filter">
          ${statuses.map((st) => {
            const c = st === 'All' ? orders.length : orders.filter((o) => o.status === st).length;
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
                  <td class="n num">${inr(o.amount)}</td>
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
          <button type="button" class="btn" data-action="approval">Send for Approval</button>
          <button type="button" class="btn primary" data-action="review" ${o.status==='In Review'?'disabled':''}>${o.status==='In Review'?'In Review':'Mark as In Review'}</button>
        </div>
      </div>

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
                <div class="summary-row"><span class="panel-sub">Order Amount</span><span class="num">${inr(o.amount)}</span></div>
                <div class="summary-row"><span class="panel-sub">Platform Charge</span><span class="num">−${inr(o.platformCharge)}</span></div>
              </div>
              <div class="earnings-highlight">
                <span>Your Earnings</span>
                <span class="num">${inr(earnings)}</span>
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

  function renderTools() {
    return `
      <div class="title-row">
        <div>
          <h1>Business Tools</h1>
          <p class="sub">Document import and custom domain settings</p>
        </div>
      </div>
      <div class="grid-2">
        <section class="panel">
          <div class="panel-head"><h2>OCR Document Engine</h2><span class="pill pos">Active</span></div>
          <p class="panel-sub" style="margin-bottom:14px;">Automatically parse printed cards, PDFs, and handwritten notes into template fields using English image recognition or text embedded in documents.</p>
          <button type="button" class="btn primary" id="tools-ocr-btn">Open OCR Composer</button>
        </section>
        <section class="panel">
          <div class="panel-head"><h2>White-Label Domain</h2><span class="pill accent">Pro</span></div>
          <p class="panel-sub" style="margin-bottom:14px;">Preferred hostname: <strong>${esc(studio.customDomain)}</strong>. Connect this hostname in your hosting dashboard.</p>
          <button type="button" class="btn" data-action="domain">Configure DNS</button>
        </section>
      </div>
    `;
  }

  function renderProfile() {
    return `
      <div class="title-row">
        <div>
          <h1>Business Profile</h1>
          <p class="sub">Studio identity, contact details, and billing configuration</p>
        </div>
        <button type="button" class="btn primary" data-action="profile">Save Changes</button>
      </div>
      <section class="panel">
        <div class="form-grid">
          <div class="field"><label for="p-biz">Studio Name</label><input class="input" id="p-biz" value="${esc(studio.business)}"></div>
          <div class="field"><label for="p-owner">Owner Name</label><input class="input" id="p-owner" value="${esc(studio.owner)}"></div>
          <div class="field"><label for="p-phone">WhatsApp Business</label><input class="input" id="p-phone" value="${esc(studio.whatsappNumber)}"></div>
          <div class="field"><label for="p-gst">GSTIN</label><input class="input" id="p-gst" value="${esc(studio.gstin)}"></div>
          <div class="field full"><label for="p-city">Primary City</label><input class="input" id="p-city" value="${esc(studio.city)}"></div>
        </div>
      </section>
    `;
  }

  function bindDynamicEvents() {
    // Nav items & subitems
    document.querySelectorAll('[data-view]').forEach((btn) => {
      const target = btn.getAttribute('data-view');
      const current = state.view === 'order-detail' ? 'orders' : state.view;
      btn.setAttribute('aria-current', target === current ? 'page' : 'false');
    });

    // Open order detail
    root.querySelectorAll('[data-open-order]').forEach((el) => {
      el.addEventListener('click', () => setView('order-detail', { orderId: el.getAttribute('data-open-order') }));
    });

    if (state.view === 'overview') {
      const chartHost = document.getElementById('overview-chart');
      if (chartHost && window.Charts) {
        window.Charts.bars(chartHost, {
          labels: monthlyOrders.map((m) => m.label),
          values: monthlyOrders.map((m) => m.value),
          highlight: monthlyOrders.length - 1,
          format: window.Charts.fmt.int,
          height: 190
        });
      }
      document.getElementById('dash-create-btn').addEventListener('click', () => setView('studio', { studioTab: 'composer', inputMode: 'form' }));
      document.getElementById('dash-ocr-btn').addEventListener('click', () => setView('studio', { studioTab: 'composer', inputMode: 'ocr' }));
      document.getElementById('view-all-orders-btn').addEventListener('click', () => setView('orders'));
      document.getElementById('view-orders-chart-link').addEventListener('click', () => dialog('Monthly order volume',monthlyOrders.map(m=>'<div class="summary-row"><span>'+esc(m.label)+' 2026</span><strong>'+m.value+' orders</strong></div>').join('')));
      document.getElementById('rail-customize-btn').addEventListener('click', () => setView('templates'));
      document.getElementById('rail-ar-btn').addEventListener('click', () => setView('ar-studio'));

      const invR = document.getElementById('est-invite-range');
      const invN = document.getElementById('est-invite-num');
      const arR = document.getElementById('est-ar-range');
      const arN = document.getElementById('est-ar-num');
      const totalEl = document.getElementById('est-total-display');
      const syncEst = () => {
        totalEl.textContent = inr(state.estInviteCount * 1499 + state.estArCount * 7499);
      };
      invR.addEventListener('input', () => { state.estInviteCount = Number(invR.value); invN.value = invR.value; syncEst(); });
      invN.addEventListener('input', () => { state.estInviteCount = Math.min(100,Math.max(0, Math.floor(Number(invN.value)||0))); invR.value=state.estInviteCount; if (invN.value) invN.value=state.estInviteCount; syncEst(); });
      arR.addEventListener('input', () => { state.estArCount = Number(arR.value); arN.value = arR.value; syncEst(); });
      arN.addEventListener('input', () => { state.estArCount = Math.min(100,Math.max(0, Math.floor(Number(arN.value)||0))); arR.value=state.estArCount; if (arN.value) arN.value=state.estArCount; syncEst(); });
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

    if (state.view === 'studio') {
      root.querySelectorAll('[data-studio-tab]').forEach((b) => {
        b.addEventListener('click', () => { state.studioTab = b.getAttribute('data-studio-tab'); setView('studio'); });
      });
      if (state.studioTab === 'composer') {
        root.querySelectorAll('[data-input-mode]').forEach((b) => {
          b.addEventListener('click', () => { state.inputMode = b.getAttribute('data-input-mode'); render(); });
        });
        root.querySelectorAll('[data-pick-tpl]').forEach((b) => {
          b.addEventListener('click', () => {
            const tpl = templates.find((t) => t.id === b.getAttribute('data-pick-tpl'));
            if (tpl) {
              state.activeTemplateId = tpl.id;
              state.form = { ...tpl.defaults };
              render();
            }
          });
        });
        root.querySelectorAll('[data-preview-device]').forEach((b) => {
          b.addEventListener('click', () => {
            state.previewDevice = b.getAttribute('data-preview-device');
            render();
          });
        });
        document.getElementById('reset-form-btn').addEventListener('click', () => {
          const tpl = templates.find((t) => t.id === state.activeTemplateId) || templates[0];
          state.form = { ...tpl.defaults };
          render();
          showToast('Form reset to template defaults.');
        });

        if (state.inputMode === 'form') {
          root.querySelectorAll('[data-field]').forEach((input) => {
            input.addEventListener('input', () => {
              state.form[input.getAttribute('data-field')] = input.value;
              actions.remember();
              const stage = document.getElementById('live-preview-stage');
              if (stage) stage.innerHTML = renderFullCard(state.activeTemplateId, state.form, state.previewDevice);
            });
          });
        } else {
          root.querySelectorAll('[data-ocr-preset]').forEach((b) => {
            b.addEventListener('click', () => {
              state.selectedOcrId = b.getAttribute('data-ocr-preset');
              state.uploadedOcrFile = null;
              render();
            });
          });
          const fileInput = document.getElementById('ocr-file-input');
          const dropzone = document.getElementById('ocr-dropzone');
          const handleFile = actions.upload;
          fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
          dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
          dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
          dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('drag-over');
            handleFile(e.dataTransfer.files[0]);
          });
          document.getElementById('apply-ocr-btn').addEventListener('click', () => {
            const preset = state.uploadedOcrFile || ocrPresets.find((p) => p.id === state.selectedOcrId) || ocrPresets[0];
            state.activeTemplateId = preset.recommendedTemplate || state.activeTemplateId;
            const mapped = state.uploadedOcrFile ? Object.fromEntries(Object.keys(state.form).map(k=>[k,k==='language'?'English':''])) : {...templates.find(t=>t.id===state.activeTemplateId).defaults};
            preset.extracted.forEach((row) => { mapped[row.key] = row.value; });
            state.form = mapped;
            state.inputMode = 'form';
            render();
            showToast('Extracted OCR fields applied to template.');
          });
        }
      } else {
        document.getElementById('pub-new-btn').addEventListener('click', () => { setView('studio',{studioTab:'composer',inputMode:'form'}); });
        document.getElementById('pub-occasion').addEventListener('change', (e) => { state.publishedOccasion = e.target.value; render(); });
        const pubSearch = document.getElementById('pub-search');
        pubSearch.addEventListener('input', (e) => {
          state.publishedQuery = e.target.value;
          render();
          const el = document.getElementById('pub-search');
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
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

    if (state.view === 'tools') {
      document.getElementById('tools-ocr-btn').addEventListener('click', () => setView('studio', { studioTab: 'composer', inputMode: 'ocr' }));
    }
  }

  function render() {
    topbarTitle.textContent = VIEW_TITLES[state.view] || 'Dashboard';
    const topTabs = document.getElementById('topbar-format-tabs');
    const topSearch = document.getElementById('topbar-search-wrap');
    if (topTabs && topSearch) {
      const isGallery = state.view === 'templates';
      topTabs.hidden = !isGallery;
      topSearch.style.display = isGallery ? 'none' : '';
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
    else if (state.view === 'templates') root.innerHTML = renderTemplates();
    else if (state.view === 'studio') root.innerHTML = renderStudio();
    else if (state.view === 'ar-studio') root.innerHTML = renderArStudio();
    else if (state.view === 'orders') root.innerHTML = renderOrders();
    else if (state.view === 'order-detail') root.innerHTML = renderOrderDetail();
    else if (state.view === 'events') root.innerHTML = renderEvents();
    else if (state.view === 'tools') root.innerHTML = renderTools();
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
    if (view==='order-detail') {
      if (orders.some(o=>o.id===arg)) state.selectedOrderId=arg;
      else state.view='orders';
    }
    if (view==='studio') state.studioTab=arg==='published'?'published':'composer';
    closePreviewModal();closeMobileNav();results.hidden=true;render();
  }
  window.addEventListener('hashchange',restoreRoute);
  actions.resume();
  restoreRoute();
})();