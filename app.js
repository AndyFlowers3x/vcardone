'use strict';

// ─── Supabase Setup ─────────────────────────────
const SUPABASE_URL = 'https://ehuflydbczgzhcuqofcr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5mPtz4OkuKxRQv7Ra8efWw_sWr23A8h';
const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
let currentUser = null;
let currentVCardId = null;

async function saveVCardToCloud() {
  if (!supabaseClient || !currentUser) return;
  const toggles = {
    wa: tog(TOG.wa), email: tog(TOG.email), call: tog(TOG.call),
    linkedin: tog(TOG.linkedin), web: tog(TOG.web),
    instagram: tog(TOG.instagram), twitter: tog(TOG.twitter)
  };
  
  const payload = {
    user_id: currentUser.id,
    layout: val(F.layout),
    color: val(F.color),
    name: val(F.name), job: val(F.job), company: val(F.company),
    location: val(F.location), bio: val(F.bio),
    phone: val(F.phone), email: val(F.email), linkedin: val(F.linkedin), web: val(F.url),
    paymentLabel: val(F.paymentLabel), paymentUrl: val(F.paymentUrl),
    toggles: toggles,
    profile_url: state.profileDataUrl,
    banner_url: state.bannerDataUrl
  };

  if (currentVCardId) {
    await supabaseClient.from('vcards').update(payload).eq('id', currentVCardId);
  } else {
    const { data, error } = await supabaseClient.from('vcards').insert(payload).select().single();
    if (data) currentVCardId = data.id;
  }
}

let saveTimeout = null;
function queueSave() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveVCardToCloud, 2000);
}

// ─── State ─────────────────────────────────
const state = {
  profileDataUrl: null,
  bannerDataUrl:  null,
};

// ─── Field Refs ─────────────────────────────
const F = {
  name:      () => document.getElementById('f-name'),
  job:       () => document.getElementById('f-job'),
  company:   () => document.getElementById('f-company'),
  location:  () => document.getElementById('f-location'),
  bio:       () => document.getElementById('f-bio'),
  phone:     () => document.getElementById('f-phone'),
  call:      () => document.getElementById('f-call'),
  email:     () => document.getElementById('f-email'),
  linkedin:  () => document.getElementById('f-linkedin'),
  url:       () => document.getElementById('f-url'),
  instagram: () => document.getElementById('f-instagram'),
  twitter:   () => document.getElementById('f-twitter'),
  paymentLabel: () => document.getElementById('f-payment-label'),
  paymentUrl:   () => document.getElementById('f-payment-url'),
  color:     () => document.getElementById('f-color'),
  layout:    () => document.getElementById('f-layout'),
};

// Toggle refs
const TOG = {
  wa:        () => document.getElementById('tog-wa'),
  email:     () => document.getElementById('tog-email'),
  call:      () => document.getElementById('tog-call'),
  linkedin:  () => document.getElementById('tog-linkedin'),
  web:       () => document.getElementById('tog-web'),
  instagram: () => document.getElementById('tog-instagram'),
  twitter:   () => document.getElementById('tog-twitter'),
  qr:        () => document.getElementById('tog-qr'),
  payment:   () => document.getElementById('tog-payment'),
};

// Preview refs
const CP = {
  name:      () => document.getElementById('cp-name'),
  job:       () => document.getElementById('cp-job'),
  location:  () => document.getElementById('cp-location'),
  locationTxt:()=> document.getElementById('cp-location-text'),
  bio:       () => document.getElementById('cp-bio'),
  banner:    () => document.getElementById('cp-banner'),
  bannerImg: () => document.getElementById('cp-banner-img'),
  avatar:    () => document.getElementById('cp-avatar'),
  avatarImg: () => document.getElementById('cp-avatar-img'),
  avatarInit:()=> document.getElementById('cp-avatar-initials'),
  cardPage:  () => document.getElementById('card-page'),
  wa:        () => document.getElementById('cp-wa'),
  call:      () => document.getElementById('cp-call'),
  email:     () => document.getElementById('cp-email'),
  linkedin:  () => document.getElementById('cp-linkedin'),
  web:       () => document.getElementById('cp-web'),
  instagram: () => document.getElementById('cp-instagram'),
  twitter:   () => document.getElementById('cp-twitter'),
  payment:   () => document.getElementById('cp-payment'),
  paymentTxt:() => document.getElementById('cp-payment-text'),
  qrWrap:    () => document.getElementById('cp-qr-wrap'),
};

// ─── Utils ─────────────────────────────────
function getInitials(name) {
  if (!name) return 'VC';
  const p = name.trim().split(/\s+/);
  return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function lighten(hex, amt) {
  const c = hex.replace('#', '');
  const num = parseInt(c, 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * amt));
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(255 * amt));
  const b = Math.min(255, (num & 0xff) + Math.round(255 * amt));
  return `rgb(${r},${g},${b})`;
}

function val(fn) { const el = fn(); return el ? el.value.trim() : ''; }
function tog(fn) { const el = fn(); return el ? el.checked : false; }
function set(id, v) { const el = document.getElementById(id); if (el) el.value = v || ''; }

