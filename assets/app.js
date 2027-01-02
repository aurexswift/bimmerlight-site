const STORAGE_KEY = 'bimmerlight_bl_state_v17';
const AUTH_KEY = 'bimmerlight_admin_auth_v1';
const DEFAULT_ADMIN_PASS = 'bim2027er';
const API_URL = 'https://square-bimmerlight-api.giorgikvijinadze2004123.workers.dev/api/state';
const STAR_LABELS = { 1: '1/5 — უკმაყოფილო', 2: '2/5 — დამაკმაყოფილებელი', 3: '3/5 — კარგი', 4: '4/5 — ძალიან კარგი', 5: '5/5 — შესანიშნავია' };

const DEFAULT_LOGO_SVG = `
  <svg viewBox="0 0 64 64" class="w-full h-full p-1" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" rx="14" fill="#0d0d11"/>
    <circle cx="23" cy="32" r="10" stroke="#FF1E2E" stroke-width="3.2"/>
    <circle cx="41" cy="32" r="10" stroke="#FF1E2E" stroke-width="3.2"/>
    <path d="M12 46 Q32 39 52 46" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
  </svg>`;

const FAQS = [
  { q: 'რამდენ ხანს გრძელდება ფარების პოლირება ან Bi-LED მონტაჟი?', a: 'პოლირება და კერამიკული დაცვა დაახლოებით 2 საათს საჭიროებს, ხოლო Bi-LED რეტროფიტი — 5-6 საათს.' },
  { q: 'გადის თუ არა Bi-LED ფარები ტექდათვალიერებას?', a: 'დიახ, ყველა პროექტი სწორდება სპეციალურ სტენდზე ქარხნული cutoff ხაზით, რათა არ დააბრმავოს შემხვედრი ავტომობილი.' },
  { q: 'როგორ მუშაობს ბე (წინასწარი გადახდა)?', a: 'დაჯავშნისას ირიცხება ბე IBAN-ზე, სტატუსი გადადის Pending-ზე და ჩარიცხვისთანავე ვადასტურებთ. ბე არ ბრუნდება, მაგრამ სერვისზე მოსვლისას სრულად გამოაკლდება საერთო ჯამს.' },
  { q: 'რა გარანტია აქვს ჰერმეტიზაციას?', a: 'ჰერმეტიზაციაზე მოქმედებს 12-თვიანი ოფიციალური გარანტია დაორთქვლასა და წყლის შეღწევაზე.' }
];

const PAGE_LABELS_KA = {
  home: 'მთავარი გვერდი',
  services: 'სერვისები & კალკულატორი',
  service_detail: 'სერვისის დეტალები',
  gallery: 'ნამუშევრები (გალერეა)',
  accessories: 'აქსესუარების გამოკითხვა',
  booking: 'დაჯავშნა (IBAN)'
};

