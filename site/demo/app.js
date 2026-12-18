/* ==========================================================================
   BananaOS — masaüstü prototipi (vanilla JS)
   ========================================================================== */
(() => {
"use strict";

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

/* ---------- kalıcı tercihler ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("bananaos:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("bananaos:" + k, JSON.stringify(v)); } catch {} }
};

const state = {
  theme: store.get("theme", "dark"),
  accent: store.get("accent", "banana"),
  wall: store.get("wall", "default"),
  dockSize: store.get("dockSize", 52),
  dockAutoHide: store.get("dockAutoHide", false),
  shellMode: store.get("shellMode", "taskbar"),
  tbSize: store.get("tbSize", 46),
  tbLabels: store.get("tbLabels", true),
  tbAlign: store.get("tbAlign", "left"),
  tbAutoHide: store.get("tbAutoHide", false),
  tbTransparent: store.get("tbTransparent", true),
  z: 20,
  activeId: null,
  openWindows: new Map(),
  spotIndex: 0,
  spotList: [],
  update: {
    available: false,
    version: "1.1",
    codename: "Cavendish",
    notes: [
      "Yeni görev çubuğu ve başlat menüsü",
      "Gizlilik merkezi: IP ve MAC maskeleme",
      "Daha hızlı güncelleme denetimi",
      "Kararlılık ve güvenlik düzeltmeleri"
    ],
    postponed: store.get("updatePostponed", false),
    downloaded: store.get("updateDownloaded", false),
    installed: store.get("updateInstalled", false),
    checking: true,
    progress: 0
  },
  privacy: {
    ipMask: store.get("privIpMask", false),
    macRand: store.get("privMacRand", false),
    dns: store.get("privDns", true),
    webrtc: store.get("privWebrtc", true),
    tracker: store.get("privTracker", true),
    cookies: store.get("privCookies", false),
    firewall: store.get("privFirewall", true),
    realIp: "88.241.116.34",
    maskedIp: "185.220.101.7",
    mac: store.get("privMac", "3C:22:FB:8A:1D:44"),
    tor: store.get("privTor", false)
  }
};

/* ==========================================================================
   SVG ikon seti — emoji yok, her ikon 48×48 vektör
   ========================================================================== */
let _iconSeq = 0;
function iconTile(c1, c2, inner) {
  const id = "bo-ic-" + (++_iconSeq);
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">`
    + `<stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>`
    + `</linearGradient></defs>`
    + `<rect width="48" height="48" rx="11" fill="url(#${id})"/>${inner}</svg>`;
}
function letterTile(c1, c2, letter, fg = "#ffffff") {
  return iconTile(c1, c2,
    `<text x="24" y="31.5" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" `
    + `font-size="20" font-weight="800" fill="${fg}">${letter}</text>`);
}

const BANANA_PATH = "M172 130C150 236 186 330 292 366c38 13 80 11 104-4 14-9 8-26-8-24-18 2-36 8-58 0-84-30-116-92-98-180 4-20 2-30-12-32-24-4-40-8-48 4Z";
const BANANA_MARK = `<g transform="translate(-5.4 -1.2) scale(0.107)" fill="#ffd60a"><path d="${BANANA_PATH}"/></g>`;

const ICONS = {
  files: iconTile("#fff8e3", "#f5c242", `
    <path d="M7.5 15.5A3.5 3.5 0 0 1 11 12h8.6c.9 0 1.8.4 2.5 1.1l2 2h12.4a3.5 3.5 0 0 1 3.5 3.5v16.9a3.5 3.5 0 0 1-3.5 3.5H11a3.5 3.5 0 0 1-3.5-3.5Z" fill="#e39a12"/>
    <path d="M7.5 20.8H40.5v16.2a3.5 3.5 0 0 1-3.5 3.5H11a3.5 3.5 0 0 1-3.5-3.5Z" fill="#ffd65a"/>
    <path d="M7.5 20.8H40.5" stroke="#c4830e" stroke-width="1.1" opacity=".7"/>
    <path d="M16.2 30.6c4.3 4.7 12 4.9 17.9 1.4.9-.5.5-1.7-.5-1.4-4.8 1.5-10 .7-13.6-2.4-.8-.7-2 .7-1.2 1.5Z" fill="#a86406" opacity=".8"/>`),

  launchpad: iconTile("#34455a", "#16212e", `
    <g fill="#e8eef5" opacity=".88">
      <circle cx="15" cy="15" r="2.6"/><circle cx="24" cy="15" r="2.6"/><circle cx="33" cy="15" r="2.6"/>
      <circle cx="15" cy="24" r="2.6"/><circle cx="33" cy="24" r="2.6"/>
      <circle cx="15" cy="33" r="2.6"/><circle cx="24" cy="33" r="2.6"/><circle cx="33" cy="33" r="2.6"/>
    </g>
    <circle cx="24" cy="24" r="3.3" fill="#ffd60a"/>
    <circle cx="24" cy="24" r="5.6" fill="none" stroke="#ffd60a" stroke-width="1.1" opacity=".45"/>`),

  firefox: iconTile("#42105f", "#12061f", `
    <circle cx="24" cy="24" r="14" fill="#ff8a1f"/>
    <path d="M24 9.5c7.5 3.4 11 8.4 11 13.8 0 5.2-3.2 9.4-7.4 11.4 3.1-4.2 3.2-8.4 1.4-11.6-.2 4.1-2.3 7.3-5.4 9.2 1.1-3.1.1-6-2.1-8.2-2-2-3.1-4.3-3.1-7 0-3.1 2.1-5.7 5.6-7.6Z" fill="#ffd60a"/>
    <path d="M19.5 13c-4.4 2.7-6.8 6.6-6.8 10.9 0 5.8 4.7 10.5 11.3 10.5 2 0 3.8-.5 5.4-1.4-6.9.3-11.8-4.4-11.8-10.3 0-3.4 1.1-6.4 1.9-9.7Z" fill="#ff3b30" opacity=".85"/>
    <circle cx="24" cy="24" r="14" fill="none" stroke="#ffffff" stroke-opacity=".22"/>`),

  browser: iconTile("#e9f6ff", "#8fd0f2", `
    <circle cx="24" cy="24" r="13.2" fill="#2b82c9"/>
    <path d="M24 10.8c-3.8 3.2-5.7 7.6-5.7 13.2s1.9 10 5.7 13.2M24 10.8c3.8 3.2 5.7 7.6 5.7 13.2s-1.9 10-5.7 13.2M11.2 20.6h25.6M11.2 27.4h25.6" fill="none" stroke="#eaf7ff" stroke-width="1.4" opacity=".55" stroke-linecap="round"/>
    <path d="M14.6 18.2c2.6-2.2 5.3-2 7.2-.3 1.7 1.5.5 3.6-1.6 4.2-2.7.8-3 2.6-1.4 4.1 1.2 1.1.7 2.7-1.1 3.2-1 .3-2 .1-2.8-.4Z" fill="#8fd98a"/>
    <path d="M29.2 28.1c2.6-.4 4.9.9 5.8 3.2-1.6 2.1-3.8 3.8-6.4 4.7-1.5-1.2-2.2-2.6-2.1-4.2.1-1.8 1-3.3 2.7-3.7Z" fill="#ffd166"/>
    <circle cx="24" cy="24" r="13.2" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="1.2"/>
    <circle cx="33.9" cy="13.8" r="2.4" fill="#ffd60a" stroke="#ffffff" stroke-width="1.2"/>`),

  mail: iconTile("#63d8c2", "#0f7f78", `
    <rect x="9" y="14" width="30" height="21" rx="3.8" fill="#fff9ec"/>
    <path d="m11.2 17.6 11.2 8.2a3 3 0 0 0 3.6 0l10.8-8.2" fill="none" stroke="#d39a16" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="m11.5 32.6 8.6-7.6M36.5 32.6 27.9 25" stroke="#e8c98a" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="24" cy="27.4" r="2.1" fill="#ffd60a"/>`),

  notes: iconTile("#1d4959", "#0b2430", `
    <rect x="13" y="12" width="24" height="29" rx="3" fill="#ffd84d"/>
    <rect x="13" y="12" width="24" height="29" rx="3" fill="none" stroke="#e0a90c" stroke-width="1.1"/>
    <path d="M13 19.5h24" stroke="#e0a90c" stroke-width="1.2"/>
    <g fill="#fdf6df" stroke="#c98f06" stroke-width=".7">
      <circle cx="17.6" cy="12" r="1.5"/><circle cx="21.6" cy="12" r="1.5"/><circle cx="25.6" cy="12" r="1.5"/><circle cx="29.6" cy="12" r="1.5"/>
    </g>
    <g stroke="#8f6504" stroke-width="1.5" stroke-linecap="round" opacity=".8">
      <path d="M17.5 25.5h11"/><path d="M17.5 30.5h15"/><path d="M17.5 35.5h9"/>
    </g>`),

  terminal: iconTile("#303038", "#0c0c10", `
    <path d="m15 18 7 6-7 6" stroke="#7ef7b0" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M25 30h8" stroke="#7ef7b0" stroke-width="2.4" stroke-linecap="round"/>`),

  settings: iconTile("#3a4759", "#19222e", `
    <g stroke="#dfe8f2" stroke-width="1.7" stroke-linecap="round" opacity=".75">
      <path d="M12 16h24"/><path d="M12 24h24"/><path d="M12 32h24"/>
    </g>
    <circle cx="29" cy="16" r="3.6" fill="#ffd60a" stroke="#19222e" stroke-width="1.2"/>
    <circle cx="18" cy="24" r="3.6" fill="#ffd60a" stroke="#19222e" stroke-width="1.2"/>
    <circle cx="26" cy="32" r="3.6" fill="#ffd60a" stroke="#19222e" stroke-width="1.2"/>`),

  music: iconTile("#332a63", "#151030", `
    <circle cx="24" cy="24" r="13.4" fill="#f5efe2"/>
    <circle cx="24" cy="24" r="10.4" fill="none" stroke="#c9bfa9" stroke-width=".9"/>
    <circle cx="24" cy="24" r="8.2" fill="none" stroke="#d8cfbd" stroke-width=".7"/>
    <circle cx="24" cy="24" r="5.2" fill="#ffd60a"/>
    <circle cx="24" cy="24" r="1.8" fill="#151030"/>`),

  photos: iconTile("#1f5c4d", "#0c322a", `
    <rect x="11.5" y="10.5" width="25" height="20" rx="3" fill="#f4ecd8" transform="rotate(-6 24 20.5)"/>
    <rect x="11" y="17" width="26" height="21" rx="3.2" fill="#ffffff"/>
    <rect x="13.4" y="19.4" width="21.2" height="13.4" rx="2" fill="#7cc8ef"/>
    <circle cx="29.2" cy="23.6" r="2.3" fill="#ffd60a"/>
    <path d="m13.4 32.8 6.4-6.2 4.4 4.2 3.3-3.1 7.1 5.1Z" fill="#3f9b63"/>
    <path d="M15.8 35.1h16.4" stroke="#c9d6d0" stroke-width="1.3" stroke-linecap="round"/>`),

  store: iconTile("#ffe27a", "#e8a317", `
    <path d="M15 20.5h18l-2.3 13.6a3.2 3.2 0 0 1-3.2 2.7h-7a3.2 3.2 0 0 1-3.2-2.7Z" fill="#1f4e46"/>
    <path d="M18.6 20.5c0-4.6 2.4-7.6 5.4-7.6s5.4 3 5.4 7.6" fill="none" stroke="#1f4e46" stroke-width="2.4" stroke-linecap="round"/>
    <g stroke="#ffd65a" stroke-width="1.1" opacity=".7">
      <path d="M15.9 25.2h16.2"/><path d="M17 29.9h14"/><path d="M18.4 34.3h11.2"/>
      <path d="M20.5 21.5 22 36.5"/><path d="M27.5 21.5 26 36.5"/>
    </g>
    <path d="M27 12.8c2.7-2.3 5.7-2.1 7.4-3.4-1.1 2.4-3.4 4-6.4 4.3" fill="#3f8f4f"/>`),

  privacy: iconTile("#0f3b3a", "#061a1c", `
    <path d="M24 8.5 36.5 13v9.5c0 8-5.1 13.4-12.5 16.5-7.4-3.1-12.5-8.5-12.5-16.5V13Z" fill="#2dd4bf" opacity=".22"/>
    <path d="M24 8.5 36.5 13v9.5c0 8-5.1 13.4-12.5 16.5-7.4-3.1-12.5-8.5-12.5-16.5V13Z" fill="none" stroke="#5eead4" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="24" cy="21" r="4.2" fill="none" stroke="#5eead4" stroke-width="1.8"/>
    <path d="M24 25v6" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M18.5 31.5h11" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`),

  updates: iconTile("#2447a8", "#0b1c52", `
    <path d="M24 13a11 11 0 0 1 10.4 7.4" fill="none" stroke="#9ec1ff" stroke-width="2.6" stroke-linecap="round"/>
    <path d="m34.2 14.5.6 6.2-6.1-1" fill="none" stroke="#9ec1ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 35a11 11 0 0 1-10.4-7.4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
    <path d="m13.8 33.5-.6-6.2 6.1 1" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="24" r="2.6" fill="#ffd60a"/>`),

  installer: iconTile("#1a2942", "#070b14", `
    <rect x="9.5" y="9.5" width="29" height="29" rx="5.5" fill="none" stroke="#7fb6ef" stroke-width="1.4" opacity=".45"/>
    <path d="M24 14v12.6" stroke="#ffd60a" stroke-width="2.7" stroke-linecap="round"/>
    <path d="m18.4 22 5.6 5.6L29.6 22" fill="none" stroke="#ffd60a" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.5 33h19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),

  about: iconTile("#2b1e07", "#0d0a04", BANANA_MARK),

  trash: iconTile("#ececf1", "#b9b9c3", `
    <path d="M17.5 18h13l-1.4 17.7a3 3 0 0 1-3 2.8h-4.2a3 3 0 0 1-3-2.8Z" fill="#85858f"/>
    <rect x="14.8" y="13.8" width="18.4" height="4" rx="1.7" fill="#6d6d77"/>
    <path d="M20.8 11.8h6.4" stroke="#6d6d77" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M21.8 23v11.2M26.2 23v11.2" stroke="#ececf1" stroke-width="1.3" opacity=".65"/>`)
};

const SYS_ICONS = {
  theme: iconTile("#2c2c33", "#0d0d11", `
    <circle cx="24" cy="24" r="11" fill="#ffd60a"/>
    <path d="M24 13a11 11 0 0 0 0 22Z" fill="#191920"/>`),
  wall: iconTile("#24436b", "#101b2c", `
    <rect x="9" y="12" width="30" height="24" rx="4" fill="#dff0ff" opacity=".9"/>
    <circle cx="18" cy="20" r="3.4" fill="#ffd60a"/>
    <path d="m10 34 8.5-10 6.5 7 5-5.5L38 34Z" fill="#2f8f5b"/>`),
  lock: iconTile("#3a2f08", "#12100a", `
    <rect x="14" y="21" width="20" height="16" rx="4" fill="#ffd60a"/>
    <path d="M18.5 21v-4.5a5.5 5.5 0 0 1 11 0V21" fill="none" stroke="#ffd60a" stroke-width="2.6"/>
    <circle cx="24" cy="28.5" r="2.2" fill="#3a2f08"/>`)
};

/* ---------- uygulama kayıt defteri ---------- */
const APPS = {
  files: { title: "Dosyalar", w: 820, h: 520, icon: ICONS.files, build: buildFiles },
  firefox: { title: "Firefox", w: 880, h: 560, icon: ICONS.firefox, build: buildFirefox },
  browser: { title: "Gezgin", w: 820, h: 540, icon: ICONS.browser, build: buildBrowser },
  mail: { title: "Posta", w: 760, h: 480, icon: ICONS.mail, build: buildMail },
  notes: { title: "Notlar", w: 600, h: 460, icon: ICONS.notes, build: buildNotes },
  terminal: { title: "Terminal", w: 680, h: 420, icon: ICONS.terminal, build: buildTerminal },
  settings: { title: "Sistem Ayarları", w: 800, h: 580, icon: ICONS.settings, build: buildSettings },
  music: { title: "Müzik", w: 400, h: 520, icon: ICONS.music, build: buildMusic },
  photos: { title: "Fotoğraflar", w: 760, h: 520, icon: ICONS.photos, build: buildPhotos },
  store: { title: "Uygulama Mağazası", w: 840, h: 560, icon: ICONS.store, build: buildStore },
  privacy: { title: "Gizlilik", w: 900, h: 640, icon: ICONS.privacy, build: buildPrivacy },
  updates: { title: "Güncellemeler", w: 760, h: 560, icon: ICONS.updates, build: buildUpdates },
  installer: { title: "BananaOS Kurulumu", w: 860, h: 570, icon: ICONS.installer, build: buildInstaller },
  about: { title: "BananaOS Hakkında", w: 400, h: 470, icon: ICONS.about, build: buildAbout, noResize: true },
  welcome: { title: "BananaOS'a Hoş Geldiniz", w: 720, h: 520, icon: ICONS.about, build: buildWelcome, noDock: true },
  trash: { title: "Çöp Sepeti", w: 520, h: 340, icon: ICONS.trash, build: buildTrash }
};

const DOCK_LEFT = ["files", "launchpad", "firefox", "browser", "mail", "notes", "terminal", "settings", "music", "photos", "store", "privacy", "updates"];
const LAUNCHPAD_ORDER = ["files", "firefox", "browser", "mail", "notes", "terminal", "settings", "music", "photos", "store", "privacy", "updates", "installer", "about", "trash"];
const TASKBAR_PINNED = ["files", "firefox", "browser", "mail", "terminal", "store", "privacy", "updates", "settings"];
const START_PINNED = ["files", "firefox", "browser", "mail", "notes", "terminal", "store", "settings", "privacy", "updates", "installer", "about"];
const UPDATE_REPO = "xshezz/bananaos";
const CURRENT_VERSION = "1.0";
const CURRENT_CODENAME = "Plantain";

/* ==========================================================================
   Tema / duvar kağıdı
   ========================================================================== */
function applyTheme(mode) {
  const resolved = mode === "auto"
    ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : mode;
  state.theme = mode;
  document.body.dataset.theme = resolved;
  store.set("theme", mode);
  const btn = $("#cc-theme-btn");
  if (btn) btn.textContent = "Görünüm: " + (resolved === "dark" ? "Koyu" : "Açık");
  $$(".seg-theme button").forEach(b => b.classList.toggle("on", b.dataset.theme === mode));
}

function applyAccent(name) {
  state.accent = name;
  document.body.dataset.accent = name;
  store.set("accent", name);
  $$(".swatch").forEach(s => s.classList.toggle("on", s.dataset.accent === name));
}

function applyWall(name) {
  state.wall = name;
  document.body.dataset.wall = name;
  store.set("wall", name);
  $$(".wall-thumb").forEach(t => t.classList.toggle("on", t.dataset.wall === name));
}

function applyDockSize(px) {
  state.dockSize = +px;
  document.documentElement.style.setProperty("--dock-size", px + "px");
  store.set("dockSize", +px);
  const r = $("#dock-size");
  if (r) r.value = px;
}

function applyDockAutoHide(on) {
  state.dockAutoHide = !!on;
  store.set("dockAutoHide", !!on);
  if (!on) $("#dock").classList.remove("hidden");
  const cb = $("#dock-autohide");
  if (cb) cb.checked = !!on;
}

/* ---------- kabuk modu: Dock ya da Windows tarzı görev çubuğu ---------- */
function applyShellMode(mode) {
  state.shellMode = mode === "dock" ? "dock" : "taskbar";
  document.body.dataset.shell = state.shellMode;
  store.set("shellMode", state.shellMode);
  $$(".seg-shell button").forEach(b => b.classList.toggle("on", b.dataset.shell === state.shellMode));
  if (state.shellMode === "taskbar") {
    closeStartMenu();
    renderTaskbarApps();
  } else {
    closeStartMenu();
  }
  updateDockDots();
}

function applyTaskbarSize(px) {
  state.tbSize = Math.min(72, Math.max(36, +px || 46));
  document.documentElement.style.setProperty("--tb-size", state.tbSize + "px");
  store.set("tbSize", state.tbSize);
  const r = $("#tb-size");
  if (r) r.value = state.tbSize;
  const v = $("#tb-size-val");
  if (v) v.textContent = state.tbSize + " px";
}

function applyTaskbarLabels(on) {
  state.tbLabels = !!on;
  store.set("tbLabels", state.tbLabels);
  document.body.dataset.tbLabels = state.tbLabels ? "on" : "off";
  const cb = $("#tb-labels");
  if (cb) cb.checked = state.tbLabels;
  renderTaskbarApps();
}

function applyTaskbarAlign(align) {
  state.tbAlign = align === "center" ? "center" : "left";
  store.set("tbAlign", state.tbAlign);
  document.body.dataset.tbAlign = state.tbAlign;
  $$(".seg-align button").forEach(b => b.classList.toggle("on", b.dataset.align === state.tbAlign));
  positionStartMenu();
}

function applyTaskbarAutoHide(on) {
  state.tbAutoHide = !!on;
  store.set("tbAutoHide", !!on);
  const tb = $("#taskbar");
  if (tb) tb.classList.toggle("autohide", state.tbAutoHide);
  if (!on && tb) tb.classList.remove("hidden");
  const cb = $("#tb-autohide");
  if (cb) cb.checked = state.tbAutoHide;
}

function applyTaskbarTransparent(on) {
  state.tbTransparent = !!on;
  store.set("tbTransparent", state.tbTransparent);
  const tb = $("#taskbar");
  if (tb) tb.classList.toggle("opaque", !state.tbTransparent);
  const cb = $("#tb-transparent");
  if (cb) cb.checked = state.tbTransparent;
}

function resetTaskbar() {
  applyTaskbarSize(46);
  applyTaskbarLabels(true);
  applyTaskbarAlign("left");
  applyTaskbarAutoHide(false);
  applyTaskbarTransparent(true);
  toast("Görev Çubuğu", "Ayarlar varsayılana döndürüldü.");
}

/* ==========================================================================
   Saat
   ========================================================================== */
const TR_MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const TR_DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

function pad(n) { return String(n).padStart(2, "0"); }

function tickClock() {
  const d = new Date();
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  $("#clock").textContent = `${d.getDate()} ${TR_MONTHS[d.getMonth()].slice(0, 3)} ${time}`;
  const tt = $("#tb-clock-time"), td = $("#tb-clock-date");
  if (tt) tt.textContent = time;
  if (td) td.textContent = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/* ==========================================================================
   Pencere yönetimi
   ========================================================================== */
function focusWindow(win) {
  if (!win) return;
  win.style.zIndex = ++state.z;
  $$(".window").forEach(w => w.classList.toggle("inactive", w !== win));
  state.activeId = win.dataset.app;
  const app = APPS[win.dataset.app];
  $("#mb-app").textContent = app ? app.title : "Dosyalar";
  syncTaskbarState();
}

function spawnWindow(appId, opts = {}) {
  const app = APPS[appId];
  if (!app) return null;

  if (state.openWindows.has(appId) && !opts.force) {
    const existing = state.openWindows.get(appId);
    existing.classList.remove("minimized");
    focusWindow(existing);
    return existing;
  }

  const id = appId;
  const win = el(`
    <section class="window" data-app="${id}" style="width:${app.w}px;height:${app.h}px">
      <header class="titlebar">
        <div class="lights">
          <button class="tl tl-close" data-act="close" aria-label="Kapat"><span>×</span></button>
          <button class="tl tl-min" data-act="min" aria-label="Küçült"><span>–</span></button>
          <button class="tl tl-max" data-act="max" aria-label="Büyüt"><span>+</span></button>
        </div>
        <div class="win-title">${app.title}</div>
      </header>
      <div class="win-body"></div>
    </section>
  `);

  /* ekran boyutuna sığdır */
  const maxW = Math.min(app.w, innerWidth - 40);
  const maxH = Math.min(app.h, innerHeight - 28 - 90);
  win.style.width = maxW + "px";
  win.style.height = maxH + "px";

  const offset = (state.openWindows.size % 5) * 26;
  const left = Math.max(12, Math.round((innerWidth - maxW) / 2) + offset - 52);
  const top = Math.max(10, Math.round((innerHeight - 28 - maxH) / 2) - 20 + offset);
  win.style.left = Math.min(left, innerWidth - maxW - 12) + "px";
  win.style.top = Math.min(top, innerHeight - 28 - maxH - 12) + "px";

  app.build($(".win-body", win), win);

  win.addEventListener("pointerdown", () => focusWindow(win), true);

  $$(".tl, .win-action", win).forEach(btn => {
    btn.addEventListener("pointerdown", e => e.stopPropagation());
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const act = btn.dataset.act;
      if (act === "close") closeWindow(win);
      if (act === "min") minimizeWindow(win);
      if (act === "max") toggleMax(win);
    });
  });

  enableDrag(win);
  $("#window-layer").appendChild(win);
  state.openWindows.set(id, win);
  focusWindow(win);
  updateDockDots();
  renderTaskbarApps();
  return win;
}

function closeWindow(win) {
  win.classList.add("closing");
  setTimeout(() => {
    state.openWindows.delete(win.dataset.app);
    win.remove();
    const next = $$(".window").filter(w => !w.classList.contains("minimized")).pop();
    if (next) focusWindow(next); else { state.activeId = null; $("#mb-app").textContent = "Dosyalar"; }
    updateDockDots();
    renderTaskbarApps();
  }, 170);
}

function minimizeWindow(win) {
  win.classList.add("minimized");
  const next = $$(".window").filter(w => w !== win && !w.classList.contains("minimized")).pop();
  if (next) focusWindow(next);
  syncTaskbarState();
}

function toggleMax(win) {
  if (!win.dataset.prev) {
    win.dataset.prev = JSON.stringify({ l: win.style.left, t: win.style.top, w: win.style.width, h: win.style.height });
    win.style.left = "8px";
    win.style.top = "8px";
    win.style.width = "calc(100% - 16px)";
    win.style.height = "calc(100% - 16px)";
    win.style.borderRadius = "10px";
  } else {
    const p = JSON.parse(win.dataset.prev);
    win.style.left = p.l; win.style.top = p.t;
    win.style.width = p.w; win.style.height = p.h;
    win.style.borderRadius = "";
    delete win.dataset.prev;
  }
}

function enableDrag(win) {
  const bar = $(".titlebar", win);
  let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;

  bar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    const r = win.getBoundingClientRect();
    ox = r.left; oy = r.top - 28;
    win.style.transform = "none";
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const nx = Math.min(Math.max(ox + e.clientX - sx, -80), innerWidth - 120);
    const ny = Math.min(Math.max(oy + e.clientY - sy, 4), innerHeight - 120);
    win.style.left = nx + "px";
    win.style.top = ny + "px";
  });
  const end = () => { dragging = false; };
  bar.addEventListener("pointerup", end);
  bar.addEventListener("pointercancel", end);
}