// ─── Sync Preview ───────────────────────────
function syncPreview() {
  const name    = val(F.name);
  const job     = val(F.job);
  const company = val(F.company);
  const location= val(F.location);
  const bio     = val(F.bio);
  const phone   = val(F.phone);
  const callNum = val(F.call);
  const email   = val(F.email);
  const linkedin= val(F.linkedin);
  const url     = val(F.url);
  const instagram=val(F.instagram);
  const twitter = val(F.twitter);
  const pLabel  = val(F.paymentLabel) || 'Payment';
  const pUrl    = val(F.paymentUrl) || '#';
  const color   = val(F.color) || '#aa7444';

  const initials = getInitials(name);
  const displayName = name || 'Your Name';
  const jobLine = [job, company].filter(Boolean).join(' · ') || 'Job · Company';

  // ── Identity ──
  setText(CP.name(), displayName);
  setText(CP.job(), jobLine);
  showHide(CP.location(), !!location);
  setText(CP.locationTxt(), location);
  showHide(CP.bio(), !!bio);
  setText(CP.bio(), bio);

  // ── Avatar ──
  const avatarEl   = CP.avatar();
  const avatarImg  = CP.avatarImg();
  const avatarInit = CP.avatarInit();
  if (avatarInit) avatarInit.textContent = initials;
  if (avatarImg) {
    if (state.profileDataUrl) {
      avatarImg.src = state.profileDataUrl;
      avatarImg.style.display = 'block';
      if (avatarInit) avatarInit.style.display = 'none';
    } else {
      avatarImg.style.display = 'none';
      if (avatarInit) avatarInit.style.display = '';
    }
  }

  // ── Sidebar avatar ──
  const sidebarAv = document.getElementById('sidebar-avatar');
  if (sidebarAv) {
    if (state.profileDataUrl) {
      sidebarAv.innerHTML = `<img src="${state.profileDataUrl}" alt="">`;
    } else {
      sidebarAv.textContent = initials;
      sidebarAv.style.background = color;
    }
  }

  // ── Banner ──
  const bannerEl = CP.banner();
  const bannerImg = CP.bannerImg();
  if (bannerEl) {
    if (state.bannerDataUrl) {
      bannerEl.classList.add('has-image');
      if (bannerImg) { bannerImg.src = state.bannerDataUrl; bannerImg.style.display = 'block'; }
    } else {
      bannerEl.classList.remove('has-image');
      if (bannerImg) bannerImg.style.display = 'none';
      // Apply accent color to banner gradient
      bannerEl.style.background = `linear-gradient(135deg, ${lighten(color, 0.45)} 0%, ${lighten(color, 0.3)} 100%)`;
    }
  }

  // ── Avatar color (when no photo) ──
  if (avatarEl && !state.profileDataUrl) {
    avatarEl.style.background = `linear-gradient(135deg, ${lighten(color, 0.25)}, ${color})`;
  }

  // ── Color accent on card ──
  document.documentElement.style.setProperty('--blue', color);
  const saveBtn = document.getElementById('cp-save-btn');
  if (saveBtn) saveBtn.style.background = `linear-gradient(135deg, ${lighten(color, 0.1)}, ${color})`;

  // ── Social Links ──
  syncLink(CP.wa(),        tog(TOG.wa),        phone ? `https://wa.me/${phone.replace(/\D/g,'')}` : '#');
  syncLink(CP.call(),      tog(TOG.call),       (callNum || phone) ? `tel:${callNum || phone}` : '#');
  syncLink(CP.email(),     tog(TOG.email),      email ? `mailto:${email}` : '#');
  syncLink(CP.linkedin(),  tog(TOG.linkedin),   linkedin || '#');
  syncLink(CP.web(),       tog(TOG.web),        url || '#');
  syncLink(CP.instagram(), tog(TOG.instagram),  instagram || '#');
  syncLink(CP.twitter(),   tog(TOG.twitter),    twitter || '#');
  syncLink(CP.payment(),   tog(TOG.payment),    pUrl);
  setText(CP.paymentTxt(), pLabel);
  showHide(CP.qrWrap(), tog(TOG.qr));

  // ── Social row dim ──
  updateSocialRows();

  // ── QR ──
  const shareLink = currentVCardId 
    ? `${window.location.origin}${window.location.pathname}?id=${currentVCardId}`
    : (url || phone || 'https://vcard.com');
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(shareLink)}`;
  const qrImg = document.getElementById('qr-img');
  if (qrImg) qrImg.src = qrSrc;
  const cpQrImg = document.getElementById('cp-qr-img');
  if (cpQrImg) cpQrImg.src = qrSrc;

  // ── Layout & Background ──
  const card = CP.cardPage();
  if (card) {
    const isH = val(F.layout) === 'horizontal';
    card.classList.toggle('horizontal-layout', isH);
  }

  // ── Panel badge ──
  const badge = document.getElementById('panel-badge');
  if (badge) badge.textContent = name || 'Your Name';
}

function setText(el, text) { if (el) el.textContent = text; }
function showHide(el, show) { if (el) el.style.display = show ? '' : 'none'; }
function syncLink(el, visible, href) {
  if (!el) return;
  el.style.display = visible ? '' : 'none';
  el.href = href;
}

function updateSocialRows() {
  Object.keys(TOG).forEach(key => {
    const togEl = TOG[key]();
    const row = document.getElementById(`row-${key}`);
    if (row && togEl) row.classList.toggle('disabled', !togEl.checked);
    const fields = document.getElementById(`fields-${key}`);
    if (fields) fields.style.display = togEl && togEl.checked ? '' : 'none';
  });
}

function syncOrder() {
  const cpLinks = document.getElementById('cp-links');
  if (!cpLinks) return;
  const rows = document.querySelectorAll('.social-row');
  rows.forEach(row => {
    const key = row.dataset.key;
    const linkEl = document.getElementById(`cp-${key}`);
    if (linkEl) cpLinks.appendChild(linkEl);
  });
  scheduleSave();
}

function initSort() {
  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('.social-row');
      if (!row) return;
      if (btn.classList.contains('move-up') && row.previousElementSibling && row.previousElementSibling.classList.contains('social-row')) {
        row.parentNode.insertBefore(row, row.previousElementSibling);
      } else if (btn.classList.contains('move-down') && row.nextElementSibling && row.nextElementSibling.classList.contains('social-row')) {
        row.parentNode.insertBefore(row.nextElementSibling, row);
      }
      syncOrder();
    });
  });
}

// ─── VCF Download ─────────────────────────────
function buildVCF() {
  const name    = val(F.name) || 'Contact';
  const job     = val(F.job);
  const company = val(F.company);
  const phone   = val(F.phone);
  const email   = val(F.email);
  const linkedin= val(F.linkedin);
  const url     = val(F.url);
  const parts = name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.slice(1).join(' ') : '';
  const first = parts[0];
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `FN:${name}`,
    `N:${last};${first};;;`,
    job && `TITLE:${job}`,
    company && `ORG:${company}`,
    phone && `TEL;TYPE=CELL:${phone}`,
    email && `EMAIL;TYPE=INTERNET:${email}`,
    linkedin && `URL;TYPE=LinkedIn:${linkedin}`,
    url && `URL;TYPE=Website:${url}`,
    'END:VCARD',
  ].filter(Boolean).join('\r\n');
  return lines;
}

function downloadVCF() {
  const vcf = buildVCF();
  const blob = new Blob([vcf], { type: 'text/vcard' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(val(F.name) || 'contact').replace(/\s+/g,'_')}.vcf`;
  a.click();
  URL.revokeObjectURL(a.href);
}

