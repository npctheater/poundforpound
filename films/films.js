// Pound for Pound — Fight Films Web Locker
// Supports clean URLs:
//   poundforpoundvr.com/<username>
//   poundforpoundvr.com/films/<username>
//   poundforpoundvr.com/films/?u=<username>
//   poundforpoundvr.com/films/
// Plus offline interactive Demo Mode (?demo=1) backed by bundled site-v2 fight clips.

const RESERVED_SEGMENTS = new Set([
  'films', 'privacy', 'privacy.html', 'discord', 'index', 'index.html',
  '404', '404.html', 'assets', 'css', 'js', 'img', 'fonts', 'vendor',
  'api', 'v1', 'support', 'about', 'help', 'admin', 'login', 'logout',
  'terms', 'legal', 'robots.txt', 'sitemap.xml', 'favicon.ico', 'cname',
]);

const STATIC_EXT_RE = /\.(?:html?|css|m?js|webp|png|jpe?g|gif|svg|ico|mp4|webm|m4a|woff2?|ttf|json|xml|txt|map)$/i;
const HANDLE_RE = /^[a-z0-9_.-]{3,32}$/;
const DEMO_PASSCODE = 'P4P92K';
const SESSION_PREFIX = 'p4p_films_session_v1:';

// Derive site root from this script's URL (/films/films.js -> /)
const SCRIPT_URL = new URL(import.meta.url);
const SITE_ROOT = new URL('../', SCRIPT_URL);

function siteAsset(relPath) {
  return new URL(relPath.replace(/^\/+/, ''), SITE_ROOT).href;
}

function getApiBase() {
  const params = new URLSearchParams(location.search);
  const queryApi = (params.get('api') || '').trim();
  if (queryApi && /^https?:\/\//i.test(queryApi)) {
    return queryApi.replace(/\/+$/, '');
  }
  const meta = document.querySelector('meta[name="films-api"]');
  if (meta && meta.content) {
    return meta.content.trim().replace(/\/+$/, '');
  }
  return 'https://films.poundforpoundvr.com';
}

function normalizeHandle(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/^@+/, '').toLowerCase();
  if (!HANDLE_RE.test(cleaned)) return '';
  if (cleaned.startsWith('.') || cleaned.endsWith('.') || cleaned.includes('..')) return '';
  if (RESERVED_SEGMENTS.has(cleaned)) return '';
  if (STATIC_EXT_RE.test(cleaned)) return '';
  return cleaned;
}

function parseRoute() {
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') === '1' || params.get('demo') === 'true';
  const forceLocked = params.get('locked') === '1';
  const queryHandle = normalizeHandle(params.get('u') || params.get('handle') || '');

  const rawPath = decodeURIComponent(location.pathname || '/');
  const segments = rawPath.split('/').filter(Boolean);

  // /films or /films/ or /films/index.html
  if (
    segments.length === 0 ||
    (segments.length === 1 && segments[0].toLowerCase() === 'films') ||
    (segments.length === 2 && segments[0].toLowerCase() === 'films' && segments[1].toLowerCase() === 'index.html')
  ) {
    return { kind: 'locker', handle: queryHandle, demo, forceLocked };
  }

  // /films/<username>
  if (segments.length === 2 && segments[0].toLowerCase() === 'films') {
    const h = normalizeHandle(segments[1]);
    if (h) return { kind: 'locker', handle: h, demo, forceLocked };
    return { kind: 'not_found', handle: '', demo: false, forceLocked: false };
  }

  // /<username> (clean root handle route via 404.html)
  if (segments.length === 1) {
    const seg = segments[0];
    if (STATIC_EXT_RE.test(seg) || RESERVED_SEGMENTS.has(seg.toLowerCase())) {
      return { kind: 'not_found', handle: '', demo: false, forceLocked: false };
    }
    const h = normalizeHandle(seg);
    if (h) return { kind: 'locker', handle: h, demo, forceLocked };
  }

  return { kind: 'not_found', handle: '', demo: false, forceLocked: false };
}