function makeFallbackSvg(text) {
  const safe = encodeURIComponent(text || 'BMW BL');
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="%23121216"/><circle cx="290" cy="240" r="78" fill="none" stroke="%23FF1E2E" stroke-width="10"/><circle cx="510" cy="240" r="78" fill="none" stroke="%23FF1E2E" stroke-width="10"/><text x="400" y="395" fill="%239CA3AF" font-family="sans-serif" font-size="28" font-weight="700" text-anchor="middle">${safe}</text></svg>`;
}

function handleImgError(img, label) {
  if (img.dataset.fallbackDone) return;
  img.dataset.fallbackDone = '1';
  img.src = makeFallbackSvg(label);
}

function futureIso(days, hours) {
  return new Date(Date.now() + (days * 24 + hours) * 3600000).toISOString().slice(0, 16);
}

function getDefaultState() {
  return {
    settings: {
      logoUrl: '',
      phone: '+995 599 00 11 22',
      isOpen: true,
      heroBefore: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=80',
      heroAfter: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1000&q=80',
      ibanEnabled: true,
      bankName: 'საქართველოს ბანკი (BOG)',
      receiverName: 'Bimmer Light • BMW BL',
      iban: 'GE00BG0000000000000000',
      depositAmount: 50,
      ibanNote: 'დანიშნულებაში აუცილებლად მიუთითეთ ჯავშნის კოდი (BL-XXXX) და ქვითარი გადმოგვიგზავნეთ WhatsApp-ზე.'
    },
    services: [
      { id: 's1', title: 'Bi-LED ლინზების ჩასმა', category: 'Bi-LED', price: 650, discountPercent: 20, timerEnd: futureIso(2, 6), slotsLeft: 2, duration: '5-6 საათი', warranty: '24 თვე', photo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80', desc: 'ქარხნული ქსენონის ან ჰალოგენის შეცვლა უახლესი თაობის Bi-LED მოდულებით.', includes: ['2x Bi-LED მოდული', 'სტენდზე რეგულირება', 'ჰერმეტიზაცია', '24 თვიანი გარანტია'] },
      { id: 's2', title: 'პოლირება და კერამიკა', category: 'პოლირება და კერამიკა', price: 150, discountPercent: 25, timerEnd: futureIso(1, 12), slotsLeft: 3, duration: '2 საათი', warranty: '12 თვე', photo: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80', desc: 'გაყვითლებული და დაბინდული შუშების მრავალეტაპიანი დამუშავება და UV კერამიკა.', includes: ['ზედაპირის წმენდა', '3-ეტაპიანი პოლირება', 'UV კერამიკული დაცვა'] },
      { id: 's3', title: 'Angel Eyes LED რგოლები', category: 'Angel Eyes', price: 320, discountPercent: 15, timerEnd: futureIso(3, 4), slotsLeft: 2, duration: '4 საათი', warranty: '18 თვე', photo: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80', desc: 'კაშკაშა CSL სტილის Angel Eyes LED რგოლების მონტაჟი.', includes: ['LED რგოლები', 'კოდირება შეცდომის გარეშე', 'ჰერმეტიზაცია'] },
      { id: 's4', title: 'ჰერმეტიზაცია და შრობა', category: 'ჰერმეტიზაცია', price: 180, discountPercent: 20, timerEnd: futureIso(1, 18), slotsLeft: 4, duration: '3 საათი', warranty: '12 თვე', photo: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80', desc: 'ფარის დაორთქვლის და წყლის შეღწევის სრული აღმოფხვრა.', includes: ['სრული შრობა', 'ახალი ბუტილის ჰერმეტიკი', 'ტესტი'] },
      { id: 's5', title: 'შიდა შეღებვა (Blackout)', category: 'Blackout', price: 280, discountPercent: 15, timerEnd: futureIso(4, 2), slotsLeft: 2, duration: '5 საათი', warranty: '18 თვე', photo: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', desc: 'ფარის შიდა ქრომირებული ნაწილების შეღებვა მატ ან გლოს შავ ფერში.', includes: ['ფარის გახსნა/დახურვა', 'პროფესიონალური შეღებვა', 'ჰერმეტიზაცია'] },
      { id: 's6', title: 'ფარის შუშის შეცვლა', category: 'შუშის შეცვლა', price: 260, discountPercent: 10, timerEnd: futureIso(2, 20), slotsLeft: 3, duration: '3-4 საათი', warranty: '12 თვე', photo: 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80', desc: 'დაბზარული ან დაზიანებული შუშის შეცვლა ახლით.', includes: ['დემონტაჟი', 'ახალი შუშის მონტაჟი', 'ჰერმეტიზაცია'] }
    ],
    gallery: [
      { id: 'g1', title: 'BMW F10 — Bi-LED & Blackout', tag: 'Bi-LED', before: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80', after: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80' },
      { id: 'g2', title: 'BMW E92 — Angel Eyes CSL', tag: 'Angel Eyes', before: 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=900&q=80', after: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80' },
      { id: 'g3', title: 'BMW E60 — პოლირება & კერამიკა', tag: 'პოლირება', before: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=900&q=80', after: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80' }
    ],
    bookings: [],
    reviews: [
      { id: 'r1', serviceId: 's1', name: 'ლევანი', car: 'BMW F10 535i', rating: 5, text: 'საოცარი შედეგია! ღამე გზა დღესავით ჩანს.', status: 'published', date: '2026-12-20' },
      { id: 'r2', serviceId: 's2', name: 'ნიკა', car: 'BMW E92 328i', rating: 5, text: 'გაყვითლებული ფარები სულ ახალივით გახდა.', status: 'published', date: '2026-12-22' },
      { id: 'r3', serviceId: 's3', name: 'სანდრო', car: 'BMW E60 530i', rating: 4, text: 'Angel Eyes მაგრად დაჯდა.', status: 'published', date: '2026-12-26' }
    ],
    accessoryPoll: [
      { id: 'p1', title: 'Angel Eyes LED რგოლები (CSL სტილი)', votes: 34 },
      { id: 'p2', title: 'Bi-LED ლინზები & მოდულები', votes: 29 },
      { id: 'p3', title: 'ფარების დამცავი PPF ფირი', votes: 22 },
      { id: 'p4', title: 'BMW ფარების ახალი შუშები (E/F/G)', votes: 18 }
    ],
    accessoryRequests: [],
    analytics: {
      totalVisits: 0, activeNow: 1, totalTimeSec: 0,
      pageViews: { home: { views: 0, timeSec: 0 }, services: { views: 0, timeSec: 0 }, service_detail: { views: 0, timeSec: 0 }, gallery: { views: 0, timeSec: 0 }, accessories: { views: 0, timeSec: 0 }, booking: { views: 0, timeSec: 0 } },
      serviceClicks: {}, ctaClicks: {},
      scrollZones: { z25: 0, z50: 0, z75: 0, z100: 0 },
      maxScrollDepth: 0,
      devices: { mobile: { visits: 0, totalSeconds: 0 }, desktop: { visits: 0, totalSeconds: 0 }, tablet: { visits: 0, totalSeconds: 0 } },
      deviceSessions: [], recentEvents: []
    }
  };
}

function safeLoadState() {
  const def = getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const p = JSON.parse(raw);
    return {
      ...def, ...p,
      settings: { ...def.settings, ...(p.settings || {}) },
      services: Array.isArray(p.services) && p.services.length ? p.services : def.services,
      gallery: Array.isArray(p.gallery) && p.gallery.length ? p.gallery : def.gallery,
      bookings: Array.isArray(p.bookings) ? p.bookings : [],
      reviews: Array.isArray(p.reviews) ? p.reviews : def.reviews,
      accessoryPoll: Array.isArray(p.accessoryPoll) ? p.accessoryPoll : def.accessoryPoll,
      accessoryRequests: Array.isArray(p.accessoryRequests) ? p.accessoryRequests : [],
      analytics: { ...def.analytics, ...(p.analytics || {}) }
    };
  } catch (e) { return def; }
}

let state = safeLoadState();
function persistState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

/* ==================== CLOUDFLARE KV SYNC ==================== */
async function loadStateFromServer() {
  try {
    const res = await fetch(API_URL, { cache: 'no-store' });
    if (!res.ok) return false;
    const remote = await res.json();
    if (!remote || typeof remote !== 'object') return false;
    const def = getDefaultState();
    state = {
      ...def,
      ...remote,
      settings: { ...def.settings, ...(remote.settings || {}) },
      services: Array.isArray(remote.services) && remote.services.length ? remote.services : def.services,
      gallery: Array.isArray(remote.gallery) && remote.gallery.length ? remote.gallery : def.gallery,
      bookings: Array.isArray(remote.bookings) ? remote.bookings : [],
      reviews: Array.isArray(remote.reviews) ? remote.reviews : def.reviews,
      accessoryPoll: Array.isArray(remote.accessoryPoll) ? remote.accessoryPoll : def.accessoryPoll,
      accessoryRequests: Array.isArray(remote.accessoryRequests) ? remote.accessoryRequests : [],
      analytics: { ...def.analytics, ...(remote.analytics || {}) }
    };
    persistState();
    return true;
  } catch (e) {
    return false;
  }
}

async function saveStateToServer(token) {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Token': String(token || '')
      },
      body: JSON.stringify(state)
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

function escapeAttr(str) { return String(str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;'); }
function calcDiscounted(price, pct) { const p = Number(price) || 0; const d = Number(pct) || 0; return d > 0 ? Math.round(p * (1 - d / 100)) : p; }
function formatDuration(sec) { const s = Math.max(0, Math.floor(sec || 0)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

function showToast(msg, type = 'success') {
  let box = document.getElementById('toastBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastBox';
    box.className = 'fixed bottom-5 left-5 z-50 space-y-2 pointer-events-none';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  const color = type === 'info' ? 'border-blue-500/40 text-blue-200' : 'border-emerald-500/40 text-emerald-300';
  el.className = `px-4 py-3 rounded-xl bg-carbon border ${color} text-xs font-bold shadow-lg flex items-center gap-2`;
  el.innerHTML = `<i class="fa-solid ${type === 'info' ? 'fa-circle-info' : 'fa-circle-check'}"></i> ${msg}`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function copyText(text, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
  } else fallbackCopy(text, msg);
}
function fallbackCopy(text, msg) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); showToast(msg); } catch (e) {}
  document.body.removeChild(ta);
}

/* ==================== AUTH (SHA-256 + Session) ==================== */
async function sha256Hex(str) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

async function ensureAdminAuthInit() {
  let auth = null;
  try { auth = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) {}
  if (!auth || !auth.hash) {
    const hash = await sha256Hex(DEFAULT_ADMIN_PASS);
    auth = { hash, updatedAt: new Date().toISOString() };
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  }
  return auth;
}

function isAdminUnlocked() {
  return sessionStorage.getItem('bl_admin_unlocked') === '1';
}

async function verifyAdminPassword(pass) {
  const auth = await ensureAdminAuthInit();
  const h = await sha256Hex(String(pass || ''));
  return h === auth.hash;
}

async function changeAdminPassword(currentPass, newPass) {
  const ok = await verifyAdminPassword(currentPass);
  if (!ok) return { ok: false, error: 'მიმდინარე პაროლი არასწორია.' };
  if (!newPass || newPass.trim().length < 6) return { ok: false, error: 'ახალი პაროლი უნდა იყოს მინიმუმ 6 სიმბოლო.' };
  const hash = await sha256Hex(newPass.trim());
  localStorage.setItem(AUTH_KEY, JSON.stringify({ hash, updatedAt: new Date().toISOString() }));
  return { ok: true };
}

async function resetAdminPasswordToDefault() {
  const hash = await sha256Hex(DEFAULT_ADMIN_PASS);
  localStorage.setItem(AUTH_KEY, JSON.stringify({ hash, updatedAt: new Date().toISOString() }));
}

function lockAdminSession() {
  sessionStorage.removeItem('bl_admin_unlocked');
}

/* ==================== SHARED HEADER / FOOTER (NO ADMIN IN BURGER!) ==================== */
function renderLogoInto(containerId, url) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = (url && url.trim())
    ? `<img src="${url.trim()}" alt="BMW BL ლოგო" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML = DEFAULT_LOGO_SVG" />`
    : DEFAULT_LOGO_SVG;
}