window.previewDownloadVCF = downloadVCF;

// ─── Generate HTML Card ───────────────────────
function generateHTML() {
  const name     = val(F.name)     || 'Your Name';
  const job      = val(F.job)      || '';
  const company  = val(F.company)  || '';
  const phone    = val(F.phone)    || '';
  const email    = val(F.email)    || '';
  const linkedin = val(F.linkedin) || '';
  const url      = val(F.url)      || '';
  const instagram= val(F.instagram)|| '';
  const twitter  = val(F.twitter)  || '';
  const pLabel   = val(F.paymentLabel) || 'Payment';
  const pUrl     = val(F.paymentUrl) || '#';
  const color    = val(F.color)    || '#aa7444';
  const initials = getInitials(name);
  const jobLine  = [job, company].filter(Boolean).join(' · ');
  const profileSrc = state.profileDataUrl || '';
  const bannerSrc  = state.bannerDataUrl  || '';
  const isH = val(F.layout) === 'horizontal';
  const showQr = tog(TOG.qr);

  const linkHtmlMap = {
    wa: tog(TOG.wa) && phone ? `<a href="https://wa.me/${phone.replace(/\D/g,'')}" class="cl"><div class="ci" style="background:linear-gradient(145deg,#25d366,#128c7e)"><i class="fab fa-whatsapp"></i></div>WhatsApp</a>` : '',
    call: tog(TOG.call) ? `<a href="tel:${phone}" class="cl"><div class="ci" style="background:linear-gradient(145deg,#4caf50,#2e7d32)"><i class="fas fa-phone"></i></div>Call</a>` : '',
    email: tog(TOG.email) && email ? `<a href="mailto:${email}" class="cl"><div class="ci" style="background:linear-gradient(145deg,#2196f3,#1565c0)"><i class="far fa-envelope"></i></div>Email</a>` : '',
    linkedin: tog(TOG.linkedin) && linkedin ? `<a href="${linkedin}" class="cl" target="_blank"><div class="ci" style="background:linear-gradient(145deg,#0a66c2,#004182)"><i class="fab fa-linkedin-in"></i></div>LinkedIn</a>` : '',
    web: tog(TOG.web) && url ? `<a href="${url}" class="cl" target="_blank"><div class="ci" style="background:linear-gradient(145deg,#6366f1,#4338ca)"><i class="fas fa-globe"></i></div>Website</a>` : '',
    instagram: tog(TOG.instagram) && instagram ? `<a href="${instagram}" class="cl" target="_blank"><div class="ci" style="background:linear-gradient(145deg,#e1306c,#833ab4)"><i class="fab fa-instagram"></i></div>Instagram</a>` : '',
    twitter: tog(TOG.twitter) && twitter ? `<a href="${twitter}" class="cl" target="_blank"><div class="ci" style="background:#000"><i class="fab fa-x-twitter"></i></div>X</a>` : '',
    payment: tog(TOG.payment) ? `<a href="${pUrl}" class="cl" target="_blank" style="background:linear-gradient(135deg,#f59e0b,#d97706);border:none;"><div class="ci" style="background:rgba(255,255,255,0.2)"><i class="fas fa-credit-card"></i></div>${pLabel}</a>` : ''
  };

  const orderedKeys = Array.from(document.querySelectorAll('.social-row')).map(r => r.dataset.key);
  const links = orderedKeys.map(k => linkHtmlMap[k]).filter(Boolean).join('\n    ');

  const horizontalCss = isH ? `
.av{position:absolute;top:40px;left:20px;transform:none;width:60px;height:60px;border:3px solid #000;box-shadow:0 2px 8px rgba(0,0,0,0.15)}
.hd{height:80px}
.id{padding:10px 14px 12px 95px;text-align:left}
.nm{font-size:17px;margin-bottom:2px}
.jb{font-size:11px}
` : '';

  const headerHtml = `<div class="hd">${bannerSrc ? `<img src="${bannerSrc}" style="width:100%;height:100%;object-fit:cover;">` : ''}</div><div class="av">${profileSrc ? `<img src="${profileSrc}" alt="">` : initials}</div><div class="id"><div class="nm">${name}</div><div class="jb">${jobLine}</div></div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name} — Digital Business Card</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',sans-serif;background:#000;min-height:100vh;display:flex;justify-content:center;padding:20px}
.card{max-width:420px;width:100%;background:#000;border-radius:20px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,0.12)}
.hd{height:110px;background:linear-gradient(135deg,${lighten(color,0.45)},${lighten(color,0.3)});position:relative;overflow:hidden}
${bannerSrc ? `.hd{background:url('${bannerSrc}') center/cover no-repeat}` : ''}
.av{position:absolute;bottom:-38px;left:50%;transform:translateX(-50%);width:80px;height:80px;border-radius:50%;border:4px solid #000;background:linear-gradient(135deg,${lighten(color,0.25)},${color});color:#fff;font-size:30px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden}
.av img{width:100%;height:100%;object-fit:cover}
.id{text-align:left;padding:50px 20px 12px}
.nm{font-size:22px;font-weight:800;color:#fff;margin-bottom:4px}
.jb{font-size:13px;color:#aaa}
.sv{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 28px);margin:0 14px 12px;padding:14px;border-radius:14px;border:none;background:linear-gradient(135deg,${lighten(color,0.1)},${color});color:#fff;font-size:14px;font-weight:700;cursor:pointer;text-decoration:none}
.ls{display:flex;flex-direction:column;gap:12px;padding:10px 20px 20px}
.cl{display:flex;flex-direction:row;align-items:center;gap:16px;text-decoration:none;color:#fff;font-size:14px;font-weight:600;width:100%;background:#1c1c1e;border-radius:12px;padding:10px 14px;transition:transform 0.2s}
.cl::before{content:'⋮⋮';color:#555;font-size:16px;letter-spacing:-2px;margin-right:-4px}
.ci{width:40px;height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px}
.ft{display:flex;align-items:center;justify-content:space-between;padding:8px 14px 14px}
.pw{font-size:9px;color:#8e8e93;font-style:italic}
.qw{display:flex;justify-content:center;padding:14px}
${horizontalCss}
</style>
</head>
<body>
<div class="card">
  ${headerHtml}

  <a href="${phone ? `https://wa.me/${phone.replace(/\D/g,'')}` : '#'}" class="sv"><i class="fas fa-user-plus"></i> Save Contact</a>
  <div class="ls">${links}</div>
  ${(url && showQr) ? `<div class="qw"><img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}" width="200" height="200" style="border-radius:12px;border:1px solid #e0e0e0;padding:8px;background:#fff" alt="QR"></div>` : ''}
  <div class="ft"><span class="pw">Powered by <strong>vCarrd</strong></span></div>
</div>
</body>
</html>`;
}

// ─── Photo Upload ─────────────────────────────
function handlePhotoUpload(inputId, type) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target.result;
      if (type === 'profile') {
        state.profileDataUrl = dataUrl;
        // Update editor preview
        const prev = document.getElementById('profile-preview');
        const img  = document.getElementById('profile-img');
        const init = prev ? prev.querySelector('span') : null;
        if (img)  { img.src = dataUrl; img.style.display = 'block'; }
        if (init) init.style.display = 'none';
        const rmBtn = document.getElementById('remove-profile');
        if (rmBtn) rmBtn.style.display = 'inline-flex';
      } else {
        state.bannerDataUrl = dataUrl;
        const wrap = document.getElementById('banner-img-wrap');
        const bannerPrev = document.getElementById('banner-preview');
        if (bannerPrev) {
          bannerPrev.innerHTML = `<img src="${dataUrl}" alt="" style="width:100%;height:100%;object-fit:cover;">`;
        }
        const rmBtn = document.getElementById('remove-banner');
        if (rmBtn) rmBtn.style.display = 'inline-flex';
      }
      syncPreview();
    };
    reader.readAsDataURL(file);
  });
}

window.removePhoto = function(type) {
  if (type === 'profile') {
    state.profileDataUrl = null;
    const prev = document.getElementById('profile-preview');
    const img  = document.getElementById('profile-img');
    if (prev) {
      const init = prev.querySelector('span');
      if (init) init.style.display = '';
      if (img)  img.style.display = 'none';
    }
    const rmBtn = document.getElementById('remove-profile');
    if (rmBtn) rmBtn.style.display = 'none';
    document.getElementById('input-profile').value = '';
  } else {
    state.bannerDataUrl = null;
    const bannerPrev = document.getElementById('banner-preview');
    if (bannerPrev) bannerPrev.innerHTML = `<div class="banner-preview-inner" id="banner-img-wrap"><i class="fas fa-panorama"></i><span>No banner</span></div>`;
    const rmBtn = document.getElementById('remove-banner');
    if (rmBtn) rmBtn.style.display = 'none';
    document.getElementById('input-banner').value = '';
  }
  syncPreview();
};

// ─── Sidebar Navigation ───────────────────────
function initSidebar() {
  const sectionTitles = {
    'sec-personal': 'Personal Info',
    'sec-contact':  'Contact Links',
    'sec-premium':  'Premium Features',
    'sec-design':   'Design & Color',
    'sec-photo':    'Photos',
    'sec-share':    'Share & Export',
  };

  function switchSection(secId) {
    document.querySelectorAll('.form-section').forEach(s => s.classList.toggle('active', s.id === secId));
    document.querySelectorAll('.sidebar-item[data-sec]').forEach(b => b.classList.toggle('active', b.dataset.sec === secId));
    document.querySelectorAll('.bnav-item[data-sec]').forEach(b => b.classList.toggle('active', b.dataset.sec === secId));
    const titleEl = document.getElementById('panel-title');
    if (titleEl) titleEl.textContent = sectionTitles[secId] || '';
  }

  document.querySelectorAll('.sidebar-item[data-sec], .bnav-item[data-sec]').forEach(btn => {
    btn.addEventListener('click', () => switchSection(btn.dataset.sec));
  });
}

// ─── Demo Data ────────────────────────────────
function loadDemo() {
  set('f-name',      'Andy Flores');
  set('f-job',       'Sales Director');
  set('f-company',   'Tech Solutions Inc.');
  set('f-location',  'Mexico City, MX');
  set('f-bio',       'Helping B2B companies grow their pipeline with smart automation and strategy.');
  set('f-phone',     '5215512345678');
  set('f-email',     'gandy3707@gmail.com');
  set('f-linkedin',  'https://linkedin.com/in/andyflores');
  set('f-url',       'https://mycard.vcarrd.com');
  set('f-payment-label', 'Pay Consulting Fee');
  set('f-payment-url', 'https://paypal.me/andy');
  set('f-color',     '#aa7444');
  const hexEl = document.getElementById('color-hex-val');
  if (hexEl) hexEl.textContent = '#aa7444';
  const togs = ['tog-wa','tog-email','tog-call','tog-linkedin','tog-web','tog-payment','tog-qr'];
  togs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.checked = true;
  });
  ['tog-instagram','tog-twitter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.checked = false;
  });
  syncPreview();
}

// ─── Color Swatches ───────────────────────────
function initSwatches() {
  const hexEl = document.getElementById('color-hex-val');
  document.querySelectorAll('.swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach(s => s.classList.remove('sel'));
      sw.classList.add('sel');
      const colorEl = F.color();
      if (colorEl) colorEl.value = sw.dataset.c;
      if (hexEl) hexEl.textContent = sw.dataset.c;
      syncPreview();
    });
  });
  const colorEl = F.color();
  if (colorEl) {
    colorEl.addEventListener('input', () => {
      if (hexEl) hexEl.textContent = colorEl.value;
      syncPreview();
    });
  }
}

// ─── Social Toggle Listeners ──────────────────
function initToggles() {
  Object.keys(TOG).forEach(key => {
    const el = TOG[key]();
    if (el) el.addEventListener('change', () => { syncPreview(); });
  });
}

// ─── Input Listeners ─────────────────────────
function initInputs() {
  const ids = ['f-name','f-job','f-company','f-location','f-bio','f-phone','f-call','f-email','f-linkedin','f-url','f-instagram','f-twitter','f-payment-label','f-payment-url','f-layout'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', syncPreview);
  });
  const layout = F.layout();
  if (layout) layout.addEventListener('change', syncPreview);
}
// ─── Download Limit Logic ─────────────────────
const MAX_BASIC_DOWNLOADS = 10;
function updateDownloadUI() {
  const devTog = document.getElementById('dev-tog-premium');
  const isPremium = devTog && devTog.checked;
  const banner = document.getElementById('dl-limit-banner');
  const reached = document.getElementById('dl-limit-reached');
  const countSpan = document.getElementById('dl-count');
  const progressFill = document.getElementById('dl-progress-fill');
  const remainingSpan = document.getElementById('dl-remaining');

  if (isPremium) {
    if (banner) banner.style.display = 'none';
    if (reached) reached.style.display = 'none';
    return;
  }

  let count = parseInt(localStorage.getItem('vcard_dl_count') || '0', 10);
  if (count > MAX_BASIC_DOWNLOADS) count = MAX_BASIC_DOWNLOADS;

  if (banner) banner.style.display = 'flex';
  if (countSpan) countSpan.textContent = count;
  if (remainingSpan) remainingSpan.textContent = MAX_BASIC_DOWNLOADS - count;
  if (progressFill) progressFill.style.width = `${(count / MAX_BASIC_DOWNLOADS) * 100}%`;

  if (count >= MAX_BASIC_DOWNLOADS) {
    if (banner) banner.style.display = 'none';
    if (reached) reached.style.display = 'block';
  } else {
    if (reached) reached.style.display = 'none';
  }
}

function checkDownloadLimit() {
  const devTog = document.getElementById('dev-tog-premium');
  const isPremium = devTog && devTog.checked;
  if (isPremium) return true;

  let count = parseInt(localStorage.getItem('vcard_dl_count') || '0', 10);
  if (count >= MAX_BASIC_DOWNLOADS) {
    document.getElementById('sec-share').scrollIntoView({ behavior: 'smooth' });
    const reached = document.getElementById('dl-limit-reached');
    if (reached) {
      reached.style.transform = 'scale(1.05)';
      setTimeout(() => reached.style.transform = 'scale(1)', 300);
    }
    return false;
  }
  count++;
  localStorage.setItem('vcard_dl_count', count);
  updateDownloadUI();
  return true;
}

// ─── Action Buttons ───────────────────────────
function initButtons() {
  // Demo
  const demoBtn = document.getElementById('btn-demo');
  if (demoBtn) demoBtn.addEventListener('click', loadDemo);

  // VCF
  const vcfCard = document.getElementById('btn-vcf');
  if (vcfCard) vcfCard.addEventListener('click', () => {
    if (!checkDownloadLimit()) return;
    if (typeof downloadVCF === 'function') downloadVCF();
  });

  // View Code
  const codeCard = document.getElementById('btn-view-code');
  if (codeCard) codeCard.addEventListener('click', () => {
    // ── Sync Export Output ──
    const codeOut = document.getElementById('code-output');
    if (codeOut) codeOut.value = generateHTML();
    
    // ── Queue Cloud Save ──
    queueSave();
    const modal = document.getElementById('code-modal');
    if (modal) modal.classList.add('open');
  });

  // New Card
  const newCard = document.getElementById('btn-create-card');
  if (newCard) newCard.addEventListener('click', () => {
    const ids = ['f-name','f-job','f-company','f-location','f-bio','f-phone','f-call','f-email','f-linkedin','f-url','f-instagram','f-twitter','f-payment-label','f-payment-url'];
    ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    state.profileDataUrl = null;
    state.bannerDataUrl  = null;
    syncPreview();
  });

  // Descargar como imagen
  window.downloadCardAsImage = function() {
    const card = document.getElementById('card-page');
    if (!card) return;
    const btn = document.getElementById('btn-download-image');
    let originalHtml = '';
    if (btn) {
      originalHtml = btn.innerHTML;
      btn.innerHTML = '<div class="share-action-icon" style="background:linear-gradient(135deg,#ff9f0a,#bf7500)"><i class="fas fa-spinner fa-spin"></i></div><div class="share-action-info"><div class="share-action-title">Generando Imagen...</div><div class="share-action-sub">Espera un momento</div></div>';
    }
    html2canvas(card, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      scale: 2
    }).then(canvas => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${(val(F.name) || 'vcard').replace(/\s+/g,'_')}.png`;
      a.click();
      if (btn) btn.innerHTML = originalHtml;
    }).catch(err => {
      console.error(err);
      alert('Error al generar la imagen: ' + err.message);
      if (btn) btn.innerHTML = originalHtml;
    });
  };

  const dlImgBtn = document.getElementById('btn-download-image');
  if (dlImgBtn) dlImgBtn.addEventListener('click', () => {
    if (!checkDownloadLimit()) return;
    downloadCardAsImage();
  });

  // Compartir Enlace & QR
  const shareModalBtn = document.getElementById('btn-share-modal');
  if (shareModalBtn) {
    shareModalBtn.addEventListener('click', () => {
      if (!checkDownloadLimit()) return;
      const modal = document.getElementById('qr-modal');
      if (modal) {
        const shareLink = currentVCardId 
          ? `${window.location.origin}${window.location.pathname}?id=${currentVCardId}`
          : `${window.location.origin}${window.location.pathname}`;
        
        const linkInput = document.getElementById('share-link-input');
        if (linkInput) linkInput.value = shareLink;
        
        const miniName = document.getElementById('mini-name');
        const miniJob = document.getElementById('mini-job');
        const miniBanner = document.getElementById('mini-banner');
        const miniAvatar = document.getElementById('mini-avatar');
        
        if (miniName) miniName.textContent = val(F.name) || 'Your Name';
        if (miniJob) miniJob.textContent = [val(F.job), val(F.company)].filter(Boolean).join(' · ') || 'Job Title';
        
        if (miniBanner) {
          if (state.bannerDataUrl) {
            miniBanner.style.backgroundImage = `url(${state.bannerDataUrl})`;
            miniBanner.style.backgroundSize = 'cover';
            miniBanner.style.backgroundPosition = 'center';
          } else {
            miniBanner.style.background = `linear-gradient(135deg, ${val(F.color) || '#aa7444'} 0%, ${lighten(val(F.color) || '#aa7444', -0.2)} 100%)`;
          }
        }
        
        if (miniAvatar) {
          if (state.profileDataUrl) {
            miniAvatar.innerHTML = `<img src="${state.profileDataUrl}" style="width:100%; height:100%; object-fit:cover;">`;
          } else {
            miniAvatar.innerHTML = getInitials(val(F.name));
            miniAvatar.style.background = val(F.color) || '#aa7444';
          }
        }
        
        const qrImg = document.getElementById('qr-img');
        if (qrImg) {
          qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareLink)}`;
        }
        
        modal.classList.add('open');
      }
    });
  }

  // Copy share link
  const copyShareLinkBtn = document.getElementById('btn-copy-share-link');
  if (copyShareLinkBtn) {
    copyShareLinkBtn.addEventListener('click', () => {
      const linkInput = document.getElementById('share-link-input');
      if (linkInput) {
        navigator.clipboard.writeText(linkInput.value).then(() => {
          copyShareLinkBtn.innerHTML = '<i class="fas fa-check"></i>';
          setTimeout(() => { copyShareLinkBtn.innerHTML = '<i class="far fa-copy"></i> Copiar'; }, 2000);
        });
      }
    });
  }

  // Scan Me → show QR modal
  const scanBtn = document.getElementById('btn-scan-me');
  if (scanBtn) scanBtn.addEventListener('click', () => {
    if (shareModalBtn) shareModalBtn.click();
  });

  // Copy code
  const copyBtn = document.getElementById('btn-copy-code');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const out = document.getElementById('code-output');
    if (out) navigator.clipboard.writeText(out.value);
    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    setTimeout(() => { copyBtn.innerHTML = '<i class="far fa-copy"></i> Copy Code'; }, 2000);
  });

  // Download HTML
  const dlBtn = document.getElementById('btn-dl-html');
  if (dlBtn) dlBtn.addEventListener('click', () => {
    const html = generateHTML();
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(val(F.name)||'vcard').replace(/\s+/g,'_')}_card.html`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Close modals
  ['qr-modal-close','code-modal-close','premium-modal-close'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
    });
  });
  document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
  });
}

