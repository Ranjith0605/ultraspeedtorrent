/**
 * UltraSpeedTorrent Website Configuration
 * If you host the installers on GitHub Releases or a CDN instead of ./downloads/,
 * simply update the URLs below (no HTML edits required).
 */
const DOWNLOAD_OVERRIDES = {
  setup: 'https://github.com/Ranjith0605/ultraspeedtorrent/releases/latest/download/UltraSpeedTorrent-Setup.exe',
  portable: 'https://github.com/Ranjith0605/ultraspeedtorrent/releases/latest/download/UltraSpeedTorrent.exe',
  msi: 'https://github.com/Ranjith0605/ultraspeedtorrent/releases/latest/download/UltraSpeedTorrent-1.0.0.msi',
  android: 'https://github.com/Ranjith0605/ultraspeedtorrent/releases/latest/download/UltraSpeedTorrent-v1.0.0.apk',
};

const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

// Sticky navbar elevation
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 18);
}, { passive: true });

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// Scroll reveal animation
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Hydrate download links, sizes, and SHA-256 hashes from manifest
let hashes = {
  setup: '3f5f772d6f791673e52f294aa5521bee9402aa09650dbdb2a2698f101b0252a5',
  portable: 'ff2def69e7614a9b5bc6021b67f25cba00eaabda011877034f7ff07c65738a30',
  msi: '64ecda400a48059321e6f276d38b04bf5670d6b123553620e735936ea5140681',
  android: '8f78a613fb2e21575af03d6b2a00255dbb20642b96d5c8a18409b6177b16786b',
};

function applyDownloadUrls(manifest) {
  const items = manifest?.downloads || [];
  for (const item of items) {
    if (item.sha256) {
      hashes[item.key] = item.sha256;
      const ckEl = document.querySelector(`[data-ck="${item.key}"]`);
      if (ckEl) ckEl.textContent = item.sha256;
    }
    if (item.sizeText) {
      document.querySelectorAll(`[data-dl-size="${item.key}"]`).forEach((el) => {
        el.textContent = item.sizeText;
      });
      document.querySelectorAll(`[data-dl-meta="${item.key}"]`).forEach((el) => {
        el.textContent = `v${manifest.version} · ${item.sizeText} · Recommended`;
      });
    }
    const targetUrl = DOWNLOAD_OVERRIDES[item.key] || item.url;
    if (targetUrl) {
      document.querySelectorAll(`a[data-dl-key="${item.key}"]`).forEach((a) => {
        a.href = targetUrl;
      });
    }
  }
}

fetch('./downloads-manifest.json')
  .then((r) => (r.ok ? r.json() : null))
  .then((m) => { if (m) applyDownloadUrls(m); })
  .catch(() => { /* Static fallback values remain active on file:// */ });

// Download feedback — native browser direct download + helpful card
const dlModal = document.getElementById('dlModal');
const dlModalFile = document.getElementById('dlModalFile');
const dlModalRetry = document.getElementById('dlModalRetry');
const dlModalClose = document.getElementById('dlModalClose');
let dlHideTimer;

if (dlModalClose && dlModal) {
  dlModalClose.addEventListener('click', () => dlModal.classList.remove('show'));
}

document.querySelectorAll('a[data-dl-key]').forEach((a) => {
  a.addEventListener('click', () => {
    const label = a.dataset.dlKey === 'setup'
      ? 'UltraSpeedTorrent-Setup.exe'
      : a.dataset.dlKey === 'portable'
      ? 'UltraSpeedTorrent.exe'
      : a.dataset.dlKey === 'android'
      ? 'UltraSpeedTorrent-v1.0.0.apk'
      : 'UltraSpeedTorrent-1.0.0.msi';
    if (dlModal && dlModalFile && dlModalRetry) {
      dlModalFile.textContent = label;
      dlModalRetry.href = a.href;
      dlModalRetry.setAttribute('download', label);
      dlModal.classList.add('show');
      clearTimeout(dlHideTimer);
      dlHideTimer = setTimeout(() => dlModal.classList.remove('show'), 14000);
    } else {
      showToast(`Downloading ${label} in your browser...`);
    }
  });
});

// Copy SHA-256 buttons
document.querySelectorAll('[data-copy-key]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const key = btn.dataset.copyKey;
    const val = hashes[key];
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      btn.textContent = 'Copied ✓';
      showToast('SHA-256 checksum copied to clipboard');
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    } catch {
      showToast('Copy failed — please select and copy the hash manually');
    }
  });
});

// Live animated desktop mockup telemetry in the hero
const samples = [38.2, 41.5, 46.8, 44.1, 50.4, 52.9, 48.6, 54.2];
let pct = 74.0;
let peak = 54.2;

function renderMockGraph() {
  const line = document.getElementById('mockLine');
  const area = document.getElementById('mockArea');
  if (!line || !area) return;
  const max = Math.max(...samples, 60);
  const pts = samples.map((v, i) => {
    const x = (i / (samples.length - 1)) * 220;
    const y = 39 - (v / max) * 32;
    return [x.toFixed(1), y.toFixed(1)];
  });
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  line.setAttribute('d', d);
  area.setAttribute('d', `${d} L220,42 L0,42 Z`);
}

setInterval(() => {
  const down = +(44 + Math.random() * 14).toFixed(1);
  const up = +(3.4 + Math.random() * 2.6).toFixed(1);
  if (down > peak) peak = down;
  samples.shift();
  samples.push(down);
  renderMockGraph();

  const downEl = document.getElementById('mockDownSpeed');
  const upEl = document.getElementById('mockUpSpeed');
  const peakEl = document.getElementById('mockPeakSpeed');
  if (downEl) downEl.textContent = `${down.toFixed(1)} MB/s`;
  if (upEl) upEl.textContent = `${up.toFixed(1)} MB/s`;
  if (peakEl) peakEl.textContent = `Peak: ${peak.toFixed(1)} MB/s`;

  pct = pct >= 98.5 ? 62 : +(pct + 0.4).toFixed(1);
  const pctInt = Math.floor(pct);
  const pctEl = document.getElementById('mockPct');
  const barEl = document.getElementById('mockBarFill');
  const arcEl = document.getElementById('mockRingArc');
  const sizeEl = document.getElementById('mockSize');
  if (pctEl) pctEl.textContent = `${pctInt}%`;
  if (barEl) barEl.style.width = `${pct}%`;
  if (arcEl) arcEl.setAttribute('stroke-dashoffset', (119.38 * (1 - pct / 100)).toFixed(1));
  if (sizeEl) sizeEl.textContent = `${((5.82 * pct) / 100).toFixed(2)} / 5.82 GB`;
}, 1400);