function updateDockDots() {
  $$(".dock-item").forEach(item => {
    const app = item.dataset.app;
    const running = state.openWindows.has(app) || (app === "launchpad" && !$("#launchpad").hidden);
    item.classList.toggle("running", running);
  });
  syncTaskbarState();
}

/* ==========================================================================
   Uygulamalar
   ========================================================================== */
function buildFiles(body) {
  body.innerHTML = `
    <div class="split">
      <aside class="sidebar">
        <div class="side-group">
          <div class="side-title">Sık Kullanılanlar</div>
          <button class="side-item active"><span class="dot"></span>BananaOS</button>
          <button class="side-item"><span class="dot" style="background:#0a84ff"></span>Belgeler</button>
          <button class="side-item"><span class="dot" style="background:#34c759"></span>İndirilenler</button>
          <button class="side-item"><span class="dot" style="background:#ff9f0a"></span>Masaüstü</button>
          <button class="side-item"><span class="dot" style="background:#ff375f"></span>Resimler</button>
        </div>
        <div class="side-group">
          <div class="side-title">Etiketler</div>
          <button class="side-item"><span class="dot" style="background:#ff3b30"></span>Kırmızı</button>
          <button class="side-item"><span class="dot" style="background:#ffcc00"></span>Sarı</button>
          <button class="side-item"><span class="dot" style="background:#34c759"></span>Yeşil</button>
        </div>
      </aside>
      <div class="content-pane">
        <div class="toolbar">
          <span>‹</span><span>›</span>
          <div class="grow"></div>
          <span class="chip">Simge görünümü</span>
        </div>
        <div class="path-bar">BananaOS › Kullanıcılar › banana</div>
        <div class="files-grid">
          ${[
            ["Belgeler", "folder"], ["İndirilenler", "folder"], ["Masaüstü", "folder"],
            ["Resimler", "folder"], ["Müzik", "folder"], ["Projeler", "folder"],
            ["notlar.txt", "doc"], ["bananaos-wallpaper.png", "doc"], ["README.md", "doc"]
          ].map(([name, kind]) => `
            <button class="file-tile" data-name="${name}">
              <span class="file-ico ${kind === "doc" ? "doc" : ""}"></span>
              <span>${name}</span>
            </button>`).join("")}
        </div>
      </div>
    </div>`;

  $$(".file-tile", body).forEach(tile => {
    tile.addEventListener("click", () => {
      $$(".file-tile", body).forEach(t => t.classList.remove("sel"));
      tile.classList.add("sel");
    });
    tile.addEventListener("dblclick", () => {
      const name = tile.dataset.name;
      if (name === "notlar.txt") spawnWindow("notes");
      else if (name.endsWith(".png")) spawnWindow("photos");
      else if (name === "README.md") spawnWindow("browser");
      else toast("Klasör", `${name} bu prototipte boş.`);
    });
  });
  $$(".side-item", body).forEach(item => item.addEventListener("click", () => {
    $$(".side-item", body).forEach(i => i.classList.remove("active"));
    item.classList.add("active");
  }));
}