// ─── Auth Logic ───────────────────────────────
async function initAuth() {
  const authWrapper = document.getElementById('auth-wrapper');
  const appShell = document.getElementById('app-shell');
  const tabLogin = document.getElementById('go-login');
  const tabRegister = document.getElementById('go-register');
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');

  // Check URL query params for public view
  const urlParams = new URLSearchParams(window.location.search);
  const cardId = urlParams.get('id');

  if (cardId) {
    document.body.classList.add('public-view');
    if (authWrapper) authWrapper.style.display = 'none';
    if (appShell) appShell.style.display = 'flex';

    if (supabaseClient) {
      const { data, error } = await supabaseClient.from('vcards').select('*').eq('id', cardId).single();
      if (data) {
        applyCardData(data);
      } else {
        alert("Tarjeta no encontrada.");
      }
    }
    return;
  }

  function switchAuthTab(isLogin, e) {
    if(e) e.preventDefault();
    if(formLogin) formLogin.classList.toggle('active', isLogin);
    if(formRegister) formRegister.classList.toggle('active', !isLogin);
  }

  if (tabLogin && tabRegister) {
    tabLogin.addEventListener('click', (e) => switchAuthTab(true, e));
    tabRegister.addEventListener('click', (e) => switchAuthTab(false, e));
  }

  // Bind Google Auth buttons
  document.querySelectorAll('.auth-social-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!supabaseClient) {
        alert("Error: Supabase no está inicializado. Revisa tu conexión a internet o los scripts.");
        return;
      }
      try {
        const { error } = await supabaseClient.auth.signInWithOAuth({ provider: 'google' });
        if (error) alert("Error con Google Auth: " + error.message);
      } catch (err) {
        alert("Excepción: " + err.message);
      }
    });
  });

  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      if (supabaseClient) await supabaseClient.auth.signOut();
    });
  }

  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = formLogin.querySelector('input[type="email"]').value;
      const pass = formLogin.querySelector('input[type="password"]').value;
      const btn = formLogin.querySelector('button[type="submit"]');
      btn.textContent = 'Wait...';
      if(supabaseClient) {
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password: pass });
        if (error) alert(error.message);
      }
      btn.textContent = 'Log In';
    });
  }

  if (formRegister) {
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = formRegister.querySelector('input[type="email"]').value;
      const pass = formRegister.querySelector('input[type="password"]').value;
      const btn = formRegister.querySelector('button[type="submit"]');
      btn.textContent = 'Wait...';
      if(supabaseClient) {
        const { error } = await supabaseClient.auth.signUp({ email, password: pass });
        if (error) alert(error.message);
        else alert('Account created. Check your email or log in if auto-confirmed.');
      }
      btn.textContent = 'Create Account';
    });
  }

  if (supabaseClient) {
    // Check initial session
    try {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (session) {
        currentUser = session.user;
        if(authWrapper) authWrapper.style.display = 'none';
        if(appShell) appShell.style.display = 'flex';
        loadVCardFromCloud();
      } else {
        // No session — dev/offline mode: show editor directly
        console.info('No active session. Running in dev/offline mode.');
        if(authWrapper) authWrapper.style.display = 'none';
        if(appShell) appShell.style.display = 'flex';
      }

      supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN') {
          currentUser = session.user;
          if(authWrapper) authWrapper.style.display = 'none';
          if(appShell) appShell.style.display = 'flex';
          loadVCardFromCloud();
        } else if (event === 'SIGNED_OUT') {
          currentUser = null;
          currentVCardId = null;
          if(authWrapper) authWrapper.style.display = 'flex';
          if(appShell) appShell.style.display = 'none';
        }
      });
    } catch(e) {
      console.warn('Supabase auth error, entering dev mode:', e);
      if(authWrapper) authWrapper.style.display = 'none';
      if(appShell) appShell.style.display = 'flex';
    }
  } else {
    // No Supabase → dev/offline mode: skip auth, show editor
    console.info('No Supabase client. Running in dev/offline mode.');
    if(authWrapper) authWrapper.style.display = 'none';
    if(appShell) appShell.style.display = 'flex';
  }
}