function buildDemoClips() {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;
  return [
    {
      clipId: 'demo_ko_cole_r2',
      title: 'Round 2 Left Hook Spotlight',
      opponent: 'Cole',
      result: 'KO R2',
      aspect: '9:16',
      durationMs: 4200,
      bytes: 2550905,
      createdAt: new Date(now - 2 * hour).toISOString(),
      expiresAt: new Date(now + 30 * day).toISOString(),
      videoUrl: siteAsset('assets/video/ko-spotlight.mp4'),
      downloadUrl: siteAsset('assets/video/ko-spotlight.mp4'),
      thumbUrl: siteAsset('assets/video/ko-spotlight.webp'),
    },
    {
      clipId: 'demo_pov_ko_malik',
      title: 'First-Person Counter Finish',
      opponent: 'Malik',
      result: 'KO R3',
      aspect: '9:16',
      durationMs: 17800,
      bytes: 3306118,
      createdAt: new Date(now - 7 * hour).toISOString(),
      expiresAt: new Date(now + 29 * day).toISOString(),
      videoUrl: siteAsset('assets/video/pov-ko.mp4'),
      downloadUrl: siteAsset('assets/video/pov-ko.mp4'),
      thumbUrl: siteAsset('assets/video/pov-ko.webp'),
    },
    {
      clipId: 'demo_slip_cole_r1',
      title: 'Slip Outside & Check Hook',
      opponent: 'Cole',
      result: 'Counter R1',
      aspect: '9:16',
      durationMs: 15600,
      bytes: 3155298,
      createdAt: new Date(now - 26 * hour).toISOString(),
      expiresAt: new Date(now + 28 * day).toISOString(),
      videoUrl: siteAsset('assets/video/pov-slip.mp4'),
      downloadUrl: siteAsset('assets/video/pov-slip.mp4'),
      thumbUrl: siteAsset('assets/video/pov-slip.webp'),
    },
    {
      clipId: 'demo_body_liang_r2',
      title: 'Liver Shot Drop Replay',
      opponent: 'Liang',
      result: 'TKO R2',
      aspect: '9:16',
      durationMs: 21000,
      bytes: 4160023,
      createdAt: new Date(now - 3 * day).toISOString(),
      expiresAt: new Date(now + 27 * day).toISOString(),
      videoUrl: siteAsset('assets/video/clip3.mp4'),
      downloadUrl: siteAsset('assets/video/clip3.mp4'),
      thumbUrl: siteAsset('assets/video/clip3.jpg'),
    },
    {
      clipId: 'demo_wide_liang_exch',
      title: 'Head-Stabilized Pocket Exchange',
      opponent: 'Liang',
      result: 'R2 Highlight',
      aspect: '16:9',
      durationMs: 24400,
      bytes: 4670887,
      createdAt: new Date(now - 4 * day).toISOString(),
      expiresAt: new Date(now + 26 * day).toISOString(),
      videoUrl: siteAsset('assets/video/pov-exchange.mp4'),
      downloadUrl: siteAsset('assets/video/pov-exchange.mp4'),
      thumbUrl: siteAsset('assets/video/pov-exchange.webp'),
    },
    {
      clipId: 'demo_wide_malik_replay',
      title: 'Full-Body Ring Replay Angle',
      opponent: 'Malik',
      result: 'UD · 3 Rds',
      aspect: '16:9',
      durationMs: 28100,
      bytes: 4819300,
      createdAt: new Date(now - 6 * day).toISOString(),
      expiresAt: new Date(now + 24 * day).toISOString(),
      videoUrl: siteAsset('assets/video/hero.mp4'),
      downloadUrl: siteAsset('assets/video/hero.mp4'),
      thumbUrl: siteAsset('img/gal-exchange.webp'),
    },
  ];
}

// ---------- formatting helpers ----------
function formatDuration(ms) {
  const sec = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

function formatTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (24 * 3600 * 1000));
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatDaysLeft(expiresAt) {
  if (!expiresAt) return '30d left';
  const diff = Date.parse(expiresAt) - Date.now();
  if (Number.isNaN(diff)) return '30d left';
  const days = Math.max(1, Math.ceil(diff / (24 * 3600 * 1000)));
  return `${days}d left`;
}