function buildBrowser(body) {
  body.innerHTML = `
    <div class="safari">
      <div class="safari-bar">
        <span style="color:var(--text-dim)">‹</span>
        <span style="color:var(--text-dim)">›</span>
        <div class="url">bananaos.org</div>
        <span style="color:var(--text-dim)">⟳</span>
      </div>
      <div class="safari-page">
        <h1>BananaOS</h1>
        <p>Debian tabanlı, macOS esintili bir masaüstü. Sade, hızlı ve tanıdık — muz kadar doğal.</p>
        <div class="safari-cards">
          <div style="background:linear-gradient(150deg,#FFD60A,#F59E0B)"><img src="../assets/branding/logo/bananaos-logo.svg" alt=""></div>
          <div style="background:linear-gradient(150deg,#2DD4BF,#0E7490)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg></div>
          <div style="background:linear-gradient(150deg,#FF9F0A,#FF375F)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.7 0 2.5-1 2.5-2.2 0-1.4-1-1.8-1-2.8 0-1 .8-1.6 1.9-1.6H18a3 3 0 0 0 3-3C21 6.5 17 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1.2" fill="#fff"/><circle cx="12" cy="7.5" r="1.2" fill="#fff"/><circle cx="16.5" cy="10" r="1.2" fill="#fff"/></svg></div>
          <div style="background:linear-gradient(150deg,#5AC8FA,#0A84FF)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/></svg></div>
        </div>
        <p style="margin-top:26px;font-size:11.5px">Not: bu sayfa prototip tarayıcısında yerel olarak gösterilir, gerçek bir ağ isteği yapılmaz.</p>
      </div>
    </div>`;
}

function buildFirefox(body) {
  const tiles = [
    ["Debian", "debian.org", "linear-gradient(150deg,#d70a53,#a80036)", "D"],
    ["GNOME", "gnome.org", "linear-gradient(150deg,#4a86cf,#1c3f73)", "G"],
    ["Wikipedia", "tr.wikipedia.org", "linear-gradient(150deg,#f4f4f4,#dcdcdc)", "W"],
    ["GitHub", "github.com", "linear-gradient(150deg,#3a3a44,#14141a)", "GH"],
    ["YouTube", "youtube.com", "linear-gradient(150deg,#ff4d4d,#b30000)", "▶"],
    ["BananaOS", "bananaos.org", "linear-gradient(150deg,#ffd60a,#f59e0b)", "B"]
  ];
  body.innerHTML = `
    <div class="safari firefox-win">
      <div class="safari-bar ff-bar">
        <span style="color:var(--text-dim)">‹</span>
        <span style="color:var(--text-dim)">›</span>
        <div class="url"><span class="ff-lock"></span>https://www.mozilla.org/tr/firefox/</div>
        <span style="color:var(--text-dim)">⟳</span>
      </div>
      <div class="safari-page ff-page">
        <div class="ff-hero">
          <div class="ff-logo">${ICONS.firefox}</div>
          <div>
            <h1>Firefox</h1>
            <p>Debian'ın özgür ve gizliliğe saygılı tarayıcısı. BananaOS'ta varsayılan olarak kurulu gelir.</p>
          </div>
        </div>
        <div class="ff-links">
          ${tiles.map(([name, host, bg, ch]) => `
            <button class="ff-tile" data-host="${host}">
              <span class="ff-badge" style="background:${bg}">${ch}</span>
              <b>${name}</b><small>${host}</small>
            </button>`).join("")}
        </div>
        <p style="margin-top:22px;font-size:11.5px">Bu, prototipin yerel başlangıç sayfasıdır; gerçek ağ isteği yapılmaz.</p>
      </div>
    </div>`;
  $$(".ff-tile", body).forEach(b => b.addEventListener("click", () => {
    toast("Firefox", b.dataset.host + " prototipte yerel olarak gösterilir.");
  }));
}

function buildMail(body) {
  const mails = [
    { from: "BananaOS Ekibi", subj: "Sürüm 1.0 “Plantain” yayında", preview: "Merhaba! İlk sürüm hazır…", text: ["Merhaba,", "BananaOS 1.0 “Plantain” hazır. Bu sürüm Debian 12 tabanlı, GNOME masaüstü ve macOS esintili bir kabuk ile geliyor.", "İyi eğlenceler!"] },
    { from: "Paket Yöneticisi", subj: "12 güncelleme mevcut", preview: "Sistem güncellemeleri hazır…", text: ["Sistemde 12 paket güncellemesi var.", "Terminalde <b>sudo apt upgrade</b> komutunu çalıştırarak güncelleyebilirsin."] },
    { from: "Erdem", subj: "Dock'taki simgeler", preview: "Büyütme efekti çok iyi olmuş…", text: ["Dock büyütme efekti gerçekten akıcı olmuş.", "Bir de karanlık modda duvar kağıdını kontrol eder misin?"] }
  ];

  body.innerHTML = `
    <div class="mail-wrap">
      <div class="mail-list">
        ${mails.map((m, i) => `
          <div class="mail-item ${i === 0 ? "active" : ""}" data-i="${i}">
            <b>${m.from}</b><p>${m.subj}</p>
          </div>`).join("")}
      </div>
      <div class="mail-read"></div>
    </div>`;

  const read = $(".mail-read", body);
  const show = (i) => {
    const m = mails[i];
    read.innerHTML = `<h3>${m.subj}</h3><div class="meta">${m.from} · bugün ${10 + i}:${pad(14 + i * 7)}</div>${m.text.map(p => `<p>${p}</p>`).join("")}`;
    $$(".mail-item", body).forEach(x => x.classList.toggle("active", +x.dataset.i === i));
  };
  $$(".mail-item", body).forEach(it => it.addEventListener("click", () => show(+it.dataset.i)));
  show(0);
}

function buildNotes(body) {
  body.innerHTML = `
    <div class="notes-wrap">
      <div class="notes-toolbar">
        <button title="Yeni">＋</button><button title="Kalın"><b>B</b></button>
        <button title="İtalik"><i>I</i></button><button title="Liste"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 4h7M6 8h7M6 12h7M3 4h.01M3 8h.01M3 12h.01"/></svg></button>
        <button title="Paylaş">↗</button>
      </div>
      <textarea id="notes-area" spellcheck="false" placeholder="Yeni bir not yaz…"></textarea>
      <div class="notes-status">0 karakter · otomatik kaydedildi</div>
    </div>`;
  const area = $("#notes-area", body);
  const status = $(".notes-status", body);
  area.value = store.get("notes", "BananaOS notları\n\n• Dock büyütmesi hoşuma gitti\n• Duvar kağıdını değiştir\n• Yarın: ISO derlemesini dene\n• Kurulum sihirbazını aç ve diskleri kontrol et");
  const update = () => {
    status.textContent = `${area.value.length} karakter · otomatik kaydedildi`;
    store.set("notes", area.value);
  };
  area.addEventListener("input", update);
  update();
}

/* ---------- Terminal ---------- */
function buildTerminal(body) {
  body.innerHTML = `<div class="term"><div class="out"></div>
    <div class="term-in">
      <span class="term-prompt">banana@bananaos<span class="path"> ~</span> $</span>
      <input type="text" autocomplete="off" spellcheck="false">
    </div></div>`;

  const term = $(".term", body);
  const out = $(".out", body);
  const input = $(".term-in input", body);
  let cwd = "~";

  const line = (html, cls = "") => {
    const d = document.createElement("div");
    d.className = "term-line " + cls;
    d.innerHTML = html;
    out.appendChild(d);
  };

  const banner = () => {
    line(`<span class="dim">BananaOS 1.0 “Plantain” · Debian 12 tabanlı</span>`);
    line(`<span class="dim">Yardım için <span class="hi">help</span> yaz. Sistem bilgisi için <span class="hi">neofetch</span>.</span>`);
    line("&nbsp;");
  };

  const neofetch = () => line(`<span class="hi">        .-.</span>        <span class="hi">banana</span>@<span class="hi">bananaos</span>
<span class="hi">       |o_o |</span>       <span class="dim">-----------------</span>
<span class="hi">       |:_/ |</span>       <span class="hi">OS:</span> BananaOS 1.0 (Plantain)
<span class="hi">      //   \\ \\</span>      <span class="hi">Taban:</span> Debian 12 (bookworm)
<span class="hi">     (|     | )</span>     <span class="hi">Kabuk:</span> GNOME 43 + Banana Shell
<span class="hi">    /'\\_   _/\`\\</span>    <span class="hi">Çekirdek:</span> 6.1.0-banana-amd64
<span class="hi">    \\___)=(___/</span>     <span class="hi">Çip:</span> Banana B1 (8) @ 3.2 GHz
                    <span class="hi">Bellek:</span> 4.2 GiB / 16 GiB`);

  const commands = {
    help: () => line(`Kullanılabilir komutlar: <span class="hi">help, ls, pwd, cd, cat, neofetch, uname, whoami, date, echo, open, clear, sudo, exit</span>`),
    ls: () => line(`<span style="color:#64d2ff">Belgeler</span>  <span style="color:#64d2ff">İndirilenler</span>  Masaüstü  Resimler  notlar.txt  README.md`),
    pwd: () => line(`/home/banana`),
    cd: (a) => { cwd = a || "~"; line(`<span class="dim">→ ${cwd === "~" ? "/home/banana" : a}</span>`); },
    cat: (a) => a === "notlar.txt"
      ? line("Merhaba BananaOS!\nBu bir prototip terminali. Gerçek sistemde bash çalışır.")
      : a === "README.md"
        ? line("# BananaOS\nDebian tabanlı, macOS esintili işletim sistemi.")
        : line(`cat: ${a || ""}: böyle bir dosya yok`, "err"),
    neofetch,
    uname: (a) => line(a === "-a" ? "Linux bananaos 6.1.0-banana-amd64 #1 SMP Debian x86_64 GNU/Linux" : "Linux"),
    whoami: () => line("banana"),
    date: () => line(new Date().toLocaleString("tr-TR")),
    echo: (a) => line(a || ""),
    open: (a) => {
      const key = (a || "").toLowerCase();
      const map = { terminal: "terminal", dosyalar: "files", files: "files", ayarlar: "settings", settings: "settings", safari: "browser", firefox: "firefox", magaza: "store", store: "store", kurulum: "installer", installer: "installer", notlar: "notes", gizlilik: "privacy", privacy: "privacy", guncelleme: "updates", güncellemeler: "updates", updates: "updates" };
      if (map[key]) { spawnWindow(map[key]); line(`<span class="dim">${map[key]} açılıyor…</span>`); }
      else line(`open: bilinmeyen uygulama: ${a || ""}`, "err");
    },
    clear: () => { out.innerHTML = ""; },
    sudo: () => line(`<span class="dim">banana sudo kullanamaz: bu bir prototip</span>`),
    exit: () => line(`<span class="dim">prototipte çıkış yok :)</span>`),
    banana: () => line(`<span class="hi">banana</span> hello world`)
  };

  const run = (raw) => {
    const cmd = raw.trim();
    line(`<span class="term-prompt">banana@bananaos<span class="path"> ${cwd}</span> $</span> ${cmd.replace(/</g, "&lt;")}`);
    if (!cmd) return;
    const [name, ...rest] = cmd.split(/\s+/);
    const fn = commands[name];
    if (fn) fn(rest.join(" "));
    else line(`${name}: komut bulunamadı`, "err");
    line("");
    term.scrollTop = term.scrollHeight;
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const v = input.value;
      input.value = "";
      run(v);
    }
  });
  term.addEventListener("click", () => input.focus());

  banner();
  setTimeout(() => input.focus(), 120);
}