function mountShell(activePage) {
  const s = state.settings;
  const navItems = [
    { id: 'home', href: 'index.html', icon: 'fa-house', label: 'მთავარი' },
    { id: 'services', href: 'services.html', icon: 'fa-lightbulb', label: 'სერვისები' },
    { id: 'gallery', href: 'gallery.html', icon: 'fa-images', label: 'ნამუშევრები' },
    { id: 'accessories', href: 'accessories.html', icon: 'fa-list-check', label: 'აქსესუარები' },
    { id: 'booking', href: 'booking.html', icon: 'fa-calendar-check', label: 'დაჯავშნა' }
  ];

  const header = document.createElement('header');
  header.className = 'sticky top-0 z-50 bg-obsidian border-b border-hairline';
  header.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
      <a href="index.html" class="flex items-center gap-2.5 shrink-0 text-left group">
        <div id="headerLogoSlot" class="w-10 h-10 rounded-xl bg-carbon border border-hairline flex items-center justify-center overflow-hidden group-hover:border-neon/60 transition"></div>
        <div class="leading-tight">
          <div class="font-display font-black text-white text-sm tracking-wide flex items-center gap-1.5"><span>BMW BL</span><span class="text-neon">•</span></div>
          <div class="text-[10px] text-zinc-400 font-medium">Bimmer Light • ისანი</div>
        </div>
      </a>
      <nav aria-label="მთავარი ნავიგაცია" class="hidden lg:flex items-center gap-1">
        ${navItems.map(n => `<a href="${n.href}" class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activePage === n.id ? 'bg-neon text-white shadow-neon-sm' : 'text-zinc-300 hover:text-white hover:bg-white/5'}"><i class="fa-solid ${n.icon}"></i> ${n.label}</a>`).join('')}
      </nav>
      <div class="flex items-center gap-2">
        <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${s.isOpen ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-red-500/15 border-red-500/30 text-red-400'} border text-[11px] font-bold">
          <span class="w-1.5 h-1.5 rounded-full ${s.isOpen ? 'bg-emerald-400' : 'bg-red-400'}"></span> ${s.isOpen ? 'ღიაა' : 'დაკეტილია'}
        </span>
        <a href="booking.html" onclick="trackCta('Header დაჯავშნა')" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neon hover:bg-neonDark text-white text-xs font-bold shadow-neon-sm transition">
          ჩაწერა <i class="fa-solid fa-arrow-right text-[10px]"></i>
        </a>
        <button id="mobileMenuBtn" type="button" onclick="toggleMobileMenu()" aria-label="მენიუს გახსნა/დახურვა" aria-expanded="false" class="lg:hidden w-10 h-10 rounded-xl bg-carbon border border-hairline text-zinc-200 flex items-center justify-center transition">
          <i id="mobileMenuIcon" class="fa-solid fa-bars"></i>
        </button>
      </div>
    </div>
    <div id="mobileMenu" class="hidden lg:hidden border-t border-hairline bg-obsidian px-4 py-3 space-y-1">
      ${navItems.map(n => `<a href="${n.href}" class="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold ${activePage === n.id ? 'bg-neon text-white' : 'text-zinc-200 hover:bg-white/5'} flex items-center gap-2"><i class="fa-solid ${n.icon} w-4 ${activePage === n.id ? 'text-white' : 'text-neon'}"></i> ${n.label}</a>`).join('')}
    </div>`;
  document.body.prepend(header);

  const footer = document.createElement('footer');
  footer.className = 'border-t border-hairline bg-obsidian mt-auto';
  footer.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
      <div class="flex items-center gap-2.5">
        <div id="footerLogoSlot" class="w-8 h-8 rounded-lg bg-carbon border border-hairline flex items-center justify-center overflow-hidden"></div>
        <span><strong class="text-white">Bimmer Light • BMW BL</strong> — ისანი, თბილისი</span>
      </div>
      <div class="flex items-center gap-4">
        <span>${s.phone}</span>
        <span>•</span>
        <span>© 2027 BMW BL</span>
      </div>
    </div>`;
  document.body.appendChild(footer);

  const waDigits = (s.phone || '').replace(/\D/g, '');
  const wa = document.createElement('a');
  wa.href = `https://wa.me/${waDigits.startsWith('995') ? waDigits : '995' + waDigits}`;
  wa.target = '_blank'; wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'WhatsApp კონსულტაცია');
  wa.onclick = () => trackCta('WhatsApp');
  wa.className = 'fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg flex items-center justify-center text-2xl transition hover:scale-105';
  wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
  document.body.appendChild(wa);

  renderLogoInto('headerLogoSlot', s.logoUrl);
  renderLogoInto('footerLogoSlot', s.logoUrl);
}