function formatBoutLabel(clip) {
  const parts = [];
  if (clip.opponent) parts.push(`vs ${clip.opponent}`);
  if (clip.result) parts.push(clip.result);
  return parts.length > 0 ? parts.join(' · ') : (clip.title || 'Fight Clip');
}

function formatCountdown(totalSec) {
  const s = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return mins > 0 ? `${mins}:${String(rem).padStart(2, '0')}` : `${rem}s`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- session storage ----------
function loadSession(handle) {
  if (!handle) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + handle);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.token || !parsed.expiresAt) return null;
    if (Date.parse(parsed.expiresAt) <= Date.now() + 15000) {
      sessionStorage.removeItem(SESSION_PREFIX + handle);
      return null;
    }
    return parsed;
  } catch (_e) {
    return null;
  }
}

function saveSession(handle, data) {
  try {
    sessionStorage.setItem(SESSION_PREFIX + handle, JSON.stringify(data));
  } catch (_e) {}
}

function clearSession(handle) {
  try {
    if (handle) sessionStorage.removeItem(SESSION_PREFIX + handle);
  } catch (_e) {}
}

// ---------- main app controller ----------
function initFightFilms() {
  const apiBase = getApiBase();
  const route = parseRoute();

  const elGateView = document.getElementById('view-gate');
  const elVaultView = document.getElementById('view-vault');
  const elNotFoundView = document.getElementById('view-not-found');
  const elTopLockBtn = document.getElementById('top-lock-btn');

  // Gate elements
  const elGateCard = document.getElementById('gate-card');
  const elGateHandleDisplay = document.getElementById('gate-handle-display');
  const elGateHandleValue = document.getElementById('gate-handle-value');
  const elGateSwitchBtn = document.getElementById('gate-switch-btn');
  const elGateHandleField = document.getElementById('gate-handle-field');
  const elGateHandleInput = document.getElementById('gate-handle-input');
  const elGateForm = document.getElementById('gate-form');
  const elCodeCells = [...document.querySelectorAll('.fl-code-cell')];
  const elGateSubmit = document.getElementById('gate-submit');
  const elGateAlert = document.getElementById('gate-alert');
  const elGateDemoHint = document.getElementById('gate-demo-hint');
  const elDemoFillBtn = document.getElementById('demo-fill-btn');

  // Vault elements
  const elVaultHandle = document.getElementById('vault-handle');
  const elVaultCount = document.getElementById('vault-count');
  const elVaultDemoBadge = document.getElementById('vault-demo-badge');
  const elVaultLockBtn = document.getElementById('vault-lock-btn');
  const elFilterBtns = [...document.querySelectorAll('.fl-filter-btn')];
  const elGrid = document.getElementById('film-grid');
  const elVaultEmpty = document.getElementById('vault-empty');

  // Modal elements
  const elModal = document.getElementById('player-modal');
  const elModalDialog = document.getElementById('player-dialog');
  const elModalBout = document.getElementById('modal-bout');
  const elModalPill = document.getElementById('modal-pill');
  const elModalClose = document.getElementById('modal-close');
  const elModalVideo = document.getElementById('modal-video');
  const elModalTitle = document.getElementById('modal-title');
  const elModalSub = document.getElementById('modal-sub');
  const elModalDownload = document.getElementById('modal-download');
  const elModalDeleteWrap = document.getElementById('modal-delete-wrap');
  const elToast = document.getElementById('fl-toast');

  const state = {
    handle: route.handle || (route.demo ? 'ringrat88' : ''),
    editingHandle: !route.handle && !route.demo,
    demo: route.demo,
    token: '',
    expiresAt: '',
    clips: [],
    filter: 'all',
    confirmDeleteId: null,
    activeModalClipId: null,
    rateLimitTimer: null,
    toastTimer: null,
  };

  function showToast(msg) {
    if (!elToast) return;
    elToast.textContent = msg;
    elToast.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      elToast.hidden = true;
    }, 2800);
  }

  function clearAlert() {
    clearInterval(state.rateLimitTimer);
    state.rateLimitTimer = null;
    if (elGateAlert) {
      elGateAlert.hidden = true;
      elGateAlert.textContent = '';
      elGateAlert.classList.remove('is-info');
    }
  }

  function showAlert(msg, { isInfo = false, shake = false } = {}) {
    if (!elGateAlert) return;
    elGateAlert.textContent = msg;
    elGateAlert.classList.toggle('is-info', isInfo);
    elGateAlert.hidden = false;
    if (shake && elGateCard) {
      elGateCard.classList.remove('fl-shake');
      void elGateCard.offsetWidth;
      elGateCard.classList.add('fl-shake');
    }
  }

  function startRateLimitCountdown(retryAfterSec) {
    clearInterval(state.rateLimitTimer);
    let remaining = Math.max(1, Math.ceil(retryAfterSec || 60));
    const render = () => {
      if (remaining <= 0) {
        clearInterval(state.rateLimitTimer);
        state.rateLimitTimer = null;
        elGateSubmit.disabled = false;
        showAlert('You can try unlocking your locker again now.', { isInfo: true });
        return;
      }
      elGateSubmit.disabled = true;
      showAlert(`Too many tries. Wait ${formatCountdown(remaining)} before trying again.`, { shake: false });
      remaining -= 1;
    };
    render();
    state.rateLimitTimer = setInterval(render, 1000);
  }

  function getPasscodeValue() {
    return elCodeCells.map((c) => c.value.trim().toUpperCase()).join('');
  }

  function setPasscodeValue(code) {
    const clean = String(code || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
    elCodeCells.forEach((cell, idx) => {
      cell.value = clean[idx] || '';
      cell.classList.toggle('has-val', Boolean(cell.value));
    });
  }

  function renderGate() {
    elNotFoundView.hidden = true;
    elVaultView.hidden = true;
    elGateView.hidden = false;
    document.body.classList.remove('is-unlocked');
    if (elTopLockBtn) elTopLockBtn.hidden = true;

    const hasLockedHandle = Boolean(state.handle) && !state.editingHandle;
    elGateHandleDisplay.hidden = !hasLockedHandle;
    elGateHandleField.hidden = hasLockedHandle;

    if (hasLockedHandle) {
      elGateHandleValue.innerHTML = `<span class="at">@</span>${escapeHtml(state.handle)}`;
      document.title = `@${state.handle} · Fight Films Locker · Pound for Pound`;
    } else {
      elGateHandleInput.value = state.handle || '';
      document.title = 'Fight Films Locker · Pound for Pound';
    }

    if (elGateDemoHint) {
      elGateDemoHint.hidden = !state.demo;
    }

    setTimeout(() => {
      if (hasLockedHandle && elCodeCells[0]) {
        elCodeCells[0].focus();
      } else if (!hasLockedHandle && elGateHandleInput) {
        elGateHandleInput.focus();
      }
    }, 30);
  }

  function normalizeApiClip(rawClip, handle, token) {
    const tParam = encodeURIComponent(token);
    const videoUrl = rawClip.videoUrl || `${apiBase}${rawClip.videoPath}?t=${tParam}`;
    const downloadUrl = rawClip.downloadUrl || `${apiBase}${rawClip.videoPath}?t=${tParam}&download=1`;
    const thumbUrl = rawClip.thumbUrl || (rawClip.thumbPath ? `${apiBase}${rawClip.thumbPath}?t=${tParam}` : '');
    return {
      clipId: rawClip.clipId,
      title: rawClip.title || 'Fight Clip',
      opponent: rawClip.opponent || '',
      result: rawClip.result || '',
      aspect: rawClip.aspect === '16:9' ? '16:9' : '9:16',
      durationMs: rawClip.durationMs || 0,
      bytes: rawClip.bytes || 0,
      createdAt: rawClip.createdAt || '',
      expiresAt: rawClip.expiresAt || '',
      videoUrl,
      downloadUrl,
      thumbUrl,
      downloadFilename: `p4p-${handle}-${rawClip.clipId}.mp4`,
    };
  }

  function renderVault() {
    elNotFoundView.hidden = true;
    elGateView.hidden = true;
    elVaultView.hidden = false;
    document.body.classList.add('is-unlocked');
    if (elTopLockBtn) elTopLockBtn.hidden = false;

    document.title = `@${state.handle} · Fight Films Locker · Pound for Pound`;
    elVaultHandle.innerHTML = `<span class="at">@</span>${escapeHtml(state.handle)}`;
    const total = state.clips.length;
    elVaultCount.textContent = `${total} ${total === 1 ? 'Clip' : 'Clips'}`;
    if (elVaultDemoBadge) elVaultDemoBadge.hidden = !state.demo;

    const shortsCount = state.clips.filter((c) => c.aspect !== '16:9').length;
    const wideCount = state.clips.filter((c) => c.aspect === '16:9').length;

    elFilterBtns.forEach((btn) => {
      const f = btn.dataset.filter;
      btn.setAttribute('aria-pressed', String(f === state.filter));
      if (f === 'all') btn.textContent = `All (${total})`;
      if (f === '9:16') btn.textContent = `9:16 Shorts (${shortsCount})`;
      if (f === '16:9') btn.textContent = `16:9 Wide (${wideCount})`;
    });

    const filtered = state.clips.filter((c) => {
      if (state.filter === '9:16') return c.aspect !== '16:9';
      if (state.filter === '16:9') return c.aspect === '16:9';
      return true;
    });

    if (filtered.length === 0) {
      elGrid.innerHTML = '';
      elVaultEmpty.hidden = false;
      return;
    }

    elVaultEmpty.hidden = true;
    elGrid.innerHTML = filtered.map((clip) => renderClipCard(clip)).join('');
  }

  function renderClipCard(clip) {
    const isWide = clip.aspect === '16:9';
    const aspectLabel = isWide ? '16:9 WIDE' : '9:16 SHORT';
    const boutLabel = formatBoutLabel(clip);
    const confirming = state.confirmDeleteId === clip.clipId;
    const dlName = clip.downloadFilename || `p4p-${state.handle}-${clip.clipId}.mp4`;

    const thumbHtml = clip.thumbUrl
      ? `<img class="fl-card-poster" src="${escapeHtml(clip.thumbUrl)}" alt="${escapeHtml(boutLabel)}" loading="lazy" decoding="async">`
      : `<div class="fl-card-fallback" aria-hidden="true">FIGHT FILM</div>`;

    const actionsHtml = confirming
      ? `<div class="fl-confirm-row">
           <button type="button" class="fl-confirm-yes" data-action="confirm-delete" data-clip-id="${escapeHtml(clip.clipId)}">Delete Clip</button>
           <button type="button" class="fl-confirm-no" data-action="cancel-delete" data-clip-id="${escapeHtml(clip.clipId)}">Cancel</button>
         </div>`
      : `<a class="pad pad-red fl-dl-btn" href="${escapeHtml(clip.downloadUrl)}" download="${escapeHtml(dlName)}" data-action="download" data-clip-id="${escapeHtml(clip.clipId)}">
           <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 19h16" stroke-linecap="round" stroke-linejoin="round"/></svg>
           <span>Download MP4</span>
         </a>
         <button type="button" class="fl-del-btn" data-action="ask-delete" data-clip-id="${escapeHtml(clip.clipId)}" aria-label="Delete ${escapeHtml(boutLabel)}" title="Delete clip">
           <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13" stroke-linecap="round" stroke-linejoin="round"/></svg>
         </button>`;

    return `
      <article class="fl-card ${isWide ? 'is-wide' : ''}" data-clip-id="${escapeHtml(clip.clipId)}">
        <button type="button" class="fl-card-media" data-action="play" data-clip-id="${escapeHtml(clip.clipId)}" aria-label="Play ${escapeHtml(boutLabel)}">
          ${thumbHtml}
          <span class="fl-aspect-badge">${aspectLabel}</span>
          <span class="fl-dur-badge">${formatDuration(clip.durationMs)}</span>
          <span class="fl-play-orb" aria-hidden="true">
            <svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg>
          </span>
          <div class="fl-card-bout-overlay">
            <h3 class="fl-bout-label">${escapeHtml(boutLabel)}</h3>
          </div>
        </button>
        <div class="fl-card-body">
          <p class="fl-clip-title">${escapeHtml(clip.title)}</p>
          <div class="fl-clip-meta">
            <span>${formatBytes(clip.bytes)}</span>
            <span class="dot" aria-hidden="true">·</span>
            <span>${escapeHtml(formatTimestamp(clip.createdAt))}</span>
            <span class="exp">${escapeHtml(formatDaysLeft(clip.expiresAt))}</span>
          </div>
          <div class="fl-card-actions">
            ${actionsHtml}
          </div>
        </div>
      </article>
    `;
  }

  // ---------- modal player ----------
  function openModal(clipId) {
    const clip = state.clips.find((c) => c.clipId === clipId);
    if (!clip) return;
    state.activeModalClipId = clipId;
    const isWide = clip.aspect === '16:9';

    elModalDialog.classList.toggle('is-portrait', !isWide);
    elModalBout.textContent = formatBoutLabel(clip);
    elModalPill.textContent = isWide ? '16:9 WIDE' : '9:16 SHORT';
    elModalPill.classList.toggle('is-wide', isWide);
    elModalTitle.textContent = clip.title || 'Fight Clip';
    elModalSub.textContent = `${formatDuration(clip.durationMs)} · ${formatBytes(clip.bytes)} · ${formatTimestamp(clip.createdAt)} · ${formatDaysLeft(clip.expiresAt)}`;

    const dlName = clip.downloadFilename || `p4p-${state.handle}-${clip.clipId}.mp4`;
    elModalDownload.href = clip.downloadUrl;
    elModalDownload.setAttribute('download', dlName);

    renderModalDeleteControls(false);

    elModalVideo.pause();
    elModalVideo.poster = clip.thumbUrl || '';
    elModalVideo.src = clip.videoUrl;
    elModalVideo.onloadedmetadata = () => {
      if (state.activeModalClipId !== clipId) return;
      if (Number.isFinite(elModalVideo.duration) && elModalVideo.duration > 0) {
        const ms = Math.round(elModalVideo.duration * 1000);
        elModalSub.textContent = `${formatDuration(ms)} · ${formatBytes(clip.bytes)} · ${formatTimestamp(clip.createdAt)} · ${formatDaysLeft(clip.expiresAt)}`;
      }
    };
    elModalVideo.load();

    elModal.hidden = false;
    document.body.style.overflow = 'hidden';
    elModalClose.focus();
  }

  function renderModalDeleteControls(confirming) {
    const clipId = state.activeModalClipId;
    if (!elModalDeleteWrap || !clipId) return;
    if (confirming) {
      elModalDeleteWrap.innerHTML = `
        <button type="button" class="fl-confirm-yes" style="padding:0 14px" data-modal-action="confirm-delete">Delete Clip</button>
        <button type="button" class="fl-confirm-no" data-modal-action="cancel-delete">Cancel</button>
      `;
    } else {
      elModalDeleteWrap.innerHTML = `
        <button type="button" class="fl-del-btn" data-modal-action="ask-delete" aria-label="Delete clip" title="Delete clip">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      `;
    }
  }

  function closeModal() {
    if (elModal.hidden) return;
    elModal.hidden = true;
    document.body.style.overflow = '';
    elModalVideo.pause();
    elModalVideo.removeAttribute('src');
    elModalVideo.load();
    state.activeModalClipId = null;
  }

  // ---------- unlock / lock / delete actions ----------
  async function handleUnlockSubmit(e) {
    e.preventDefault();
    clearAlert();

    const targetHandle = state.editingHandle
      ? normalizeHandle(elGateHandleInput.value)
      : normalizeHandle(state.handle);

    if (!targetHandle) {
      showAlert('Enter a valid handle (3–32 letters, numbers, dots, hyphens, or underscores).', { shake: true });
      if (state.editingHandle) elGateHandleInput.focus();
      return;
    }

    const passcode = getPasscodeValue();
    if (!/^[A-Z0-9]{6}$/.test(passcode)) {
      showAlert('Enter all 6 characters of your Fight Films passcode.', { shake: true });
      const firstEmpty = elCodeCells.find((c) => !c.value) || elCodeCells[0];
      if (firstEmpty) firstEmpty.focus();
      return;
    }

    state.handle = targetHandle;
    state.editingHandle = false;

    if (state.demo) {
      if (passcode !== DEMO_PASSCODE) {
        showAlert('Wrong demo passcode. Use P4P-92K to unlock the preview locker.', { shake: true });
        return;
      }
      state.token = 'demo-session';
      state.expiresAt = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
      state.clips = buildDemoClips();
      renderVault();
      return;
    }

    elGateSubmit.disabled = true;
    const tapeSpan = elGateSubmit.querySelector('.tape');
    const prevLabel = tapeSpan ? tapeSpan.textContent : '';
    if (tapeSpan) tapeSpan.textContent = 'Unlocking...';

    try {
      const resp = await fetch(`${apiBase}/v1/films/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: targetHandle, passcode }),
      });

      const data = await resp.json().catch(() => ({}));

      if (resp.status === 429) {
        const retrySec = Number(data.retryAfterSec) || Number(resp.headers.get('retry-after')) || 900;
        startRateLimitCountdown(retrySec);
        return;
      }
      if (resp.status === 404) {
        showAlert(
          `No Fight Films locker found for @${targetHandle} yet. Export a clip from the Fight Films desk in Pound for Pound on Quest.`,
          { isInfo: true, shake: true }
        );
        return;
      }
      if (resp.status === 401) {
        showAlert('That 6-character passcode did not match. Check the Fight Films desk in Pound for Pound on Quest.', { shake: true });
        setPasscodeValue('');
        if (elCodeCells[0]) elCodeCells[0].focus();
        return;
      }
      if (!resp.ok || !data.ok || !data.token) {
        showAlert('Could not reach the Fight Films locker right now. Please try again in a moment.', { shake: true });
        return;
      }

      state.token = data.token;
      state.expiresAt = data.expiresAt || new Date(Date.now() + 2 * 3600 * 1000).toISOString();
      state.clips = (Array.isArray(data.clips) ? data.clips : []).map((c) =>
        normalizeApiClip(c, targetHandle, state.token)
      );

      saveSession(targetHandle, {
        handle: targetHandle,
        token: state.token,
        expiresAt: state.expiresAt,
        clips: data.clips || [],
      });

      setPasscodeValue('');
      renderVault();
    } catch (_err) {
      showAlert('Network error contacting the Fight Films server. Check your connection and try again.', { shake: true });
    } finally {
      if (!state.rateLimitTimer) {
        elGateSubmit.disabled = false;
      }
      if (tapeSpan && prevLabel) tapeSpan.textContent = prevLabel;
    }
  }

  function lockLocker() {
    closeModal();
    clearSession(state.handle);
    state.token = '';
    state.expiresAt = '';
    state.confirmDeleteId = null;
    setPasscodeValue('');
    clearAlert();
    renderGate();
  }

  async function deleteClip(clipId) {
    if (state.demo) {
      state.clips = state.clips.filter((c) => c.clipId !== clipId);
      state.confirmDeleteId = null;
      if (state.activeModalClipId === clipId) closeModal();
      renderVault();
      showToast('Clip removed from demo preview');
      return;
    }

    try {
      const resp = await fetch(
        `${apiBase}/v1/films/clip/${encodeURIComponent(state.handle)}/${encodeURIComponent(clipId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${state.token}` },
        }
      );
      if (resp.status === 401 || resp.status === 403) {
        showToast('Session expired — unlock again to continue');
        lockLocker();
        return;
      }
      if (!resp.ok) {
        showToast('Could not delete clip — try again');
        return;
      }
      state.clips = state.clips.filter((c) => c.clipId !== clipId);
      state.confirmDeleteId = null;
      if (state.activeModalClipId === clipId) closeModal();

      // Update cached session clips so page reload stays consistent
      const cached = loadSession(state.handle);
      if (cached) {
        cached.clips = (cached.clips || []).filter((c) => c.clipId !== clipId);
        saveSession(state.handle, cached);
      }

      renderVault();
      showToast('Clip deleted from your locker');
    } catch (_err) {
      showToast('Network error deleting clip');
    }
  }

  // ---------- passcode cell ergonomics ----------
  elCodeCells.forEach((cell, idx) => {
    cell.addEventListener('input', () => {
      clearAlert();
      const cleaned = cell.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      if (cleaned.length > 1) {
        // Handle autofill or multi-char paste directly into a single input
        const chars = cleaned.slice(0, elCodeCells.length - idx);
        for (let i = 0; i < chars.length; i++) {
          elCodeCells[idx + i].value = chars[i];
          elCodeCells[idx + i].classList.add('has-val');
        }
        const nextFocus = Math.min(elCodeCells.length - 1, idx + chars.length);
        elCodeCells[nextFocus].focus();
        return;
      }
      cell.value = cleaned;
      cell.classList.toggle('has-val', Boolean(cleaned));
      if (cleaned && idx < elCodeCells.length - 1) {
        elCodeCells[idx + 1].focus();
      }
    });

    cell.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        if (cell.value) {
          cell.value = '';
          cell.classList.remove('has-val');
        } else if (idx > 0) {
          elCodeCells[idx - 1].value = '';
          elCodeCells[idx - 1].classList.remove('has-val');
          elCodeCells[idx - 1].focus();
        }
        e.preventDefault();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        elCodeCells[idx - 1].focus();
        e.preventDefault();
      } else if (e.key === 'ArrowRight' && idx < elCodeCells.length - 1) {
        elCodeCells[idx + 1].focus();
        e.preventDefault();
      }
    });

    cell.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text') || '';
      const clean = pasted.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
      if (!clean) return;
      clearAlert();
      setPasscodeValue(clean);
      const focusIdx = Math.min(elCodeCells.length - 1, clean.length);
      elCodeCells[focusIdx].focus();
    });

    cell.addEventListener('focus', () => cell.select());
  });

  // ---------- event wiring ----------
  if (elGateForm) elGateForm.addEventListener('submit', handleUnlockSubmit);
  if (elGateSwitchBtn) {
    elGateSwitchBtn.addEventListener('click', () => {
      state.editingHandle = true;
      clearAlert();
      renderGate();
    });
  }
  if (elDemoFillBtn) {
    elDemoFillBtn.addEventListener('click', () => {
      setPasscodeValue(DEMO_PASSCODE);
      elGateForm.requestSubmit();
    });
  }

  if (elVaultLockBtn) elVaultLockBtn.addEventListener('click', lockLocker);
  if (elTopLockBtn) elTopLockBtn.addEventListener('click', lockLocker);

  elFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter || 'all';
      state.confirmDeleteId = null;
      renderVault();
    });
  });

  if (elGrid) {
    elGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const clipId = btn.dataset.clipId;
      if (!clipId) return;

      if (action === 'play') {
        openModal(clipId);
      } else if (action === 'ask-delete') {
        state.confirmDeleteId = clipId;
        renderVault();
      } else if (action === 'cancel-delete') {
        state.confirmDeleteId = null;
        renderVault();
      } else if (action === 'confirm-delete') {
        deleteClip(clipId);
      }
    });
  }

  if (elModalClose) elModalClose.addEventListener('click', closeModal);
  if (elModal) {
    elModal.addEventListener('click', (e) => {
      if (e.target === elModal) closeModal();
    });
  }
  if (elModalDeleteWrap) {
    elModalDeleteWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-modal-action]');
      if (!btn || !state.activeModalClipId) return;
      const act = btn.dataset.modalAction;
      if (act === 'ask-delete') renderModalDeleteControls(true);
      if (act === 'cancel-delete') renderModalDeleteControls(false);
      if (act === 'confirm-delete') deleteClip(state.activeModalClipId);
    });
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elModal && !elModal.hidden) {
      closeModal();
    }
  });

  // ---------- initial boot ----------
  if (route.kind === 'not_found') {
    elGateView.hidden = true;
    elVaultView.hidden = true;
    elNotFoundView.hidden = false;
    document.title = 'Page Not Found · Pound for Pound';
    return;
  }

  if (state.demo && !route.forceLocked) {
    state.token = 'demo-session';
    state.expiresAt = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
    state.clips = buildDemoClips();
    renderVault();
    return;
  }

  if (state.handle) {
    const existing = loadSession(state.handle);
    if (existing) {
      state.token = existing.token;
      state.expiresAt = existing.expiresAt;
      state.clips = (Array.isArray(existing.clips) ? existing.clips : []).map((c) =>
        normalizeApiClip(c, state.handle, state.token)
      );
      renderVault();
      return;
    }
  }

  renderGate();
}

initFightFilms();