function buildSettings(body) {
  const ni = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  body.innerHTML = `
    <div class="settings-body">
      <aside class="settings-nav">
        <button class="side-item active" data-pane="general">${ni('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>')} Genel</button>
        <button class="side-item" data-pane="appearance">${ni('<path d="M12 3a9 9 0 1 0 0 18c1.7 0 2.5-1 2.5-2.2 0-1.4-1-1.8-1-2.8 0-1 .8-1.6 1.9-1.6H18a3 3 0 0 0 3-3C21 6.5 17 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1.1" fill="currentColor"/><circle cx="12" cy="7.5" r="1.1" fill="currentColor"/><circle cx="16.5" cy="10" r="1.1" fill="currentColor"/>')} Görünüm</button>
        <button class="side-item" data-pane="wallpaper">${ni('<rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><circle cx="9" cy="10" r="1.7"/><path d="m4.5 17 5-5 4 3.5 3-3 3 3.5"/>')} Duvar Kağıdı</button>
        <button class="side-item" data-pane="dock">${ni('<rect x="3.5" y="5" width="7" height="7" rx="2"/><rect x="13.5" y="5" width="7" height="7" rx="2"/><rect x="3.5" y="15" width="7" height="4.5" rx="2"/><rect x="13.5" y="15" width="7" height="4.5" rx="2"/>')} Dock</button>
        <button class="side-item" data-pane="shell">${ni('<rect x="3.5" y="14" width="17" height="6.5" rx="2"/><rect x="5.5" y="16" width="3" height="2.5" rx=".8" fill="currentColor" stroke="none"/><path d="M10.5 17.2h4M16.5 17.2h2.2"/><path d="M4.5 6.5h9M4.5 10h6"/>')} Görev Çubuğu</button>
        <button class="side-item" data-pane="about">${ni('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r="1" fill="currentColor"/>')} Hakkında</button>
      </aside>
      <div class="settings-main">
        <div class="settings-pane active" data-pane="general">
          <h2>Genel</h2>
          <div class="set-row">
            <div class="set-label"><b>Bilgisayar adı</b><small>Yerel ağda görünen ad</small></div>
            <span class="chip">bananaos</span>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Sistem dili</b><small>Arayüz dili</small></div>
            <span class="chip">Türkçe</span>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Otomatik güncelleme</b><small>Güvenlik güncellemelerini kur</small></div>
            <label class="switch"><input type="checkbox" checked><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Kilit ekranı</b><small>Hareketsizlikte kilitle</small></div>
            <span class="chip">5 dakika</span>
          </div>
        </div>

        <div class="settings-pane" data-pane="appearance">
          <h2>Görünüm</h2>
          <div class="set-row">
            <div class="set-label"><b>Görünüm modu</b><small>Koyu, açık ya da sistemle uyumlu</small></div>
            <div class="seg seg-theme">
              <button data-theme="light">Açık</button>
              <button data-theme="dark">Koyu</button>
              <button data-theme="auto">Otomatik</button>
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Vurgu rengi</b><small>Düğmeler ve seçimler</small></div>
            <div class="swatches">
              ${["banana", "orange", "mint", "blue", "pink"].map(a => `<button class="swatch" data-accent="${a}" style="background:${{banana:"#f0b429",orange:"#ff9f0a",mint:"#2dd4bf",blue:"#0a84ff",pink:"#ff375f"}[a]}"></button>`).join("")}
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Kenar yuvarlaklığı</b><small>Pencere köşeleri</small></div>
            <span class="chip">12 px</span>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Şeffaflık</b><small>Arka plan bulanıklığı</small></div>
            <label class="switch"><input type="checkbox" checked><i></i></label>
          </div>
        </div>

        <div class="settings-pane" data-pane="wallpaper">
          <h2>Duvar Kağıdı</h2>
          <div class="wall-list">
            <button class="wall-thumb" data-wall="default" style="background-image:url('../assets/branding/wallpapers/bananaos-default.jpg')"><span>Banana Gecesi</span></button>
            <button class="wall-thumb" data-wall="dawn" style="background-image:url('../assets/branding/wallpapers/bananaos-dawn.jpg')"><span>Banana Şafağı</span></button>
            <button class="wall-thumb" data-wall="graphite" style="background-image:radial-gradient(120% 90% at 30% 20%, #3a3a44, #0d0d11)"><span>Grafit</span></button>
          </div>
          <div class="set-row" style="margin-top:26px">
            <div class="set-label"><b>Masaüstü simgeleri</b><small>Sabit diskleri göster</small></div>
            <label class="switch"><input type="checkbox" checked><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Ekran koruyucu</b><small>Boşta kalınca başlat</small></div>
            <span class="chip">10 dakika</span>
          </div>
        </div>

        <div class="settings-pane" data-pane="dock">
          <h2>Dock</h2>
          <div class="set-row">
            <div class="set-label"><b>Boyut</b><small>Simge boyutu</small></div>
            <div style="display:flex;align-items:center;gap:10px;width:190px">
              <span style="font-size:11px;color:var(--text-dim)">K</span>
              <input type="range" id="dock-size" min="40" max="72" value="${state.dockSize}">
              <span style="font-size:11px;color:var(--text-dim)">B</span>
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Otomatik gizle</b><small>İmleç aşağı inince görünür</small></div>
            <label class="switch"><input type="checkbox" id="dock-autohide"><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Büyütme efekti</b><small>İmleç yaklaşınca büyüt</small></div>
            <label class="switch"><input type="checkbox" id="dock-magnify" checked><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Simge göstergesi</b><small>Açık uygulamaların altında nokta</small></div>
            <label class="switch"><input type="checkbox" checked><i></i></label>
          </div>
        </div>

        <div class="settings-pane" data-pane="shell">
          <h2>Görev Çubuğu</h2>
          <div class="set-row">
            <div class="set-label"><b>Kabuk düzeni</b><small>Alt çubuk Dock ya da Windows tarzı görev çubuğu olsun</small></div>
            <div class="seg seg-shell">
              <button data-shell="dock">Dock</button>
              <button data-shell="taskbar">Görev Çubuğu</button>
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Yükseklik</b><small>Çubuk ve simge boyutu</small></div>
            <div style="display:flex;align-items:center;gap:10px;width:200px">
              <span style="font-size:11px;color:var(--text-dim)">K</span>
              <input type="range" id="tb-size" min="36" max="72" value="${state.tbSize}">
              <span id="tb-size-val" style="font-size:11px;color:var(--text-dim);min-width:38px">${state.tbSize} px</span>
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Uygulama etiketleri</b><small>Simgenin yanında adı göster</small></div>
            <label class="switch"><input type="checkbox" id="tb-labels"><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Hizalama</b><small>Başlat düğmesi ve uygulamalar</small></div>
            <div class="seg seg-align">
              <button data-align="left">Sol</button>
              <button data-align="center">Orta</button>
            </div>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Otomatik gizle</b><small>İmleç aşağı inince görünür</small></div>
            <label class="switch"><input type="checkbox" id="tb-autohide"><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Saydamlık</b><small>Arka plan bulanıklığı ve cam efekti</small></div>
            <label class="switch"><input type="checkbox" id="tb-transparent"><i></i></label>
          </div>
          <div class="set-row">
            <div class="set-label"><b>Sıfırla</b><small>Tüm görev çubuğu ayarlarını varsayılana döndür</small></div>
            <button class="btn" id="tb-reset">Varsayılana Dön</button>
          </div>
          <p class="set-note">Pencere düğmeleri macOS düzenini korur; yalnızca alt çubuk Windows tarzıdır. Başlat menüsü, sabitlenmiş uygulamalar, sistem tepsisi ve saat içerir.</p>
        </div>

        <div class="settings-pane" data-pane="about">
          <h2>Hakkında</h2>
          <div class="about-card">
            <img src="../assets/branding/logo/bananaos-logo.svg" alt="">
            <div>
              <h3>BananaOS 1.0</h3>
              <small style="color:var(--text-dim)">“Plantain” · Debian 12 tabanlı</small>
            </div>
          </div>
          <table class="spec-table">
            <tr><td>Çip</td><td>Banana B1 (8 çekirdek)</td></tr>
            <tr><td>Bellek</td><td>16 GB birleşik bellek</td></tr>
            <tr><td>Depolama</td><td>512 GB SSD</td></tr>
            <tr><td>Masaüstü</td><td>GNOME 43 + Banana Shell</td></tr>
            <tr><td>Çekirdek</td><td>Linux 6.1.0-banana-amd64</td></tr>
            <tr><td>Lisans</td><td>GPL-3.0 (özgür yazılım)</td></tr>
          </table>
        </div>
      </div>
    </div>`;

  $$(".settings-nav .side-item", body).forEach(btn => btn.addEventListener("click", () => {
    $$(".settings-nav .side-item", body).forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    $$(".settings-pane", body).forEach(p => p.classList.toggle("active", p.dataset.pane === btn.dataset.pane));
  }));

  $$(".seg-theme button", body).forEach(b => {
    b.classList.toggle("on", b.dataset.theme === state.theme);
    b.addEventListener("click", () => {
      applyTheme(b.dataset.theme);
      $$(".seg-theme button", body).forEach(x => x.classList.toggle("on", x === b));
    });
  });
  $$(".swatch", body).forEach(s => {
    s.classList.toggle("on", s.dataset.accent === state.accent);
    s.addEventListener("click", () => applyAccent(s.dataset.accent));
  });
  $$(".wall-thumb", body).forEach(t => {
    t.classList.toggle("on", t.dataset.wall === state.wall);
    t.addEventListener("click", () => applyWall(t.dataset.wall));
  });
  $("#dock-size", body)?.addEventListener("input", e => applyDockSize(e.target.value));
  $("#dock-autohide", body)?.addEventListener("change", e => applyDockAutoHide(e.target.checked));
  $("#dock-magnify", body)?.addEventListener("change", e => { state.magnify = e.target.checked; });
  $("#dock-autohide", body).checked = state.dockAutoHide;

  $$(".seg-shell button", body).forEach(b => {
    b.classList.toggle("on", b.dataset.shell === state.shellMode);
    b.addEventListener("click", () => {
      applyShellMode(b.dataset.shell);
      $$(".seg-shell button", body).forEach(x => x.classList.toggle("on", x === b));
    });
  });
  $$(".seg-align button", body).forEach(b => {
    b.classList.toggle("on", b.dataset.align === state.tbAlign);
    b.addEventListener("click", () => applyTaskbarAlign(b.dataset.align));
  });
  $("#tb-size", body)?.addEventListener("input", e => applyTaskbarSize(e.target.value));
  $("#tb-labels", body)?.addEventListener("change", e => applyTaskbarLabels(e.target.checked));
  $("#tb-autohide", body)?.addEventListener("change", e => applyTaskbarAutoHide(e.target.checked));
  $("#tb-transparent", body)?.addEventListener("change", e => applyTaskbarTransparent(e.target.checked));
  $("#tb-reset", body)?.addEventListener("click", resetTaskbar);

  if ($("#tb-labels", body)) $("#tb-labels", body).checked = state.tbLabels;
  if ($("#tb-autohide", body)) $("#tb-autohide", body).checked = state.tbAutoHide;
  if ($("#tb-transparent", body)) $("#tb-transparent", body).checked = state.tbTransparent;
  if ($("#tb-size-val", body)) $("#tb-size-val", body).textContent = state.tbSize + " px";
}

function buildMusic(body) {
  const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.5" width="3.6" height="13" rx="1.2"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1.2"/></svg>';
  body.innerHTML = `
    <div class="player">
      <div class="art"><img src="../assets/branding/logo/bananaos-logo.svg" alt=""></div>
      <h3>Banana Sunset</h3>
      <div class="artist">The Plantains · Şimdi Çalıyor</div>
      <div class="progress"><i></i></div>
      <div style="display:flex;justify-content:space-between;width:78%;font-size:10.5px;color:var(--text-dim)"><span>1:24</span><span>3:37</span></div>
      <div class="player-controls">
        <button title="Önceki" aria-label="Önceki"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5h2v13H7zM18 5.5v13L9.5 12Z"/></svg></button>
        <button class="play" title="Çal / Durdur" aria-label="Çal">${playIcon}</button>
        <button title="Sonraki" aria-label="Sonraki"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 5.5h2v13h-2zM6 5.5v13L14.5 12Z"/></svg></button>
      </div>
    </div>`;
  let playing = false, p = 42, timer = null;
  const bar = $(".progress i", body), play = $(".play", body);
  play.addEventListener("click", () => {
    playing = !playing;
    play.innerHTML = playing ? pauseIcon : playIcon;
    clearInterval(timer);
    if (playing) timer = setInterval(() => { p = (p + .4) % 100; bar.style.inset = `0 ${100 - p}% 0 0`; }, 300);
  });
  $(".player-controls", body).addEventListener("dblclick", e => e.stopPropagation());
}

function buildPhotos(body) {
  const grads = [
    "linear-gradient(150deg,#FFD60A,#F59E0B)", "linear-gradient(150deg,#2DD4BF,#0E7490)",
    "linear-gradient(150deg,#FF9F0A,#FF375F)", "linear-gradient(150deg,#5AC8FA,#0A84FF)",
    "linear-gradient(150deg,#C084FC,#7C3AED)", "linear-gradient(150deg,#34C759,#166534)",
    "linear-gradient(150deg,#FDE68A,#D97706)", "linear-gradient(150deg,#38BDF8,#1E3A8A)",
    "linear-gradient(150deg,#FB7185,#9F1239)", "linear-gradient(150deg,#FFF7D6,#FFD60A)",
    "linear-gradient(150deg,#0F172A,#334155)", "linear-gradient(150deg,#67E8F9,#0E7490)"
  ];
  body.innerHTML = `
    <div class="toolbar"><b style="font-size:12.5px;color:var(--text)">Kitaplık</b><div class="grow"></div><span class="chip">12 öğe</span></div>
    <div class="photo-grid">${grads.map(g => `<div style="background:${g}"></div>`).join("")}</div>`;
}

function buildStore(body) {
  const cats = ["Tümü", "Tarayıcılar", "İnternet", "Medya", "Grafik", "Ofis", "Oyun", "Geliştirici"];
  const items = [
    ["Firefox", "Web tarayıcısı", "Tarayıcılar", ICONS.firefox],
    ["Thunderbird", "E-posta ve takvim", "İnternet", letterTile("#2b7de9", "#0a3d91", "T")],
    ["Chromium", "Açık kaynak tarayıcı", "Tarayıcılar", letterTile("#3d8bfd", "#0b57c2", "C")],
    ["GIMP", "Görsel düzenleme", "Grafik", letterTile("#5b5b62", "#232329", "G", "#ffd60a")],
    ["Inkscape", "Vektör çizim", "Grafik", letterTile("#2a2a30", "#0f0f13", "I", "#9bd1ff")],
    ["Krita", "Dijital boyama", "Grafik", letterTile("#f43f5e", "#9f1239", "K")],
    ["Blender", "3B modelleme", "Grafik", letterTile("#f5792a", "#c2410c", "B")],
    ["VLC", "Medya oynatıcı", "Medya", letterTile("#ff9f0a", "#e2571b", "V")],
    ["Rhythmbox", "Müzik kitaplığı", "Medya", letterTile("#ff6b8a", "#c2185b", "R")],
    ["Audacity", "Ses düzenleme", "Medya", letterTile("#1e5aa8", "#123a6b", "A")],
    ["OBS Studio", "Ekran kaydı ve yayın", "Medya", letterTile("#3b3b45", "#14141a", "O", "#7ef7b0")],
    ["LibreOffice", "Ofis paketi", "Ofis", letterTile("#3a8f4a", "#1c5c2c", "L")],
    ["Thunderbird Takvim", "Ajanda ve etkinlikler", "Ofis", letterTile("#ff9f0a", "#b45309", "31")],
    ["Steam", "Oyun mağazası", "Oyun", letterTile("#1b2838", "#0b121b", "S")],
    ["Chess", "Satranç", "Oyun", letterTile("#7c5cff", "#4328a8", "C")],
    ["Neovim", "Terminal editörü", "Geliştirici", letterTile("#2f8f5b", "#14532d", "N")],
    ["Git", "Sürüm kontrolü", "Geliştirici", letterTile("#f05033", "#a32b12", "G")],
    ["Docker", "Konteyner platformu", "Geliştirici", letterTile("#2496ed", "#0b5aa8", "D")]
  ];

  body.innerHTML = `
    <div class="store">
      <aside class="store-side">
        <div class="store-brand">
          <img src="../assets/branding/logo/bananaos-logo.svg" alt="">
          <div><b>Uygulama Mağazası</b><small>BananaOS Yazılım Merkezi</small></div>
        </div>
        <div class="store-cats">
          ${cats.map((c, i) => `<button class="store-cat${i === 0 ? " on" : ""}" data-cat="${c}">${c}</button>`).join("")}
        </div>
        <p class="store-note">Uygulamalar Debian depolarından ve Flatpak'tan gelir.</p>
      </aside>
      <section class="store-main">
        <div class="store-head">
          <h2>Öne Çıkanlar</h2>
          <input type="text" id="store-search" placeholder="Uygulama ara" autocomplete="off" spellcheck="false">
        </div>
        <div class="store-grid"></div>
        <p class="store-foot">18 uygulama · Firefox ve Thunderbird Türkçe dil paketleriyle birlikte gelir.</p>
      </section>
    </div>`;

  const grid = $(".store-grid", body);
  const search = $("#store-search", body);
  let cat = "Tümü";

  const render = () => {
    const q = search.value.trim().toLocaleLowerCase("tr");
    const shown = items.filter(([name, , c]) =>
      (cat === "Tümü" || c === cat) && (!q || name.toLocaleLowerCase("tr").includes(q)));
    grid.innerHTML = shown.length ? shown.map(([name, desc, c, icon]) => `
      <article class="store-card" data-cat="${c}">
        <span class="app-icon">${icon}</span>
        <div class="sc-body"><b>${name}</b><small>${desc}</small><em>${c}</em></div>
        <button class="store-get">Al</button>
      </article>`).join("")
      : `<div class="store-empty">Eşleşen uygulama yok.</div>`;
    $$(".store-get", grid).forEach(btn => btn.addEventListener("click", () => {
      if (btn.dataset.done) return;
      btn.dataset.done = "1";
      btn.textContent = "Kuruldu";
      btn.classList.add("done");
      toast("Uygulama Mağazası", btn.closest(".store-card").querySelector("b").textContent + " kuruldu (prototip).");
    }));
  };

  $$(".store-cat", body).forEach(b => b.addEventListener("click", () => {
    $$(".store-cat", body).forEach(x => x.classList.toggle("on", x === b));
    cat = b.dataset.cat;
    render();
  }));
  search.addEventListener("input", render);
  render();
}

/* ==========================================================================
   Gizlilik merkezi
   ========================================================================== */
function randomMac() {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase();
  return "02:" + [hex(), hex(), hex(), hex(), hex()].join(":");
}
function randomExitIp() {
  const exits = ["185.220.101.7", "185.220.101.34", "171.25.193.20", "199.87.154.255", "51.15.43.205", "45.137.21.92"];
  return exits[Math.floor(Math.random() * exits.length)];
}

function buildPrivacy(body) {
  const shield = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M32 6 54 14v16c0 13.6-8.8 23-22 28-13.2-5-22-14.4-22-28V14Z"/>
    <path d="M32 21v12"/><circle cx="32" cy="39" r="2.4" fill="currentColor" stroke="none"/>
  </svg>`;

  const layer = (key, title, desc) => `
    <div class="priv-layer">
      <div><b>${title}</b><small>${desc}</small></div>
      <label class="switch"><input type="checkbox" data-priv="${key}"><i></i></label>
    </div>`;

  body.innerHTML = `
    <div class="priv">
      <header class="priv-hero" id="priv-hero">
        <span class="priv-shield">${shield}</span>
        <div class="priv-hero-copy">
          <span class="priv-badge" id="priv-badge">Koruma Açık</span>
          <h2>Gizlilik Merkezi</h2>
          <p>IP adresini, MAC adresini ve ağ izlerini tek yerden yönet.</p>
        </div>
        <button class="btn primary" id="priv-quick">Hızlı Koruma</button>
      </header>

      <div class="priv-grid">
        <section class="priv-card">
          <div class="priv-card-head"><h3>IP adresi</h3><span class="priv-pill" id="priv-ip-state">Görünür</span></div>
          <div class="priv-ip"><b id="priv-ip-val">${state.privacy.realIp}</b><small id="priv-ip-note">Gerçek IP · İstanbul, Türkiye</small></div>
          <div class="priv-actions">
            <button class="btn primary" id="priv-ip-toggle">IP'yi Gizle</button>
            <button class="btn" id="priv-ip-new">Yeni Kimlik</button>
          </div>
          <div class="priv-layer">
            <div><b>Tor ağı</b><small>torsocks ile trafiği çıkış düğümünden geçir</small></div>
            <label class="switch"><input type="checkbox" data-priv="tor"><i></i></label>
          </div>
        </section>

        <section class="priv-card">
          <div class="priv-card-head"><h3>MAC adresi</h3><span class="priv-pill" id="priv-mac-state">Gerçek</span></div>
          <code class="priv-mac" id="priv-mac">${state.privacy.mac}</code>
          <small class="priv-muted">macchanger her bağlantıda yerel olarak yönetilen yeni bir adres üretir.</small>
          <button class="btn" id="priv-mac-new">MAC Adresini Rastgeleleştir</button>
        </section>

        <section class="priv-card priv-wide">
          <h3>Koruma katmanları</h3>
          <div class="priv-layers">
            ${layer("dns", "DNS sızıntı koruması", "DNS-over-TLS (stubby) ile şifreli DNS")}
            ${layer("webrtc", "WebRTC engeli", "Gerçek IP'nin tarayıcıdan sızmasını önle")}
            ${layer("tracker", "İzleyici engeli", "Reklam ve takip alan adlarını engelle")}
            ${layer("cookies", "Çerez temizliği", "Oturum kapanınca çerezleri sil")}
            ${layer("firewall", "Güvenlik duvarı", "Gufw ile gelen bağlantıları kapat")}
          </div>
        </section>

        <section class="priv-card priv-wide priv-term">
          <h3>Gerçek sistemde</h3>
          <p>Bu pencere prototiptir; ISO'daki <code>bananaos-privacy</code> aracı aynı işleri şu komutlarla yapar:</p>
          <pre>sudo apt install tor torsocks macchanger stubby \\
  wireguard-tools openvpn proxychains4 firejail bleachbit
sudo macchanger -r wlan0
sudo systemctl start tor</pre>
        </section>
      </div>
    </div>`;

  const refresh = () => {
    const p = state.privacy;
    const active = p.ipMask && p.dns && p.firewall;
    const hero = $("#priv-hero", body);
    hero.classList.toggle("on", active);
    $("#priv-badge", body).textContent = active ? "Koruma Açık" : "Koruma Kapalı";
    $("#priv-ip-val", body).textContent = p.ipMask ? p.maskedIp : p.realIp;
    $("#priv-ip-note", body).textContent = p.ipMask
      ? "Maskelenmiş IP · Tor çıkış düğümü"
      : "Gerçek IP · İstanbul, Türkiye";
    const ipState = $("#priv-ip-state", body);
    ipState.textContent = p.ipMask ? "Gizli" : "Görünür";
    ipState.classList.toggle("on", p.ipMask);
    $("#priv-ip-toggle", body).textContent = p.ipMask ? "IP'yi Göster" : "IP'yi Gizle";
    const macState = $("#priv-mac-state", body);
    macState.textContent = p.macRand ? "Rastgele" : "Gerçek";
    macState.classList.toggle("on", p.macRand);
    $("#priv-mac", body).textContent = p.mac;
    $$("[data-priv]", body).forEach(inp => { inp.checked = !!p[inp.dataset.priv]; });
  };

  const save = (key, val) => { state.privacy[key] = val; store.set("priv" + key[0].toUpperCase() + key.slice(1), val); refresh(); };

  $$("[data-priv]", body).forEach(inp => inp.addEventListener("change", () => {
    save(inp.dataset.priv, inp.checked);
    if (inp.dataset.priv === "tor") state.privacy.ipMask = inp.checked;
    refresh();
  }));

  $("#priv-ip-toggle", body).addEventListener("click", () => {
    const on = !state.privacy.ipMask;
    state.privacy.ipMask = on;
    state.privacy.tor = on;
    store.set("privIpMask", on);
    store.set("privTor", on);
    refresh();
    toast("Gizlilik", on ? `IP gizlendi: ${state.privacy.maskedIp}` : "Gerçek IP görünür durumda.");
  });
  $("#priv-ip-new", body).addEventListener("click", () => {
    state.privacy.maskedIp = randomExitIp();
    state.privacy.ipMask = true;
    state.privacy.tor = true;
    store.set("privIpMask", true);
    refresh();
    toast("Yeni Kimlik", `Yeni çıkış IP'si: ${state.privacy.maskedIp}`);
  });
  $("#priv-mac-new", body).addEventListener("click", () => {
    state.privacy.mac = randomMac();
    state.privacy.macRand = true;
    store.set("privMac", state.privacy.mac);
    store.set("privMacRand", true);
    refresh();
    toast("MAC Adresi", `Yeni MAC: ${state.privacy.mac}`);
  });
  $("#priv-quick", body).addEventListener("click", () => {
    ["dns", "webrtc", "tracker", "cookies", "firewall", "tor"].forEach(k => { state.privacy[k] = true; });
    state.privacy.ipMask = true;
    state.privacy.macRand = true;
    state.privacy.mac = randomMac();
    store.set("privMac", state.privacy.mac);
    refresh();
    toast("Hızlı Koruma", "Tüm koruma katmanları etkinleştirildi.");
  });

  refresh();
}