let isMobileMenuOpen = false;
function toggleMobileMenu() {
  isMobileMenuOpen = !isMobileMenuOpen;
  const menu = document.getElementById('mobileMenu');
  const btn = document.getElementById('mobileMenuBtn');
  const icon = document.getElementById('mobileMenuIcon');
  if (menu) menu.classList.toggle('hidden', !isMobileMenuOpen);
  if (btn) btn.setAttribute('aria-expanded', String(isMobileMenuOpen));
  if (icon) { icon.classList.toggle('fa-bars', !isMobileMenuOpen); icon.classList.toggle('fa-xmark', isMobileMenuOpen); }
}

/* ==================== ANALYTICS ==================== */
let currentDeviceType = 'desktop';
let currentDeviceSessionId = null;
let currentPageKey = 'home';

function detectDeviceInfo() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const w = window.innerWidth || screen.width || 1280;
  const h = window.innerHeight || screen.height || 720;
  if (/ipad|tablet|playbook|silk/i.test(ua)) return { type: 'tablet', label: 'ტაბლეტი', screen: `${w}×${h}` };
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua) || w < 768) return { type: 'mobile', label: 'მობილური', screen: `${w}×${h}` };
  return { type: 'desktop', label: 'კომპიუტერი', screen: `${w}×${h}` };
}