function applyCardData(data) {
  if (!data) return;
  set('f-layout', data.layout);
  set('f-color', data.color || '#aa7444');
  set('f-name', data.name);
  set('f-job', data.job);
  set('f-company', data.company);
  set('f-location', data.location);
  set('f-bio', data.bio);
  set('f-phone', data.phone);
  set('f-email', data.email);
  set('f-linkedin', data.linkedin);
  set('f-url', data.web);
  set('f-s1', data.s1);
  set('f-s2', data.s2);
  set('f-s3', data.s3);
  set('f-prospect', data.prospect);
  
  if (data.toggles) {
    if (data.toggles.wa !== undefined && document.getElementById('tog-wa')) document.getElementById('tog-wa').checked = data.toggles.wa;
    if (data.toggles.email !== undefined && document.getElementById('tog-email')) document.getElementById('tog-email').checked = data.toggles.email;
    if (data.toggles.call !== undefined && document.getElementById('tog-call')) document.getElementById('tog-call').checked = data.toggles.call;
    if (data.toggles.linkedin !== undefined && document.getElementById('tog-linkedin')) document.getElementById('tog-linkedin').checked = data.toggles.linkedin;
    if (data.toggles.web !== undefined && document.getElementById('tog-web')) document.getElementById('tog-web').checked = data.toggles.web;
    if (data.toggles.instagram !== undefined && document.getElementById('tog-instagram')) document.getElementById('tog-instagram').checked = data.toggles.instagram;
    if (data.toggles.twitter !== undefined && document.getElementById('tog-twitter')) document.getElementById('tog-twitter').checked = data.toggles.twitter;
  }
  
  state.profileDataUrl = data.profile_url || null;
  state.bannerDataUrl = data.banner_url || null;
  
  syncPreview();
}

async function loadVCardFromCloud() {
  if (!supabaseClient || !currentUser) return;
  const { data, error } = await supabaseClient.from('vcards').select('*').eq('user_id', currentUser.id).single();
  if (data) {
    currentVCardId = data.id;
    applyCardData(data);
  } else {
    // No vcard yet, use default and queue a save
    loadDemo();
  }
}

// ─── Init ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  initSidebar();
  initSwatches();
  initToggles();
  initInputs();
  initButtons();
  handlePhotoUpload('input-profile', 'profile');
  handlePhotoUpload('input-banner',  'banner');

  const devTog = document.getElementById('dev-tog-premium');
  if (devTog) {
    devTog.addEventListener('change', (e) => {
      const isPremium = e.target.checked;
      const unlocked = document.getElementById('premium-unlocked-content');
      const lockScreen = document.getElementById('premium-locked-state');
      if (unlocked) unlocked.style.display = isPremium ? 'block' : 'none';
      if (lockScreen) lockScreen.style.display = isPremium ? 'none' : 'block';
    });
  }

  initSort();
  updateDownloadUI();
  
  if (devTog) {
    devTog.addEventListener('change', updateDownloadUI);
  }
  
  loadDemo();
});