/* ==========================================================================
   Güncellemeler (GitHub Releases)
   ========================================================================== */
let updatesRefresh = null;
let updateTimer = null;

function updateStatusText() {
  if (state.update.checking) return "Güncellemeler denetleniyor…";
  if (state.update.installed) return `BananaOS ${state.update.version} “${state.update.codename}” yüklendi.`;
  if (state.update.available) return `Yeni güncelleme var: ${state.update.version} “${state.update.codename}”`;
  return "Sistem güncel.";
}

function refreshUpdatesUI() {
  if (typeof updatesRefresh === "function") updatesRefresh();
  syncTaskbarState();
}

function buildUpdates(body) {
  const notes = state.update.notes;
  body.innerHTML = `
    <div class="upd">
      <header class="upd-hero">
        <span class="upd-logo">${ICONS.updates}</span>
        <div class="upd-hero-copy">
          <h2>Güncellemeler</h2>
          <p id="upd-sub">BananaOS ${CURRENT_VERSION} “${CURRENT_CODENAME}” · kararlı kanal</p>
        </div>
        <button class="btn" id="upd-check">Denetle</button>
      </header>

      <section class="upd-card" id="upd-card"></section>

      <div class="upd-meta">
        <div><b>Kanal</b><span>Kararlı</span></div>
        <div><b>Son denetim</b><span id="upd-last">az önce</span></div>
        <div><b>Otomatik denetim</b><span>Açık</span></div>
      </div>

      <section class="upd-notes">
        <h3>${state.update.version} “${state.update.codename}” yenilikleri</h3>
        <ul>${notes.map(n => `<li>${n}</li>`).join("")}</ul>
      </section>

      <p class="upd-foot">Güncellemeler GitHub Releases üzerinden dağıtılır.
        <code>${UPDATE_REPO}</code> deposuna yeni sürüm yayınlandığında bu ekran ve masaüstü bildirimi güncellenir.</p>
    </div>`;

  const card = $("#upd-card", body);
  const render = () => {
    const u = state.update;
    if (u.checking) {
      card.innerHTML = `<div class="upd-state"><span class="upd-spinner"></span><div><b>Denetleniyor…</b><small>GitHub Releases ve Debian depoları kontrol ediliyor.</small></div></div>`;
      return;
    }
    if (u.installed) {
      card.innerHTML = `<div class="upd-state ok"><span class="upd-ok">✓</span><div><b>Güncelsin</b><small>BananaOS ${u.version} “${u.codename}” yüklendi. Yeniden başlatma önerilir.</small></div></div>`;
      return;
    }
    if (u.available) {
      const downloading = u.progress > 0 && u.progress < 100 && !u.downloaded;
      card.innerHTML = `
        <div class="upd-version">
          <div>
            <span class="upd-tag">Yeni sürüm</span>
            <h3>BananaOS ${u.version} <em>“${u.codename}”</em></h3>
            <small>486 MB · Debian 12 tabanlı · 4 Aralık 2026</small>
          </div>
          <div class="upd-actions">
            ${u.downloaded
              ? `<button class="btn primary" id="upd-install">Kur ve Yeniden Başlat</button>`
              : downloading
                ? `<button class="btn" disabled>İndiriliyor… %${Math.round(u.progress)}</button>`
                : `<button class="btn primary" id="upd-download">İndir</button>
                   <button class="btn" id="upd-later">Sonraya Bırak</button>`}
          </div>
        </div>
        ${downloading ? `<div class="upd-progress"><i style="width:${u.progress}%"></i></div>` : ""}
        ${u.downloaded ? `<div class="upd-ready">Paket indirildi ve doğrulandı. Kurulum yaklaşık 2 dakika sürer.</div>` : ""}`;
      $("#upd-download", card)?.addEventListener("click", () => startUpdateDownload(false));
      $("#upd-later", card)?.addEventListener("click", postponeUpdate);
      $("#upd-install", card)?.addEventListener("click", installUpdate);
      return;
    }
    card.innerHTML = `<div class="upd-state ok"><span class="upd-ok">✓</span><div><b>Sistem güncel</b><small>BananaOS ${CURRENT_VERSION} “${CURRENT_CODENAME}” en son kararlı sürüm.</small></div></div>`;
  };

  $("#upd-check", body).addEventListener("click", async () => {
    $("#upd-check", body).disabled = true;
    await checkForUpdates(false);
    $("#upd-check", body).disabled = false;
    $("#upd-last", body).textContent = "az önce";
  });

  updatesRefresh = render;
  render();
}

function startUpdateDownload(autoOpen = true) {
  if (state.update.downloaded) return;
  if (autoOpen) spawnWindow("updates");
  state.update.progress = 1;
  clearInterval(updateTimer);
  refreshUpdatesUI();
  updateTimer = setInterval(() => {
    state.update.progress = Math.min(100, state.update.progress + 6 + Math.random() * 10);
    if (state.update.progress >= 100) {
      clearInterval(updateTimer);
      state.update.downloaded = true;
      state.update.progress = 100;
      store.set("updateDownloaded", true);
      toast("Güncelleme", `BananaOS ${state.update.version} indirildi. Kurmak için Güncellemeler'i aç.`);
    }
    refreshUpdatesUI();
  }, 240);
}