function logAnalyticsEvent(type, label) {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  state.analytics.recentEvents.unshift({ time, type, label });
  if (state.analytics.recentEvents.length > 15) state.analytics.recentEvents.pop();
}

function trackCta(actionName) {
  state.analytics.ctaClicks[actionName] = (state.analytics.ctaClicks[actionName] || 0) + 1;
  logAnalyticsEvent('CTA', actionName);
  persistState();
}

function initAnalyticsForPage(pageKey) {
  currentPageKey = pageKey;
  const info = detectDeviceInfo();
  currentDeviceType = info.type;
  state.analytics.totalVisits = (state.analytics.totalVisits || 0) + 1;
  if (pageKey !== 'admin') {
    if (!state.analytics.pageViews[pageKey]) state.analytics.pageViews[pageKey] = { views: 0, timeSec: 0 };
    state.analytics.pageViews[pageKey].views += 1;
    state.analytics.devices[info.type].visits += 1;
    const now = new Date();
    const lastSeen = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    currentDeviceSessionId = 'ds_' + Date.now();
    state.analytics.deviceSessions.unshift({ id: currentDeviceSessionId, type: info.type, label: info.label, screen: info.screen, durationSeconds: 0, lastSeen });
    if (state.analytics.deviceSessions.length > 20) state.analytics.deviceSessions.length = 20;
    logAnalyticsEvent('გვერდი', PAGE_LABELS_KA[pageKey] || pageKey);
  }
  persistState();

  let tickCount = 0;
  setInterval(() => {
    if (document.hidden || currentPageKey === 'admin') return;
    state.analytics.totalTimeSec = (state.analytics.totalTimeSec || 0) + 1;
    state.analytics.devices[currentDeviceType].totalSeconds += 1;
    const sObj = state.analytics.deviceSessions.find(s => s.id === currentDeviceSessionId);
    if (sObj) sObj.durationSeconds += 1;
    state.analytics.pageViews[currentPageKey].timeSec += 1;
    const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight;
    const pct = docH > 0 ? Math.max(0, Math.min(100, Math.round((window.scrollY / docH) * 100))) : 25;
    if (pct > state.analytics.maxScrollDepth) state.analytics.maxScrollDepth = pct;
    if (pct <= 25) state.analytics.scrollZones.z25 += 1;
    else if (pct <= 50) state.analytics.scrollZones.z50 += 1;
    else if (pct <= 75) state.analytics.scrollZones.z75 += 1;
    else state.analytics.scrollZones.z100 += 1;
    if (++tickCount >= 4) { tickCount = 0; persistState(); }
  }, 1000);
}

