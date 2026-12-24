/* VivahaAR Atelier — Bespoke Invitation Artwork, Gallery Covers & QR SVG Renderer */
window.INVITE_RENDER = (() => {
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[c]);

  const formatDate = (iso) => {
    if (!iso) return 'Date to be confirmed';
    const d = new Date(iso + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (hhmm) => {
    if (!hhmm) return '';
    const parts = String(hhmm).split(':');
    if (parts.length < 2) return hhmm;
    const h = parseInt(parts[0], 10);
    const m = parts[1];
    if (Number.isNaN(h)) return hhmm;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${suffix}`;
  };

  const THEMES = {
    'espresso-gold': {
      bg: '#5B3B24',
      coverBg: 'radial-gradient(circle at 75% 25%, #7B5437 0%, #4E311D 70%, #3C2414 100%)', // taste-skill-ignore
      ink: '#FDF6EC',
      accent: '#E3C389',
      sub: '#E6D6C1',
      frame: '#B8925A',
      motif: 'arch'
    },
    'taupe-lantern': {
      bg: '#88725A',
      coverBg: 'radial-gradient(circle at 28% 30%, #B49A7C 0%, #7C664F 65%, #5F4C39 100%)', // taste-skill-ignore
      ink: '#FFF8EE',
      accent: '#F5D38E',
      sub: '#EDE0CF',
      frame: '#CBB187',
      motif: 'arch'
    },
    'sage-botanical': {
      bg: '#525C46',
      coverBg: 'radial-gradient(circle at 70% 25%, #6A765B 0%, #48523E 68%, #394230 100%)', // taste-skill-ignore
      ink: '#FBF9F2',
      accent: '#DFCA91',
      sub: '#DDE2D5',
      frame: '#A9B199',
      motif: 'botanical'
    },
    'blush-floral': {
      bg: '#EED5D3',
      coverBg: 'radial-gradient(circle at 30% 28%, #F6E4E2 0%, #ECCDCF 68%, #DFBBB9 100%)', // taste-skill-ignore
      ink: '#2D1D1C',
      accent: '#9E4B45',
      sub: '#644B49',
      frame: '#D2A5A1',
      motif: 'botanical'
    },
    'ivory-garnet': {
      bg: '#FBF7F2',
      coverBg: 'radial-gradient(circle at 70% 28%, #FFFDF9 0%, #F4E7DA 72%, #E8D5C5 100%)', // taste-skill-ignore
      ink: '#241418',
      accent: '#8E2942',
      sub: '#644A4F',
      frame: '#C9A86A',
      motif: 'arch'
    },
    'emerald-gold': {
      bg: '#112A22',
      coverBg: 'radial-gradient(circle at 75% 25%, #1D4336 0%, #112A22 68%, #0A1D17 100%)', // taste-skill-ignore
      ink: '#F7F1E3',
      accent: '#D5B26B',
      sub: '#C4CABB',
      frame: '#B89552',
      motif: 'crest'
    },
    'obsidian-champagne': {
      bg: '#151517',
      coverBg: 'radial-gradient(circle at 75% 25%, #27272B 0%, #151517 70%, #0C0C0E 100%)', // taste-skill-ignore
      ink: '#F5F2EC',
      accent: '#D2B176',
      sub: '#A7A39C',
      frame: '#5A5041',
      motif: 'geometric'
    },
    'alabaster-bronze': {
      bg: '#F3EEE4',
      coverBg: 'radial-gradient(circle at 30% 25%, #FAF7F1 0%, #EDE5D6 72%, #E1D5C1 100%)', // taste-skill-ignore
      ink: '#1A1815',
      accent: '#8C6239',
      sub: '#5E574E',
      frame: '#CBB89D',
      motif: 'geometric'
    },
    'midnight-rose': {
      bg: '#1D1418',
      coverBg: 'radial-gradient(circle at 72% 28%, #342129 0%, #1D1418 70%, #120C0F 100%)', // taste-skill-ignore
      ink: '#F8EFF2',
      accent: '#E3A1AE',
      sub: '#C7B2B8',
      frame: '#5A3A44',
      motif: 'stars'
    },
    'peach-linen': {
      bg: '#F9EAE0',
      coverBg: 'radial-gradient(circle at 30% 30%, #FDF4EE 0%, #F5DEC9 72%, #EBCBB4 100%)', // taste-skill-ignore
      ink: '#2B201C',
      accent: '#A94B3A',
      sub: '#6E5A54',
      frame: '#DFBBAE',
      motif: 'botanical'
    },
    'cream-botanical': {
      bg: '#F8F4EA',
      coverBg: 'radial-gradient(circle at 30% 25%, #FDFBF5 0%, #EFE8D8 72%, #E3DAC6 100%)', // taste-skill-ignore
      ink: '#21251F',
      accent: '#6F7D56',
      sub: '#5B6057',
      frame: '#C6CCB8',
      motif: 'botanical'
    },
    'saffron-ivory': {
      bg: '#FAEFDA',
      coverBg: 'radial-gradient(circle at 72% 28%, #FDF7E9 0%, #F3DFBA 72%, #E8CCA0 100%)', // taste-skill-ignore
      ink: '#2A1D12',
      accent: '#9E581E',
      sub: '#6A5645',
      frame: '#D6B178',
      motif: 'arch'
    }
  };

  function motifSvg(type, stroke) {
    if (type === 'arch') {
      return `<svg viewBox="0 0 120 44" class="card-motif" aria-hidden="true">
        <path d="M12 40 C12 18, 36 8, 60 6 C84 8, 108 18, 108 40" fill="none" stroke="${stroke}" stroke-width="1.2"/>
        <path d="M22 40 C22 23, 40 14, 60 12 C80 14, 98 23, 98 40" fill="none" stroke="${stroke}" stroke-width="0.7" opacity="0.7"/>
        <circle cx="60" cy="6" r="2.2" fill="${stroke}"/>
        <path d="M52 24 L60 17 L68 24 L60 31 Z" fill="none" stroke="${stroke}" stroke-width="1"/>
      </svg>`;
    }
    if (type === 'botanical') {
      return `<svg viewBox="0 0 120 40" class="card-motif" aria-hidden="true">
        <path d="M18 28 Q42 12 60 22 Q78 12 102 28" fill="none" stroke="${stroke}" stroke-width="1.1"/>
        <path d="M44 18 C40 10, 48 6, 52 14" fill="none" stroke="${stroke}" stroke-width="1"/>
        <path d="M76 18 C80 10, 72 6, 68 14" fill="none" stroke="${stroke}" stroke-width="1"/>
        <circle cx="60" cy="14" r="2.5" fill="none" stroke="${stroke}" stroke-width="1.1"/>
      </svg>`;
    }
    if (type === 'stars') {
      return `<svg viewBox="0 0 120 36" class="card-motif" aria-hidden="true">
        <path d="M60 4 L62 14 L72 16 L62 18 L60 28 L58 18 L48 16 L58 14 Z" fill="none" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="32" cy="16" r="1.4" fill="${stroke}"/>
        <circle cx="88" cy="16" r="1.4" fill="${stroke}"/>
        <line x1="20" y1="16" x2="42" y2="16" stroke="${stroke}" stroke-width="0.7" opacity="0.6"/>
        <line x1="78" y1="16" x2="100" y2="16" stroke="${stroke}" stroke-width="0.7" opacity="0.6"/>
      </svg>`;
    }
    if (type === 'geometric') {
      return `<svg viewBox="0 0 120 36" class="card-motif" aria-hidden="true">
        <rect x="52" y="8" width="16" height="16" transform="rotate(45 60 16)" fill="none" stroke="${stroke}" stroke-width="1.1"/>
        <line x1="16" y1="16" x2="44" y2="16" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="76" y1="16" x2="104" y2="16" stroke="${stroke}" stroke-width="0.9"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 120 36" class="card-motif" aria-hidden="true">
      <circle cx="60" cy="18" r="11" fill="none" stroke="${stroke}" stroke-width="1.1"/>
      <circle cx="60" cy="18" r="7" fill="none" stroke="${stroke}" stroke-width="0.7" opacity="0.75"/>
      <line x1="18" y1="18" x2="44" y2="18" stroke="${stroke}" stroke-width="0.9"/>
      <line x1="76" y1="18" x2="102" y2="18" stroke="${stroke}" stroke-width="0.9"/>
    </svg>`;
  }

  function coverDecorSvg(art, stroke) {
    if (art === 'lanterns') {
      return `<svg class="cover-decor is-left" viewBox="0 0 110 140" aria-hidden="true">
        <line x1="22" y1="0" x2="22" y2="54" stroke="${stroke}" stroke-width="1"/>
        <path d="M12 58 L22 48 L32 58 L30 78 L22 86 L14 78 Z" fill="rgba(255,214,132,0.28)" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="22" cy="67" r="4" fill="#FFE09C"/>
        <line x1="50" y1="0" x2="50" y2="34" stroke="${stroke}" stroke-width="1"/>
        <path d="M40 38 L50 28 L60 38 L58 60 L50 68 L42 60 Z" fill="rgba(255,214,132,0.34)" stroke="${stroke}" stroke-width="1.2"/>
        <circle cx="50" cy="48" r="5" fill="#FFE09C"/>
        <line x1="78" y1="0" x2="78" y2="66" stroke="${stroke}" stroke-width="0.9" opacity="0.75"/>
        <path d="M71 70 L78 63 L85 70 L83 84 L78 90 L73 84 Z" fill="rgba(255,214,132,0.22)" stroke="${stroke}" stroke-width="1"/>
      </svg>`;
    }
    if (art === 'blossom-right') {
      return `<svg class="cover-decor is-right" viewBox="0 0 130 120" aria-hidden="true">
        <path d="M40 120 Q72 86 118 58" fill="none" stroke="${stroke}" stroke-width="1.2" opacity="0.7"/>
        <g transform="translate(88,68)">
          <circle cx="0" cy="-12" r="9" fill="rgba(232,140,136,0.45)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="11" cy="-3" r="9" fill="rgba(232,140,136,0.5)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="7" cy="10" r="9" fill="rgba(232,140,136,0.42)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-7" cy="10" r="9" fill="rgba(232,140,136,0.45)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-11" cy="-3" r="9" fill="rgba(232,140,136,0.5)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="0" cy="1" r="4.5" fill="#F2C27B"/>
        </g>
        <g transform="translate(56,96) scale(0.75)">
          <circle cx="0" cy="-11" r="8" fill="rgba(232,140,136,0.45)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="10" cy="-2" r="8" fill="rgba(232,140,136,0.5)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="6" cy="9" r="8" fill="rgba(232,140,136,0.42)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-6" cy="9" r="8" fill="rgba(232,140,136,0.45)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="-10" cy="-2" r="8" fill="rgba(232,140,136,0.5)" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="0" cy="1" r="4" fill="#F2C27B"/>
        </g>
      </svg>`;
    }
    return `<svg class="cover-decor is-left-bottom" viewBox="0 0 120 135" aria-hidden="true">
      <path d="M14 134 Q36 86 68 30" fill="none" stroke="${stroke}" stroke-width="1.3" opacity="0.85"/>
      <path d="M26 106 C10 92, 10 74, 28 84 C32 96, 30 102, 26 106 Z" fill="rgba(227,195,137,0.22)" stroke="${stroke}" stroke-width="1"/>
      <path d="M38 82 C20 66, 22 48, 42 58 C46 70, 42 78, 38 82 Z" fill="rgba(227,195,137,0.25)" stroke="${stroke}" stroke-width="1"/>
      <path d="M51 58 C34 44, 38 26, 56 36 C58 46, 55 54, 51 58 Z" fill="rgba(227,195,137,0.28)" stroke="${stroke}" stroke-width="1"/>
      <path d="M40 94 C58 84, 70 96, 52 108 C44 104, 41 99, 40 94 Z" fill="rgba(227,195,137,0.2)" stroke="${stroke}" stroke-width="1"/>
      <path d="M53 70 C72 60, 82 72, 64 84 C56 80, 54 75, 53 70 Z" fill="rgba(227,195,137,0.24)" stroke="${stroke}" stroke-width="1"/>
    </svg>`;
  }

  function renderGalleryCover(tpl, isFav) {
    const t = THEMES[tpl.theme] || THEMES['espresso-gold'];
    const headingParts = String(tpl.cardHeading || tpl.name).split(' ');
    const line1 = headingParts[0] || '';
    const line2 = headingParts.slice(1).join(' ');
    const alignRight = tpl.art !== 'blossom-right';

    return `<div class="gallery-cover" style="background:${t.coverBg};color:${t.ink};">
      ${coverDecorSvg(tpl.art, t.accent)}
      <button type="button" class="fav-heart-btn ${isFav ? 'is-fav' : ''}" data-fav-tpl="${esc(tpl.id)}" aria-label="Save ${esc(tpl.name)} to favorites" aria-pressed="${isFav}">
        <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
      <div class="gallery-cover-text ${alignRight ? 'align-right' : 'align-center'}">
        <div class="gallery-cover-title">${esc(line1)}${line2 ? `<br>${esc(line2)}` : ''}</div>
        <div class="gallery-cover-divider" style="color:${t.accent};">
          <span class="gcd-line" style="background:${t.accent};"></span>
          <span class="gcd-diamond"></span>
          <span class="gcd-line" style="background:${t.accent};"></span>
        </div>
      </div>
    </div>`;
  }

  function renderMiniThumb(templateId, titleOverride) {
    const tpl = window.STUDIO_DATA.templates.find((t) => t.id === templateId) || window.STUDIO_DATA.templates[0];
    const t = THEMES[tpl.theme] || THEMES['espresso-gold'];
    const label = titleOverride || tpl.defaults.headline;
    return `<div class="invite-thumb" style="background:${t.bg};color:${t.ink};border-color:${t.frame};">
      <div class="invite-thumb-inner" style="border-color:${t.frame};">
        <span class="invite-thumb-occ" style="color:${t.accent};">${esc(tpl.category)}</span>
        <strong class="invite-thumb-title">${esc(label)}</strong>
      </div>
    </div>`;
  }

  function renderFullCard(templateId, fields, mode = 'card') {
    const tpl = window.STUDIO_DATA.templates.find((t) => t.id === templateId) || window.STUDIO_DATA.templates[0];
    const t = THEMES[tpl.theme] || THEMES['espresso-gold'];
    const data = { ...tpl.defaults, ...fields };
    const dateLine = formatDate(data.date);
    const timeLine = formatTime(data.time);

    return `<div class="invite-canvas ${mode === 'mobile' ? 'is-mobile' : 'is-card'}" style="background:${t.bg};color:${t.ink};border-color:${t.frame};">
      <div class="invite-inner-frame" style="border-color:${t.frame};">
        <div class="invite-top-meta" style="color:${t.accent};">${esc(data.occasion)}</div>
        ${motifSvg(t.motif, t.accent)}
        <h3 class="invite-headline" style="color:${t.ink};">${esc(data.headline || 'Your Event Title')}</h3>
        <p class="invite-subtitle" style="color:${t.sub};">${esc(data.subtitle)}</p>
        <div class="invite-details-block" style="border-top-color:${t.frame};border-bottom-color:${t.frame};">
          <div class="invite-detail-row">
            <span class="invite-detail-k" style="color:${t.accent};">When</span>
            <span class="invite-detail-v">${esc(dateLine)}${timeLine ? ' · ' + esc(timeLine) : ''}</span>
          </div>
          <div class="invite-detail-row">
            <span class="invite-detail-k" style="color:${t.accent};">Where</span>
            <span class="invite-detail-v">${esc(data.venue)}</span>
          </div>
        </div>
        ${data.brideParents||data.groomParents?`<p class="invite-note" style="color:${t.sub};">${esc([data.brideParents,data.groomParents].filter(Boolean).join(" · "))}</p>`:""}
        ${data.mainNote?`<p class="invite-note" style="color:${t.sub};">${esc(data.mainNote)}</p>`:""}
        ${data.venueNote?`<p class="invite-note" style="color:${t.sub};">${esc(data.venueNote)}</p>`:""}
        ${data.directions&&/^https?:\/\//i.test(data.directions)?`<p class="invite-note"><a href="${esc(data.directions)}" target="_blank" rel="noopener noreferrer">Open venue directions</a></p>`:data.directions?`<p class="invite-note">${esc(data.directions)}</p>`:""}
        ${data.hosts ? `<p class="invite-note" style="color:${t.sub};">${esc(data.hosts)}</p>` : ''}
        ${window.InviteOCR?.parseSchedule(data.schedule).some(e=>e.name||e.date||e.time||e.venue)?`<div class="invite-schedule" style="border-color:${t.frame};color:${t.ink};"><h4 style="color:${t.accent};">Celebration schedule</h4>${window.InviteOCR.parseSchedule(data.schedule).filter(e=>e.name||e.date||e.time||e.venue).map(e=>`<div><strong>${esc(e.name||"Event")}</strong><span>${esc(e.date?formatDate(e.date):"")}${e.time?" · "+esc(formatTime(e.time)):""}</span>${e.venue?`<span>${esc(e.venue)}</span>`:""}${e.note?`<small>${esc(e.note)}</small>`:""}</div>`).join("")}</div>`:''}
        ${data.note ? `<p class="invite-note" style="color:${t.sub};">${esc(data.note)}</p>` : ''}
        <div class="invite-footer-meta" style="color:${t.accent};">
          ${data.rsvp?`<span>RSVP ${esc(data.rsvp)}</span>`:''}
          <span>${esc(data.language || 'English')}</span>
        </div>
      </div>
    </div>`;
  }

  return { renderGalleryCover, renderMiniThumb, renderFullCard, formatDate, formatTime };
})();