function installUpdate() {
  if (!state.update.downloaded) return;
  state.update.installed = true;
  state.update.available = false;
  state.update.downloaded = false;
  store.set("updateInstalled", true);
  store.set("updateDownloaded", false);
  refreshUpdatesUI();
  toast("Güncelleme", `BananaOS ${state.update.version} “${state.update.codename}” kuruldu. Yeniden başlatma önerilir.`);
  setTimeout(() => powerScreen("restart"), 1400);
}

function postponeUpdate() {
  state.update.postponed = true;
  store.set("updatePostponed", true);
  hideUpdateBanner();
  toast("Güncelleme", "Sonraya bırakıldı. Güncellemeler uygulamasından kurabilirsin.");
}

function showUpdateBanner() {
  if (!state.update.available || state.update.installed || state.update.postponed) return;
  const b = $("#update-banner");
  if (!b) return;
  $("#ub-version", b).textContent = `${state.update.version} “${state.update.codename}”`;
  $("#ub-notes", b).textContent = state.update.notes.slice(0, 2).join(" · ");
  b.hidden = false;
  b.classList.remove("out");
}

function hideUpdateBanner() {
  const b = $("#update-banner");
  if (!b) return;
  b.classList.add("out");
  setTimeout(() => { b.hidden = true; b.classList.remove("out"); }, 260);
}

function initUpdateBanner() {
  const b = $("#update-banner");
  if (!b) return;
  $("#ub-icon", b).innerHTML = ICONS.updates;
  $("#ub-download", b).addEventListener("click", () => {
    hideUpdateBanner();
    startUpdateDownload(true);
    toast("Güncelleme", `${state.update.version} indiriliyor…`);
  });
  $("#ub-later", b).addEventListener("click", postponeUpdate);
  $("#ub-close", b).addEventListener("click", () => {
    hideUpdateBanner();
    toast("Güncelleme", "Daha sonra Güncellemeler uygulamasından denetleyebilirsin.");
  });
}

async function checkForUpdates(showToast = true, manual = true) {
  if (state.update.installed) {
    state.update.checking = false;
    refreshUpdatesUI();
    if (showToast) toast("Güncelleme", "Sistem güncel.");
    return state.update;
  }
  state.update.checking = true;
  refreshUpdatesUI();
  let found = null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2600);
    const res = await fetch(`https://api.github.com/repos/${UPDATE_REPO}/releases/latest`, {
      signal: ctrl.signal,
      headers: { Accept: "application/vnd.github+json" }
    });
    clearTimeout(timer);
    if (res.ok) {
      const rel = await res.json();
      const ver = String(rel.tag_name || "").replace(/^v/i, "");
      if (ver && ver !== CURRENT_VERSION) {
        found = {
          version: ver,
          codename: String(rel.name || ver).replace(/^BananaOS\s*/i, "").replace(/["“”]/g, "") || "Cavendish",
          notes: String(rel.body || "").split(/\r?\n/).map(s => s.replace(/^[-*]\s*/, "").trim()).filter(Boolean).slice(0, 6)
        };
      }
    }
  } catch {
    /* Depo tanımlı değilse ya da ağ yoksa tanıtım sürümüne düşer. */
  }

  state.update.available = true;
  if (found) {
    state.update.version = found.version;
    state.update.codename = found.codename;
    if (found.notes.length) state.update.notes = found.notes;
  }
  state.update.checking = false;
  if (manual) {
    state.update.postponed = false;
    store.set("updatePostponed", false);
  }
  refreshUpdatesUI();
  if (showToast) toast("Güncelleme", updateStatusText());
  if (!state.update.postponed) setTimeout(showUpdateBanner, 400);
  return state.update;
}


function buildInstaller(body) {
  const stepNames = ["Dil ve Bölge", "Disk Seçimi", "Kullanıcı", "Özet", "Kurulum"];
  body.innerHTML = `
    <div class="installer">
      <aside class="inst-side">
        <div class="inst-brand">
          <img src="../assets/branding/logo/bananaos-logo.svg" alt="">
          <div><b>BananaOS</b><small>Kurulum · 1.0 “Plantain”</small></div>
        </div>
        <div class="inst-steps">
          ${stepNames.map((s, i) => `<div class="inst-step${i === 0 ? " on" : ""}" data-step="${i}"><i>${i + 1}</i><span>${s}</span></div>`).join("")}
        </div>
        <p class="inst-side-foot">Calamares · GPL-3.0<br>Canlı sistemde güvenle deneyin.</p>
      </aside>
      <section class="inst-main">
        <div class="inst-pane on" data-pane="0">
          <h2>Dil ve Bölge</h2>
          <p class="inst-desc">Kurulum dili, klavye ve saat dilimini seç.</p>
          <div class="inst-fields">
            <label>Dil<select><option>Türkçe (Türkiye)</option><option>English (US)</option></select></label>
            <label>Klavye<select><option>Türkçe Q</option><option>Türkçe F</option><option>English (US)</option></select></label>
            <label>Saat dilimi<select><option>Europe/Istanbul</option><option>Europe/Berlin</option><option>UTC</option></select></label>
          </div>
          <div class="inst-info">Canlı oturumda hiçbir değişiklik yapılmaz. İlerlediğinde disk seçimi istenecek.</div>
        </div>

        <div class="inst-pane" data-pane="1">
          <h2>Disk Seçimi</h2>
          <p class="inst-desc">BananaOS'un kurulacağı diski seç.</p>
          <label class="inst-disk"><input type="radio" name="disk" checked><span class="di"><b>512 GB NVMe SSD</b><small>/dev/nvme0n1 · GPT · boş alan 512 GB</small></span><em>Önerilen</em></label>
          <label class="inst-disk"><input type="radio" name="disk"><span class="di"><b>1 TB SATA Disk</b><small>/dev/sda · MBR · boş alan 1 TB</small></span></label>
          <label class="inst-disk"><input type="radio" name="disk"><span class="di"><b>Elle bölümleme</b><small>Gelişmiş: LUKS, LVM, btrfs</small></span></label>
          <div class="inst-warn">Seçilen diskteki tüm veriler silinecek. Kurulumdan önce yedek al.</div>
        </div>

        <div class="inst-pane" data-pane="2">
          <h2>Kullanıcı</h2>
          <p class="inst-desc">Günlük kullanım için bir hesap oluştur.</p>
          <div class="inst-fields two">
            <label>Ad soyad<input type="text" value="Banana Kullanıcısı"></label>
            <label>Kullanıcı adı<input type="text" value="banana"></label>
            <label>Bilgisayar adı<input type="text" value="bananaos"></label>
            <label>Parola<input type="password" value="muz1234"></label>
          </div>
          <label class="inst-check"><input type="checkbox" checked> Oturumu otomatik aç</label>
        </div>

        <div class="inst-pane" data-pane="3">
          <h2>Özet</h2>
          <p class="inst-desc">Kurulumdan önce seçimlerini gözden geçir.</p>
          <table class="inst-summary">
            <tr><td>Ürün</td><td>BananaOS 1.0 “Plantain”</td></tr>
            <tr><td>Taban</td><td>Debian 12 (bookworm) · amd64</td></tr>
            <tr><td>Dil / Bölge</td><td>Türkçe · Europe/Istanbul</td></tr>
            <tr><td>Disk</td><td>/dev/nvme0n1 · tüm disk · ext4</td></tr>
            <tr><td>Önyükleyici</td><td>GRUB (UEFI + Legacy)</td></tr>
            <tr><td>Kullanıcı</td><td>banana (yönetici)</td></tr>
            <tr><td>Masaüstü</td><td>GNOME 43 + Banana Shell</td></tr>
          </table>
          <div class="inst-info">Kurulum yaklaşık 8–12 dakika sürer.</div>
        </div>

        <div class="inst-pane" data-pane="4">
          <h2>Kurulum</h2>
          <p class="inst-desc" id="inst-status">Hazır. Kurulumu başlatmak için “Kur” düğmesine bas.</p>
          <div class="inst-progress"><i></i></div>
          <div class="inst-log" id="inst-log"></div>
        </div>

        <footer class="inst-actions">
          <button class="btn inst-prev" disabled>Geri</button>
          <div class="grow"></div>
          <span class="inst-count">1 / 5</span>
          <button class="btn primary inst-next">İleri</button>
        </footer>
      </section>
    </div>`;

  const panes = $$(".inst-pane", body);
  const steps = $$(".inst-step", body);
  const prev = $(".inst-prev", body);
  const next = $(".inst-next", body);
  const count = $(".inst-count", body);
  const status = $("#inst-status", body);
  const log = $("#inst-log", body);
  const bar = $(".inst-progress i", body);
  let step = 0, started = false, installed = false, timer = null;

  const addLog = (text, ok = false) => {
    const row = document.createElement("div");
    row.className = "inst-log-row" + (ok ? " ok" : "");
    row.innerHTML = `<span>${ok ? "✓" : "•"}</span>${text}`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  };

  const startInstall = () => {
    if (started) return;
    started = true;
    const phases = [
      ["Dosya sistemi hazırlanıyor…", "Disk bölümleri oluşturuldu."],
      ["Paketler indiriliyor…", "1.284 paket indirildi."],
      ["Paketler kuruluyor…", "Sistem dosyaları açıldı."],
      ["Kullanıcı oluşturuluyor…", "banana hesabı hazır."],
      ["Önyükleyici yapılandırılıyor…", "GRUB kuruldu."],
      ["Son rötuşlar…", "BananaOS hazır."]
    ];
    let i = 0;
    addLog("Kurulum başladı.");
    timer = setInterval(() => {
      const pct = Math.min(100, Math.round((i + 1) / phases.length * 100));
      bar.style.width = pct + "%";
      const [running, done] = phases[i];
      status.textContent = running;
      addLog(done);
      i += 1;
      if (i >= phases.length) {
        clearInterval(timer);
        bar.style.width = "100%";
        status.textContent = "Kurulum tamamlandı. Yeniden başlatabilirsin.";
        installed = true;
        next.textContent = "Yeniden Başlat";
        next.disabled = false;
      }
    }, 900);
  };

  const show = (n) => {
    step = n;
    panes.forEach(p => p.classList.toggle("on", +p.dataset.pane === n));
    steps.forEach(s => {
      const i = +s.dataset.step;
      s.classList.toggle("on", i === n);
      s.classList.toggle("done", i < n);
    });
    count.textContent = `${n + 1} / 5`;
    prev.disabled = n === 0;
    if (n < 3) next.textContent = "İleri";
    else if (n === 3) next.textContent = "Kur";
    else next.textContent = installed ? "Yeniden Başlat" : "Kuruluyor…";
    next.disabled = n === 4 && !installed;
    if (n === 4) startInstall();
  };

  prev.addEventListener("click", () => { if (step > 0) show(step - 1); });
  next.addEventListener("click", () => {
    if (step === 4 && installed) {
      const win = body.closest(".window");
      if (win) closeWindow(win);
      toast("Kurulum", "Yeniden başlatma simüle edildi. BananaOS kullanıma hazır.");
      return;
    }
    if (step < 4) show(step + 1);
  });

  show(0);
}

function buildAbout(body) {
  body.innerHTML = `
    <div class="about-window">
      <img class="big-logo" src="../assets/branding/logo/bananaos-logo.svg" alt="BananaOS">
      <h2>BananaOS</h2>
      <div class="ver">Sürüm 1.0 “Plantain”</div>
      <div class="specs">
        <span>Çip</span><span>Banana B1</span>
        <span>Bellek</span><span>16 GB</span>
        <span>Depolama</span><span>512 GB SSD</span>
        <span>Taban</span><span>Debian 12</span>
        <span>Masaüstü</span><span>GNOME 43</span>
      </div>
      <div class="foot">Bu arayüz bir tasarım prototipidir.<br>Gerçek BananaOS görselleri <code>build/</code> altında üretilir.<br><br>© 2026 BananaOS Projesi · GPL-3.0</div>
    </div>`;
}

function buildTrash(body) {
  body.innerHTML = `<div class="trash-wrap">
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 20h36"/>
      <path d="M25 20v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5"/>
      <path d="M18 20l2.6 31.5A5 5 0 0 0 25.6 56h12.8a5 5 0 0 0 5-4.5L46 20"/>
      <path d="M27 28v17M37 28v17"/>
    </svg>
    <b>Çöp Sepeti boş</b><small>Silinen öğeler burada görünür.</small></div>`;
}

function buildWelcome(body) {
  const featIcon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  body.innerHTML = `
    <div class="welcome">
      <img src="../assets/branding/logo/bananaos-logo.svg" alt="BananaOS">
      <h1>BananaOS'a Hoş Geldiniz</h1>
      <p class="sub">Debian tabanlı, macOS esintili masaüstün.<br>Sade, hızlı ve tanıdık.</p>
      <div class="btn-row">
        <button class="btn primary" data-go="installer">Sistemi Kur</button>
        <button class="btn" data-go="store">Uygulama Mağazası</button>
        <button class="btn" data-go="launchpad">Uygulamalar</button>
      </div>
      <div class="feat">
        <div class="feat-item"><span class="fi">${featIcon('<rect x="4" y="4" width="6" height="6" rx="1.6"/><rect x="14" y="4" width="6" height="6" rx="1.6"/><rect x="4" y="14" width="6" height="6" rx="1.6"/><rect x="14" y="14" width="6" height="6" rx="1.6"/>')}</span><b>Uygulamalar</b><small>Firefox, Thunderbird, GIMP, VLC ve daha fazlası hazır.</small></div>
        <div class="feat-item"><span class="fi">${featIcon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/>')}</span><b>Hızlı Arama</b><small>Ctrl + Boşluk ile her şeyi ara.</small></div>
        <div class="feat-item"><span class="fi">${featIcon('<path d="M12 3v11"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4 20h16"/>')}</span><b>Kurulum</b><small>Calamares ile diske kur, verilerini koru.</small></div>
      </div>
      <p class="fineprint">Bu, gerçek ISO'yu üreten projenin etkileşimli arayüz prototipidir. Kurulum sihirbazı da burada denenebilir.</p>
    </div>`;
  $$("[data-go]", body).forEach(b => b.addEventListener("click", () => {
    if (b.dataset.go === "launchpad") openLaunchpad();
    else spawnWindow(b.dataset.go);
  }));
}