/* ==================== TIMERS & SLIDERS & CARDS ==================== */
function timerMarkup(endIso) {
  return `
    <div class="space-y-1.5 pt-2 border-t border-hairline/70" data-timer-end="${endIso || ''}">
      <div class="flex items-center justify-between text-[10px] font-bold">
        <span class="text-neon flex items-center gap-1"><i class="fa-solid fa-bolt animate-pulse"></i> დრო იწურება</span>
        <span class="text-zinc-400">აქციის დასრულებამდე</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5">
        <div class="timer-box"><div class="t-d font-display font-black text-sm text-white leading-none">00</div><div class="text-[9px] text-zinc-400 mt-0.5">დღ</div></div>
        <div class="timer-box"><div class="t-h font-display font-black text-sm text-white leading-none">00</div><div class="text-[9px] text-zinc-400 mt-0.5">სთ</div></div>
        <div class="timer-box"><div class="t-m font-display font-black text-sm text-white leading-none">00</div><div class="text-[9px] text-zinc-400 mt-0.5">წთ</div></div>
        <div class="timer-box timer-sec-pulse"><div class="t-s font-display font-black text-sm text-neon leading-none">00</div><div class="text-[9px] text-neon mt-0.5">წმ</div></div>
      </div>
      <div class="urgency-track h-1.5"><div class="t-bar urgency-fill" style="width:60%"></div></div>
    </div>`;
}