/* ==========================================================================
   Dock
   ========================================================================== */
function dockItemHTML(id) {
  const icon = id === "launchpad" ? ICONS.launchpad : APPS[id].icon;
  const label = id === "launchpad" ? "Uygulamalar" : APPS[id].title;
  return `<button class="dock-item" data-app="${id}" aria-label="${label}">`
    + `<span class="app-icon">${icon}</span><span class="dock-dot"></span></button>`;
}

function initDock() {
  const dock = $("#dock");
  let magnify = true;
  state.magnify = true;

  dock.innerHTML = `<div class="dock-group">${DOCK_LEFT.map(dockItemHTML).join("")}</div>`
    + `<div class="dock-sep" aria-hidden="true"></div>`
    + `<div class="dock-group">${dockItemHTML("trash")}</div>`;

  $$(".dock-item", dock).forEach(item => {
    item.addEventListener("click", () => {
      const app = item.dataset.app;
      if (app === "launchpad") {
        toggleLaunchpad();
        return;
      }
      const existing = state.openWindows.get(app);
      if (existing) {
        if (existing.classList.contains("minimized")) {
          existing.classList.remove("minimized");
          focusWindow(existing);
        } else if (state.activeId === app) {
          minimizeWindow(existing);
        } else {
          focusWindow(existing);
        }
      } else {
        item.classList.add("bounce");
        setTimeout(() => item.classList.remove("bounce"), 560);
        if (app === "trash") spawnWindow("trash"); else spawnWindow(app);
      }
    });
    item.addEventListener("pointerenter", () => item.style.zIndex = 5);
    item.addEventListener("pointerleave", () => item.style.zIndex = 0);
  });

  dock.addEventListener("pointermove", (e) => {
    if (!state.magnify) return;
    $$(".dock-item", dock).forEach(item => {
      const r = item.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const d = Math.abs(e.clientX - cx);
      const s = 1 + 0.5 * Math.exp(-((d / 95) ** 2));
      item.style.transform = `translateY(${-(s - 1) * 18}px) scale(${s})`;
    });
  });
  dock.addEventListener("pointerleave", () => {
    $$(".dock-item", dock).forEach(item => { item.style.transform = ""; });
  });

  document.addEventListener("mousemove", (e) => {
    if (!state.dockAutoHide) return;
    const near = e.clientY > innerHeight - 12;
    dock.classList.toggle("hidden", !near && !dock.matches(":hover"));
  });
}

/* ==========================================================================
   Görev çubuğu (Windows tarzı, özelleştirilebilir)
   ========================================================================== */
const TB_BANANA = `<svg viewBox="0 0 512 512" width="19" height="19" aria-hidden="true">
  <path fill="currentColor" d="M172 130C150 236 186 330 292 366c38 13 80 11 104-4 14-9 8-26-8-24-18 2-36 8-58 0-84-30-116-92-98-180 4-20 2-30-12-32-24-4-40-8-48 4Z"/>
  <path fill="currentColor" opacity=".55" d="M232 158c-18 88 14 150 98 180 22 8 40 2 58 0-22 14-58 14-88 2-86-32-110-100-90-180Z"/>
</svg>`;
const TB_SEARCH = `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg>`;
const TB_WIFI = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 9.5a14 14 0 0 1 18 0"/><path d="M6.5 13a9 9 0 0 1 11 0"/><path d="M10 16.4a4 4 0 0 1 4 0"/><circle cx="12" cy="19.4" r=".9" fill="currentColor" stroke="none"/></svg>`;
const TB_UPDATE = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.4 5.7"/><path d="M20 5v6h-6"/></svg>`;
const TB_DESK = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.4"/><path d="M3.5 12h17"/></svg>`;

function taskbarItemHTML(id) {
  const app = APPS[id];
  if (!app) return "";
  return `<button class="tb-item" data-app="${id}" title="${app.title}" aria-label="${app.title}">`
    + `<span class="tb-icon">${app.icon}</span>`
    + `<span class="tb-label">${app.title}</span>`
    + `<span class="tb-run" aria-hidden="true"></span></button>`;
}

function renderTaskbarApps() {
  const apps = $("#tb-apps");
  if (!apps) return;
  const extras = [...state.openWindows.keys()]
    .filter(id => !TASKBAR_PINNED.includes(id) && APPS[id] && !APPS[id].noDock);
  apps.innerHTML = TASKBAR_PINNED.map(taskbarItemHTML).join("")
    + (extras.length ? `<span class="tb-sep" aria-hidden="true"></span>` + extras.map(taskbarItemHTML).join("") : "");
  syncTaskbarState();
}

function syncTaskbarState() {
  const tb = $("#taskbar");
  if (!tb) return;
  $$(".tb-item", tb).forEach(item => {
    const id = item.dataset.app;
    const win = state.openWindows.get(id);
    const minimized = win ? win.classList.contains("minimized") : false;
    item.classList.toggle("running", !!win);
    item.classList.toggle("active", !!win && state.activeId === id && !minimized);
  });
  const ub = $("#tb-update");
  if (ub) {
    ub.classList.toggle("has-update", state.update.available && !state.update.installed);
    ub.title = state.update.available && !state.update.installed
      ? `Yeni güncelleme var: ${state.update.version} “${state.update.codename}”`
      : "Güncellemeler";
  }
}

function toggleTaskbarApp(id) {
  const existing = state.openWindows.get(id);
  if (!existing) { spawnWindow(id); return; }
  if (existing.classList.contains("minimized")) {
    existing.classList.remove("minimized");
    focusWindow(existing);
  } else if (state.activeId === id) {
    minimizeWindow(existing);
  } else {
    focusWindow(existing);
  }
}

function minimizeAllWindows() {
  const wins = $$(".window").filter(w => !w.classList.contains("minimized"));
  if (!wins.length) { toast("Masaüstü", "Açık pencere yok."); return; }
  wins.forEach(w => w.classList.add("minimized"));
  state.activeId = null;
  $("#mb-app").textContent = "Masaüstü";
  syncTaskbarState();
  updateDockDots();
}

function initTaskbar() {
  const tb = $("#taskbar");
  if (!tb) return;
  tb.innerHTML = `
    <div class="tb-left">
      <button class="tb-start" id="tb-start" title="Başlat" aria-label="Başlat menüsü">${TB_BANANA}</button>
      <button class="tb-search" id="tb-search" title="Ara (Ctrl + Boşluk)">${TB_SEARCH}<span>Ara</span></button>
      <div class="tb-apps" id="tb-apps"></div>
    </div>
    <div class="tb-right">
      <button class="tb-tray tb-update" id="tb-update" title="Güncellemeler">${TB_UPDATE}<span class="tb-badge"></span></button>
      <button class="tb-tray" id="tb-wifi" title="Wi-Fi: BananaNet">${TB_WIFI}</button>
      <button class="tb-tray tb-batt" id="tb-battery" title="Pil: %87"><span class="battery"><i style="width:87%"></i></span></button>
      <button class="tb-clock" id="tb-clock" title="Tarih ve saat"><span id="tb-clock-time">--:--</span><span id="tb-clock-date">—</span></button>
      <button class="tb-showdesk" id="tb-showdesk" title="Masaüstünü göster">${TB_DESK}</button>
    </div>`;

  $("#tb-start").addEventListener("click", (e) => { e.stopPropagation(); toggleStartMenu(); });
  $("#tb-search").addEventListener("click", (e) => { e.stopPropagation(); closeStartMenu(); openSpotlight(); });
  $("#tb-update").addEventListener("click", () => { closeStartMenu(); spawnWindow("updates"); });
  $("#tb-wifi").addEventListener("click", () => toast("Wi-Fi", "BananaNet ağına bağlı · sinyal güçlü"));
  $("#tb-battery").addEventListener("click", () => toast("Pil", "%87 · yaklaşık 6 saat 20 dakika kaldı"));
  $("#tb-clock").addEventListener("click", () => toast("Tarih", new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })));
  $("#tb-showdesk").addEventListener("click", minimizeAllWindows);

  $("#tb-apps").addEventListener("click", (e) => {
    const item = e.target.closest(".tb-item");
    if (!item) return;
    closeStartMenu();
    toggleTaskbarApp(item.dataset.app);
  });

  document.addEventListener("mousemove", (e) => {
    if (state.shellMode !== "taskbar" || !state.tbAutoHide) return;
    const near = e.clientY > innerHeight - 10;
    const keep = tb.matches(":hover") || !$("#start-menu").hidden;
    tb.classList.toggle("hidden", !near && !keep);
  });

  renderTaskbarApps();
}

/* ---------- başlat menüsü ---------- */
function smTileHTML(id) {
  const app = APPS[id];
  if (!app) return "";
  return `<button class="sm-app" data-app="${id}"><span class="sm-icon">${app.icon}</span><span>${app.title}</span></button>`;
}
function smRowHTML(id) {
  const app = APPS[id];
  if (!app) return "";
  return `<button class="sm-row" data-app="${id}"><span class="sm-mini">${app.icon}</span><b>${app.title}</b><small>Uygulama</small></button>`;
}

function renderStartMenu(q = "") {
  const grid = $("#sm-grid"), list = $("#sm-list"), foot = $("#sm-foot");
  if (!grid || !list) return;
  const query = q.trim().toLocaleLowerCase("tr");
  const match = id => !query || APPS[id].title.toLocaleLowerCase("tr").includes(query) || id.includes(query);
  const pinned = START_PINNED.filter(match);
  const all = LAUNCHPAD_ORDER.filter(match);

  grid.innerHTML = pinned.length ? pinned.map(smTileHTML).join("") : `<div class="sm-empty">Eşleşen uygulama yok.</div>`;
  list.innerHTML = all.length ? all.map(smRowHTML).join("") : `<div class="sm-empty">Eşleşen uygulama yok.</div>`;
  $("#sm-count").textContent = `${all.length} uygulama`;

  foot.innerHTML = `
    <button class="sm-foot-btn" data-go="settings"><span class="sm-foot-icon">${APPS.settings.icon}</span>Ayarlar</button>
    <button class="sm-foot-btn" data-go="privacy"><span class="sm-foot-icon">${APPS.privacy.icon}</span>Gizlilik</button>
    <button class="sm-foot-btn" data-go="updates"><span class="sm-foot-icon">${APPS.updates.icon}</span>Güncellemeler</button>
    <div class="grow"></div>
    <button class="sm-power" data-power="lock" title="Ekranı kilitle" aria-label="Ekranı kilitle">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.5" y="10.5" width="13" height="9" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>
    </button>
    <button class="sm-power" data-power="restart" title="Yeniden başlat" aria-label="Yeniden başlat">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 5.5V11h-5.5"/></svg>
    </button>
    <button class="sm-power" data-power="shutdown" title="Kapat" aria-label="Kapat">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v8"/><path d="M7 6.2a8 8 0 1 0 10 0"/></svg>
    </button>`;

  $$("[data-app]", grid).concat($$("[data-app]", list)).forEach(b => {
    b.addEventListener("click", () => { closeStartMenu(); spawnWindow(b.dataset.app); });
  });
  $$("[data-go]", foot).forEach(b => b.addEventListener("click", () => { closeStartMenu(); spawnWindow(b.dataset.go); }));
  $$("[data-power]", foot).forEach(b => b.addEventListener("click", () => {
    closeStartMenu();
    if (b.dataset.power === "lock") lockScreen();
    else powerScreen(b.dataset.power);
  }));
}

function positionStartMenu() {
  const sm = $("#start-menu"), tb = $("#taskbar");
  if (!sm || sm.hidden || !tb) return;
  const w = sm.offsetWidth;
  let left = 8;
  if (state.tbAlign === "center") {
    left = Math.round((innerWidth - w) / 2);
  } else {
    const r = $("#tb-start").getBoundingClientRect();
    left = Math.max(8, Math.round(r.left));
  }
  sm.style.left = Math.min(left, innerWidth - w - 8) + "px";
  sm.style.bottom = Math.round(innerHeight - tb.getBoundingClientRect().top + 8) + "px";
}

function openStartMenu() {
  hideAllPopovers();
  const sm = $("#start-menu");
  sm.hidden = false;
  renderStartMenu("");
  positionStartMenu();
  setTimeout(() => $("#sm-input").focus(), 60);
  $("#tb-start").classList.add("open");
}
function closeStartMenu() {
  const sm = $("#start-menu");
  if (sm) sm.hidden = true;
  const start = $("#tb-start");
  if (start) start.classList.remove("open");
}
function toggleStartMenu() { $("#start-menu").hidden ? openStartMenu() : closeStartMenu(); }

function initStartMenu() {
  const inp = $("#sm-input");
  inp.addEventListener("input", (e) => renderStartMenu(e.target.value));
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStartMenu();
    if (e.key === "Enter") {
      const first = $("#sm-grid .sm-app") || $("#sm-list .sm-row");
      if (first) { closeStartMenu(); spawnWindow(first.dataset.app); }
    }
  });
  $("#sm-close").addEventListener("click", closeStartMenu);
  addEventListener("resize", positionStartMenu);
}


function openLaunchpad() {
  const lp = $("#launchpad");
  lp.hidden = false;
  const grid = $("#lp-grid");
  grid.innerHTML = LAUNCHPAD_ORDER.map(id => {
    const a = APPS[id];
    return `<button class="lp-app" data-app="${id}">${a.icon}<span>${a.title}</span></button>`;
  }).join("");
  $$(".lp-app", grid).forEach(b => b.addEventListener("click", () => {
    closeLaunchpad();
    spawnWindow(b.dataset.app);
  }));
  $("#lp-input").value = "";
  filterLaunchpad("");
  setTimeout(() => $("#lp-input").focus(), 60);
  updateDockDots();
}
function closeLaunchpad() {
  $("#launchpad").hidden = true;
  updateDockDots();
}
function toggleLaunchpad() { $("#launchpad").hidden ? openLaunchpad() : closeLaunchpad(); }

function filterLaunchpad(q) {
  q = q.trim().toLocaleLowerCase("tr");
  $$(".lp-app").forEach(b => {
    const title = APPS[b.dataset.app].title.toLocaleLowerCase("tr");
    b.style.display = !q || title.includes(q) ? "" : "none";
  });
}

/* ==========================================================================
   Hızlı Arama
   ========================================================================== */
function spotlightActions(q) {
  q = q.trim().toLocaleLowerCase("tr");
  const apps = LAUNCHPAD_ORDER
    .filter(id => !q || APPS[id].title.toLocaleLowerCase("tr").includes(q) || id.includes(q))
    .map(id => ({ kind: "app", id, title: APPS[id].title, sub: "Uygulama", icon: APPS[id].icon }));
  const system = [
    { kind: "cmd", cmd: "theme", title: "Koyu / açık modu değiştir", sub: "Sistem", icon: SYS_ICONS.theme },
    { kind: "cmd", cmd: "wall", title: "Duvar kağıdını değiştir", sub: "Sistem", icon: SYS_ICONS.wall },
    { kind: "cmd", cmd: "lock", title: "Ekranı kilitle", sub: "Sistem", icon: SYS_ICONS.lock }
  ].filter(a => q && a.title.toLocaleLowerCase("tr").includes(q));
  return [...apps, ...system].slice(0, 7);
}

function openSpotlight() {
  const sp = $("#spotlight");
  sp.hidden = false;
  const inp = $("#spot-input");
  inp.value = "";
  renderSpotlight("");
  setTimeout(() => inp.focus(), 40);
}
function closeSpotlight() { $("#spotlight").hidden = true; }

function renderSpotlight(q) {
  state.spotList = spotlightActions(q);
  state.spotIndex = 0;
  const box = $("#spot-results");
  box.innerHTML = state.spotList.length
    ? state.spotList.map((r, i) => `
        <button class="spot-row ${i === 0 ? "sel" : ""}" data-i="${i}">
          <span class="mini-icon">${r.icon}</span>
          <b>${r.title}</b><small>${r.sub}</small>
        </button>`).join("")
    : `<div class="spot-empty">Sonuç bulunamadı</div>`;

  $$(".spot-row", box).forEach(row => {
    row.addEventListener("pointerenter", () => { state.spotIndex = +row.dataset.i; markSpot(); });
    row.addEventListener("click", () => runSpot(state.spotIndex));
  });
}
function markSpot() {
  $$(".spot-row").forEach(r => r.classList.toggle("sel", +r.dataset.i === state.spotIndex));
}
function runSpot(i) {
  const r = state.spotList[i];
  if (!r) return;
  closeSpotlight();
  if (r.kind === "app") {
    if (r.id === "launchpad") openLaunchpad(); else spawnWindow(r.id);
  } else if (r.cmd === "theme") {
    applyTheme(document.body.dataset.theme === "dark" ? "light" : "dark");
    toast("Görünüm", "Tema değiştirildi.");
  } else if (r.cmd === "wall") {
    applyWall(state.wall === "default" ? "dawn" : "default");
    toast("Duvar Kağıdı", "Yeni duvar kağıdı uygulandı.");
  } else if (r.cmd === "lock") {
    lockScreen();
  }
}

/* ==========================================================================
   Denetim merkezi / menüler
   ========================================================================== */
function placePopover(pop, anchor) {
  const r = anchor.getBoundingClientRect();
  pop.hidden = false;
  const w = pop.offsetWidth;
  let left = Math.min(Math.max(8, r.right - w), innerWidth - w - 8);
  pop.style.left = left + "px";
  pop.style.top = (r.bottom + 6) + "px";
}

function toggleControlCenter() {
  const cc = $("#control-center");
  if (!cc.hidden) { cc.hidden = true; return; }
  hideAllPopovers();
  placePopover(cc, $("#status-control"));
}

function hideAllPopovers() {
  ["#apple-menu", "#context-menu", "#control-center", "#start-menu"].forEach(s => { const n = $(s); if (n) n.hidden = true; });
  $$("#tb-start").forEach(b => b.classList.remove("open"));
}

function initControlCenter() {
  $$(".cc-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("off");
      const name = btn.querySelector("b").textContent;
      toast(name, btn.classList.contains("off") ? "Kapatıldı." : "Açıldı.");
    });
  });

  const bright = $("#bright"), vol = $("#vol");
  bright.addEventListener("input", () => {
    $("#bright-val").textContent = "%" + bright.value;
    $("#wallpaper").style.filter = `brightness(${0.45 + bright.value / 100 * 0.75})`;
  });
  vol.addEventListener("input", () => { $("#vol-val").textContent = "%" + vol.value; });

  $("#cc-theme-btn").addEventListener("click", () => applyTheme(document.body.dataset.theme === "dark" ? "light" : "dark"));
  $("#cc-spot").addEventListener("click", () => { hideAllPopovers(); openSpotlight(); });
  $("#status-control").addEventListener("click", (e) => { e.stopPropagation(); toggleControlCenter(); });
}

function initAppleMenu() {
  const menu = $("#apple-menu");
  $("#menu-logo").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!menu.hidden) { menu.hidden = true; return; }
    hideAllPopovers();
    placePopover(menu, $("#menu-logo"));
  });
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    menu.hidden = true;
    const cmd = b.dataset.cmd;
    if (cmd === "about") spawnWindow("about");
    if (cmd === "settings") spawnWindow("settings");
    if (cmd === "store") spawnWindow("store");
    if (cmd === "install") spawnWindow("installer");
    if (cmd === "privacy") spawnWindow("privacy");
    if (cmd === "updates") spawnWindow("updates");
    if (cmd === "lock") lockScreen();
    if (cmd === "sleep") powerScreen("sleep");
    if (cmd === "restart") powerScreen("restart");
    if (cmd === "shutdown") powerScreen("shutdown");
  });
}

function initContextMenu() {
  const menu = $("#context-menu");
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest("input, textarea, .term")) return;
    e.preventDefault();
    hideAllPopovers();
    menu.hidden = false;
    const w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.min(e.clientX, innerWidth - w - 8) + "px";
    menu.style.top = Math.min(e.clientY, innerHeight - h - 8) + "px";
  });
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    menu.hidden = true;
    if (b.dataset.cmd === "settings") spawnWindow("settings");
    if (b.dataset.cmd === "wallpaper") { applyWall(state.wall === "default" ? "dawn" : "default"); toast("Duvar Kağıdı", "Değiştirildi."); }
    if (b.dataset.cmd === "newfolder") toast("Masaüstü", "Yeni klasör oluşturuldu (simülasyon).");
    if (b.dataset.cmd === "getinfo") spawnWindow("about");
  });
}

document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".popover, #start-menu, #taskbar, #menu-logo, #status-control")) hideAllPopovers();
});
/* ==========================================================================
   Bildirim
   ========================================================================== */
let notifTimer = null;
function toast(title, text) {
  const n = $("#notification");
  $(".notif-icon", n).innerHTML = '<img src="../assets/branding/logo/bananaos-logo.svg" alt="BananaOS">';
  $("b", n).textContent = title;
  $("p", n).textContent = text;
  n.hidden = false;
  n.classList.remove("out");
  clearTimeout(notifTimer);
  notifTimer = setTimeout(() => {
    n.classList.add("out");
    setTimeout(() => { n.hidden = true; n.classList.remove("out"); }, 320);
  }, 5200);
}
$("#notif-close").addEventListener("click", () => { $("#notification").hidden = true; });

/* ==========================================================================
   Kilit ekranı / güç
   ========================================================================== */
function lockScreen() {
  const ls = $("#lockscreen");
  ls.hidden = false;
  const user = $("#lock-user");
  const pass = $("#lock-pass");
  const err = $("#lock-error");
  if (err) err.hidden = true;
  if (user && !user.value.trim()) user.value = "banana";
  if (pass) pass.value = "";
  setTimeout(() => pass && pass.focus(), 80);
  const submit = (e) => { if (e) e.preventDefault(); unlock(); };
  $("#lock-go").onclick = submit;
  [user, pass].forEach((inp) => {
    if (inp) inp.onkeydown = (e) => { if (e.key === "Enter") submit(e); };
  });
}
function unlock() {
  const user = $("#lock-user");
  const pass = $("#lock-pass");
  const err = $("#lock-error");
  const name = user ? user.value.trim() : "";
  if (!name || !pass || !pass.value) {
    if (err) {
      err.textContent = "Kullanıcı adı ve parola gerekli.";
      err.hidden = false;
    }
    if (!name && user) user.focus();
    else if (pass) pass.focus();
    return;
  }
  if (err) err.hidden = true;
  $("#lockscreen").hidden = true;
  toast("BananaOS", `Hoş geldin, ${name}.`);
}
function powerScreen(mode) {
  const powerSvg = '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="#ffd60a" stroke-width="4" stroke-linecap="round"><path d="M32 10v20"/><path d="M20 18a19 19 0 1 0 24 0"/></svg>';
  const restartSvg = '<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="#ffd60a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M50 32a18 18 0 1 1-5.3-12.7"/><path d="M50 12v11H39"/></svg>';
  const labels = {
    sleep: ["Uyku", "Sistem uykuya geçti.", powerSvg],
    restart: ["Yeniden başlatılıyor…", "Yeniden başlatmak için tıkla.", restartSvg],
    shutdown: ["Kapandı", "Yeniden başlatmak için tıkla.", powerSvg]
  }[mode];
  const ov = el(`<div style="position:fixed;inset:0;z-index:950;background:#05070a;color:#fff;display:grid;place-items:center;text-align:center;font-family:var(--font)">
    <div>
      <div style="font-size:64px;margin-bottom:10px">${labels[2]}</div>
      <div style="font-size:22px;font-weight:600">${labels[0]}</div>
      <div style="font-size:12px;opacity:.6;margin-top:8px">${labels[1]}</div>
      <button style="margin-top:26px;padding:9px 20px;border-radius:8px;background:#ffd60a;color:#2b1d00;font-weight:700" id="power-wake">Devam et</button>
    </div></div>`);
  document.body.appendChild(ov);
  ov.querySelector("#power-wake").addEventListener("click", () => ov.remove());
}

/* ==========================================================================
   Klavye kısayolları
   ========================================================================== */
document.addEventListener("keydown", (e) => {
  const cmd = e.metaKey || e.ctrlKey;
  if (cmd && e.code === "Space") {
    e.preventDefault();
    if ($("#spotlight").hidden) openSpotlight(); else closeSpotlight();
    return;
  }
  if (cmd && e.altKey && e.code === "KeyL") {
    e.preventDefault();
    lockScreen();
    return;
  }
  if (e.key === "Escape") {
    if (!$("#start-menu").hidden) { closeStartMenu(); return; }
    if (!$("#spotlight").hidden) { closeSpotlight(); return; }
    if (!$("#launchpad").hidden) { closeLaunchpad(); return; }
    hideAllPopovers();
  }
  if (e.key === "Enter" && !$("#spotlight").hidden && e.target.id !== "spot-input") {
    // arama kutusu dışında da çalışsın
  }
});

$("#spot-input").addEventListener("input", (e) => renderSpotlight(e.target.value));
$("#spot-input").addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); state.spotIndex = Math.min(state.spotIndex + 1, state.spotList.length - 1); markSpot(); }
  if (e.key === "ArrowUp") { e.preventDefault(); state.spotIndex = Math.max(state.spotIndex - 1, 0); markSpot(); }
  if (e.key === "Enter") { e.preventDefault(); runSpot(state.spotIndex); }
});
$("#lp-input").addEventListener("input", (e) => filterLaunchpad(e.target.value));
$("#status-search").addEventListener("click", (e) => { e.stopPropagation(); openSpotlight(); });
$("#launchpad").addEventListener("click", (e) => { if (e.target.id === "launchpad") closeLaunchpad(); });
$("#spotlight").addEventListener("click", (e) => { if (e.target.id === "spotlight") closeSpotlight(); });
$("#status-wifi").addEventListener("click", () => toast("Wi-Fi", "BananaNet ağına bağlı · sinyal güçlü", "◔"));
$("#status-battery").addEventListener("click", () => toast("Pil", "%87 · yaklaşık 6 saat 20 dakika kaldı"));

/* ==========================================================================
   Başlat
   ========================================================================== */
function init() {
  applyTheme(state.theme);
  applyAccent(state.accent);
  applyWall(state.wall);
  applyDockSize(state.dockSize);
  applyDockAutoHide(state.dockAutoHide);
  initDock();
  initTaskbar();
  initStartMenu();
  applyTaskbarSize(state.tbSize);
  applyTaskbarLabels(state.tbLabels);
  applyTaskbarAlign(state.tbAlign);
  applyTaskbarAutoHide(state.tbAutoHide);
  applyTaskbarTransparent(state.tbTransparent);
  applyShellMode(state.shellMode);
  initControlCenter();
  initAppleMenu();
  initContextMenu();
  initUpdateBanner();
  tickClock();
  setInterval(tickClock, 1000);

  $$("[data-open]").forEach(b => b.addEventListener("click", () => spawnWindow(b.dataset.open)));

  /* prototip kolaylığı: index.html#files gibi bağlantılar doğrudan uygulama açar */
  const params = new URLSearchParams(location.search);
  if (params.get("theme")) applyTheme(params.get("theme"));
  if (params.get("shell")) applyShellMode(params.get("shell"));
  if (params.get("tbsize")) applyTaskbarSize(params.get("tbsize"));
  if (params.get("tbalign")) applyTaskbarAlign(params.get("tbalign"));
  if (params.get("tblabels") === "0") applyTaskbarLabels(false);
  if (params.get("static")) {
    const st = document.createElement("style");
    st.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}";
    document.head.appendChild(st);
  }
  const hashApp = location.hash.replace("#", "");
  if (hashApp && APPS[hashApp]) {
    setTimeout(() => spawnWindow(hashApp), 200);
  } else if (hashApp === "launchpad") {
    setTimeout(openLaunchpad, 200);
  } else if (hashApp === "spotlight") {
    setTimeout(openSpotlight, 250);
  } else if (hashApp === "control") {
    setTimeout(toggleControlCenter, 250);
  } else if (hashApp === "start") {
    setTimeout(openStartMenu, 300);
  } else if (hashApp === "shell") {
    setTimeout(() => {
      const w = spawnWindow("settings");
      setTimeout(() => w?.querySelector('[data-pane="shell"]')?.click(), 120);
    }, 250);
  } else if (hashApp === "lock") {
    setTimeout(lockScreen, 300);
  } else {
    setTimeout(() => spawnWindow("welcome"), 260);
  }
  if (!params.get("quiet")) {
    setTimeout(() => toast("BananaOS 1.0", "Sistem hazır. Ctrl + Boşluk ile arama yapabilirsin."), 1500);
  }
  if (!params.get("noupdate")) {
    setTimeout(() => checkForUpdates(false, false), params.get("static") ? 1000 : 2200);
  }

  $("#notif-close").addEventListener("click", () => {});
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

})();