function tickAllTimers() {
  const now = Date.now();
  document.querySelectorAll('[data-timer-end]').forEach(el => {
    const end = el.dataset.timerEnd ? new Date(el.dataset.timerEnd).getTime() : now + 86400000;
    const diff = Math.max(0, end - now);
    const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
    const set = (sel, v) => { const n = el.querySelector(sel); if (n) n.textContent = String(v).padStart(2, '0'); };
    set('.t-d', d); set('.t-h', h); set('.t-m', m); set('.t-s', s);
    const bar = el.querySelector('.t-bar');
    if (bar) bar.style.width = Math.max(10, Math.min(100, (diff / (4 * 86400000)) * 100)) + '%';
  });
}

function initBaSlider(containerId, afterId, handleId, afterImgId) {
  const box = document.getElementById(containerId), after = document.getElementById(afterId), handle = document.getElementById(handleId), afterImg = document.getElementById(afterImgId);
  if (!box || !after || !handle) return;
  const sync = () => { if (afterImg) afterImg.style.width = box.offsetWidth + 'px'; };
  sync(); window.addEventListener('resize', sync);
  const move = (cx) => { const r = box.getBoundingClientRect(); const pct = Math.max(5, Math.min(95, ((cx - r.left) / r.width) * 100)); after.style.width = pct + '%'; handle.style.left = pct + '%'; };
  let drag = false;
  box.addEventListener('mousedown', e => { drag = true; move(e.clientX); });
  window.addEventListener('mouseup', () => drag = false);
  window.addEventListener('mousemove', e => { if (drag) move(e.clientX); });
  box.addEventListener('touchstart', e => { drag = true; move(e.touches[0].clientX); }, { passive: true });
  window.addEventListener('touchend', () => drag = false);
  box.addEventListener('touchmove', e => { if (drag) move(e.touches[0].clientX); }, { passive: true });
}

function renderServiceCard(srv) {
  const finalPrice = calcDiscounted(srv.price, srv.discountPercent);
  const saved = srv.price - finalPrice;
  const hasDisc = srv.discountPercent > 0;
  return `
    <a href="service-detail.html?id=${encodeURIComponent(srv.id)}" class="metal-card metal-card-hover rounded-2xl overflow-hidden flex flex-col">
      <div class="photo-vignette aspect-[16/10] w-full">
        <img src="${srv.photo || ''}" alt="${escapeAttr(srv.title)}" class="w-full h-full object-cover" onerror="handleImgError(this, '${escapeAttr(srv.category)}')" />
        <span class="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-black/75 border border-white/15 text-[10px] font-bold text-zinc-200">${srv.category}</span>
        ${hasDisc ? `<span class="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-neon text-[10px] font-black text-white shadow-neon-sm">-${srv.discountPercent}% • ზოგავ ${saved} ₾-ს</span>` : ''}
      </div>
      <div class="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold text-amber-400">🔥 დარჩა ${srv.slotsLeft || 2} ადგილი</span>
            <span class="text-[10px] text-zinc-400"><i class="fa-regular fa-clock mr-1"></i>${srv.duration || '3 სთ'}</span>
          </div>
          <h3 class="text-base font-black text-white">${srv.title}</h3>
          <p class="text-xs text-zinc-400 line-clamp-2">${srv.desc || ''}</p>
        </div>
        <div class="space-y-3">
          <div class="flex items-baseline justify-between">
            <div class="flex items-baseline gap-2">
              <span class="font-display font-black text-xl text-white">${finalPrice} ₾</span>
              ${hasDisc ? `<span class="font-display text-xs text-zinc-500 line-through">${srv.price} ₾</span>` : ''}
            </div>
            <span class="text-[11px] font-bold text-neon">დეტალები →</span>
          </div>
          ${hasDisc ? timerMarkup(srv.timerEnd) : ''}
        </div>
      </div>
    </a>`;
}

function starsHtml(rating) {
  const r = Number(rating) || 5;
  return `<span class="inline-flex items-center gap-0.5 text-amber-400 text-xs">${[1,2,3,4,5].map(n => `<i class="fa-solid fa-star ${n <= r ? '' : 'text-zinc-700'}"></i>`).join('')}</span>`;
}
