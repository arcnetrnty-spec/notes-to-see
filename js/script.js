(() => {
"use strict";

// =========================================================
// NOTES v2.0 — Innovative Sticky Notes (Web & PWA App)
// Security: Strict IIFE Encapsulation, Anti-Ad DOM Shield,
// Hashed PIN Storage, Input Sanitization & Vercel CSP Headers
// =========================================================

const APP_VERSION = "1.0.2";
const ALLOWED_COLORS = new Set(["amber", "cyan", "rose", "violet", "emerald"]);

// Expanded Sticky Note Palettes (8 Plain + 8 Gradients + Custom Hex)
const PLAIN_STICKY_PRESETS = [
  { id: "amber", label: "Amber", c1: "#f59e0b" },
  { id: "cyan", label: "Cyan", c1: "#00d4ff" },
  { id: "rose", label: "Rose", c1: "#f43f5e" },
  { id: "violet", label: "Violet", c1: "#a855f7" },
  { id: "emerald", label: "Emerald", c1: "#10b981" },
  { id: "sky", label: "Sky Blue", c1: "#38bdf8" },
  { id: "coral", label: "Coral Peach", c1: "#fb7185" },
  { id: "slate", label: "Graphite", c1: "#94a3b8" },
];

const GRADIENT_STICKY_PRESETS = [
  { id: "grad-sunset", label: "Sunset", c1: "#f59e0b", c2: "#f43f5e" },
  { id: "grad-cyber", label: "Cyber Blue", c1: "#00d4ff", c2: "#2563eb" },
  { id: "grad-aurora", label: "Aurora", c1: "#10b981", c2: "#06b6d4" },
  { id: "grad-berry", label: "Berry", c1: "#ec4899", c2: "#8b5cf6" },
  { id: "grad-peach", label: "Peach Blush", c1: "#fb923c", c2: "#f472b6" },
  { id: "grad-lavender", label: "Lavender Sky", c1: "#c084fc", c2: "#38bdf8" },
  { id: "grad-crimson", label: "Crimson Fire", c1: "#ef4444", c2: "#f59e0b" },
  { id: "grad-ocean", label: "Deep Ocean", c1: "#6366f1", c2: "#14b8a6" },
];

function isSafeHex(val) {
  return typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val);
}

function hexToRgba(hex, alpha) {
  if (!isSafeHex(hex)) return `rgba(0, 212, 255, ${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getStickyCardInlineStyle(note) {
  const cs = note.colorStyle;
  if (cs && cs.mode === "gradient" && isSafeHex(cs.c1) && isSafeHex(cs.c2)) {
    return `background: linear-gradient(145deg, ${hexToRgba(cs.c1, 0.28)}, ${hexToRgba(cs.c2, 0.22)} 65%, ${hexToRgba(cs.c2, 0.08)}), var(--bg-surface); border-top: 3px solid ${cs.c1};`;
  }
  if (cs && cs.mode === "plain" && isSafeHex(cs.c1)) {
    return `background: linear-gradient(155deg, ${hexToRgba(cs.c1, 0.2)}, ${hexToRgba(cs.c1, 0.06)} 65%), var(--bg-surface); border-top: 3px solid ${cs.c1};`;
  }
  return "";
}

// Lightweight deterministic hash so PIN is never stored as plaintext
function hashPin(pin) {
  let h = 2166136261;
  const input = `NOTES_SALT_V2:${String(pin)}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}

// Runtime Anti-Ad / Anti-Injection DOM Shield
function initSecurityShield() {
  const isAllowedScript = (node) => {
    if (node.tagName !== "SCRIPT") return true;
    const src = node.getAttribute("src") || "";
    if (!src) return false;
    return (
      src.startsWith("./") ||
      src.startsWith("/") ||
      src.startsWith(location.origin) ||
      src.startsWith("https://cdn.tailwindcss.com") ||
      src.startsWith("https://cdn.jsdelivr.net/npm/tesseract.js")
    );
  };

  const scrubNode = (node) => {
    if (!(node instanceof Element)) return;
    const tag = node.tagName;
    if (
      tag === "IFRAME" ||
      tag === "OBJECT" ||
      tag === "EMBED" ||
      (tag === "INS" && /ads/i.test(node.className || "")) ||
      (tag === "SCRIPT" && !isAllowedScript(node))
    ) {
      node.remove();
    }
  };

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes.forEach(scrubNode);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

initSecurityShield();

const STORAGE_KEYS = {
  NOTES: "sticky_notes_items_v2",
  LEGACY_NOTES: "sticky_notes_items_v1",
  FOLDERS: "sticky_notes_folders_v2",
  TRASH: "sticky_notes_trash_v2",
  READ_NOTIFS: "sticky_notes_read_notifs_v2",
  PROFILE: "sticky_notes_profile_v1",
  PREFS: "sticky_notes_prefs_v2",
  ONBOARDED: "sticky_notes_onboarded_v1",
};

// 15 Interactive Profiles (8 Women + 7 Men)
const INTERACTIVE_PROFILES = [
  // Women (8)
  { id: "w-rose", group: "women", label: "Rose Muse", icon: "🌸", status: "Soft & Creative", gradient: "linear-gradient(135deg, #f472b6, #db2777)" },
  { id: "w-star", group: "women", label: "Starlight", icon: "✨", status: "Dreaming Big", gradient: "linear-gradient(135deg, #c084fc, #7e22ce)" },
  { id: "w-butterfly", group: "women", label: "Butterfly", icon: "🦋", status: "Growing Daily", gradient: "linear-gradient(135deg, #818cf8, #c026d3)" },
  { id: "w-queen", group: "women", label: "Queen Bee", icon: "👑", status: "Leading with Grace", gradient: "linear-gradient(135deg, #fbbf24, #ec4899)" },
  { id: "w-peach", group: "women", label: "Peach Glow", icon: "🍑", status: "Sunny & Bright", gradient: "linear-gradient(135deg, #fdba74, #fb7185)" },
  { id: "w-moon", group: "women", label: "Moonlight", icon: "🌙", status: "Calm & Mindful", gradient: "linear-gradient(135deg, #a78bfa, #4c1d95)" },
  { id: "w-artisan", group: "women", label: "Artisan", icon: "🎨", status: "Creating Beauty", gradient: "linear-gradient(135deg, #f43f5e, #a855f7)" },
  { id: "w-boss", group: "women", label: "Boss Lady", icon: "💎", status: "Making It Happen", gradient: "linear-gradient(135deg, #38bdf8, #ec4899)" },
  // Men (7)
  { id: "m-dev", group: "men", label: "Cyber Dev", icon: "👨‍💻", status: "Building & Coding", gradient: "linear-gradient(135deg, #00d4ff, #1d4ed8)" },
  { id: "m-owl", group: "men", label: "Night Owl", icon: "🕶️", status: "Deep Focus", gradient: "linear-gradient(135deg, #334155, #0f172a)" },
  { id: "m-strat", group: "men", label: "Strategist", icon: "♟️", status: "Planning Ahead", gradient: "linear-gradient(135deg, #ef4444, #7f1d1d)" },
  { id: "m-explore", group: "men", label: "Explorer", icon: "🧭", status: "Always Exploring", gradient: "linear-gradient(135deg, #10b981, #065f46)" },
  { id: "m-arch", group: "men", label: "Architect", icon: "⚡", status: "Designing Systems", gradient: "linear-gradient(135deg, #3b82f6, #4338ca)" },
  { id: "m-fire", group: "men", label: "Go-Getter", icon: "🔥", status: "Chasing Goals", gradient: "linear-gradient(135deg, #f97316, #dc2626)" },
  { id: "m-zone", group: "men", label: "In The Zone", icon: "🎧", status: "Locked In", gradient: "linear-gradient(135deg, #14b8a6, #0f172a)" },
];

function getStarterFolders() {
  return [
    { id: "folder-work", name: "Work" },
    { id: "folder-personal", name: "Personal" },
    { id: "folder-ideas", name: "Ideas" },
  ];
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadableDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeNote(raw, index = 0) {
  const safeColor = ALLOWED_COLORS.has(raw.color) ? raw.color : "cyan";
  let colorStyle = null;
  if (raw.colorStyle && typeof raw.colorStyle === "object") {
    const mode = raw.colorStyle.mode === "gradient" ? "gradient" : "plain";
    const c1 = isSafeHex(raw.colorStyle.c1) ? raw.colorStyle.c1 : "#00d4ff";
    const c2 = isSafeHex(raw.colorStyle.c2) ? raw.colorStyle.c2 : "#a855f7";
    colorStyle = { mode, c1, c2 };
  }
  return {
    id: String(raw.id || `note-${Date.now()}-${index}`).slice(0, 64),
    title: String(raw.title || "Untitled Note").slice(0, 100),
    date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : toISODate(new Date()),
    time: /^\d{2}:\d{2}$/.test(raw.time || "") ? raw.time : "",
    type: raw.type === "checklist" ? "checklist" : "text",
    content: String(raw.content || "").slice(0, 5000),
    checklist: Array.isArray(raw.checklist)
      ? raw.checklist.slice(0, 50).map((c) => ({
          text: String(c?.text || "").slice(0, 200),
          done: Boolean(c?.done),
        }))
      : [],
    folderId: String(raw.folderId || "").slice(0, 64),
    color: safeColor,
    colorStyle,
    pinned: Boolean(raw.pinned),
    locked: Boolean(raw.locked),
    pinHash: typeof raw.pinHash === "string" && raw.pinHash.startsWith("h_") ? raw.pinHash : "",
    reminded: Boolean(raw.reminded),
    x: typeof raw.x === "number" && Number.isFinite(raw.x) ? Math.max(0, raw.x) : 24 + (index % 3) * 280,
    y: typeof raw.y === "number" && Number.isFinite(raw.y) ? Math.max(0, raw.y) : 24 + Math.floor(index / 3) * 220,
  };
}

// Brand-new users start with exactly 1 Welcome sticky note
function getStarterNotes() {
  const today = new Date();
  return [
    normalizeNote(
      {
        id: "note-welcome",
        title: "Welcome to NOTES",
        date: toISODate(today),
        type: "text",
        content:
          "Welcome to your personal sticky notes workspace! Tap + to create notes or checklists, organize them into Folders, check Calendar for dated reminders, and customize your theme in Profile.",
        folderId: "",
        color: "cyan",
        pinned: true,
        x: 16,
        y: 16,
      },
      0
    ),
  ];
}

// =========================================================
// Application State
// =========================================================
const todayISO = toISODate(new Date());

function loadInitialNotes() {
  const v2 = loadJSON(STORAGE_KEYS.NOTES, null);
  if (Array.isArray(v2)) return v2.map(normalizeNote);
  const v1 = loadJSON(STORAGE_KEYS.LEGACY_NOTES, null);
  if (Array.isArray(v1)) return v1.map(normalizeNote);
  return getStarterNotes();
}

const ALLOWED_THEMES = new Set([
  "dark",
  "neon-blue",
  "cyber-emerald",
  "crimson-carbon",
  "rose-luxe",
  "lavender-dream",
  "peach-cream",
]);

const THEME_META_COLORS = {
  dark: "#0f1115",
  "neon-blue": "#030712",
  "cyber-emerald": "#040c0a",
  "crimson-carbon": "#0b0708",
  "rose-luxe": "#fdf2f7",
  "lavender-dream": "#f5f0ff",
  "peach-cream": "#fff6f0",
};

const THEME_LABELS = {
  dark: "Dark",
  "neon-blue": "Neon Dark Blue",
  "cyber-emerald": "Cyber Emerald",
  "crimson-carbon": "Crimson Carbon",
  "rose-luxe": "Rose Blossom",
  "lavender-dream": "Lavender Dream",
  "peach-cream": "Peach Cream",
};

// App Icon Palettes matching images/icons/app-icon.svg for all Cool & Cute Themes
const APP_ICON_STYLES = {
  dark: { label: "Dark", bg1: "#18181b", bg2: "#09090b", accent1: "#fbbf24", accent2: "#d97706", letter: "#f8fafc" },
  "neon-blue": { label: "Neon Blue", bg1: "#071226", bg2: "#030712", accent1: "#00d4ff", accent2: "#2563eb", letter: "#e6f7ff" },
  "cyber-emerald": { label: "Emerald", bg1: "#081814", bg2: "#040c0a", accent1: "#34d399", accent2: "#059669", letter: "#e6fff7" },
  "crimson-carbon": { label: "Crimson", bg1: "#1c0e11", bg2: "#0b0708", accent1: "#f87171", accent2: "#dc2626", letter: "#fef2f2" },
  "rose-luxe": { label: "Rose", bg1: "#fff1f6", bg2: "#fce7f3", accent1: "#f472b6", accent2: "#db2777", letter: "#9d174d" },
  "lavender-dream": { label: "Lavender", bg1: "#faf5ff", bg2: "#ede9fe", accent1: "#c084fc", accent2: "#9333ea", letter: "#581c87" },
  "peach-cream": { label: "Peach", bg1: "#fff7ed", bg2: "#ffeadb", accent1: "#fb923c", accent2: "#f4645f", letter: "#7c2d12" },
};

function buildAppIconDataURL(themeKey) {
  const s = APP_ICON_STYLES[themeKey] || APP_ICON_STYLES["neon-blue"];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${s.bg1}"/><stop offset="100%" stop-color="${s.bg2}"/></linearGradient><linearGradient id="ac" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${s.accent1}"/><stop offset="100%" stop-color="${s.accent2}"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#bg)"/><rect x="76" y="76" width="360" height="360" rx="56" fill="none" stroke="url(#ac)" stroke-width="18"/><path d="M168 352V160h38l108 134V160h36v192h-36L204 218v134h-36z" fill="${s.letter}"/><path d="M364 436l72-72h-54c-10 0-18 8-18 18v54z" fill="url(#ac)"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadInitialPrefs() {
  const saved = loadJSON(STORAGE_KEYS.PREFS, null) || {};
  // Migrate any legacy plaintext PIN to hashed PIN
  let pinHash = saved.pinHash;
  if (!pinHash) {
    pinHash = hashPin(saved.pin && /^\d{4}$/.test(saved.pin) ? saved.pin : "1234");
  }
  return {
    theme: ALLOWED_THEMES.has(saved.theme) ? saved.theme : "dark",
    appIconTheme: ALLOWED_THEMES.has(saved.appIconTheme) ? saved.appIconTheme : (ALLOWED_THEMES.has(saved.theme) ? saved.theme : "neon-blue"),
    defaultColor: ALLOWED_COLORS.has(saved.defaultColor) ? saved.defaultColor : "cyan",
    density: saved.density === "compact" ? "compact" : "comfortable",
    viewMode: saved.viewMode === "board" ? "board" : "grid",
    pushEnabled: Boolean(saved.pushEnabled),
    pinHash,
  };
}

function loadInitialProfile() {
  const saved = loadJSON(STORAGE_KEYS.PROFILE, null) || {};
  return {
    name: saved.name || "Alex Rivera",
    email: saved.email || "alex@notes.app",
    status: saved.status || "Focused & Creative",
    avatarBadge: saved.avatarBadge || "initials",
    avatarGradient: saved.avatarGradient || "",
    avatarPhoto: saved.avatarPhoto || "",
  };
}

const state = {
  notes: loadInitialNotes(),
  folders: loadJSON(STORAGE_KEYS.FOLDERS, null) ?? getStarterFolders(),
  trash: loadJSON(STORAGE_KEYS.TRASH, []),
  profile: loadInitialProfile(),
  prefs: loadInitialPrefs(),
  activeTab: "home",
  activeFolderId: "ALL",
  sortMode: "pinned", // "pinned" | "newest" | "az"
  profileFilter: "all",
  selectMode: false,
  selectedNoteIds: new Set(),
  searchQuery: "",
  selectedDate: todayISO,
  calendarCursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  modalColor: "cyan",
  modalColorMode: "plain", // "plain" | "gradient"
  modalCustomC1: "#00d4ff",
  modalCustomC2: "#a855f7",
  modalType: "text", // "text" | "checklist"
  modalChecklist: [],
  modalLocked: false,
  viewingNoteId: null,
  pendingUnlockAction: "view", // "view" | "edit" | "unlock"
  unlockedNoteIds: new Set(),
  readNotifKeys: new Set(loadJSON(STORAGE_KEYS.READ_NOTIFS, [])),
  pendingUnlockNoteId: null,
  lastDeletedNotes: [],
};

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(state.notes));
    localStorage.setItem(STORAGE_KEYS.FOLDERS, JSON.stringify(state.folders));
    localStorage.setItem(STORAGE_KEYS.TRASH, JSON.stringify(state.trash));
    localStorage.setItem(STORAGE_KEYS.READ_NOTIFS, JSON.stringify(Array.from(state.readNotifKeys)));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(state.prefs));
  } catch {
    showToast("Storage is almost full — consider exporting an encrypted backup.");
  }
}

// Request persistent browser storage so data survives app/device restarts
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

// Flush state on app close, tab switch, or mobile PWA backgrounding
window.addEventListener("beforeunload", saveState);
window.addEventListener("pagehide", saveState);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") saveState();
});

// =========================================================
// DOM References
// =========================================================
const els = {
  html: document.documentElement,
  headerSubtitle: document.getElementById("headerSubtitle"),
  sidebarAppIcon: document.getElementById("sidebarAppIcon"),
  mobileAppIcon: document.getElementById("mobileAppIcon"),
  offlineStatusBadge: document.getElementById("offlineStatusBadge"),
  installAppBtn: document.getElementById("installAppBtn"),
  notificationsBtn: document.getElementById("notificationsBtn"),
  notifBadge: document.getElementById("notifBadge"),
  notificationsPanel: document.getElementById("notificationsPanel"),
  notifPanelSub: document.getElementById("notifPanelSub"),
  notifList: document.getElementById("notifList"),
  markAllReadBtn: document.getElementById("markAllReadBtn"),
  closeNotifPanelBtn: document.getElementById("closeNotifPanelBtn"),

  views: {
    home: document.getElementById("view-home"),
    folders: document.getElementById("view-folders"),
    calendar: document.getElementById("view-calendar"),
    profile: document.getElementById("view-profile"),
  },
  navButtons: document.querySelectorAll("[data-tab]"),
  sidebarCreateBtn: document.getElementById("sidebarCreateBtn"),
  sidebarFoldersList: document.getElementById("sidebarFoldersList"),

  // Home
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  folderDropdownBtn: document.getElementById("folderDropdownBtn"),
  folderDropdownLabel: document.getElementById("folderDropdownLabel"),
  folderDropdownChevron: document.getElementById("folderDropdownChevron"),
  folderDropdownMenu: document.getElementById("folderDropdownMenu"),
  homeSortBtn: document.getElementById("homeSortBtn"),
  homeSortLabel: document.getElementById("homeSortLabel"),
  toggleSelectModeBtn: document.getElementById("toggleSelectModeBtn"),
  toggleSelectModeLabel: document.getElementById("toggleSelectModeLabel"),
  bulkActionBar: document.getElementById("bulkActionBar"),
  bulkSelectedCount: document.getElementById("bulkSelectedCount"),
  bulkSelectAllBtn: document.getElementById("bulkSelectAllBtn"),
  bulkMoveFolderSelect: document.getElementById("bulkMoveFolderSelect"),
  bulkMoveBtn: document.getElementById("bulkMoveBtn"),
  bulkPinBtn: document.getElementById("bulkPinBtn"),
  bulkDeleteBtn: document.getElementById("bulkDeleteBtn"),
  modeGridBtn: document.getElementById("modeGridBtn"),
  modeBoardBtn: document.getElementById("modeBoardBtn"),
  autoArrangeBtn: document.getElementById("autoArrangeBtn"),
  notesCountBadge: document.getElementById("notesCountBadge"),
  homeNotesGrid: document.getElementById("homeNotesGrid"),
  homeBoardContainer: document.getElementById("homeBoardContainer"),
  stickyBoard: document.getElementById("stickyBoard"),
  homeEmptyState: document.getElementById("homeEmptyState"),

  // Folders View
  createFolderForm: document.getElementById("createFolderForm"),
  newFolderNameInput: document.getElementById("newFolderNameInput"),
  foldersGrid: document.getElementById("foldersGrid"),

  // Calendar
  todayFocusSummary: document.getElementById("todayFocusSummary"),
  enableNotificationsBtn: document.getElementById("enableNotificationsBtn"),
  calPrevBtn: document.getElementById("calPrevBtn"),
  calNextBtn: document.getElementById("calNextBtn"),
  calTodayBtn: document.getElementById("calTodayBtn"),
  calMonthLabel: document.getElementById("calMonthLabel"),
  calendarDaysGrid: document.getElementById("calendarDaysGrid"),
  selectedDateTitle: document.getElementById("selectedDateTitle"),
  addNoteForDateBtn: document.getElementById("addNoteForDateBtn"),
  calendarNotesGrid: document.getElementById("calendarNotesGrid"),
  calendarEmptyState: document.getElementById("calendarEmptyState"),

  // Profile
  profileAvatar: document.getElementById("profileAvatar"),
  profileAvatarImg: document.getElementById("profileAvatarImg"),
  avatarStudioToggleBtn: document.getElementById("avatarStudioToggleBtn"),
  openAvatarStudioLink: document.getElementById("openAvatarStudioLink"),
  avatarStudioPanel: document.getElementById("avatarStudioPanel"),
  closeAvatarStudioBtn: document.getElementById("closeAvatarStudioBtn"),
  profileFilterBar: document.getElementById("profileFilterBar"),
  avatarPresetsGrid: document.getElementById("avatarPresetsGrid"),
  avatarBadgeBtns: document.querySelectorAll("[data-avatar-badge]"),
  avatarUploadInput: document.getElementById("avatarUploadInput"),
  removeAvatarPhotoBtn: document.getElementById("removeAvatarPhotoBtn"),
  statTotalNotes: document.getElementById("statTotalNotes"),
  statTotalFolders: document.getElementById("statTotalFolders"),
  statTasksDone: document.getElementById("statTasksDone"),
  statLockedNotes: document.getElementById("statLockedNotes"),
  statNavBtns: document.querySelectorAll("[data-stat-nav]"),
  profileDisplayName: document.getElementById("profileDisplayName"),
  profileDisplayEmail: document.getElementById("profileDisplayEmail"),
  profileStatusPill: document.getElementById("profileStatusPill"),
  profileForm: document.getElementById("profileForm"),
  profileNameInput: document.getElementById("profileNameInput"),
  profileEmailInput: document.getElementById("profileEmailInput"),
  profileStatusInput: document.getElementById("profileStatusInput"),
  themeOptions: document.querySelectorAll(".theme-option[data-theme-choice]"),
  appIconPickerGrid: document.getElementById("appIconPickerGrid"),
  syncIconWithThemeBtn: document.getElementById("syncIconWithThemeBtn"),
  prefDefaultColorGroup: document.getElementById("prefDefaultColorGroup"),
  prefDensityGroup: document.getElementById("prefDensityGroup"),
  pushToggleBtn: document.getElementById("pushToggleBtn"),
  pushStatusText: document.getElementById("pushStatusText"),
  testPushBtn: document.getElementById("testPushBtn"),
  prefPinInput: document.getElementById("prefPinInput"),
  savePinBtn: document.getElementById("savePinBtn"),
  pinStatusText: document.getElementById("pinStatusText"),
  exportBackupBtn: document.getElementById("exportBackupBtn"),
  importBackupInput: document.getElementById("importBackupInput"),
  trashCount: document.getElementById("trashCount"),
  trashList: document.getElementById("trashList"),
  emptyTrashBtn: document.getElementById("emptyTrashBtn"),
  appVersionBadge: document.getElementById("appVersionBadge"),
  updateStatusText: document.getElementById("updateStatusText"),
  updateAppBtn: document.getElementById("updateAppBtn"),
  updateBtnLabel: document.getElementById("updateBtnLabel"),
  updateBtnDot: document.getElementById("updateBtnDot"),
  updateProgressWrap: document.getElementById("updateProgressWrap"),
  updateProgressLabel: document.getElementById("updateProgressLabel"),
  updateProgressPercent: document.getElementById("updateProgressPercent"),
  updateProgressFill: document.getElementById("updateProgressFill"),
  sidebarUpdateDot: document.getElementById("sidebarUpdateDot"),
  mobileUpdateDot: document.getElementById("mobileUpdateDot"),

  // Note Modal
  noteModal: document.getElementById("noteModal"),
  modalTitle: document.getElementById("modalTitle"),
  openCreateModalBtn: document.getElementById("openCreateModalBtn"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  noteForm: document.getElementById("noteForm"),
  noteIdInput: document.getElementById("noteIdInput"),
  noteTitleInput: document.getElementById("noteTitleInput"),
  noteDateInput: document.getElementById("noteDateInput"),
  noteTimeInput: document.getElementById("noteTimeInput"),
  datePickerTrigger: document.getElementById("datePickerTrigger"),
  datePickerDisplay: document.getElementById("datePickerDisplay"),
  datePickerChevron: document.getElementById("datePickerChevron"),
  quickDateBento: document.getElementById("quickDateBento"),
  customDatePickerPanel: document.getElementById("customDatePickerPanel"),
  dpModeToggleBtn: document.getElementById("dpModeToggleBtn"),
  dpMonthYearLabel: document.getElementById("dpMonthYearLabel"),
  dpPrevBtn: document.getElementById("dpPrevBtn"),
  dpNextBtn: document.getElementById("dpNextBtn"),
  dpDaysView: document.getElementById("dpDaysView"),
  dpDaysGrid: document.getElementById("dpDaysGrid"),
  dpMonthsView: document.getElementById("dpMonthsView"),
  dpTodayBtn: document.getElementById("dpTodayBtn"),
  dpDoneBtn: document.getElementById("dpDoneBtn"),
  timePickerTrigger: document.getElementById("timePickerTrigger"),
  timePickerDisplay: document.getElementById("timePickerDisplay"),
  timePickerChevron: document.getElementById("timePickerChevron"),
  customTimePickerPanel: document.getElementById("customTimePickerPanel"),
  tpDigitalHour: document.getElementById("tpDigitalHour"),
  tpDigitalMin: document.getElementById("tpDigitalMin"),
  tpDigitalPeriod: document.getElementById("tpDigitalPeriod"),
  tpAmBtn: document.getElementById("tpAmBtn"),
  tpPmBtn: document.getElementById("tpPmBtn"),
  tpHoursGrid: document.getElementById("tpHoursGrid"),
  tpMinutesGrid: document.getElementById("tpMinutesGrid"),
  tpMinMinusBtn: document.getElementById("tpMinMinusBtn"),
  tpMinPlusBtn: document.getElementById("tpMinPlusBtn"),
  tpPresetBtns: document.querySelectorAll("[data-tp-preset]"),
  tpClearBtn: document.getElementById("tpClearBtn"),
  tpDoneBtn: document.getElementById("tpDoneBtn"),
  typeTextBtn: document.getElementById("typeTextBtn"),
  typeChecklistBtn: document.getElementById("typeChecklistBtn"),
  toggleOcrPanelBtn: document.getElementById("toggleOcrPanelBtn"),
  ocrPanel: document.getElementById("ocrPanel"),
  ocrCountBadge: document.getElementById("ocrCountBadge"),
  ocrImageInput: document.getElementById("ocrImageInput"),
  ocrFormatSelect: document.getElementById("ocrFormatSelect"),
  ocrFormatGroup: document.getElementById("ocrFormatGroup"),
  ocrClearBtn: document.getElementById("ocrClearBtn"),
  ocrThumbsGrid: document.getElementById("ocrThumbsGrid"),
  ocrProgressWrap: document.getElementById("ocrProgressWrap"),
  ocrStatusText: document.getElementById("ocrStatusText"),
  ocrPercentText: document.getElementById("ocrPercentText"),
  ocrProgressFill: document.getElementById("ocrProgressFill"),
  ocrScanRunBtn: document.getElementById("ocrScanRunBtn"),
  voiceCaptureBtn: document.getElementById("voiceCaptureBtn"),
  voiceBtnLabel: document.getElementById("voiceBtnLabel"),
  textEditorWrap: document.getElementById("textEditorWrap"),
  noteContentInput: document.getElementById("noteContentInput"),
  checklistEditorWrap: document.getElementById("checklistEditorWrap"),
  modalChecklistItems: document.getElementById("modalChecklistItems"),
  newChecklistItemInput: document.getElementById("newChecklistItemInput"),
  addChecklistItemBtn: document.getElementById("addChecklistItemBtn"),
  noteFolderSelect: document.getElementById("noteFolderSelect"),
  noteFolderPills: document.getElementById("noteFolderPills"),
  colorModePlainBtn: document.getElementById("colorModePlainBtn"),
  colorModeGradBtn: document.getElementById("colorModeGradBtn"),
  colorPickerGroup: document.getElementById("colorPickerGroup"),
  customColor1Btn: document.getElementById("customColor1Btn"),
  customColor1Dot: document.getElementById("customColor1Dot"),
  customColor2Btn: document.getElementById("customColor2Btn"),
  customColor2Dot: document.getElementById("customColor2Dot"),
  customColorStudio: document.getElementById("customColorStudio"),
  studioActiveSwatch: document.getElementById("studioActiveSwatch"),
  studioTargetLabel: document.getElementById("studioTargetLabel"),
  studioHexInput: document.getElementById("studioHexInput"),
  closeColorStudioBtn: document.getElementById("closeColorStudioBtn"),
  studioHueRange: document.getElementById("studioHueRange"),
  studioHueVal: document.getElementById("studioHueVal"),
  studioSatRange: document.getElementById("studioSatRange"),
  studioSatVal: document.getElementById("studioSatVal"),
  studioLightRange: document.getElementById("studioLightRange"),
  studioLightVal: document.getElementById("studioLightVal"),
  studioMicroSwatches: document.getElementById("studioMicroSwatches"),
  stickyColorPreview: document.getElementById("stickyColorPreview"),
  lockPinToggleBtn: document.getElementById("lockPinToggleBtn"),
  lockPinIconWrap: document.getElementById("lockPinIconWrap"),
  lockShacklePath: document.getElementById("lockShacklePath"),
  lockPinStatusLabel: document.getElementById("lockPinStatusLabel"),
  lockPinSwitchPill: document.getElementById("lockPinSwitchPill"),
  modalPinSetupWrap: document.getElementById("modalPinSetupWrap"),
  modalPinHint: document.getElementById("modalPinHint"),
  modalPinInput: document.getElementById("modalPinInput"),
  modalPinConfirmInput: document.getElementById("modalPinConfirmInput"),
  modalPinError: document.getElementById("modalPinError"),

  // Note Realtime Preview & Edit Popup Modal
  noteViewModal: document.getElementById("noteViewModal"),
  noteViewCard: document.getElementById("noteViewCard"),
  viewNoteBadges: document.getElementById("viewNoteBadges"),
  viewNoteTitleInput: document.getElementById("viewNoteTitleInput"),
  viewNoteMeta: document.getElementById("viewNoteMeta"),
  viewNoteBody: document.getElementById("viewNoteBody"),
  viewNoteOptionsBtn: document.getElementById("viewNoteOptionsBtn"),
  closeNoteViewBtn: document.getElementById("closeNoteViewBtn"),
  viewNotePinBtn: document.getElementById("viewNotePinBtn"),
  viewNoteDeleteBtn: document.getElementById("viewNoteDeleteBtn"),
  viewSaveStatus: document.getElementById("viewSaveStatus"),

  // PIN Modal
  pinModal: document.getElementById("pinModal"),
  pinUnlockForm: document.getElementById("pinUnlockForm"),
  pinUnlockInput: document.getElementById("pinUnlockInput"),
  pinErrorMsg: document.getElementById("pinErrorMsg"),
  cancelPinBtn: document.getElementById("cancelPinBtn"),

  // Encrypted Backup Modal
  backupCryptoModal: document.getElementById("backupCryptoModal"),
  backupCryptoTitle: document.getElementById("backupCryptoTitle"),
  backupCryptoDesc: document.getElementById("backupCryptoDesc"),
  backupCryptoForm: document.getElementById("backupCryptoForm"),
  backupPassphraseInput: document.getElementById("backupPassphraseInput"),
  backupCryptoError: document.getElementById("backupCryptoError"),
  cancelBackupCryptoBtn: document.getElementById("cancelBackupCryptoBtn"),
  confirmBackupCryptoBtn: document.getElementById("confirmBackupCryptoBtn"),

  // 3-Step Welcome Onboarding Modal
  welcomeModal: document.getElementById("welcomeModal"),
  welcomeCard: document.getElementById("welcomeCard"),
  welcomeDot1: document.getElementById("welcomeDot1"),
  welcomeDot2: document.getElementById("welcomeDot2"),
  welcomeDot3: document.getElementById("welcomeDot3"),
  welcomeStep1: document.getElementById("welcomeStep1"),
  welcomeStep2: document.getElementById("welcomeStep2"),
  welcomeStep3: document.getElementById("welcomeStep3"),
  welcomeNextBtn: document.getElementById("welcomeNextBtn"),
  welcomeBackBtn: document.getElementById("welcomeBackBtn"),
  welcomeProfileForm: document.getElementById("welcomeProfileForm"),
  onboardNameInput: document.getElementById("onboardNameInput"),
  onboardEmailInput: document.getElementById("onboardEmailInput"),
  onboardQuickAvatars: document.getElementById("onboardQuickAvatars"),
  congratsNameTitle: document.getElementById("congratsNameTitle"),
  congratsAvatarPreview: document.getElementById("congratsAvatarPreview"),
  congratsProfileName: document.getElementById("congratsProfileName"),
  congratsProfileEmail: document.getElementById("congratsProfileEmail"),
  welcomeFinishBtn: document.getElementById("welcomeFinishBtn"),

  // Toast
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toastMessage"),
  toastUndoBtn: document.getElementById("toastUndoBtn"),
};

// =========================================================
// 1. PWA Service Worker, Manual Update Flow (v1.0.0+) & Install Prompt
// =========================================================
let deferredInstallPrompt = null;
let swRegistration = null;
let userTriggeredUpdate = false;

const updateState = {
  available: false,
  latestVersion: APP_VERSION,
  releaseNotes: "",
  assets: [],
  checking: false,
  downloading: false,
};

function compareSemver(a, b) {
  const pa = String(a || "0.0.0").replace(/^v/, "").split(".").map(Number);
  const pb = String(b || "0.0.0").replace(/^v/, "").split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

function renderUpdateUI() {
  if (els.appVersionBadge) els.appVersionBadge.textContent = `v${APP_VERSION}`;
  const hasUpdate = updateState.available;

  [els.updateBtnDot, els.sidebarUpdateDot, els.mobileUpdateDot].forEach((dot) => {
    if (dot) dot.classList.toggle("hidden", !hasUpdate);
  });

  if (!els.updateAppBtn) return;

  if (updateState.checking) {
    els.updateBtnLabel.textContent = "Checking...";
    els.updateAppBtn.disabled = true;
  } else if (hasUpdate) {
    els.updateAppBtn.disabled = false;
    els.updateAppBtn.classList.add("btn-accent");
    els.updateAppBtn.classList.remove("app-surface-elevated", "text-main");
    els.updateBtnLabel.textContent = `Update to v${updateState.latestVersion}`;
    els.updateStatusText.textContent = updateState.releaseNotes
      ? `New update v${updateState.latestVersion} ready — ${updateState.releaseNotes}`
      : `New update v${updateState.latestVersion} is ready to download.`;
  } else {
    els.updateAppBtn.disabled = false;
    els.updateAppBtn.classList.remove("btn-accent");
    els.updateAppBtn.classList.add("app-surface-elevated", "text-main");
    els.updateBtnLabel.textContent = "Check for Updates";
    els.updateStatusText.textContent = "You are on the latest version.";
  }
}

async function checkForAppUpdate(manual = false) {
  if (location.protocol !== "https:" && location.protocol !== "http:") {
    if (manual) showToast("Update check works when hosted online (Vercel/HTTP).");
    return;
  }
  if (!navigator.onLine) {
    if (manual) showToast("You're offline — connect to check for updates.");
    return;
  }

  updateState.checking = true;
  renderUpdateUI();

  try {
    if (swRegistration) {
      await swRegistration.update().catch(() => {});
      if (swRegistration.waiting) {
        updateState.available = true;
      }
    }

    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.assets)) {
        updateState.assets = data.assets;
      }
      if (data && data.version && compareSemver(data.version, APP_VERSION) > 0) {
        updateState.available = true;
        updateState.latestVersion = data.version;
        updateState.releaseNotes = data.notes || "";
      } else if (!swRegistration?.waiting) {
        updateState.available = false;
        updateState.latestVersion = APP_VERSION;
      }
    }

    if (manual) {
      showToast(
        updateState.available
          ? `Update v${updateState.latestVersion} available! Click Update to download.`
          : `NOTES v${APP_VERSION} is up to date!`
      );
    }
  } catch {
    if (manual) showToast("Could not check for updates right now.");
  } finally {
    updateState.checking = false;
    renderUpdateUI();
  }
}

function setUpdateProgress(percent, label) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  if (els.updateProgressWrap) els.updateProgressWrap.classList.remove("hidden");
  if (els.updateProgressLabel && label) els.updateProgressLabel.textContent = label;
  if (els.updateProgressPercent) els.updateProgressPercent.textContent = `${clamped}%`;
  if (els.updateProgressFill) els.updateProgressFill.style.width = `${clamped}%`;
  if (els.updateBtnLabel) els.updateBtnLabel.textContent = `Downloading ${clamped}%`;
}

async function fetchAssetWithProgress(url, onFraction) {
  const res = await fetch(`${url}?v=${encodeURIComponent(updateState.latestVersion)}&t=${Date.now()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);

  const totalBytes = Number(res.headers.get("content-length") || 0);
  if (!res.body || !res.body.getReader) {
    const blob = await res.blob();
    onFraction(1);
    return new Response(blob, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers,
    });
  }

  const reader = res.body.getReader();
  const chunks = [];
  let loadedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loadedBytes += value.byteLength;
    if (totalBytes > 0) {
      onFraction(Math.min(0.98, loadedBytes / totalBytes));
    }
  }

  onFraction(1);
  const contentType = res.headers.get("content-type") || "application/octet-stream";
  return new Response(new Blob(chunks, { type: contentType }), {
    status: 200,
    headers: { "Content-Type": contentType },
  });
}

async function applyAppUpdate() {
  if (updateState.downloading) return;
  updateState.downloading = true;
  userTriggeredUpdate = true;
  els.updateAppBtn.disabled = true;
  saveState();

  const defaultAssets = [
    "./index.html",
    "./manifest.json",
    "./tailwind-css/style.css",
    "./js/script.js",
    "./js/theme-init.js",
    "./html/privacy.html",
    "./html/terms.html",
  ];
  const assetList = updateState.assets.length > 0 ? updateState.assets : defaultAssets;
  const totalFiles = assetList.length;
  const targetCacheName = `notes-sticky-pwa-v${updateState.latestVersion}`;

  setUpdateProgress(0, `Starting download of v${updateState.latestVersion}...`);

  try {
    const cache = "caches" in window ? await caches.open(targetCacheName) : null;

    for (let i = 0; i < totalFiles; i++) {
      const assetUrl = assetList[i];
      const shortName = assetUrl.replace(/^\.\//, "");
      const response = await fetchAssetWithProgress(assetUrl, (fileFrac) => {
        const overallPct = ((i + fileFrac) / totalFiles) * 95;
        setUpdateProgress(overallPct, `Downloading ${shortName} (${i + 1}/${totalFiles})...`);
      });

      if (cache) {
        const resolvedUrl = new URL(assetUrl, location.href).href;
        await cache.put(resolvedUrl, response.clone());
        if (assetUrl === "./index.html") {
          await cache.put(new URL("./", location.href).href, response.clone());
        }
      }
    }

    setUpdateProgress(97, "Activating new version on this device...");

    // Clean up older cache versions so installed PWA loads fresh files
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== targetCacheName).map((k) => caches.delete(k))
      );
    }

    if (swRegistration) {
      await swRegistration.update().catch(() => {});
      // If a new SW is still installing, wait briefly for it to finish installing
      if (swRegistration.installing) {
        await new Promise((resolve) => {
          const worker = swRegistration.installing;
          const timer = setTimeout(resolve, 4000);
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" || worker.state === "redundant") {
              clearTimeout(timer);
              resolve();
            }
          });
        });
      }
    }

    setUpdateProgress(100, `Update v${updateState.latestVersion} complete! Restarting...`);

    setTimeout(() => {
      if (swRegistration && swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: "SKIP_WAITING" });
      } else {
        window.location.reload();
      }
    }, 450);
  } catch {
    updateState.downloading = false;
    userTriggeredUpdate = false;
    if (els.updateProgressWrap) els.updateProgressWrap.classList.add("hidden");
    renderUpdateUI();
    showToast("Update download interrupted — check your connection and try again.");
  }
}

if (els.updateAppBtn) {
  els.updateAppBtn.addEventListener("click", () => {
    if (updateState.available) {
      applyAppUpdate();
    } else {
      checkForAppUpdate(true);
    }
  });
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (userTriggeredUpdate) {
      window.location.reload();
    }
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        swRegistration = reg;
        if (reg.waiting) {
          updateState.available = true;
          renderUpdateUI();
        }
        reg.addEventListener("updatefound", () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              updateState.available = true;
              renderUpdateUI();
              showToast("New update ready! Open Profile to update.");
            }
          });
        });
        checkForAppUpdate(false);
      })
      .catch(() => {});
  });

  // Re-check for updates whenever an installed mobile/desktop PWA resumes or comes back online
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && navigator.onLine && !updateState.downloading) {
      checkForAppUpdate(false);
    }
  });

  window.addEventListener("online", () => {
    if (!updateState.downloading) checkForAppUpdate(false);
  });

  // Periodic background check every 5 minutes when online
  setInterval(() => {
    if (navigator.onLine && !updateState.downloading) checkForAppUpdate(false);
  }, 5 * 60 * 1000);
}

renderUpdateUI();

// Live Offline / Online Status Indicator
function updateNetworkStatus(notify = false) {
  const isOffline = !navigator.onLine;
  if (els.offlineStatusBadge) {
    els.offlineStatusBadge.classList.toggle("hidden", !isOffline);
  }
  if (notify) {
    showToast(isOffline ? "Offline mode — notes still save locally!" : "Back online!");
  }
}

window.addEventListener("offline", () => updateNetworkStatus(true));
window.addEventListener("online", () => updateNetworkStatus(true));
updateNetworkStatus(false);

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  els.installAppBtn.classList.remove("hidden");
});

els.installAppBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice.outcome === "accepted") {
    showToast("NOTES installed!");
  }
  deferredInstallPrompt = null;
  els.installAppBtn.classList.add("hidden");
});

// =========================================================
// Toast Helper (with Optional Undo)
// =========================================================
let toastTimer = null;

function showToast(message, { showUndo = false } = {}) {
  els.toastMessage.textContent = message;
  els.toastUndoBtn.classList.toggle("hidden", !showUndo);
  els.toast.classList.remove("hidden");
  els.toast.classList.add("flex");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add("hidden");
    els.toast.classList.remove("flex");
  }, showUndo ? 4500 : 2400);
}

els.toastUndoBtn.addEventListener("click", () => {
  if (!state.lastDeletedNotes || state.lastDeletedNotes.length === 0) return;
  const restoreIds = new Set(state.lastDeletedNotes.map((n) => n.id));
  state.trash = state.trash.filter((t) => !restoreIds.has(t.id));
  state.notes.unshift(...state.lastDeletedNotes);
  const count = state.lastDeletedNotes.length;
  state.lastDeletedNotes = [];
  saveState();
  renderCurrentView();
  showToast(count > 1 ? `${count} notes restored` : "Note restored");
});

// =========================================================
// Theme & Preferences
// =========================================================
function applyPreferences() {
  const theme = ALLOWED_THEMES.has(state.prefs.theme) ? state.prefs.theme : "dark";
  els.html.setAttribute("data-theme", theme);

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute("content", THEME_META_COLORS[theme] || "#0f1115");
  }

  document.body.classList.toggle("density-compact", state.prefs.density === "compact");

  els.themeOptions.forEach((btn) => {
    const isSelected = btn.dataset.themeChoice === state.prefs.theme;
    btn.style.borderColor = isSelected ? "var(--accent)" : "var(--border-subtle)";
    btn.querySelector(".theme-check").textContent = isSelected ? "Active" : "";
  });

  // Sync Home Layout Mode buttons in Settings
  const isBoard = state.prefs.viewMode === "board";
  els.modeGridBtn.classList.toggle("active", !isBoard);
  els.modeBoardBtn.classList.toggle("active", isBoard);

  // Sync Mobile Push Notification toggle in Settings
  const pushOn = Boolean(state.prefs.pushEnabled) && ("Notification" in window ? Notification.permission === "granted" : true);
  els.pushToggleBtn.classList.toggle("is-on", pushOn);
  els.pushToggleBtn.setAttribute("aria-checked", String(pushOn));
  if (!("Notification" in window)) {
    els.pushStatusText.textContent = "In-app deadline alerts active (browser push unsupported on this device).";
  } else if (Notification.permission === "denied") {
    els.pushStatusText.textContent = "Notifications blocked in browser/device settings.";
  } else if (pushOn) {
    els.pushStatusText.textContent = "Enabled — Mobile & PWA deadline push alerts are active.";
  } else {
    els.pushStatusText.textContent = "Off — Enable to receive mobile & PWA alerts before deadlines.";
  }

  if (els.prefDefaultColorGroup) {
    els.prefDefaultColorGroup.querySelectorAll("[data-pref-color]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.prefColor === state.prefs.defaultColor);
    });
  }
  if (els.prefDensityGroup) {
    els.prefDensityGroup.querySelectorAll("[data-pref-density]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.prefDensity === state.prefs.density);
    });
  }
  els.pinStatusText.textContent = `Current PIN is set (4 digits) — protects locked sticky notes.`;

  applyAppIcon();
}

function applyAppIcon() {
  const iconKey = ALLOWED_THEMES.has(state.prefs.appIconTheme) ? state.prefs.appIconTheme : "neon-blue";
  const dataUrl = buildAppIconDataURL(iconKey);

  if (els.sidebarAppIcon) els.sidebarAppIcon.src = dataUrl;
  if (els.mobileAppIcon) els.mobileAppIcon.src = dataUrl;

  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon) favicon.href = dataUrl;

  if (els.appIconPickerGrid) {
    els.appIconPickerGrid.innerHTML = Object.entries(APP_ICON_STYLES)
      .map(([key, style]) => {
        const isActive = key === iconKey;
        const previewUrl = buildAppIconDataURL(key);
        return `
          <button
            type="button"
            data-app-icon-choice="${key}"
            class="profile-preset-btn ${isActive ? "active" : ""} rounded-xl p-2 flex flex-col items-center gap-1.5 text-center"
            title="${escapeHTML(style.label)} App Icon"
          >
            <img src="${previewUrl}" alt="${escapeHTML(style.label)} icon" class="h-10 w-10 rounded-xl shadow-sm" />
            <span class="text-[10px] font-bold text-main leading-tight truncate w-full">${escapeHTML(style.label)}</span>
          </button>`;
      })
      .join("");
  }
}

function setTheme(theme) {
  if (!ALLOWED_THEMES.has(theme)) return;
  state.prefs.theme = theme;
  state.prefs.appIconTheme = theme;
  saveState();
  applyPreferences();
  showToast(`Theme: ${THEME_LABELS[theme] || theme}`);
}

// =========================================================
// Navigation / Tabs
// =========================================================
const TAB_SUBTITLES = {
  home: "All Sticky Notes",
  folders: "Your Folders",
  calendar: "Notes by Specific Date",
  profile: "Profile, Security & Backup",
};

function switchTab(tab) {
  state.activeTab = tab;
  if (tab !== "home" && state.selectMode) {
    exitSelectMode();
  }
  Object.entries(els.views).forEach(([key, section]) => {
    section.classList.toggle("hidden", key !== tab);
  });

  els.navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });

  els.headerSubtitle.textContent = TAB_SUBTITLES[tab] || "Sticky Notes";
  renderCurrentView();
}

function renderCurrentView() {
  renderDeadlineNotifications();
  renderFolderDropdown();
  if (state.activeTab === "home") renderHome();
  if (state.activeTab === "folders") renderFoldersView();
  if (state.activeTab === "calendar") renderCalendar();
  if (state.activeTab === "profile") renderProfile();
}

function getFolderName(folderId) {
  if (!folderId) return "";
  const folder = state.folders.find((f) => f.id === folderId);
  return folder ? folder.name : "";
}

// =========================================================
// Header Deadline Notifications & Mobile Push Helper
// =========================================================
function getDeadlineAlerts() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  const alerts = [];
  state.notes.forEach((note) => {
    if (!note.date) return;
    const [y, m, d] = note.date.split("-").map(Number);
    if (!y || !m || !d) return;

    const noteDayStart = new Date(y, m - 1, d).getTime();
    const diffDays = Math.round((noteDayStart - todayStart) / dayMs);

    // Check exact timestamp if time is set
    let dueMs = noteDayStart + dayMs - 1;
    if (note.time) {
      const [hh, mm] = note.time.split(":").map(Number);
      dueMs = new Date(y, m - 1, d, hh || 0, mm || 0).getTime();
    }

    const diffHours = (dueMs - now.getTime()) / (1000 * 60 * 60);

    if (diffDays < 0 || (diffDays === 0 && note.time && diffHours < 0)) {
      alerts.push({
        note,
        urgency: "overdue",
        badge: "Overdue",
        rank: 0,
        detail: `${formatReadableDate(note.date)}${note.time ? ` • ${note.time}` : ""}`,
      });
    } else if (diffDays === 0) {
      const soonText =
        note.time && diffHours <= 3
          ? `Due in ${Math.max(1, Math.round(diffHours * 60))} min`
          : note.time
          ? `Due today at ${note.time}`
          : "Due today";
      alerts.push({
        note,
        urgency: "today",
        badge: "Due Today",
        rank: 1,
        detail: soonText,
      });
    } else if (diffDays === 1) {
      alerts.push({
        note,
        urgency: "soon",
        badge: "Tomorrow",
        rank: 2,
        detail: `Tomorrow${note.time ? ` at ${note.time}` : ""}`,
      });
    } else if (diffDays <= 3) {
      alerts.push({
        note,
        urgency: "upcoming",
        badge: `In ${diffDays}d`,
        rank: 3,
        detail: `${formatReadableDate(note.date)}${note.time ? ` • ${note.time}` : ""}`,
      });
    }
  });

  return alerts.sort((a, b) => a.rank - b.rank || a.note.date.localeCompare(b.note.date));
}

function getNotifKey(note) {
  return `${note.id}|${note.date}|${note.time || ""}`;
}

function renderDeadlineNotifications() {
  const alerts = getDeadlineAlerts();
  const unreadAlerts = alerts.filter((a) => !state.readNotifKeys.has(getNotifKey(a.note)));
  const unreadCount = unreadAlerts.length;

  els.notifBadge.textContent = unreadCount > 9 ? "9+" : String(unreadCount);
  els.notifBadge.classList.toggle("hidden", unreadCount === 0);
  els.markAllReadBtn.classList.toggle("hidden", unreadCount === 0);

  els.notifPanelSub.textContent =
    alerts.length === 0
      ? "No upcoming deadlines"
      : unreadCount === 0
      ? "All deadline alerts read"
      : `${unreadCount} unread deadline alert${unreadCount === 1 ? "" : "s"}`;

  if (alerts.length === 0) {
    els.notifList.innerHTML = `
      <div class="rounded-xl p-5 text-center space-y-1 app-surface-elevated">
        <p class="text-xs font-semibold text-main">All caught up!</p>
        <p class="text-[11px] text-dim">You have no sticky notes close to a deadline.</p>
      </div>`;
    return;
  }

  els.notifList.innerHTML = alerts
    .map((item) => {
      const key = getNotifKey(item.note);
      const isRead = state.readNotifKeys.has(key);
      const pillClass =
        item.urgency === "overdue"
          ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
          : item.urgency === "today"
          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
          : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/35";

      return `
        <button
          type="button"
          data-notif-date="${item.note.date}"
          data-notif-key="${escapeHTML(key)}"
          class="w-full text-left app-surface-elevated rounded-xl p-3 hover:border-cyan-400/50 transition flex items-start justify-between gap-2.5 ${
            isRead ? "opacity-55" : ""
          }"
        >
          <div class="flex items-start gap-2 min-w-0">
            <span
              class="mt-1.5 h-2 w-2 rounded-full shrink-0 ${isRead ? "bg-transparent" : "cal-dot"}"
              aria-hidden="true"
            ></span>
            <div class="min-w-0">
              <p class="text-xs ${isRead ? "font-medium text-sub" : "font-bold text-main"} truncate">${escapeHTML(item.note.title)}</p>
              <p class="text-[11px] text-dim mt-0.5">${escapeHTML(item.detail)}</p>
            </div>
          </div>
          <span class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${pillClass}">
            ${escapeHTML(item.badge)}
          </span>
        </button>`;
    })
    .join("");
}

async function sendMobilePushNotification(title, body) {
  if (!state.prefs.pushEnabled) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  try {
    // Use Service Worker notification for real mobile PWA support
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: "./images/icons/app-icon.svg",
          badge: "./images/icons/app-icon.svg",
          vibrate: [150, 75, 150],
          tag: `notes-deadline-${Date.now()}`,
        });
        return;
      }
    }
    new Notification(title, { body, icon: "./images/icons/app-icon.svg" });
  } catch {
    // Fallback silently if device blocks background notifications
  }
}

// =========================================================
// Sticky Note Card Template (Checklists, Tags, Lock, Time)
// =========================================================
function createStickyCardHTML(note, { isBoard = false } = {}) {
  const colorClass = `note-${note.color || "amber"}`;
  const isLockedView = note.locked && !state.unlockedNoteIds.has(note.id);
  const pinStyle = note.pinned ? "color: var(--accent);" : "";

  // Body content (Compact Preview on Card — click card to view/edit full note)
  let bodyHTML = "";
  if (note.type === "checklist" && note.checklist.length > 0) {
    const total = note.checklist.length;
    const doneCount = note.checklist.filter((item) => item.done).length;
    const pct = Math.round((doneCount / total) * 100);
    const previewItems = note.checklist.slice(0, 4);
    const extraCount = total - previewItems.length;

    bodyHTML = `
      <div class="space-y-2">
        <div class="flex items-center justify-between text-[11px] text-dim font-semibold">
          <span>Checklist</span>
          <span>${doneCount}/${total} (${pct}%)</span>
        </div>
        <div class="progress-track h-1.5 w-full rounded-full overflow-hidden">
          <div class="progress-fill h-full rounded-full" style="width: ${pct}%;"></div>
        </div>
        <ul class="sticky-card-checklist-preview space-y-1.5 pt-1">
          ${previewItems
            .map(
              (item, idx) => `
            <li class="flex items-start gap-2 text-xs">
              <input
                type="checkbox"
                data-action="toggle-check"
                data-id="${note.id}"
                data-index="${idx}"
                ${item.done ? "checked" : ""}
                class="mt-0.5 h-3.5 w-3.5 accent-cyan-400 cursor-pointer shrink-0"
              />
              <span class="${item.done ? "line-through text-dim" : "text-sub"} truncate">${escapeHTML(item.text)}</span>
            </li>`
            )
            .join("")}
        </ul>
        ${
          extraCount > 0
            ? `<p class="text-[10px] font-semibold" style="color: var(--accent);">+${extraCount} more task${extraCount === 1 ? "" : "s"} &middot; Tap to open</p>`
            : ""
        }
      </div>
    `;
  } else {
    const isLong = (note.content || "").length > 180 || (note.content || "").split("\n").length > 5;
    bodyHTML = `
      <div class="space-y-1.5">
        <p class="sticky-card-body text-sm text-sub whitespace-pre-line break-words">
          ${note.content ? escapeHTML(note.content) : '<span class="italic text-dim">No additional details.</span>'}
        </p>
        ${
          isLong
            ? `<p class="text-[10px] font-semibold" style="color: var(--accent);">Tap to read &amp; edit full note &rarr;</p>`
            : ""
        }
      </div>
    `;
  }

  // Folder Badge (No # Hashtags)
  const folderName = getFolderName(note.folderId);
  const folderBadgeHTML = folderName
    ? `<div class="flex flex-wrap gap-1.5">
        <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style="background: var(--accent-soft); color: var(--accent);">
          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
          </svg>
          ${escapeHTML(folderName)}
        </span>
      </div>`
    : "";

  const isSelectedForBulk = state.selectMode && state.selectedNoteIds.has(note.id);
  const selectIndicatorHTML = state.selectMode
    ? `<span
        class="h-5 w-5 rounded-full flex items-center justify-center shrink-0 border transition"
        style="${
          isSelectedForBulk
            ? "background: var(--accent); border-color: var(--accent); color: var(--accent-text);"
            : "border-color: var(--border-strong); background: var(--bg-surface-elevated);"
        }"
      >
        ${
          isSelectedForBulk
            ? `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" /></svg>`
            : ""
        }
      </span>`
    : "";

  // Lock Overlay if locked
  const contentSection = isLockedView
    ? `
      <div class="relative py-2">
        <div class="locked-blur select-none">${bodyHTML}</div>
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-black/35 backdrop-blur-sm p-3 text-center">
          <svg class="w-5 h-5" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <button
            type="button"
            data-action="unlock"
            data-id="${note.id}"
            class="btn-accent rounded-lg px-3 py-1 text-[11px]"
          >
            Tap to Unlock
          </button>
        </div>
      </div>
    `
    : bodyHTML;

  const customStyle = getStickyCardInlineStyle(note);
  const boardAttrs = isBoard
    ? `style="left: ${note.x}px; top: ${note.y}px; ${customStyle}"`
    : `${customStyle ? `style="${customStyle}"` : ""} draggable="${state.selectMode ? "false" : "true"}"`;

  const selectClasses = state.selectMode
    ? `select-mode ${isSelectedForBulk ? "is-selected-card" : ""}`
    : "";

  const cardColorClass = customStyle ? "" : colorClass;
  const cardClasses = isBoard
    ? `sticky-card board-card ${cardColorClass} ${selectClasses} p-4 flex flex-col justify-between gap-3`
    : `sticky-card ${cardColorClass} ${selectClasses} p-5 flex flex-col justify-between gap-4`;

  return `
    <article class="${cardClasses}" data-note-id="${note.id}" ${boardAttrs}>
      <div class="space-y-2 min-h-0 flex-1 overflow-hidden">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-start gap-2.5 min-w-0">
            ${selectIndicatorHTML}
            <h3 class="text-base font-bold text-main leading-snug break-words">${escapeHTML(note.title)}</h3>
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            ${
              note.locked
                ? `<button
                    type="button"
                    data-action="${isLockedView ? "unlock" : "relock"}"
                    data-id="${note.id}"
                    class="p-1 rounded-lg transition"
                    style="color: var(--accent);"
                    title="${isLockedView ? "Unlock note" : "Re-lock note"}"
                  >
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="${isLockedView ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.4-2"}" />
                    </svg>
                  </button>`
                : ""
            }
            <button
              type="button"
              data-action="pin"
              data-id="${note.id}"
              class="p-1 rounded-lg text-dim hover:text-main transition"
              style="${pinStyle}"
              title="${note.pinned ? "Unpin note" : "Pin note"}"
            >
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="${note.pinned ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                <path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76z"/>
              </svg>
            </button>
          </div>
        </div>

        ${folderBadgeHTML}
        ${contentSection}
      </div>

      <div class="shrink-0 flex items-center justify-between pt-2.5 border-t text-[11px]" style="border-color: var(--border-subtle);">
        <span class="inline-flex items-center gap-1.5 text-dim font-medium flex-wrap">
          <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>${escapeHTML(formatReadableDate(note.date))}</span>
          ${
            note.time
              ? `<span class="rounded px-1.5 py-0.5 text-[10px] font-bold" style="background: var(--accent-soft); color: var(--accent);">⏰ ${escapeHTML(note.time)}</span>`
              : ""
          }
        </span>

        <div class="flex items-center gap-1 pr-3">
          <button
            type="button"
            data-action="edit"
            data-id="${note.id}"
            class="p-1.5 rounded-lg text-sub hover:text-main transition"
            title="Edit note"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>
          <button
            type="button"
            data-action="delete"
            data-id="${note.id}"
            class="p-1.5 rounded-lg text-sub hover:text-rose-400 transition"
            title="Move to Trash"
          >
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

// =========================================================
// Home View (All Notes Folder Dropdown, Bulk Edit Mode, Grid & Board)
// =========================================================
function getFilteredHomeNotes() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.notes
    .filter((note) => {
      if (state.activeFolderId !== "ALL" && note.folderId !== state.activeFolderId) {
        return false;
      }
      if (!query) return true;
      const checklistText = (note.checklist || []).map((c) => c.text).join(" ").toLowerCase();
      const folderName = getFolderName(note.folderId).toLowerCase();
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        checklistText.includes(query) ||
        folderName.includes(query) ||
        note.date.includes(query)
      );
    })
    .sort((a, b) => {
      if (state.sortMode === "az") {
        return a.title.localeCompare(b.title);
      }
      if (state.sortMode === "newest") {
        return b.date.localeCompare(a.date);
      }
      return a.pinned === b.pinned ? b.date.localeCompare(a.date) : a.pinned ? -1 : 1;
    });
}

function renderModalFolderPills(selectedId = "") {
  if (!els.noteFolderPills) return;
  els.noteFolderSelect.value = selectedId || "";
  const allOpts = [{ id: "", name: "No Folder" }, ...state.folders];
  els.noteFolderPills.innerHTML = allOpts
    .map((f) => {
      const isSelected = (els.noteFolderSelect.value || "") === f.id;
      return `
        <button
          type="button"
          data-modal-folder-pill="${escapeHTML(f.id)}"
          class="folder-pill-btn ${isSelected ? "active" : ""} rounded-full px-3 py-1 text-xs font-semibold"
        >
          ${escapeHTML(f.name)}
        </button>`;
    })
    .join("");
}

function renderFolderDropdown() {
  const activeFolder = state.folders.find((f) => f.id === state.activeFolderId);
  els.folderDropdownLabel.textContent = activeFolder ? activeFolder.name : "All Notes";

  const countForFolder = (fid) =>
    fid === "ALL" ? state.notes.length : state.notes.filter((n) => n.folderId === fid).length;

  const items = [
    { id: "ALL", name: "All Notes", count: countForFolder("ALL") },
    ...state.folders.map((f) => ({ id: f.id, name: f.name, count: countForFolder(f.id) })),
  ];

  els.folderDropdownMenu.innerHTML = items
    .map((item) => {
      const isSelected = state.activeFolderId === item.id;
      return `
        <button
          type="button"
          data-select-folder="${escapeHTML(item.id)}"
          class="w-full rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition ${
            isSelected ? "text-main" : "text-sub hover:text-main hover:bg-white/5"
          }"
          style="${isSelected ? "background: var(--accent-soft); color: var(--accent);" : ""}"
        >
          <span class="truncate">${escapeHTML(item.name)}</span>
          <span class="count-badge-gray rounded-full px-2 py-0.5 text-[10px] font-bold">${item.count}</span>
        </button>`;
    })
    .join("");

  // Also keep Desktop Sidebar Folders List synced
  if (els.sidebarFoldersList) {
    els.sidebarFoldersList.innerHTML = items
      .map((item) => {
        const isSelected = state.activeTab === "home" && state.activeFolderId === item.id;
        return `
          <button
            type="button"
            data-sidebar-folder="${escapeHTML(item.id)}"
            class="w-full rounded-lg px-2.5 py-1.5 text-xs font-medium flex items-center justify-between gap-2 transition ${
              isSelected ? "text-main" : "text-sub hover:text-main hover:bg-white/5"
            }"
            style="${isSelected ? "background: var(--accent-soft); color: var(--accent);" : ""}"
          >
            <span class="truncate">${escapeHTML(item.name)}</span>
            <span class="count-badge-gray rounded-full px-1.5 py-0.5 text-[10px] font-bold">${item.count}</span>
          </button>`;
      })
      .join("");
  }

  // Also keep Bulk Move Folder dropdown & Note Modal Folder pills synced
  const folderOptionsHTML = `
    <option value="">No Folder</option>
    ${state.folders.map((f) => `<option value="${escapeHTML(f.id)}">${escapeHTML(f.name)}</option>`).join("")}
  `;
  els.bulkMoveFolderSelect.innerHTML = folderOptionsHTML;
  renderModalFolderPills(els.noteFolderSelect.value);
}

function toggleFolderDropdown(force) {
  const isHidden = els.folderDropdownMenu.classList.contains("hidden");
  const nextOpen = typeof force === "boolean" ? force : isHidden;
  els.folderDropdownMenu.classList.toggle("hidden", !nextOpen);
  els.folderDropdownBtn.setAttribute("aria-expanded", String(nextOpen));
  els.folderDropdownChevron.style.transform = nextOpen ? "rotate(180deg)" : "rotate(0deg)";
  if (nextOpen) renderFolderDropdown();
}

function exitSelectMode() {
  state.selectMode = false;
  state.selectedNoteIds.clear();
  updateBulkBarUI();
}

function updateBulkBarUI() {
  els.toggleSelectModeLabel.textContent = state.selectMode ? "Done" : "Edit";
  els.toggleSelectModeBtn.style.borderColor = state.selectMode ? "var(--accent)" : "var(--border-subtle)";
  els.toggleSelectModeBtn.style.color = state.selectMode ? "var(--accent)" : "";
  els.bulkActionBar.classList.toggle("hidden", !state.selectMode);
  els.bulkSelectedCount.textContent = String(state.selectedNoteIds.size);
}

function renderHome() {
  renderFolderDropdown();
  updateBulkBarUI();
  const filtered = getFilteredHomeNotes();
  // Numeric subtle-gray count badge
  els.notesCountBadge.textContent = String(filtered.length);

  const isBoard = state.prefs.viewMode === "board";

  if (filtered.length === 0) {
    els.homeNotesGrid.classList.add("hidden");
    els.homeBoardContainer.classList.add("hidden");
    els.homeEmptyState.classList.remove("hidden");
    return;
  }

  els.homeEmptyState.classList.add("hidden");

  if (isBoard) {
    els.homeNotesGrid.classList.add("hidden");
    els.homeBoardContainer.classList.remove("hidden");
    fitBoardNotesToViewport(filtered);
    els.stickyBoard.innerHTML = filtered.map((n) => createStickyCardHTML(n, { isBoard: true })).join("");

    // Measure real rendered card heights so nothing overlaps or clips vertically
    const boardWidth = els.stickyBoard.clientWidth || Math.max(300, window.innerWidth - 32);
    const isMobile = window.innerWidth < 640;
    const cardEls = Array.from(els.stickyBoard.querySelectorAll(".board-card"));

    if (isMobile) {
      // On narrow mobile screens, ensure clean vertical spacing without overlap
      let cursorY = 14;
      cardEls.forEach((el) => {
        const note = filtered.find((n) => n.id === el.dataset.noteId);
        if (!note) return;
        const h = el.offsetHeight || 200;
        if (typeof note.x !== "number" || note.x > 16 || note.x < 12) {
          note.x = 12;
          el.style.left = "12px";
        }
        if (note.y < cursorY) {
          note.y = cursorY;
          el.style.top = `${cursorY}px`;
        }
        cursorY = note.y + h + 14;
      });
      els.stickyBoard.style.minHeight = `${Math.max(540, cursorY + 24)}px`;
    } else {
      let maxBottom = 540;
      cardEls.forEach((el) => {
        const note = filtered.find((n) => n.id === el.dataset.noteId);
        const h = el.offsetHeight || 220;
        const top = note ? note.y : 20;
        if (top + h + 32 > maxBottom) maxBottom = top + h + 32;
      });
      els.stickyBoard.style.minHeight = `${maxBottom}px`;
    }
  } else {
    els.homeBoardContainer.classList.add("hidden");
    els.homeNotesGrid.classList.remove("hidden");
    els.homeNotesGrid.innerHTML = filtered.map((n) => createStickyCardHTML(n, { isBoard: false })).join("");
  }
}

function fitBoardNotesToViewport(notes) {
  const boardWidth = els.stickyBoard.clientWidth || Math.max(300, window.innerWidth - 32);
  const isMobile = window.innerWidth < 640;
  const cardWidth = isMobile ? boardWidth - 24 : 260;
  const maxX = Math.max(12, boardWidth - cardWidth - 12);
  const cols = isMobile ? 1 : Math.max(1, Math.floor((boardWidth - 24) / (cardWidth + 18)));

  let needsTidy = false;
  for (let i = 0; i < notes.length; i++) {
    const a = notes[i];
    if (a.x > maxX || a.x < 12 || a.y < 12) {
      needsTidy = true;
      break;
    }
    for (let j = i + 1; j < notes.length; j++) {
      const b = notes[j];
      if (Math.abs(a.x - b.x) < 40 && Math.abs(a.y - b.y) < 40) {
        needsTidy = true;
        break;
      }
    }
    if (needsTidy) break;
  }

  if (needsTidy) {
    notes.forEach((n, idx) => {
      n.x = 12 + (idx % cols) * (cardWidth + 18);
      n.y = 14 + Math.floor(idx / cols) * 240;
    });
    saveState();
  }
}

// =========================================================
// Folders View Rendering & Management
// =========================================================
function renderFoldersView() {
  if (state.folders.length === 0) {
    els.foldersGrid.innerHTML = `
      <div class="col-span-full app-surface rounded-2xl p-8 text-center space-y-2">
        <p class="text-sm font-semibold text-main">No folders created yet</p>
        <p class="text-xs text-dim">Create your first folder above to organize your sticky notes.</p>
      </div>`;
    return;
  }

  els.foldersGrid.innerHTML = state.folders
    .map((folder) => {
      const count = state.notes.filter((n) => n.folderId === folder.id).length;
      return `
        <div class="folder-card app-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
          <button
            type="button"
            data-open-folder="${escapeHTML(folder.id)}"
            class="text-left flex items-start justify-between gap-3 w-full"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
                style="background: var(--accent-soft); color: var(--accent);"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                </svg>
              </div>
              <div class="min-w-0">
                <h3 class="text-base font-bold text-main truncate">${escapeHTML(folder.name)}</h3>
                <p class="text-[11px] text-dim mt-0.5">Tap to view notes</p>
              </div>
            </div>
            <span class="count-badge-gray rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0">${count}</span>
          </button>

          <div class="flex items-center justify-end gap-2 pt-3 border-t text-xs" style="border-color: var(--border-subtle);">
            <button
              type="button"
              data-rename-folder="${escapeHTML(folder.id)}"
              class="text-sub hover:text-main font-semibold px-2 py-1"
            >
              Rename
            </button>
            <button
              type="button"
              data-delete-folder="${escapeHTML(folder.id)}"
              class="text-rose-400 hover:underline font-semibold px-2 py-1"
            >
              Delete
            </button>
          </div>
        </div>`;
    })
    .join("");
}

// Grid Drag-and-Drop Reordering
let draggedGridNoteId = null;

els.homeNotesGrid.addEventListener("dragstart", (e) => {
  const card = e.target.closest(".sticky-card[data-note-id]");
  if (!card) return;
  draggedGridNoteId = card.dataset.noteId;
  card.classList.add("grid-dragging");
  e.dataTransfer.effectAllowed = "move";
});

els.homeNotesGrid.addEventListener("dragend", (e) => {
  const card = e.target.closest(".sticky-card[data-note-id]");
  if (card) card.classList.remove("grid-dragging");
  els.homeNotesGrid.querySelectorAll(".grid-drop-target").forEach((c) => c.classList.remove("grid-drop-target"));
  draggedGridNoteId = null;
});

els.homeNotesGrid.addEventListener("dragover", (e) => {
  e.preventDefault();
  const target = e.target.closest(".sticky-card[data-note-id]");
  els.homeNotesGrid.querySelectorAll(".grid-drop-target").forEach((c) => c.classList.remove("grid-drop-target"));
  if (target && target.dataset.noteId !== draggedGridNoteId) {
    target.classList.add("grid-drop-target");
  }
});

els.homeNotesGrid.addEventListener("drop", (e) => {
  e.preventDefault();
  const target = e.target.closest(".sticky-card[data-note-id]");
  if (!target || !draggedGridNoteId || target.dataset.noteId === draggedGridNoteId) return;

  const fromIdx = state.notes.findIndex((n) => n.id === draggedGridNoteId);
  const toIdx = state.notes.findIndex((n) => n.id === target.dataset.noteId);
  if (fromIdx === -1 || toIdx === -1) return;

  const [moved] = state.notes.splice(fromIdx, 1);
  state.notes.splice(toIdx, 0, moved);
  saveState();
  renderHome();
});

// Freeform Sticky Board Pointer Drag (Mouse & Touch)
let boardDrag = null;

let boardDidDrag = false;

els.stickyBoard.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, input, a, label")) return;
  const card = e.target.closest(".board-card[data-note-id]");
  if (!card) return;

  const note = state.notes.find((n) => n.id === card.dataset.noteId);
  if (!note) return;

  boardDidDrag = false;
  card.classList.add("dragging");
  card.setPointerCapture(e.pointerId);

  boardDrag = {
    card,
    note,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    origX: note.x || 20,
    origY: note.y || 20,
  };
});

els.stickyBoard.addEventListener("pointermove", (e) => {
  if (!boardDrag || e.pointerId !== boardDrag.pointerId) return;
  const dx = e.clientX - boardDrag.startX;
  const dy = e.clientY - boardDrag.startY;
  if (Math.abs(dx) > 5 || Math.abs(dy) > 5) boardDidDrag = true;
  const boardWidth = els.stickyBoard.clientWidth || 340;
  const cardWidth = boardDrag.card.offsetWidth || 260;
  const maxX = Math.max(12, boardWidth - cardWidth - 12);
  const nextX = Math.min(maxX, Math.max(12, Math.round(boardDrag.origX + dx)));
  const nextY = Math.max(12, Math.round(boardDrag.origY + dy));
  boardDrag.card.style.left = `${nextX}px`;
  boardDrag.card.style.top = `${nextY}px`;
  boardDrag.note.x = nextX;
  boardDrag.note.y = nextY;

  const neededHeight = nextY + (boardDrag.card.offsetHeight || 220) + 32;
  if (neededHeight > els.stickyBoard.clientHeight) {
    els.stickyBoard.style.minHeight = `${neededHeight}px`;
  }
});

function endBoardDrag(e) {
  if (!boardDrag || e.pointerId !== boardDrag.pointerId) return;
  boardDrag.card.classList.remove("dragging");
  saveState();
  boardDrag = null;
}

els.stickyBoard.addEventListener("pointerup", endBoardDrag);
els.stickyBoard.addEventListener("pointercancel", endBoardDrag);

els.autoArrangeBtn.addEventListener("click", () => {
  const boardWidth = els.stickyBoard.clientWidth || Math.max(300, window.innerWidth - 32);
  const isMobile = window.innerWidth < 640;
  const cardWidth = isMobile ? boardWidth - 24 : 260;
  const cols = isMobile ? 1 : Math.max(1, Math.floor((boardWidth - 24) / (cardWidth + 18)));
  state.notes.forEach((n, idx) => {
    n.x = 12 + (idx % cols) * (cardWidth + 18);
    n.y = 14 + Math.floor(idx / cols) * 240;
  });
  saveState();
  renderHome();
  showToast("Board tidied!");
});

// Re-fit board layout smoothly when switching between desktop & mobile viewports
let resizeTimer = null;
window.addEventListener("resize", () => {
  if (state.activeTab === "home" && state.prefs.viewMode === "board") {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderHome, 120);
  }
});

// =========================================================
// Calendar View & Smart Reminders
// =========================================================
function updateTodayFocusBanner() {
  const todayNotes = state.notes.filter((n) => n.date === todayISO);
  const timedUpcoming = todayNotes.filter((n) => n.time).sort((a, b) => a.time.localeCompare(b.time));
  if (todayNotes.length === 0) {
    els.todayFocusSummary.textContent = "No notes scheduled for today. Tap + to plan your day.";
  } else if (timedUpcoming.length > 0) {
    els.todayFocusSummary.textContent = `${todayNotes.length} note(s) today • Next reminder at ${timedUpcoming[0].time} (${timedUpcoming[0].title})`;
  } else {
    els.todayFocusSummary.textContent = `${todayNotes.length} sticky note(s) scheduled for today.`;
  }

  if ("Notification" in window && Notification.permission === "granted") {
    els.enableNotificationsBtn.textContent = "Alerts On ✓";
  }
}

function renderCalendar() {
  updateTodayFocusBanner();

  const year = state.calendarCursor.getFullYear();
  const month = state.calendarCursor.getMonth();

  els.calMonthLabel.textContent = state.calendarCursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const countByDate = {};
  state.notes.forEach((n) => {
    countByDate[n.date] = (countByDate[n.date] || 0) + 1;
  });

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = "";
  for (let i = 0; i < firstDayOfWeek; i++) {
    html += `<div class="h-11"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const isSelected = iso === state.selectedDate;
    const isToday = iso === todayISO;
    const noteCount = countByDate[iso] || 0;

    html += `
      <button
        type="button"
        data-cal-date="${iso}"
        class="cal-day ${isSelected ? "selected" : ""} ${isToday ? "today" : ""} h-11 rounded-xl flex flex-col items-center justify-center relative text-xs font-semibold text-main"
      >
        <span>${day}</span>
        ${
          noteCount > 0
            ? `<span class="cal-dot mt-1 h-1.5 w-1.5 rounded-full"></span>`
            : `<span class="mt-1 h-1.5 w-1.5"></span>`
        }
      </button>
    `;
  }

  els.calendarDaysGrid.innerHTML = html;

  // Show ONLY notes set on the selected specific date
  els.selectedDateTitle.textContent = formatReadableDate(state.selectedDate);
  const dateNotes = state.notes.filter((n) => n.date === state.selectedDate);

  if (dateNotes.length === 0) {
    els.calendarNotesGrid.innerHTML = "";
    els.calendarEmptyState.classList.remove("hidden");
  } else {
    els.calendarEmptyState.classList.add("hidden");
    els.calendarNotesGrid.innerHTML = dateNotes.map((n) => createStickyCardHTML(n)).join("");
  }
}

// Smart Reminder & Close-to-Deadline Checker (every 30s)
function checkDueReminders() {
  const now = new Date();
  const currentISO = toISODate(now);
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  let changed = false;
  state.notes.forEach((note) => {
    if (note.date === currentISO && note.time && note.time <= currentHHMM && !note.reminded) {
      note.reminded = true;
      changed = true;
      showToast(`⏰ Deadline Now: ${note.title}`);
      sendMobilePushNotification(`NOTES Deadline: ${note.title}`, note.content || "Your scheduled sticky note is due now.");
    }
  });

  if (changed) saveState();
  renderDeadlineNotifications();
}

setInterval(checkDueReminders, 30000);

// =========================================================
// Profile, Trash Recovery & Backup
// =========================================================
function renderProfile() {
  const initials =
    state.profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "UN";

  // Avatar rendering (Photo vs 15 Profile Presets vs Initials)
  if (state.profile.avatarPhoto) {
    els.profileAvatarImg.src = state.profile.avatarPhoto;
    els.profileAvatarImg.classList.remove("hidden");
    els.profileAvatar.classList.add("hidden");
    els.avatarStudioToggleBtn.style.background = "var(--accent-soft)";
    els.removeAvatarPhotoBtn.classList.remove("hidden");
  } else {
    els.profileAvatarImg.classList.add("hidden");
    els.profileAvatar.classList.remove("hidden");
    const isInitials = !state.profile.avatarBadge || state.profile.avatarBadge === "initials";
    els.profileAvatar.textContent = isInitials ? initials : state.profile.avatarBadge;
    els.avatarStudioToggleBtn.style.background =
      !isInitials && state.profile.avatarGradient ? state.profile.avatarGradient : "var(--accent-soft)";
    els.removeAvatarPhotoBtn.classList.add("hidden");
  }

  els.avatarBadgeBtns.forEach((btn) => {
    const isActive = !state.profile.avatarPhoto && btn.dataset.avatarBadge === state.profile.avatarBadge;
    btn.classList.toggle("active", isActive);
  });

  renderAvatarPresetsGrid();

  // Live Stats
  const completedTasks = state.notes.reduce(
    (sum, n) => sum + (n.checklist || []).filter((c) => c.done).length,
    0
  );
  const lockedCount = state.notes.filter((n) => n.locked).length;
  els.statTotalNotes.textContent = String(state.notes.length);
  els.statTotalFolders.textContent = String(state.folders.length);
  els.statTasksDone.textContent = String(completedTasks);
  els.statLockedNotes.textContent = String(lockedCount);

  els.profileDisplayName.textContent = state.profile.name;
  els.profileDisplayEmail.textContent = state.profile.email;
  els.profileStatusPill.textContent = state.profile.status || "Focused & Creative";
  els.profileNameInput.value = state.profile.name;
  els.profileEmailInput.value = state.profile.email;
  els.profileStatusInput.value = state.profile.status || "";

  // Render Trash List
  els.trashCount.textContent = String(state.trash.length);
  if (state.trash.length === 0) {
    els.trashList.innerHTML = `<p class="text-xs text-dim italic">Trash is empty.</p>`;
  } else {
    els.trashList.innerHTML = state.trash
      .map(
        (item) => `
      <div class="app-surface-elevated rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs font-semibold text-main truncate">${escapeHTML(item.title)}</p>
          <p class="text-[11px] text-dim">${escapeHTML(formatReadableDate(item.date))}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-trash-action="restore" data-id="${item.id}" class="text-xs font-semibold hover:underline" style="color: var(--accent);">Restore</button>
          <button type="button" data-trash-action="purge" data-id="${item.id}" class="text-xs font-semibold text-rose-400 hover:underline">Delete</button>
        </div>
      </div>`
      )
      .join("");
  }
}

// =========================================================
// Create / Edit Modal + Theme-Matched Custom Color Studio + Checklist + Voice
// =========================================================
const STUDIO_MICRO_COLORS = [
  "#00d4ff", "#38bdf8", "#3b82f6", "#6366f1", "#8b5cf6", "#c084fc", "#ec4899", "#f43f5e",
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#10b981", "#14b8a6", "#94a3b8",
];

const colorStudioState = {
  open: false,
  target: 1, // 1 = Color 1, 2 = Color 2
  h: 190,
  s: 100,
  l: 50,
};

function hslToHex(h, s, l) {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n) => lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hexToHsl(hex) {
  if (!isSafeHex(hex)) return { h: 190, s: 100, l: 50 };
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return { h: Math.round(h), s: Math.max(10, Math.round(s * 100)), l: Math.max(25, Math.min(82, Math.round(l * 100))) };
}

function renderCustomColorStudio() {
  const activeHex = colorStudioState.target === 2 ? state.modalCustomC2 : state.modalCustomC1;
  els.studioTargetLabel.textContent = colorStudioState.target === 2 ? "Custom Color 2" : "Custom Color 1";
  els.studioActiveSwatch.style.background = activeHex;
  els.studioHexInput.value = activeHex.toUpperCase();
  els.studioHueRange.value = String(colorStudioState.h);
  els.studioHueVal.textContent = `${colorStudioState.h}°`;
  els.studioSatRange.value = String(colorStudioState.s);
  els.studioSatVal.textContent = `${colorStudioState.s}%`;
  els.studioLightRange.value = String(colorStudioState.l);
  els.studioLightVal.textContent = `${colorStudioState.l}%`;

  els.studioSatRange.style.background = `linear-gradient(90deg, hsl(${colorStudioState.h}, 10%, ${colorStudioState.l}%), hsl(${colorStudioState.h}, 100%, ${colorStudioState.l}%))`;
  els.studioLightRange.style.background = `linear-gradient(90deg, hsl(${colorStudioState.h}, ${colorStudioState.s}%, 25%), hsl(${colorStudioState.h}, ${colorStudioState.s}%, 55%), hsl(${colorStudioState.h}, ${colorStudioState.s}%, 82%))`;

  els.studioMicroSwatches.innerHTML = STUDIO_MICRO_COLORS.map((hex) => {
    const selected = hex.toLowerCase() === activeHex.toLowerCase();
    return `<button type="button" data-studio-hex="${hex}" class="h-6 w-6 rounded-full mx-auto transition ${selected ? "ring-2 ring-white scale-110" : "hover:scale-105"}" style="background: ${hex};" aria-label="${hex}"></button>`;
  }).join("");
}

function openColorStudio(targetNum) {
  if (colorStudioState.open && colorStudioState.target === targetNum) {
    closeColorStudio();
    return;
  }
  colorStudioState.open = true;
  colorStudioState.target = targetNum;
  const currentHex = targetNum === 2 ? state.modalCustomC2 : state.modalCustomC1;
  const hsl = hexToHsl(currentHex);
  colorStudioState.h = hsl.h;
  colorStudioState.s = hsl.s;
  colorStudioState.l = hsl.l;
  els.customColorStudio.classList.remove("hidden");
  renderCustomColorStudio();
}

function closeColorStudio() {
  colorStudioState.open = false;
  els.customColorStudio.classList.add("hidden");
}

function applyStudioHex(hex) {
  if (!isSafeHex(hex)) return;
  if (colorStudioState.target === 2) {
    state.modalCustomC2 = hex;
  } else {
    state.modalCustomC1 = hex;
  }
  renderColorCustomizer();
  if (colorStudioState.open) renderCustomColorStudio();
}

function renderColorCustomizer() {
  const isGrad = state.modalColorMode === "gradient";
  els.colorModePlainBtn.classList.toggle("active", !isGrad);
  els.colorModeGradBtn.classList.toggle("active", isGrad);
  els.customColor2Btn.classList.toggle("hidden", !isGrad);
  if (!isGrad && colorStudioState.target === 2) closeColorStudio();

  els.customColor1Dot.style.background = state.modalCustomC1;
  els.customColor2Dot.style.background = state.modalCustomC2;

  const list = isGrad ? GRADIENT_STICKY_PRESETS : PLAIN_STICKY_PRESETS;
  els.colorPickerGroup.innerHTML = list
    .map((p) => {
      const isSelected = isGrad
        ? p.c1.toLowerCase() === state.modalCustomC1.toLowerCase() &&
          p.c2.toLowerCase() === state.modalCustomC2.toLowerCase()
        : p.c1.toLowerCase() === state.modalCustomC1.toLowerCase();
      const bg = isGrad ? `linear-gradient(135deg, ${p.c1}, ${p.c2})` : p.c1;
      return `
        <button
          type="button"
          data-color-preset="${p.id}"
          class="h-7 w-7 rounded-full transition mx-auto ${isSelected ? "ring-2 ring-white scale-110" : "hover:scale-105"}"
          style="background: ${bg};"
          title="${escapeHTML(p.label)}"
          aria-label="${escapeHTML(p.label)}"
        ></button>`;
    })
    .join("");

  // Update live preview bar
  if (isGrad) {
    els.stickyColorPreview.style.background = `linear-gradient(135deg, ${hexToRgba(state.modalCustomC1, 0.5)}, ${hexToRgba(state.modalCustomC2, 0.45)})`;
    els.stickyColorPreview.style.borderTop = `2px solid ${state.modalCustomC1}`;
  } else {
    els.stickyColorPreview.style.background = hexToRgba(state.modalCustomC1, 0.3);
    els.stickyColorPreview.style.borderTop = `2px solid ${state.modalCustomC1}`;
  }
}

function setModalColor(colorName, colorStyle = null) {
  if (colorStyle && isSafeHex(colorStyle.c1)) {
    state.modalColorMode = colorStyle.mode === "gradient" ? "gradient" : "plain";
    state.modalCustomC1 = colorStyle.c1;
    state.modalCustomC2 = isSafeHex(colorStyle.c2) ? colorStyle.c2 : "#a855f7";
    state.modalColor = ALLOWED_COLORS.has(colorName) ? colorName : "cyan";
  } else {
    const preset = PLAIN_STICKY_PRESETS.find((p) => p.id === colorName) || PLAIN_STICKY_PRESETS[1];
    state.modalColorMode = "plain";
    state.modalCustomC1 = preset.c1;
    state.modalCustomC2 = "#a855f7";
    state.modalColor = ALLOWED_COLORS.has(colorName) ? colorName : "cyan";
  }
  renderColorCustomizer();
}

function setModalType(type) {
  state.modalType = type;
  els.typeTextBtn.classList.toggle("active", type === "text");
  els.typeChecklistBtn.classList.toggle("active", type === "checklist");
  els.textEditorWrap.classList.toggle("hidden", type !== "text");
  els.checklistEditorWrap.classList.toggle("hidden", type !== "checklist");
  if (type === "checklist") renderModalChecklist();
}

function renderModalChecklist() {
  if (state.modalChecklist.length === 0) {
    els.modalChecklistItems.innerHTML = `<p class="text-xs text-dim italic">No checklist items yet. Add one below.</p>`;
    return;
  }
  els.modalChecklistItems.innerHTML = state.modalChecklist
    .map(
      (item, idx) => `
    <div class="app-surface-elevated rounded-xl px-3 py-2 flex items-center justify-between gap-2">
      <label class="flex items-center gap-2 text-xs text-main flex-1 min-w-0 cursor-pointer">
        <input type="checkbox" data-modal-check="${idx}" ${item.done ? "checked" : ""} class="h-3.5 w-3.5 accent-cyan-400 shrink-0" />
        <span class="${item.done ? "line-through text-dim" : ""} truncate">${escapeHTML(item.text)}</span>
      </label>
      <button type="button" data-modal-remove-check="${idx}" class="text-xs text-dim hover:text-rose-400 px-1" aria-label="Remove item">✕</button>
    </div>`
    )
    .join("");
}

function addChecklistItemFromInput() {
  const text = els.newChecklistItemInput.value.trim();
  if (!text) return;
  state.modalChecklist.push({ text, done: false });
  els.newChecklistItemInput.value = "";
  renderModalChecklist();
}

// =========================================================
// Custom Innovative Date & Time Pickers + Privacy Lock Switch
// =========================================================
const dpState = {
  open: false,
  mode: "days", // "days" | "months"
  cursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
};

const tpState = {
  open: false,
  hour12: 9,
  minute: 0,
  period: "AM", // "AM" | "PM"
};

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatTime12(hhmm) {
  if (!hhmm) return "";
  const [hRaw, mRaw] = hhmm.split(":").map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return "";
  const period = hRaw >= 12 ? "PM" : "AM";
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${String(h12).padStart(2, "0")}:${String(mRaw).padStart(2, "0")} ${period}`;
}

function to24HourHHMM(hour12, minute, period) {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function getQuickDateISO(key) {
  const base = new Date();
  if (key === "today") return toISODate(base);
  if (key === "tomorrow") {
    base.setDate(base.getDate() + 1);
    return toISODate(base);
  }
  if (key === "weekend") {
    const day = base.getDay();
    const diff = day === 6 ? 0 : (6 - day + 7) % 7;
    base.setDate(base.getDate() + diff);
    return toISODate(base);
  }
  if (key === "nextweek") {
    base.setDate(base.getDate() + 7);
    return toISODate(base);
  }
  return todayISO;
}

function formatShortMonthDay(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTH_SHORT[(m || 1) - 1]} ${d}`;
}

function renderQuickDateBento(currentISO) {
  const presets = [
    { key: "today", label: "Today" },
    { key: "tomorrow", label: "Tomorrow" },
    { key: "weekend", label: "Weekend" },
    { key: "nextweek", label: "+7 Days" },
  ];

  els.quickDateBento.innerHTML = presets
    .map((p) => {
      const iso = getQuickDateISO(p.key);
      const active = iso === currentISO ? "active" : "";
      return `
        <button
          type="button"
          data-quick-date-iso="${iso}"
          class="quick-date-card ${active} rounded-xl px-2.5 py-2 text-left flex flex-col justify-between"
        >
          <span class="qd-title text-[11px] font-bold text-main leading-tight">${p.label}</span>
          <span class="text-[10px] text-dim mt-0.5 font-medium">${formatShortMonthDay(iso)}</span>
        </button>`;
    })
    .join("");
}

function setModalDateValue(iso) {
  const safeISO = iso || todayISO;
  els.noteDateInput.value = safeISO;
  els.datePickerDisplay.textContent = formatReadableDate(safeISO);
  const [y, m] = safeISO.split("-").map(Number);
  if (y && m) {
    dpState.cursor = new Date(y, m - 1, 1);
  }
  renderQuickDateBento(safeISO);
  if (dpState.open) renderCustomDatePicker();
}

function toggleDatePicker(forceState) {
  dpState.open = typeof forceState === "boolean" ? forceState : !dpState.open;
  if (dpState.open && tpState.open) toggleTimePicker(false);
  els.customDatePickerPanel.classList.toggle("hidden", !dpState.open);
  els.datePickerTrigger.setAttribute("aria-expanded", String(dpState.open));
  els.datePickerChevron.style.transform = dpState.open ? "rotate(180deg)" : "rotate(0deg)";
  if (dpState.open) {
    dpState.mode = "days";
    renderCustomDatePicker();
  }
}

function setModalTimeValue(hhmm) {
  els.noteTimeInput.value = hhmm || "";
  if (!hhmm) {
    els.timePickerDisplay.textContent = "No reminder";
    els.timePickerDisplay.classList.add("text-dim");
    els.timePickerDisplay.classList.remove("text-main");
  } else {
    els.timePickerDisplay.textContent = formatTime12(hhmm);
    els.timePickerDisplay.classList.remove("text-dim");
    els.timePickerDisplay.classList.add("text-main");
    const [hRaw, mRaw] = hhmm.split(":").map(Number);
    if (!Number.isNaN(hRaw) && !Number.isNaN(mRaw)) {
      tpState.period = hRaw >= 12 ? "PM" : "AM";
      tpState.hour12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
      tpState.minute = mRaw;
    }
  }
  if (tpState.open) renderCustomTimePicker();
}

function toggleTimePicker(forceState) {
  tpState.open = typeof forceState === "boolean" ? forceState : !tpState.open;
  if (tpState.open && dpState.open) toggleDatePicker(false);
  els.customTimePickerPanel.classList.toggle("hidden", !tpState.open);
  els.timePickerTrigger.setAttribute("aria-expanded", String(tpState.open));
  els.timePickerChevron.style.transform = tpState.open ? "rotate(180deg)" : "rotate(0deg)";
  if (tpState.open) renderCustomTimePicker();
}

function renderCustomTimePicker() {
  els.tpDigitalHour.textContent = String(tpState.hour12).padStart(2, "0");
  els.tpDigitalMin.textContent = String(tpState.minute).padStart(2, "0");
  els.tpDigitalPeriod.textContent = tpState.period;

  els.tpAmBtn.classList.toggle("active", tpState.period === "AM");
  els.tpPmBtn.classList.toggle("active", tpState.period === "PM");

  const current24 = to24HourHHMM(tpState.hour12, tpState.minute, tpState.period);
  els.tpPresetBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tpPreset === current24);
  });

  // Render Hours 1-12
  let hoursHTML = "";
  for (let h = 1; h <= 12; h++) {
    hoursHTML += `
      <button
        type="button"
        data-tp-hour="${h}"
        class="tp-cell ${tpState.hour12 === h ? "active" : ""} rounded-lg py-1.5 text-xs font-semibold"
      >${String(h).padStart(2, "0")}</button>`;
  }
  els.tpHoursGrid.innerHTML = hoursHTML;

  // Render Minutes in 5-min steps (00..55)
  let minsHTML = "";
  for (let m = 0; m < 60; m += 5) {
    minsHTML += `
      <button
        type="button"
        data-tp-min="${m}"
        class="tp-cell ${tpState.minute === m ? "active" : ""} rounded-lg py-1.5 text-xs font-semibold"
      >${String(m).padStart(2, "0")}</button>`;
  }
  els.tpMinutesGrid.innerHTML = minsHTML;
}

function setModalLocked(locked, isEditingLocked = false) {
  state.modalLocked = Boolean(locked);
  els.lockPinToggleBtn.classList.toggle("is-locked", state.modalLocked);
  els.lockPinToggleBtn.setAttribute("aria-checked", String(state.modalLocked));
  els.lockPinSwitchPill.classList.toggle("is-on", state.modalLocked);
  els.lockPinStatusLabel.textContent = state.modalLocked ? "PIN Protected" : "Unlocked";
  els.lockPinIconWrap.style.color = state.modalLocked ? "var(--accent)" : "";
  els.lockShacklePath.setAttribute(
    "d",
    state.modalLocked ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.4-2"
  );
  els.modalPinSetupWrap.classList.toggle("hidden", !state.modalLocked);
  els.modalPinError.classList.add("hidden");
  els.modalPinError.textContent = "";
  if (state.modalLocked) {
    els.modalPinHint.textContent = isEditingLocked ? "Leave blank to keep current PIN" : "Min 4 characters";
  }
}

function renderCustomDatePicker() {
  const year = dpState.cursor.getFullYear();
  const month = dpState.cursor.getMonth();
  const selectedISO = els.noteDateInput.value || todayISO;

  if (dpState.mode === "months") {
    els.dpMonthYearLabel.textContent = `${year}`;
    els.dpDaysView.classList.add("hidden");
    els.dpMonthsView.classList.remove("hidden");

    els.dpMonthsView.innerHTML = MONTH_SHORT.map((name, idx) => {
      const isCurrent = idx === month;
      return `
        <button
          type="button"
          data-dp-month="${idx}"
          class="picker-day ${isCurrent ? "is-selected" : ""} rounded-xl py-2.5 text-xs font-semibold text-main"
        >
          ${name}
        </button>`;
    }).join("");
    return;
  }

  els.dpMonthYearLabel.textContent = dpState.cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  els.dpMonthsView.classList.add("hidden");
  els.dpDaysView.classList.remove("hidden");

  // Count existing notes per date for glowing activity dots
  const noteCounts = {};
  state.notes.forEach((n) => {
    noteCounts[n.date] = (noteCounts[n.date] || 0) + 1;
  });

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];

  // Trailing days from previous month
  for (let i = firstWeekday - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prevDate = new Date(year, month - 1, d);
    cells.push({ day: d, iso: toISODate(prevDate), outside: true });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, iso, outside: false });
  }

  // Leading days from next month to fill 42-cell (6-row) grid cleanly
  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    const nextDate = new Date(year, month + 1, nextDay);
    cells.push({ day: nextDay, iso: toISODate(nextDate), outside: true });
    nextDay++;
  }

  els.dpDaysGrid.innerHTML = cells
    .map((cell) => {
      const isSelected = cell.iso === selectedISO;
      const isToday = cell.iso === todayISO;
      const count = noteCounts[cell.iso] || 0;
      const titleAttr = count > 0 ? `title="${count} note(s) on this date"` : "";
      return `
        <button
          type="button"
          data-dp-date="${cell.iso}"
          ${titleAttr}
          class="picker-day ${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""} ${cell.outside ? "is-outside" : ""} h-9 rounded-xl flex flex-col items-center justify-center text-xs font-medium text-main"
        >
          <span>${cell.day}</span>
          ${
            count > 0
              ? `<span class="mt-0.5 h-1 w-1 rounded-full ${isSelected ? "bg-current" : "cal-dot"}"></span>`
              : `<span class="mt-0.5 h-1 w-1"></span>`
          }
        </button>`;
    })
    .join("");
}

els.datePickerTrigger.addEventListener("click", () => toggleDatePicker());

els.dpModeToggleBtn.addEventListener("click", () => {
  dpState.mode = dpState.mode === "days" ? "months" : "days";
  renderCustomDatePicker();
});

els.dpPrevBtn.addEventListener("click", () => {
  if (dpState.mode === "months") {
    dpState.cursor = new Date(dpState.cursor.getFullYear() - 1, dpState.cursor.getMonth(), 1);
  } else {
    dpState.cursor = new Date(dpState.cursor.getFullYear(), dpState.cursor.getMonth() - 1, 1);
  }
  renderCustomDatePicker();
});

els.dpNextBtn.addEventListener("click", () => {
  if (dpState.mode === "months") {
    dpState.cursor = new Date(dpState.cursor.getFullYear() + 1, dpState.cursor.getMonth(), 1);
  } else {
    dpState.cursor = new Date(dpState.cursor.getFullYear(), dpState.cursor.getMonth() + 1, 1);
  }
  renderCustomDatePicker();
});

els.dpDaysGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-dp-date]");
  if (!btn) return;
  setModalDateValue(btn.dataset.dpDate);
  toggleDatePicker(false);
});

els.dpMonthsView.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-dp-month]");
  if (!btn) return;
  dpState.cursor = new Date(dpState.cursor.getFullYear(), Number(btn.dataset.dpMonth), 1);
  dpState.mode = "days";
  renderCustomDatePicker();
});

els.dpTodayBtn.addEventListener("click", () => {
  setModalDateValue(todayISO);
  toggleDatePicker(false);
});

els.dpDoneBtn.addEventListener("click", () => toggleDatePicker(false));

els.quickDateBento.addEventListener("click", (e) => {
  const card = e.target.closest("button[data-quick-date-iso]");
  if (!card) return;
  setModalDateValue(card.dataset.quickDateIso);
  toggleDatePicker(false);
});

// Custom Time Picker Event Listeners
els.timePickerTrigger.addEventListener("click", () => toggleTimePicker());

els.tpAmBtn.addEventListener("click", () => {
  tpState.period = "AM";
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpPmBtn.addEventListener("click", () => {
  tpState.period = "PM";
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpHoursGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-tp-hour]");
  if (!btn) return;
  tpState.hour12 = Number(btn.dataset.tpHour);
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpMinutesGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-tp-min]");
  if (!btn) return;
  tpState.minute = Number(btn.dataset.tpMin);
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpMinMinusBtn.addEventListener("click", () => {
  tpState.minute = (tpState.minute + 59) % 60;
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpMinPlusBtn.addEventListener("click", () => {
  tpState.minute = (tpState.minute + 1) % 60;
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
});

els.tpPresetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setModalTimeValue(btn.dataset.tpPreset);
  });
});

els.tpClearBtn.addEventListener("click", () => {
  setModalTimeValue("");
  toggleTimePicker(false);
});

els.tpDoneBtn.addEventListener("click", () => {
  setModalTimeValue(to24HourHHMM(tpState.hour12, tpState.minute, tpState.period));
  toggleTimePicker(false);
});

// Innovative Privacy Lock Switch Event Listener
els.lockPinToggleBtn.addEventListener("click", () => {
  const existingNote = els.noteIdInput.value
    ? state.notes.find((n) => n.id === els.noteIdInput.value)
    : null;
  setModalLocked(!state.modalLocked, Boolean(existingNote?.locked && existingNote?.pinHash));
  if (state.modalLocked) {
    setTimeout(() => els.modalPinInput.focus(), 50);
  }
});

function openNoteModal({ note = null, presetDate = null } = {}) {
  toggleDatePicker(false);
  toggleTimePicker(false);
  closeColorStudio();
  resetOcrState();
  els.ocrPanel.classList.add("hidden");
  renderFolderDropdown();
  els.modalPinInput.value = "";
  els.modalPinConfirmInput.value = "";
  if (note) {
    els.modalTitle.textContent = "Edit Sticky Note";
    els.noteIdInput.value = note.id;
    els.noteTitleInput.value = note.title;
    setModalDateValue(note.date);
    setModalTimeValue(note.time || "");
    els.noteContentInput.value = note.content || "";
    renderModalFolderPills(note.folderId || "");
    setModalLocked(Boolean(note.locked), Boolean(note.locked && note.pinHash));
    state.modalChecklist = (note.checklist || []).map((c) => ({ ...c }));
    setModalType(note.type || "text");
    setModalColor(note.color || state.prefs.defaultColor, note.colorStyle || null);
  } else {
    els.modalTitle.textContent = "Create a New Note";
    els.noteIdInput.value = "";
    els.noteTitleInput.value = "";
    setModalDateValue(presetDate || (state.activeTab === "calendar" ? state.selectedDate : todayISO));
    setModalTimeValue("");
    els.noteContentInput.value = "";
    renderModalFolderPills(state.activeFolderId !== "ALL" ? state.activeFolderId : "");
    setModalLocked(false, false);
    state.modalChecklist = [];
    setModalType("text");
    setModalColor(state.prefs.defaultColor);
  }

  els.noteModal.classList.remove("hidden");
  els.noteModal.classList.add("flex");
  setTimeout(() => els.noteTitleInput.focus(), 50);
}

function closeNoteModal() {
  stopVoiceCapture();
  resetOcrState();
  els.noteModal.classList.add("hidden");
  els.noteModal.classList.remove("flex");
}

// =========================================================
// Multi-Image OCR Scanner -> Auto Study Reviewer (Max 10 Images)
// =========================================================
const MAX_SCAN_IMAGES = 10;
const ocrState = {
  files: [], // Array of { file, previewUrl }
  scanning: false,
};

function resetOcrState() {
  ocrState.files.forEach((item) => URL.revokeObjectURL(item.previewUrl));
  ocrState.files = [];
  ocrState.scanning = false;
  if (els.ocrImageInput) els.ocrImageInput.value = "";
  if (els.ocrProgressWrap) els.ocrProgressWrap.classList.add("hidden");
  renderOcrQueue();
}

function renderOcrQueue() {
  if (!els.ocrCountBadge) return;
  const count = ocrState.files.length;
  els.ocrCountBadge.textContent = `${count} / ${MAX_SCAN_IMAGES}`;
  els.ocrClearBtn.classList.toggle("hidden", count === 0 || ocrState.scanning);
  els.ocrScanRunBtn.disabled = count === 0 || ocrState.scanning;
  els.ocrScanRunBtn.textContent = ocrState.scanning
    ? "Scanning Images..."
    : count > 0
    ? `Scan ${count} Image${count === 1 ? "" : "s"} & Create Reviewer`
    : "Scan & Create Reviewer";

  if (count === 0) {
    els.ocrThumbsGrid.innerHTML = "";
    els.ocrThumbsGrid.classList.add("hidden");
    return;
  }

  els.ocrThumbsGrid.classList.remove("hidden");
  els.ocrThumbsGrid.innerHTML = ocrState.files
    .map(
      (item, idx) => `
      <div class="relative rounded-xl overflow-hidden aspect-square border" style="border-color: var(--border-strong);">
        <img src="${item.previewUrl}" alt="Page ${idx + 1}" class="h-full w-full object-cover" />
        <span class="absolute bottom-0.5 left-0.5 rounded px-1 text-[9px] font-extrabold bg-black/70 text-white">${idx + 1}</span>
        ${
          ocrState.scanning
            ? ""
            : `<button type="button" data-ocr-remove="${idx}" class="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-black/75 text-white text-[9px] flex items-center justify-center hover:bg-rose-500" aria-label="Remove image">✕</button>`
        }
      </div>`
    )
    .join("");
}

// Preprocess image on offscreen canvas for maximum OCR accuracy:
// - Upscales small text cleanly (up to 2400px)
// - Auto-inverts dark-mode screenshots to black-on-white
// - Grayscale + contrast stretching to remove shadows/colored backgrounds
function preprocessImageForOCR(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        // Scale up small images so small text is crisp; cap huge ones for speed
        let scale = 1;
        if (w < 1400) scale = Math.min(2.2, 1800 / w);
        else if (w > 2400) scale = 2400 / w;

        const cw = Math.max(1, Math.round(w * scale));
        const ch = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, cw, ch);

        const imgData = ctx.getImageData(0, 0, cw, ch);
        const data = imgData.data;

        // Compute mean luminance & min/max for contrast stretch
        let sumLum = 0;
        let minLum = 255;
        let maxLum = 0;
        const pixelCount = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          sumLum += lum;
          if (lum < minLum) minLum = lum;
          if (lum > maxLum) maxLum = lum;
        }
        const avgLum = sumLum / pixelCount;
        const isDarkBg = avgLum < 118;
        const range = Math.max(20, maxLum - minLum);

        for (let i = 0; i < data.length; i += 4) {
          let lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          // Normalize contrast
          lum = ((lum - minLum) / range) * 255;
          // Invert dark-mode screenshots so Tesseract sees dark text on white background
          if (isDarkBg) lum = 255 - lum;
          // Gentle S-curve contrast boost (keeps anti-aliased edges readable)
          lum = lum < 128 ? lum * 0.85 : Math.min(255, 128 + (lum - 128) * 1.18);
          const v = Math.max(0, Math.min(255, Math.round(lum)));
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 255;
        }

        ctx.putImageData(imgData, 0, 0);
        URL.revokeObjectURL(url);
        resolve(canvas);
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

function isNoisyOCRLine(line) {
  if (!line || line.length < 3) return true;
  // Filter standalone page numbers like "Page 3", "3 / 12", "- 4 -"
  if (/^(page\s*)?\d+(\s*[/\-of]+\s*\d+)?$/i.test(line)) return true;
  // Require at least 55% letters/numbers/spaces
  const cleanChars = (line.match(/[A-Za-z0-9\s]/g) || []).length;
  if (cleanChars / line.length < 0.55) return true;
  // Reject lines with no real words (>=2 letters)
  if (!/[A-Za-z]{2,}/.test(line)) return true;
  return false;
}

function reconstructLinesFromPage(rawText) {
  const rawLines = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[|•·▪▫■□●○►▸]+/g, "•").replace(/\s+/g, " ").trim());

  const merged = [];
  for (const line of rawLines) {
    if (!line) {
      merged.push(""); // Preserve paragraph break
      continue;
    }
    if (isNoisyOCRLine(line)) continue;

    const prev = merged.length > 0 ? merged[merged.length - 1] : "";
    const startsBullet = /^([•\-\*]|\d+[.)]|[a-zA-Z][.)])\s+/.test(line);
    const hasDefColon = /^[A-Za-z0-9\s()\/]{2,40}\s*[:\-–—]\s+/.test(line);
    const prevEndsSentence = /[.!?:;]$/.test(prev);
    const prevIsHeading = prev.length > 0 && prev.length <= 52 && !/[.!?,;]$/.test(prev) && /^[A-Z]/.test(prev);

    // Join hyphenated word breaks (e.g., "photo-" + "synthesis")
    if (prev && prev.endsWith("-") && /^[a-z]/.test(line)) {
      merged[merged.length - 1] = prev.slice(0, -1) + line;
    } else if (
      prev &&
      !startsBullet &&
      !hasDefColon &&
      !prevEndsSentence &&
      !prevIsHeading &&
      (/^[a-z(]/.test(line) || prev.length > 48)
    ) {
      // Unwrap mid-sentence OCR line breaks cleanly
      merged[merged.length - 1] = `${prev} ${line}`;
    } else {
      merged.push(line);
    }
  }

  return merged.filter(Boolean);
}

function buildReviewerFromOCR(pageTexts) {
  const allLines = [];
  pageTexts.forEach((text) => {
    reconstructLinesFromPage(text).forEach((l) => allLines.push(l));
  });

  // Deduplicate exact/case-insensitive lines
  const seen = new Set();
  const uniqueLines = allLines.filter((line) => {
    const key = line.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const suggestedTitle =
    uniqueLines.find(
      (l) =>
        l.length >= 4 &&
        l.length <= 64 &&
        !l.includes(":") &&
        !/^([•\-\*]|\d+[.)])\s/.test(l)
    ) || "Study Reviewer";

  const terms = [];
  const keyPoints = [];
  const seenTerms = new Set();

  uniqueLines.forEach((rawLine) => {
    if (rawLine === suggestedTitle) return;
    const line = rawLine.replace(/^([•\-\*]|\d+[.)])\s*/, "").trim();
    if (!line || line.length < 4) return;

    // Pattern 1: "Term : Definition" or "Term — Definition"
    const colonMatch = line.match(/^([A-Za-z0-9\s()\/&-]{2,44})\s*[:–—]\s*(.{8,})$/);
    // Pattern 2: "Term - Definition" (requires spaces around hyphen so hyphenated words aren't split)
    const dashMatch = !colonMatch && line.match(/^([A-Za-z0-9\s()\/&]{2,44})\s+-\s+(.{8,})$/);
    // Pattern 3: "Term is/refers to/means ..."
    const verbMatch =
      !colonMatch &&
      !dashMatch &&
      line.match(/^([A-Z][A-Za-z0-9\s()\/]{1,36})\s+(is|are|refers to|means|defined as)\s+(.{10,})$/);

    if (colonMatch || dashMatch) {
      const m = colonMatch || dashMatch;
      const term = m[1].trim();
      const def = m[2].trim();
      if (!seenTerms.has(term.toLowerCase())) {
        seenTerms.add(term.toLowerCase());
        terms.push({ term, def });
      }
    } else if (verbMatch) {
      const term = verbMatch[1].trim();
      const def = `${verbMatch[2]} ${verbMatch[3]}`.trim();
      if (!seenTerms.has(term.toLowerCase())) {
        seenTerms.add(term.toLowerCase());
        terms.push({ term, def });
      }
    } else {
      keyPoints.push(line);
    }
  });

  const sections = [];
  if (terms.length > 0) {
    sections.push(
      "📌 KEY TERMS & DEFINITIONS\n" +
        terms.map((t) => `• ${t.term} — ${t.def}`).join("\n")
    );
  }
  if (keyPoints.length > 0) {
    sections.push(
      "📝 KEY REVIEW POINTS\n" +
        keyPoints.map((pt) => `• ${pt}`).join("\n")
    );
  }
  if (terms.length >= 2) {
    const quizLines = terms
      .slice(0, 8)
      .map((t, i) => `${i + 1}. What is ${t.term}?`);
    sections.push("❓ QUICK SELF-TEST QUESTIONS\n" + quizLines.join("\n"));
  }

  const formattedText =
    sections.length > 0
      ? sections.join("\n\n")
      : uniqueLines.join("\n") || "No readable text detected. Try a clearer, well-lit photo.";

  const checklistItems = [
    ...terms.map((t) => ({ text: `${t.term} — ${t.def}`.slice(0, 195), done: false })),
    ...keyPoints.map((pt) => ({ text: pt.slice(0, 195), done: false })),
  ].slice(0, 50);

  return { suggestedTitle, formattedText, checklistItems };
}

function buildPeerReviewFromOCR(pageTexts) {
  const pageSummaries = pageTexts.map((text, idx) => {
    const lines = reconstructLinesFromPage(text);
    const snippet = lines.slice(0, 3).join(" ").slice(0, 220);
    return { page: idx + 1, lines, snippet };
  });

  const firstValidLine =
    pageSummaries
      .flatMap((p) => p.lines)
      .find((l) => l.length >= 6 && l.length <= 72 && !/^([•\-\*]|\d+[.)])\s/.test(l)) ||
    "Manuscript";

  const summaryExcerpt = pageSummaries
    .filter((p) => p.snippet)
    .slice(0, 3)
    .map((p) => `• Page ${p.page}: ${p.snippet}${p.snippet.length >= 220 ? "..." : ""}`)
    .join("\n");

  const majorSeed = pageSummaries
    .map((p, idx) => `${idx + 1}. [Page ${p.page}] Review validity, methods, data support, or interpretation: `)
    .join("\n");

  const reportText = [
    "✅ BEFORE YOU ACCEPT",
    "• Expertise & fit: Confirm topic matches your background and deadline is feasible.",
    "• Conflicts of interest: Disclose financial, personal, or collaborative ties.",
    "• Confidentiality: Keep manuscript, data, and review process strictly private.",
    "",
    "🔍 WHAT TO CHECK IN THE MANUSCRIPT",
    "• Accuracy & rigor: Facts, data, analyses, sample sizes, controls, and conclusions supported?",
    "• Structure & clarity: Logical flow, clear transitions, properly labeled figures/tables?",
    "• Completeness & consistency: Required declarations (incl. AI disclosures), data/code links, references, ethics approvals?",
    "• Literature & limitations: Fair engagement with prior/contradicting work and clear limitations?",
    "",
    "📄 BRIEF SUMMARY (SCANNED EXCERPT)",
    summaryExcerpt || "• Summarize the manuscript's main objective and core contribution here.",
    "",
    "⚠️ MAJOR COMMENTS (NUMBERED)",
    majorSeed || "1. [Page 1] Core issue affecting validity, methods, ethics, or interpretation:",
    "",
    "✏️ MINOR COMMENTS",
    "• Typos, unclear phrasing, formatting, or figure/table label fixes:",
    "",
    "🔒 CONFIDENTIAL EDITOR NOTES",
    "• Ethics concerns / suspected misconduct / priority / recommendation (Accept | Minor | Major | Reject):",
  ].join("\n");

  const peerChecklist = [
    { text: "Before Accept — Confirm expertise, fit & deadline", done: false },
    { text: "Before Accept — Check & disclose conflicts of interest", done: false },
    { text: "Before Accept — Maintain strict confidentiality", done: false },
    { text: "Check — Accuracy & rigor (data, analyses, controls, conclusions)", done: false },
    { text: "Check — Structure, logical flow & figure/table labels", done: false },
    { text: "Check — Declarations (AI disclosures), data/code links & ethics", done: false },
    { text: "Check — Prior/contradicting literature & stated limitations", done: false },
    { text: "Write — Brief summary of paper's main contribution", done: false },
    { text: "Write — Numbered major comments with page/line references", done: false },
    { text: "Write — Minor comments (phrasing, typos, formatting)", done: false },
    { text: "Write — Confidential editor notes & final recommendation", done: false },
    ...pageSummaries.map((p) => ({
      text: `Reviewed Page ${p.page}${p.snippet ? ` — ${p.snippet.slice(0, 90)}` : ""}`,
      done: false,
    })),
  ].slice(0, 50);

  return {
    suggestedTitle: `${firstValidLine.slice(0, 54)} — Peer Review`,
    reportText,
    peerChecklist,
  };
}

els.toggleOcrPanelBtn.addEventListener("click", () => {
  els.ocrPanel.classList.toggle("hidden");
});

if (els.ocrFormatGroup) {
  els.ocrFormatGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-ocr-format]");
    if (!btn) return;
    els.ocrFormatSelect.value = btn.dataset.ocrFormat;
    els.ocrFormatGroup.querySelectorAll("[data-ocr-format]").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
  });
}

els.ocrImageInput.addEventListener("change", async (e) => {
  const incoming = Array.from(e.target.files || []);
  e.target.value = "";
  if (incoming.length === 0) return;

  const allowedMime = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  let skippedLimit = 0;
  let skippedInvalid = 0;

  for (const file of incoming) {
    if (ocrState.files.length >= MAX_SCAN_IMAGES) {
      skippedLimit++;
      continue;
    }
    if (!allowedMime.has(file.type) || file.size > 8 * 1024 * 1024) {
      skippedInvalid++;
      continue;
    }
    const valid = await hasValidImageMagicBytes(file);
    if (!valid) {
      skippedInvalid++;
      continue;
    }
    ocrState.files.push({ file, previewUrl: URL.createObjectURL(file) });
  }

  renderOcrQueue();
  if (skippedLimit > 0) {
    showToast(`Maximum ${MAX_SCAN_IMAGES} images allowed (${skippedLimit} extra skipped).`);
  } else if (skippedInvalid > 0) {
    showToast(`Skipped ${skippedInvalid} invalid/unsafe file(s).`);
  }
});

els.ocrThumbsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-ocr-remove]");
  if (!btn || ocrState.scanning) return;
  const idx = Number(btn.dataset.ocrRemove);
  const [removed] = ocrState.files.splice(idx, 1);
  if (removed) URL.revokeObjectURL(removed.previewUrl);
  renderOcrQueue();
});

els.ocrClearBtn.addEventListener("click", () => {
  if (ocrState.scanning) return;
  resetOcrState();
});

els.ocrScanRunBtn.addEventListener("click", async () => {
  if (ocrState.scanning || ocrState.files.length === 0) return;
  if (typeof window.Tesseract === "undefined") {
    showToast("OCR engine is still loading or offline. Connect online once to scan.");
    return;
  }

  ocrState.scanning = true;
  renderOcrQueue();
  els.ocrProgressWrap.classList.remove("hidden");

  const total = ocrState.files.length;
  const pageTexts = [];
  let confSum = 0;
  let confCount = 0;
  let worker = null;

  try {
    els.ocrStatusText.textContent = "Initializing high-accuracy OCR engine...";
    els.ocrPercentText.textContent = "5%";
    els.ocrProgressFill.style.width = "5%";

    let currentIdx = 0;
    worker = await window.Tesseract.createWorker("eng", 1, {
      logger: (m) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          const overall = Math.min(99, Math.round(((currentIdx + m.progress) / total) * 100));
          els.ocrPercentText.textContent = `${overall}%`;
          els.ocrProgressFill.style.width = `${overall}%`;
        }
      },
    });

    await worker.setParameters({
      tessedit_pageseg_mode: "3",
      preserve_interword_spaces: "1",
    });

    for (let i = 0; i < total; i++) {
      currentIdx = i;
      const item = ocrState.files[i];
      els.ocrStatusText.textContent = `Enhancing & scanning image ${i + 1} of ${total}...`;
      const enhancedCanvas = await preprocessImageForOCR(item.file);
      const result = await worker.recognize(enhancedCanvas);
      if (result?.data?.text) {
        pageTexts.push(result.data.text);
      }
      if (typeof result?.data?.confidence === "number" && result.data.confidence > 0) {
        confSum += result.data.confidence;
        confCount++;
      }
      const stepPct = Math.round(((i + 1) / total) * 100);
      els.ocrPercentText.textContent = `${stepPct}%`;
      els.ocrProgressFill.style.width = `${stepPct}%`;
    }

    const outputMode = els.ocrFormatSelect.value;
    if (outputMode === "peer-report" || outputMode === "peer-checklist") {
      const { suggestedTitle, reportText, peerChecklist } = buildPeerReviewFromOCR(pageTexts);
      if (!els.noteTitleInput.value.trim()) {
        els.noteTitleInput.value = suggestedTitle;
      }
      if (outputMode === "peer-checklist") {
        state.modalChecklist = [...state.modalChecklist, ...peerChecklist].slice(0, 50);
        setModalType("checklist");
      } else {
        const existing = els.noteContentInput.value.trim();
        els.noteContentInput.value = existing ? `${existing}\n\n${reportText}` : reportText;
        setModalType("text");
      }
    } else {
      const { suggestedTitle, formattedText, checklistItems } = buildReviewerFromOCR(pageTexts);
      if (!els.noteTitleInput.value.trim()) {
        els.noteTitleInput.value = `${suggestedTitle.slice(0, 62)} — Reviewer`;
      }
      if (outputMode === "checklist" && checklistItems.length > 0) {
        state.modalChecklist = [...state.modalChecklist, ...checklistItems].slice(0, 50);
        setModalType("checklist");
      } else {
        const existing = els.noteContentInput.value.trim();
        els.noteContentInput.value = existing ? `${existing}\n\n${formattedText}` : formattedText;
        setModalType("text");
      }
    }

    const avgConf = confCount > 0 ? Math.round(confSum / confCount) : null;
    showToast(
      `Reviewer created from ${total} image${total === 1 ? "" : "s"}${avgConf ? ` (${avgConf}% clarity)` : ""}!`
    );
    resetOcrState();
    els.ocrPanel.classList.add("hidden");
  } catch {
    showToast("Could not scan images. Ensure you have internet for first-time OCR.");
    ocrState.scanning = false;
    els.ocrProgressWrap.classList.add("hidden");
    renderOcrQueue();
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {}
    }
  }
});

// Voice-to-Sticky (Web Speech API)
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

function stopVoiceCapture() {
  if (recognition && isListening) {
    try {
      recognition.stop();
    } catch {}
  }
  isListening = false;
  els.voiceCaptureBtn.classList.remove("voice-listening");
  els.voiceBtnLabel.textContent = "Voice Capture";
}

els.voiceCaptureBtn.addEventListener("click", () => {
  if (!SpeechRecognitionAPI) {
    showToast("Voice capture is not supported in this browser.");
    return;
  }

  if (isListening) {
    stopVoiceCapture();
    return;
  }

  recognition = new SpeechRecognitionAPI();
  recognition.lang = navigator.language || "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    isListening = true;
    els.voiceCaptureBtn.classList.add("voice-listening");
    els.voiceBtnLabel.textContent = "Listening...";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript.trim();
    if (!transcript) return;
    if (state.modalType === "checklist") {
      state.modalChecklist.push({ text: transcript, done: false });
      renderModalChecklist();
    } else {
      const prev = els.noteContentInput.value.trim();
      els.noteContentInput.value = prev ? `${prev}\n${transcript}` : transcript;
    }
    if (!els.noteTitleInput.value.trim()) {
      els.noteTitleInput.value = transcript.split(" ").slice(0, 5).join(" ");
    }
    showToast("Voice captured!");
  };

  recognition.onerror = () => {
    showToast("Could not capture voice. Check mic permissions.");
    stopVoiceCapture();
  };

  recognition.onend = () => stopVoiceCapture();
  recognition.start();
});

// =========================================================
// Note Realtime Preview & Edit Popup Modal
// =========================================================
let viewSaveTimer = null;

function flashViewSaved() {
  if (!els.viewSaveStatus) return;
  els.viewSaveStatus.textContent = "Saved in realtime ✓";
  els.viewSaveStatus.style.color = "var(--accent)";
  clearTimeout(viewSaveTimer);
  viewSaveTimer = setTimeout(() => {
    els.viewSaveStatus.textContent = "Click text to edit · Auto-saved";
    els.viewSaveStatus.style.color = "";
  }, 1500);
}

function autoResizeTextarea(ta) {
  if (!ta) return;
  ta.style.height = "auto";
  ta.style.height = `${Math.max(120, ta.scrollHeight)}px`;
}

function renderViewNoteChecklist(note) {
  const total = note.checklist.length;
  const done = note.checklist.filter((c) => c.done).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  els.viewNoteBody.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-center justify-between text-xs text-dim font-semibold">
        <span>Checklist Progress</span>
        <span>${done}/${total} (${pct}%)</span>
      </div>
      <div class="progress-track h-2 w-full rounded-full overflow-hidden">
        <div class="progress-fill h-full rounded-full" style="width: ${pct}%;"></div>
      </div>
      <ul class="space-y-2 pt-1">
        ${note.checklist
          .map(
            (item, idx) => `
          <li class="flex items-center gap-2.5 text-sm">
            <input type="checkbox" data-view-check="${idx}" ${item.done ? "checked" : ""} class="h-4 w-4 accent-cyan-400 cursor-pointer shrink-0" />
            <input
              type="text"
              data-view-check-text="${idx}"
              value="${escapeHTML(item.text)}"
              class="flex-1 bg-transparent border-0 p-0 text-sm focus:outline-none ${item.done ? "line-through text-dim" : "text-main"}"
            />
            <button type="button" data-view-check-remove="${idx}" class="text-xs text-dim hover:text-rose-400 px-1" aria-label="Remove item">✕</button>
          </li>`
          )
          .join("")}
      </ul>
      <div class="flex items-center gap-2 pt-1">
        <input
          id="viewAddCheckInput"
          type="text"
          placeholder="+ Add task and press Enter..."
          class="app-input flex-1 rounded-xl px-3 py-1.5 text-xs"
        />
        <button id="viewAddCheckBtn" type="button" class="app-surface-elevated rounded-xl px-3 py-1.5 text-xs font-semibold text-main">
          Add
        </button>
      </div>
    </div>`;
}

function openNoteViewModal(noteId, { focusBody = false } = {}) {
  const note = state.notes.find((n) => n.id === noteId);
  if (!note) return;
  if (note.locked && !state.unlockedNoteIds.has(note.id)) {
    openPinModal(note.id, "view");
    return;
  }

  state.viewingNoteId = note.id;
  const customStyle = getStickyCardInlineStyle(note);
  els.noteViewCard.className = `sticky-card ${customStyle ? "" : `note-${note.color || "cyan"}`} w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-4`;
  els.noteViewCard.setAttribute("style", customStyle || "");

  const badges = [];
  const folderName = getFolderName(note.folderId);
  if (folderName) {
    badges.push(
      `<span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold" style="background: var(--accent-soft); color: var(--accent);">${escapeHTML(folderName)}</span>`
    );
  }
  if (note.pinned) {
    badges.push(
      `<span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300">Pinned</span>`
    );
  }
  if (note.locked) {
    badges.push(
      `<span class="rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300">PIN Protected</span>`
    );
  }
  els.viewNoteBadges.innerHTML = badges.join("");
  els.viewNoteTitleInput.value = note.title;
  els.viewNoteMeta.textContent = `${formatReadableDate(note.date)}${note.time ? ` • Reminder at ${formatTime12(note.time)}` : ""}`;
  els.viewNotePinBtn.textContent = note.pinned ? "Unpin" : "Pin";
  els.viewSaveStatus.textContent = "Click text to edit · Auto-saved";
  els.viewSaveStatus.style.color = "";

  if (note.type === "checklist") {
    renderViewNoteChecklist(note);
  } else {
    els.viewNoteBody.innerHTML = `
      <textarea
        id="viewNoteTextInput"
        placeholder="Click here and start typing..."
        class="w-full bg-transparent border-0 p-0 text-sm text-sub leading-relaxed focus:outline-none focus:ring-0 resize-none placeholder:opacity-50"
      >${escapeHTML(note.content || "")}</textarea>`;
    const ta = document.getElementById("viewNoteTextInput");
    autoResizeTextarea(ta);
    if (focusBody && ta) {
      setTimeout(() => {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      }, 40);
    }
  }

  els.noteViewModal.classList.remove("hidden");
  els.noteViewModal.classList.add("flex");
}

function closeNoteViewModal() {
  state.viewingNoteId = null;
  els.noteViewModal.classList.add("hidden");
  els.noteViewModal.classList.remove("flex");
}

els.closeNoteViewBtn.addEventListener("click", closeNoteViewModal);
els.noteViewModal.addEventListener("click", (e) => {
  if (e.target === els.noteViewModal) closeNoteViewModal();
});

// Realtime Title Editing
els.viewNoteTitleInput.addEventListener("input", () => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  if (!note) return;
  note.title = els.viewNoteTitleInput.value.trim() || "Untitled Note";
  saveState();
  renderCurrentView();
  flashViewSaved();
});

// Realtime Body & Checklist Editing
els.viewNoteBody.addEventListener("input", (e) => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  if (!note) return;

  if (e.target.id === "viewNoteTextInput") {
    note.content = e.target.value;
    autoResizeTextarea(e.target);
    saveState();
    renderCurrentView();
    flashViewSaved();
    return;
  }

  const checkText = e.target.closest("input[data-view-check-text]");
  if (checkText) {
    const idx = Number(checkText.dataset.viewCheckText);
    if (note.checklist[idx]) {
      note.checklist[idx].text = checkText.value;
      saveState();
      renderCurrentView();
      flashViewSaved();
    }
  }
});

els.viewNoteBody.addEventListener("change", (e) => {
  const cb = e.target.closest("input[data-view-check]");
  if (!cb || !state.viewingNoteId) return;
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  const idx = Number(cb.dataset.viewCheck);
  if (note && note.checklist[idx]) {
    note.checklist[idx].done = cb.checked;
    saveState();
    renderCurrentView();
    renderViewNoteChecklist(note);
    flashViewSaved();
  }
});

els.viewNoteBody.addEventListener("click", (e) => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  if (!note) return;

  const removeBtn = e.target.closest("button[data-view-check-remove]");
  if (removeBtn) {
    note.checklist.splice(Number(removeBtn.dataset.viewCheckRemove), 1);
    saveState();
    renderCurrentView();
    renderViewNoteChecklist(note);
    flashViewSaved();
    return;
  }

  if (e.target.id === "viewAddCheckBtn") {
    const inp = document.getElementById("viewAddCheckInput");
    const text = inp?.value.trim();
    if (!text) return;
    note.checklist.push({ text, done: false });
    saveState();
    renderCurrentView();
    renderViewNoteChecklist(note);
    flashViewSaved();
  }
});

els.viewNoteBody.addEventListener("keydown", (e) => {
  if (e.target.id === "viewAddCheckInput" && e.key === "Enter") {
    e.preventDefault();
    const note = state.notes.find((n) => n.id === state.viewingNoteId);
    const text = e.target.value.trim();
    if (!note || !text) return;
    note.checklist.push({ text, done: false });
    saveState();
    renderCurrentView();
    renderViewNoteChecklist(note);
    flashViewSaved();
    document.getElementById("viewAddCheckInput")?.focus();
  }
});

els.viewNoteOptionsBtn.addEventListener("click", () => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  closeNoteViewModal();
  if (note) openNoteModal({ note });
});

els.viewNotePinBtn.addEventListener("click", () => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  if (!note) return;
  note.pinned = !note.pinned;
  saveState();
  renderCurrentView();
  openNoteViewModal(note.id);
  showToast(note.pinned ? "Note pinned" : "Note unpinned");
});

els.viewNoteDeleteBtn.addEventListener("click", () => {
  const note = state.notes.find((n) => n.id === state.viewingNoteId);
  if (!note) return;
  closeNoteViewModal();
  state.notes = state.notes.filter((n) => n.id !== note.id);
  state.trash.unshift(note);
  state.lastDeletedNotes = [note];
  saveState();
  renderCurrentView();
  showToast("Moved to Trash", { showUndo: true });
});

// =========================================================
// PIN Unlock Modal
// =========================================================
function openPinModal(noteId, afterAction = "unlock") {
  state.pendingUnlockNoteId = noteId;
  state.pendingUnlockAction = afterAction;
  els.pinUnlockInput.value = "";
  els.pinErrorMsg.classList.add("hidden");
  els.pinModal.classList.remove("hidden");
  els.pinModal.classList.add("flex");
  setTimeout(() => els.pinUnlockInput.focus(), 50);
}

function closePinModal() {
  state.pendingUnlockNoteId = null;
  els.pinModal.classList.add("hidden");
  els.pinModal.classList.remove("flex");
}

els.pinUnlockForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const note = state.notes.find((n) => n.id === state.pendingUnlockNoteId);
  const expectedHash = (note && note.pinHash) ? note.pinHash : state.prefs.pinHash;

  if (hashPin(els.pinUnlockInput.value) === expectedHash) {
    const unlockedId = state.pendingUnlockNoteId;
    const nextAction = state.pendingUnlockAction;
    if (unlockedId) state.unlockedNoteIds.add(unlockedId);
    closePinModal();
    renderCurrentView();
    showToast("Note unlocked");
    if (nextAction === "view" && unlockedId) {
      openNoteViewModal(unlockedId);
    } else if (nextAction === "edit" && unlockedId) {
      openNoteViewModal(unlockedId, { focusBody: true });
    }
  } else {
    els.pinErrorMsg.classList.remove("hidden");
    els.pinUnlockInput.select();
  }
});

els.cancelPinBtn.addEventListener("click", closePinModal);
els.pinModal.addEventListener("click", (e) => {
  if (e.target === els.pinModal) closePinModal();
});

// =========================================================
// Card Actions (Pin, Edit, Delete -> Trash, Checklist, Lock)
// =========================================================
function handleNoteCardInteraction(event) {
  // In Edit / Select Mode, clicking anywhere on a card toggles selection
  if (state.selectMode && state.activeTab === "home") {
    const card = event.target.closest(".sticky-card[data-note-id]");
    if (!card) return;
    const id = card.dataset.noteId;
    if (state.selectedNoteIds.has(id)) {
      state.selectedNoteIds.delete(id);
    } else {
      state.selectedNoteIds.add(id);
    }
    renderHome();
    return;
  }

  const checkInput = event.target.closest("input[data-action='toggle-check']");
  if (checkInput) {
    const note = state.notes.find((n) => n.id === checkInput.dataset.id);
    const idx = Number(checkInput.dataset.index);
    if (note && note.checklist[idx]) {
      note.checklist[idx].done = checkInput.checked;
      saveState();
      renderCurrentView();
    }
    return;
  }

  const btn = event.target.closest("button[data-action]");
  if (!btn) {
    // Clicking anywhere else on a sticky card opens the Note View Popup
    if (boardDidDrag) {
      boardDidDrag = false;
      return;
    }
    const card = event.target.closest(".sticky-card[data-note-id]");
    if (card) {
      openNoteViewModal(card.dataset.noteId);
    }
    return;
  }

  const { action, id } = btn.dataset;
  const note = state.notes.find((n) => n.id === id);
  if (!note) return;

  if (action === "pin") {
    note.pinned = !note.pinned;
    saveState();
    renderCurrentView();
    showToast(note.pinned ? "Note pinned" : "Note unpinned");
  } else if (action === "unlock") {
    openPinModal(id, "view");
  } else if (action === "relock") {
    state.unlockedNoteIds.delete(id);
    renderCurrentView();
    showToast("Note locked");
  } else if (action === "edit") {
    if (note.locked && !state.unlockedNoteIds.has(note.id)) {
      openPinModal(id, "edit");
      return;
    }
    openNoteViewModal(id, { focusBody: true });
  } else if (action === "delete") {
    state.notes = state.notes.filter((n) => n.id !== id);
    state.trash.unshift(note);
    state.lastDeletedNotes = [note];
    saveState();
    renderCurrentView();
    showToast("Moved to Trash", { showUndo: true });
  }
}

// =========================================================
// Event Listeners
// =========================================================
els.navButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// Header Notifications Bell Toggle
function toggleNotificationsPanel(force) {
  const isHidden = els.notificationsPanel.classList.contains("hidden");
  const nextOpen = typeof force === "boolean" ? force : isHidden;
  els.notificationsPanel.classList.toggle("hidden", !nextOpen);
  els.notificationsBtn.setAttribute("aria-expanded", String(nextOpen));
  if (nextOpen) renderDeadlineNotifications();
}

els.notificationsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleNotificationsPanel();
});

els.closeNotifPanelBtn.addEventListener("click", () => toggleNotificationsPanel(false));

document.addEventListener("click", (e) => {
  if (
    !els.notificationsPanel.classList.contains("hidden") &&
    !els.notificationsPanel.contains(e.target) &&
    !els.notificationsBtn.contains(e.target)
  ) {
    toggleNotificationsPanel(false);
  }
});

els.markAllReadBtn.addEventListener("click", () => {
  const alerts = getDeadlineAlerts();
  alerts.forEach((a) => state.readNotifKeys.add(getNotifKey(a.note)));
  saveState();
  renderDeadlineNotifications();
  showToast("All notifications marked as read");
});

els.notifList.addEventListener("click", (e) => {
  const item = e.target.closest("button[data-notif-date]");
  if (!item) return;
  const key = item.dataset.notifKey;
  if (key) {
    state.readNotifKeys.add(key);
    saveState();
  }
  const iso = item.dataset.notifDate;
  const [y, m] = iso.split("-").map(Number);
  state.selectedDate = iso;
  if (y && m) state.calendarCursor = new Date(y, m - 1, 1);
  renderDeadlineNotifications();
  toggleNotificationsPanel(false);
  switchTab("calendar");
});

// Unlock readonly on user interaction (100% prevents Chrome email autofill on search bar)
const unlockSearchInput = () => {
  if (els.searchInput.hasAttribute("readonly")) {
    els.searchInput.removeAttribute("readonly");
  }
};
els.searchInput.addEventListener("pointerdown", unlockSearchInput);
els.searchInput.addEventListener("focus", unlockSearchInput);

els.searchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  els.clearSearchBtn.classList.toggle("hidden", !state.searchQuery);
  renderHome();
});

els.clearSearchBtn.addEventListener("click", () => {
  state.searchQuery = "";
  els.searchInput.value = "";
  els.clearSearchBtn.classList.add("hidden");
  renderHome();
  els.searchInput.focus();
});

els.modeGridBtn.addEventListener("click", () => {
  state.prefs.viewMode = "grid";
  saveState();
  applyPreferences();
  showToast("Home layout set to Grid");
});

els.modeBoardBtn.addEventListener("click", () => {
  state.prefs.viewMode = "board";
  saveState();
  applyPreferences();
  showToast("Home layout set to Board");
});

// Mobile Push Notifications Toggle in Settings
els.pushToggleBtn.addEventListener("click", async () => {
  if (state.prefs.pushEnabled) {
    state.prefs.pushEnabled = false;
    saveState();
    applyPreferences();
    showToast("Mobile push notifications turned off");
    return;
  }

  if (!("Notification" in window)) {
    state.prefs.pushEnabled = true;
    saveState();
    applyPreferences();
    showToast("In-app deadline alerts enabled");
    return;
  }

  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    state.prefs.pushEnabled = true;
    saveState();
    applyPreferences();
    showToast("Mobile push notifications enabled!");
    sendMobilePushNotification("NOTES Push Alerts Active", "You will be notified when sticky note deadlines get close.");
  } else {
    state.prefs.pushEnabled = false;
    saveState();
    applyPreferences();
    showToast("Permission denied — allow notifications in browser/mobile settings.");
  }
});

els.testPushBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showToast("⏰ Test Alert: Deadline approaching!");
    return;
  }
  if (Notification.permission !== "granted") {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      showToast("Please allow notifications to test push alerts.");
      return;
    }
    state.prefs.pushEnabled = true;
    saveState();
    applyPreferences();
  }
  await sendMobilePushNotification("NOTES Test Alert", "Mobile & PWA deadline notifications are working!");
  showToast("Test push notification sent!");
});

// All Notes Folder Dropdown Events
els.folderDropdownBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleFolderDropdown();
});

els.folderDropdownMenu.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-select-folder]");
  if (!btn) return;
  state.activeFolderId = btn.dataset.selectFolder;
  toggleFolderDropdown(false);
  renderHome();
});

document.addEventListener("click", (e) => {
  if (
    !els.folderDropdownMenu.classList.contains("hidden") &&
    !els.folderDropdownMenu.contains(e.target) &&
    !els.folderDropdownBtn.contains(e.target)
  ) {
    toggleFolderDropdown(false);
  }
});

// Quick Home Sort Cycle (Pinned -> Newest -> A-Z)
if (els.homeSortBtn) {
  const sortOrder = ["pinned", "newest", "az"];
  const sortLabels = { pinned: "Pinned", newest: "Newest", az: "A–Z" };
  els.homeSortBtn.addEventListener("click", () => {
    const nextIdx = (sortOrder.indexOf(state.sortMode) + 1) % sortOrder.length;
    state.sortMode = sortOrder[nextIdx];
    if (els.homeSortLabel) els.homeSortLabel.textContent = sortLabels[state.sortMode];
    renderHome();
    showToast(`Sorted by: ${sortLabels[state.sortMode]}`);
  });
}

// Interactive 1-Tap Folder Pills inside Create/Edit Modal
if (els.noteFolderPills) {
  els.noteFolderPills.addEventListener("click", (e) => {
    const pill = e.target.closest("button[data-modal-folder-pill]");
    if (!pill) return;
    renderModalFolderPills(pill.dataset.modalFolderPill);
  });
}

// Edit / Bulk Selection Mode Events
els.toggleSelectModeBtn.addEventListener("click", () => {
  if (state.selectMode) {
    exitSelectMode();
  } else {
    state.selectMode = true;
    state.selectedNoteIds.clear();
  }
  renderHome();
});

els.bulkSelectAllBtn.addEventListener("click", () => {
  const visible = getFilteredHomeNotes();
  const allSelected = visible.length > 0 && visible.every((n) => state.selectedNoteIds.has(n.id));
  if (allSelected) {
    state.selectedNoteIds.clear();
  } else {
    visible.forEach((n) => state.selectedNoteIds.add(n.id));
  }
  renderHome();
});

els.bulkMoveBtn.addEventListener("click", () => {
  if (state.selectedNoteIds.size === 0) {
    showToast("Select at least one note first.");
    return;
  }
  const targetFolderId = els.bulkMoveFolderSelect.value;
  state.notes.forEach((n) => {
    if (state.selectedNoteIds.has(n.id)) {
      n.folderId = targetFolderId;
    }
  });
  const movedCount = state.selectedNoteIds.size;
  const targetName = getFolderName(targetFolderId) || "No Folder";
  saveState();
  exitSelectMode();
  renderHome();
  showToast(`Moved ${movedCount} note(s) to ${targetName}`);
});

els.bulkPinBtn.addEventListener("click", () => {
  if (state.selectedNoteIds.size === 0) {
    showToast("Select at least one note first.");
    return;
  }
  const selected = state.notes.filter((n) => state.selectedNoteIds.has(n.id));
  const shouldPin = selected.some((n) => !n.pinned);
  selected.forEach((n) => (n.pinned = shouldPin));
  saveState();
  exitSelectMode();
  renderHome();
  showToast(shouldPin ? `Pinned ${selected.length} note(s)` : `Unpinned ${selected.length} note(s)`);
});

els.bulkDeleteBtn.addEventListener("click", () => {
  if (state.selectedNoteIds.size === 0) {
    showToast("Select at least one note first.");
    return;
  }
  const toDelete = state.notes.filter((n) => state.selectedNoteIds.has(n.id));
  state.notes = state.notes.filter((n) => !state.selectedNoteIds.has(n.id));
  state.trash.unshift(...toDelete);
  state.lastDeletedNotes = toDelete;
  saveState();
  exitSelectMode();
  renderCurrentView();
  showToast(`Moved ${toDelete.length} note(s) to Trash`, { showUndo: true });
});

// Folders Tab Events (Create, Open, Rename, Delete)
els.createFolderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.newFolderNameInput.value.trim();
  if (!name) return;
  if (state.folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
    showToast("A folder with that name already exists.");
    return;
  }
  state.folders.push({ id: `folder-${Date.now()}`, name });
  els.newFolderNameInput.value = "";
  saveState();
  renderFoldersView();
  renderFolderDropdown();
  showToast(`Folder "${name}" created`);
});

els.foldersGrid.addEventListener("click", (e) => {
  const openBtn = e.target.closest("button[data-open-folder]");
  if (openBtn) {
    state.activeFolderId = openBtn.dataset.openFolder;
    switchTab("home");
    return;
  }

  const renameBtn = e.target.closest("button[data-rename-folder]");
  if (renameBtn) {
    const folder = state.folders.find((f) => f.id === renameBtn.dataset.renameFolder);
    if (!folder) return;
    const nextName = prompt("Rename folder:", folder.name);
    if (nextName && nextName.trim()) {
      folder.name = nextName.trim();
      saveState();
      renderFoldersView();
      renderFolderDropdown();
      showToast("Folder renamed");
    }
    return;
  }

  const delBtn = e.target.closest("button[data-delete-folder]");
  if (delBtn) {
    const fid = delBtn.dataset.deleteFolder;
    state.folders = state.folders.filter((f) => f.id !== fid);
    state.notes.forEach((n) => {
      if (n.folderId === fid) n.folderId = "";
    });
    if (state.activeFolderId === fid) state.activeFolderId = "ALL";
    saveState();
    renderFoldersView();
    renderFolderDropdown();
    showToast("Folder deleted (notes kept in All Notes)");
  }
});

els.homeNotesGrid.addEventListener("click", handleNoteCardInteraction);
els.stickyBoard.addEventListener("click", handleNoteCardInteraction);
els.calendarNotesGrid.addEventListener("click", handleNoteCardInteraction);

// Calendar Controls
els.calPrevBtn.addEventListener("click", () => {
  state.calendarCursor = new Date(state.calendarCursor.getFullYear(), state.calendarCursor.getMonth() - 1, 1);
  renderCalendar();
});

els.calNextBtn.addEventListener("click", () => {
  state.calendarCursor = new Date(state.calendarCursor.getFullYear(), state.calendarCursor.getMonth() + 1, 1);
  renderCalendar();
});

els.calTodayBtn.addEventListener("click", () => {
  const now = new Date();
  state.calendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
  state.selectedDate = toISODate(now);
  renderCalendar();
});

els.calendarDaysGrid.addEventListener("click", (e) => {
  const dayBtn = e.target.closest("button[data-cal-date]");
  if (!dayBtn) return;
  state.selectedDate = dayBtn.dataset.calDate;
  renderCalendar();
});

els.addNoteForDateBtn.addEventListener("click", () => {
  openNoteModal({ presetDate: state.selectedDate });
});

els.enableNotificationsBtn.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    state.prefs.pushEnabled = true;
    saveState();
    applyPreferences();
    updateTodayFocusBanner();
    showToast("In-app deadline alerts enabled!");
    return;
  }
  const perm = await Notification.requestPermission();
  if (perm === "granted") {
    state.prefs.pushEnabled = true;
    saveState();
    applyPreferences();
    updateTodayFocusBanner();
    showToast("Smart reminder alerts enabled!");
  } else {
    showToast("Notification permission declined.");
  }
});

// Modal Controls (Both Mobile Center + and Desktop Sidebar New Note Button)
els.openCreateModalBtn.addEventListener("click", () => openNoteModal());
if (els.sidebarCreateBtn) {
  els.sidebarCreateBtn.addEventListener("click", () => openNoteModal());
}
if (els.sidebarFoldersList) {
  els.sidebarFoldersList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-sidebar-folder]");
    if (!btn) return;
    state.activeFolderId = btn.dataset.sidebarFolder;
    switchTab("home");
  });
}
els.closeModalBtn.addEventListener("click", closeNoteModal);
els.cancelModalBtn.addEventListener("click", closeNoteModal);
els.noteModal.addEventListener("click", (e) => {
  if (e.target === els.noteModal) closeNoteModal();
});

els.typeTextBtn.addEventListener("click", () => setModalType("text"));
els.typeChecklistBtn.addEventListener("click", () => setModalType("checklist"));
els.addChecklistItemBtn.addEventListener("click", addChecklistItemFromInput);

els.newChecklistItemInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addChecklistItemFromInput();
  }
});

els.modalChecklistItems.addEventListener("click", (e) => {
  const removeBtn = e.target.closest("[data-modal-remove-check]");
  if (removeBtn) {
    state.modalChecklist.splice(Number(removeBtn.dataset.modalRemoveCheck), 1);
    renderModalChecklist();
    return;
  }
  const check = e.target.closest("[data-modal-check]");
  if (check) {
    state.modalChecklist[Number(check.dataset.modalCheck)].done = check.checked;
    renderModalChecklist();
  }
});

els.colorModePlainBtn.addEventListener("click", () => {
  state.modalColorMode = "plain";
  renderColorCustomizer();
});

els.colorModeGradBtn.addEventListener("click", () => {
  state.modalColorMode = "gradient";
  renderColorCustomizer();
});

els.colorPickerGroup.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-color-preset]");
  if (!btn) return;
  const id = btn.dataset.colorPreset;
  const grad = GRADIENT_STICKY_PRESETS.find((p) => p.id === id);
  if (grad) {
    state.modalColorMode = "gradient";
    state.modalCustomC1 = grad.c1;
    state.modalCustomC2 = grad.c2;
    renderColorCustomizer();
    return;
  }
  const plain = PLAIN_STICKY_PRESETS.find((p) => p.id === id);
  if (plain) {
    state.modalColorMode = "plain";
    state.modalCustomC1 = plain.c1;
    state.modalColor = ALLOWED_COLORS.has(plain.id) ? plain.id : "cyan";
    renderColorCustomizer();
  }
});

els.customColor1Btn.addEventListener("click", () => openColorStudio(1));
els.customColor2Btn.addEventListener("click", () => openColorStudio(2));
els.closeColorStudioBtn.addEventListener("click", closeColorStudio);

function handleStudioSliderInput() {
  colorStudioState.h = Number(els.studioHueRange.value);
  colorStudioState.s = Number(els.studioSatRange.value);
  colorStudioState.l = Number(els.studioLightRange.value);
  applyStudioHex(hslToHex(colorStudioState.h, colorStudioState.s, colorStudioState.l));
}

els.studioHueRange.addEventListener("input", handleStudioSliderInput);
els.studioSatRange.addEventListener("input", handleStudioSliderInput);
els.studioLightRange.addEventListener("input", handleStudioSliderInput);

els.studioHexInput.addEventListener("input", (e) => {
  const val = e.target.value.trim();
  if (isSafeHex(val)) {
    const hsl = hexToHsl(val);
    colorStudioState.h = hsl.h;
    colorStudioState.s = hsl.s;
    colorStudioState.l = hsl.l;
    applyStudioHex(val);
  }
});

els.studioMicroSwatches.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-studio-hex]");
  if (!btn) return;
  const hex = btn.dataset.studioHex;
  const hsl = hexToHsl(hex);
  colorStudioState.h = hsl.h;
  colorStudioState.s = hsl.s;
  colorStudioState.l = hsl.l;
  applyStudioHex(hex);
});

els.noteForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = els.noteIdInput.value;
  const title = els.noteTitleInput.value.trim();
  const date = els.noteDateInput.value;
  const time = els.noteTimeInput.value;
  const content = els.noteContentInput.value.trim();
  const locked = state.modalLocked;
  const folderId = els.noteFolderSelect.value || "";
  const colorStyle = {
    mode: state.modalColorMode,
    c1: state.modalCustomC1,
    c2: state.modalCustomC2,
  };

  if (!title || !date) return;

  // Validate PIN Password & Confirm Password when PIN Privacy is toggled ON
  const existingNote = id ? state.notes.find((n) => n.id === id) : null;
  let notePinHash = existingNote?.pinHash || "";

  if (locked) {
    const pinVal = els.modalPinInput.value;
    const pinConfirm = els.modalPinConfirmInput.value;
    const hasExistingPin = Boolean(existingNote?.locked && existingNote?.pinHash);

    if (pinVal || pinConfirm || !hasExistingPin) {
      if (pinVal.length < 4) {
        els.modalPinError.textContent = "PIN password must be at least 4 characters.";
        els.modalPinError.classList.remove("hidden");
        els.modalPinInput.focus();
        return;
      }
      if (pinVal !== pinConfirm) {
        els.modalPinError.textContent = "Passwords do not match. Please confirm your PIN.";
        els.modalPinError.classList.remove("hidden");
        els.modalPinConfirmInput.focus();
        return;
      }
      notePinHash = hashPin(pinVal);
    }
  } else {
    notePinHash = "";
  }

  if (id) {
    const existing = existingNote;
    if (existing) {
      existing.title = title;
      existing.date = date;
      existing.time = time;
      existing.type = state.modalType;
      existing.content = content;
      existing.checklist = state.modalChecklist.map((c) => ({ ...c }));
      existing.folderId = folderId;
      existing.color = state.modalColor;
      existing.colorStyle = colorStyle;
      existing.locked = locked;
      existing.pinHash = notePinHash;
      existing.reminded = false;
    }
    showToast("Note updated");
  } else {
    const offset = (state.notes.length % 4) * 32;
    state.notes.unshift(
      normalizeNote({
        id: `note-${Date.now()}`,
        title,
        date,
        time,
        type: state.modalType,
        content,
        checklist: state.modalChecklist.map((c) => ({ ...c })),
        folderId,
        color: state.modalColor,
        colorStyle,
        locked,
        pinHash: notePinHash,
        pinned: false,
        x: 24 + offset,
        y: 24 + offset,
      })
    );
    showToast("Sticky note created");
  }

  saveState();
  closeNoteModal();
  renderCurrentView();
});

// Interactive Profile, Avatar Studio, Stats, Preferences, PIN, Trash & Backup
function toggleAvatarStudio(force) {
  const isHidden = els.avatarStudioPanel.classList.contains("hidden");
  const nextOpen = typeof force === "boolean" ? force : isHidden;
  els.avatarStudioPanel.classList.toggle("hidden", !nextOpen);
}

els.avatarStudioToggleBtn.addEventListener("click", () => toggleAvatarStudio());
els.openAvatarStudioLink.addEventListener("click", () => toggleAvatarStudio(true));
els.closeAvatarStudioBtn.addEventListener("click", () => toggleAvatarStudio(false));

function renderAvatarPresetsGrid() {
  if (!els.avatarPresetsGrid) return;
  const list =
    state.profileFilter === "all"
      ? INTERACTIVE_PROFILES
      : INTERACTIVE_PROFILES.filter((p) => p.group === state.profileFilter);

  els.profileFilterBar.querySelectorAll("[data-profile-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.profileFilter === state.profileFilter);
  });

  els.avatarPresetsGrid.innerHTML = list
    .map((p) => {
      const isActive = !state.profile.avatarPhoto && state.profile.avatarBadge === p.icon && state.profile.avatarGradient === p.gradient;
      return `
        <button
          type="button"
          data-preset-id="${p.id}"
          class="profile-preset-btn ${isActive ? "active" : ""} rounded-xl p-2 flex flex-col items-center gap-1.5 text-center"
        >
          <span
            class="h-10 w-10 rounded-xl flex items-center justify-center text-lg shadow-sm"
            style="background: ${p.gradient};"
          >
            ${p.icon}
          </span>
          <span class="text-[10px] font-bold text-main leading-tight truncate w-full">${escapeHTML(p.label)}</span>
        </button>`;
    })
    .join("");
}

els.profileFilterBar.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-profile-filter]");
  if (!btn) return;
  state.profileFilter = btn.dataset.profileFilter;
  renderAvatarPresetsGrid();
});

els.avatarPresetsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-preset-id]");
  if (!btn) return;
  const preset = INTERACTIVE_PROFILES.find((p) => p.id === btn.dataset.presetId);
  if (!preset) return;
  state.profile.avatarPhoto = "";
  state.profile.avatarBadge = preset.icon;
  state.profile.avatarGradient = preset.gradient;
  state.profile.status = preset.status;
  saveState();
  renderProfile();
  showToast(`Profile style: ${preset.label}`);
});

els.avatarBadgeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.profile.avatarPhoto = "";
    state.profile.avatarBadge = btn.dataset.avatarBadge;
    state.profile.avatarGradient = "";
    saveState();
    renderProfile();
    showToast("Avatar set to Initials!");
  });
});

// =========================================================
// 3-Step Welcome Introduction Onboarding (Next -> Name & Email -> Shine Congrats)
// =========================================================
let onboardSelectedPresetId = "";

function setWelcomeStep(stepNum) {
  els.welcomeStep1.classList.toggle("hidden", stepNum !== 1);
  els.welcomeStep2.classList.toggle("hidden", stepNum !== 2);
  els.welcomeStep3.classList.toggle("hidden", stepNum !== 3);
  els.welcomeCard.classList.toggle("congrats-shine-card", stepNum === 3);

  const dots = [els.welcomeDot1, els.welcomeDot2, els.welcomeDot3];
  dots.forEach((dot, idx) => {
    const active = idx + 1 === stepNum;
    dot.style.width = active ? "1.75rem" : "0.625rem";
    dot.style.background = active ? "var(--accent)" : "rgba(148, 163, 184, 0.3)";
  });
}

function renderOnboardQuickAvatars() {
  const sample = [
    INTERACTIVE_PROFILES[0], // Rose Muse
    INTERACTIVE_PROFILES[1], // Starlight
    INTERACTIVE_PROFILES[3], // Queen Bee
    INTERACTIVE_PROFILES[8], // Cyber Dev
    INTERACTIVE_PROFILES[11], // Explorer
  ];

  els.onboardQuickAvatars.innerHTML = sample
    .map((p) => {
      const active = onboardSelectedPresetId === p.id ? "active" : "";
      return `
        <button
          type="button"
          data-onboard-preset="${p.id}"
          class="profile-preset-btn ${active} rounded-xl p-1.5 flex flex-col items-center gap-1"
          title="${escapeHTML(p.label)}"
        >
          <span class="h-9 w-9 rounded-lg flex items-center justify-center text-base" style="background: ${p.gradient};">${p.icon}</span>
          <span class="text-[9px] font-semibold text-sub truncate w-full text-center">${escapeHTML(p.label.split(" ")[0])}</span>
        </button>`;
    })
    .join("");
}

function openWelcomeModal() {
  onboardSelectedPresetId = "";
  els.onboardNameInput.value = state.profile.name === "Alex Rivera" ? "" : state.profile.name;
  els.onboardEmailInput.value = state.profile.email === "alex@notes.app" ? "" : state.profile.email;
  renderOnboardQuickAvatars();
  setWelcomeStep(1);
  els.welcomeModal.classList.remove("hidden");
  els.welcomeModal.classList.add("flex");
}

function closeWelcomeModal() {
  localStorage.setItem(STORAGE_KEYS.ONBOARDED, "true");
  els.welcomeModal.classList.add("hidden");
  els.welcomeModal.classList.remove("flex");
  els.welcomeCard.classList.remove("congrats-shine-card");
}

els.welcomeNextBtn.addEventListener("click", () => {
  setWelcomeStep(2);
  setTimeout(() => els.onboardNameInput.focus(), 60);
});

els.welcomeBackBtn.addEventListener("click", () => setWelcomeStep(1));

els.onboardQuickAvatars.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-onboard-preset]");
  if (!btn) return;
  onboardSelectedPresetId = btn.dataset.onboardPreset;
  renderOnboardQuickAvatars();
});

els.welcomeProfileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.onboardNameInput.value.trim();
  const email = els.onboardEmailInput.value.trim();
  if (!name || !email) return;

  // Automatically populate Profile with entered Name & Email (+ selected avatar if chosen)
  state.profile.name = name;
  state.profile.email = email;

  const chosen = INTERACTIVE_PROFILES.find((p) => p.id === onboardSelectedPresetId);
  if (chosen) {
    state.profile.avatarPhoto = "";
    state.profile.avatarBadge = chosen.icon;
    state.profile.avatarGradient = chosen.gradient;
    state.profile.status = chosen.status;
  }

  saveState();
  renderProfile();

  // Populate Congratulations with Shine step
  const initials =
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "N";
  els.congratsNameTitle.textContent = `Welcome, ${name}!`;
  els.congratsProfileName.textContent = name;
  els.congratsProfileEmail.textContent = email;
  els.congratsAvatarPreview.textContent = chosen ? chosen.icon : initials;
  els.congratsAvatarPreview.style.background = chosen ? chosen.gradient : "var(--accent-soft)";

  setWelcomeStep(3);
});

els.welcomeFinishBtn.addEventListener("click", () => {
  closeWelcomeModal();
  switchTab("home");
  showToast(`Welcome to NOTES, ${state.profile.name}!`);
});

// Secure Local Photo Upload: Magic-Byte Check + EXIF/Metadata Strip + 256x256 Canvas Re-encode
async function hasValidImageMagicBytes(file) {
  const buf = await file.slice(0, 12).arrayBuffer();
  const b = new Uint8Array(buf);
  if (b.length < 12) return false;
  // JPEG: FF D8 FF
  const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 &&
    b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a;
  // GIF: GIF87a / GIF89a
  const isGif = b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38;
  // WebP: RIFF....WEBP
  const isWebp =
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
  return isJpeg || isPng || isGif || isWebp;
}

function sanitizeAndCompressAvatar(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        if (img.naturalWidth > 4096 || img.naturalHeight > 4096 || img.naturalWidth < 16 || img.naturalHeight < 16) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Image dimensions must be between 16x16 and 4096x4096."));
          return;
        }
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const side = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - side) / 2;
        const sy = (img.naturalHeight - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        URL.revokeObjectURL(objectUrl);
        // Re-encoding via canvas strips all EXIF GPS metadata and any trailing payload bytes
        let safeDataUrl = canvas.toDataURL("image/webp", 0.85);
        if (!safeDataUrl.startsWith("data:image/webp")) {
          safeDataUrl = canvas.toDataURL("image/jpeg", 0.85);
        }
        resolve(safeDataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not sanitize image."));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Corrupted or invalid image file."));
    };
    img.src = objectUrl;
  });
}

els.avatarUploadInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;

  const allowedMime = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  if (!allowedMime.has(file.type)) {
    showToast("Blocked: Only JPEG, PNG, WebP, or GIF images are allowed.");
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    showToast("Image must be smaller than 3 MB.");
    return;
  }

  try {
    const validSignature = await hasValidImageMagicBytes(file);
    if (!validSignature) {
      showToast("Security blocked: File signature is not a valid image.");
      return;
    }
    const sanitizedDataUrl = await sanitizeAndCompressAvatar(file);
    state.profile.avatarPhoto = sanitizedDataUrl;
    saveState();
    renderProfile();
    showToast("Photo verified, EXIF-stripped & saved locally!");
  } catch (err) {
    showToast(err?.message || "Blocked unsafe image upload.");
  }
});

els.removeAvatarPhotoBtn.addEventListener("click", () => {
  state.profile.avatarPhoto = "";
  saveState();
  renderProfile();
  showToast("Profile photo removed");
});

els.statNavBtns.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.statNav));
});

// Live preview while typing in Profile inputs
els.profileNameInput.addEventListener("input", () => {
  els.profileDisplayName.textContent = els.profileNameInput.value.trim() || "User";
});

els.profileEmailInput.addEventListener("input", () => {
  els.profileDisplayEmail.textContent = els.profileEmailInput.value.trim() || "user@notes.app";
});

els.profileStatusInput.addEventListener("input", () => {
  els.profileStatusPill.textContent = els.profileStatusInput.value.trim() || "Focused & Creative";
});

els.profileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  state.profile.name = els.profileNameInput.value.trim() || "User";
  state.profile.email = els.profileEmailInput.value.trim() || "user@notes.app";
  state.profile.status = els.profileStatusInput.value.trim() || "Focused & Creative";
  saveState();
  renderProfile();
  showToast("Profile updated");
});

els.themeOptions.forEach((btn) => {
  btn.addEventListener("click", () => setTheme(btn.dataset.themeChoice));
});

if (els.appIconPickerGrid) {
  els.appIconPickerGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-app-icon-choice]");
    if (!btn) return;
    const choice = btn.dataset.appIconChoice;
    if (!ALLOWED_THEMES.has(choice)) return;
    state.prefs.appIconTheme = choice;
    saveState();
    applyAppIcon();
    showToast(`App Icon: ${APP_ICON_STYLES[choice].label}`);
  });
}

if (els.syncIconWithThemeBtn) {
  els.syncIconWithThemeBtn.addEventListener("click", () => {
    state.prefs.appIconTheme = state.prefs.theme;
    saveState();
    applyAppIcon();
    showToast("App icon matched to current theme!");
  });
}

if (els.prefDefaultColorGroup) {
  els.prefDefaultColorGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-pref-color]");
    if (!btn) return;
    state.prefs.defaultColor = btn.dataset.prefColor;
    saveState();
    applyPreferences();
    showToast("Default note color saved");
  });
}

if (els.prefDensityGroup) {
  els.prefDensityGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-pref-density]");
    if (!btn) return;
    state.prefs.density = btn.dataset.prefDensity;
    saveState();
    applyPreferences();
    showToast(`Card spacing: ${state.prefs.density}`);
  });
}

els.savePinBtn.addEventListener("click", () => {
  const val = els.prefPinInput.value.trim();
  if (!/^\d{4}$/.test(val)) {
    showToast("PIN must be exactly 4 digits.");
    return;
  }
  state.prefs.pinHash = hashPin(val);
  els.prefPinInput.value = "";
  saveState();
  applyPreferences();
  showToast("Security PIN updated!");
});

els.trashList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-trash-action]");
  if (!btn) return;
  const { trashAction, id } = btn.dataset;
  const idx = state.trash.findIndex((t) => t.id === id);
  if (idx === -1) return;

  const [item] = state.trash.splice(idx, 1);
  if (trashAction === "restore") {
    state.notes.unshift(item);
    showToast("Note restored from Trash");
  } else {
    showToast("Deleted permanently");
  }
  saveState();
  renderProfile();
});

els.emptyTrashBtn.addEventListener("click", () => {
  if (state.trash.length === 0) return;
  state.trash = [];
  saveState();
  renderProfile();
  showToast("Trash emptied");
});

// =========================================================
// Encrypted Local Storage Backup (AES-256-GCM + PBKDF2-SHA256)
// =========================================================
const BACKUP_FORMAT = "NOTES_ENCRYPTED_BACKUP_V1";
const PBKDF2_ITERATIONS = 150000;

const backupCryptoState = {
  mode: "export", // "export" | "import"
  pendingEncryptedPayload: null,
};

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(passphrase, salt, usage) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    [usage]
  );
}

async function encryptBackupPayload(dataObj, passphrase) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("AES-256 encryption requires HTTPS (Vercel) or localhost.");
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt, "encrypt");
  const encoded = new TextEncoder().encode(JSON.stringify(dataObj));
  const encryptedBuf = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);

  return {
    format: BACKUP_FORMAT,
    cipher: "AES-256-GCM",
    kdf: "PBKDF2-SHA256",
    iterations: PBKDF2_ITERATIONS,
    exportedAt: new Date().toISOString(),
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuf)),
  };
}

async function decryptBackupPayload(envelope, passphrase) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("AES-256 decryption requires HTTPS (Vercel) or localhost.");
  }
  const salt = base64ToBytes(envelope.salt);
  const iv = base64ToBytes(envelope.iv);
  const ciphertext = base64ToBytes(envelope.ciphertext);
  const key = await deriveAesKey(passphrase, salt, "decrypt");
  const decryptedBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
  return JSON.parse(new TextDecoder().decode(decryptedBuf));
}

function applyImportedBackupData(data) {
  if (Array.isArray(data.folders)) {
    state.folders = data.folders
      .slice(0, 100)
      .filter((f) => f && typeof f.name === "string" && f.name.trim())
      .map((f, idx) => ({
        id: String(f.id || `folder-${Date.now()}-${idx}`).slice(0, 64),
        name: f.name.trim().slice(0, 40),
      }));
  }
  if (Array.isArray(data.notes)) {
    state.notes = data.notes.slice(0, 1000).map(normalizeNote);
  }
  if (Array.isArray(data.trash)) {
    state.trash = data.trash.slice(0, 500).map(normalizeNote);
  }
  if (data.profile && typeof data.profile === "object") {
    state.profile = {
      name: String(data.profile.name || state.profile.name).slice(0, 60),
      email: String(data.profile.email || state.profile.email).slice(0, 100),
      status: String(data.profile.status || state.profile.status).slice(0, 32),
      avatarBadge: String(data.profile.avatarBadge || "initials").slice(0, 16),
      avatarPhoto:
        typeof data.profile.avatarPhoto === "string" &&
        data.profile.avatarPhoto.startsWith("data:image/")
          ? data.profile.avatarPhoto
          : "",
    };
  }
  if (data.prefs && typeof data.prefs === "object") {
    state.prefs = {
      ...state.prefs,
      theme: ALLOWED_THEMES.has(data.prefs.theme) ? data.prefs.theme : state.prefs.theme,
      defaultColor: ALLOWED_COLORS.has(data.prefs.defaultColor) ? data.prefs.defaultColor : state.prefs.defaultColor,
      density: data.prefs.density === "compact" ? "compact" : "comfortable",
      viewMode: data.prefs.viewMode === "board" ? "board" : "grid",
      pushEnabled: Boolean(data.prefs.pushEnabled),
      pinHash: typeof data.prefs.pinHash === "string" ? data.prefs.pinHash : state.prefs.pinHash,
    };
  }
  saveState();
  applyPreferences();
  renderCurrentView();
}

function openBackupCryptoModal(mode, encryptedPayload = null) {
  backupCryptoState.mode = mode;
  backupCryptoState.pendingEncryptedPayload = encryptedPayload;
  els.backupPassphraseInput.value = "";
  els.backupCryptoError.classList.add("hidden");
  els.backupCryptoError.textContent = "";

  if (mode === "export") {
    els.backupCryptoTitle.textContent = "Encrypt & Export Backup";
    els.backupCryptoDesc.textContent = "Set a passphrase to encrypt your local storage notes with AES-256-GCM.";
    els.confirmBackupCryptoBtn.textContent = "Encrypt & Download";
  } else {
    els.backupCryptoTitle.textContent = "Unlock Encrypted Backup";
    els.backupCryptoDesc.textContent = "Enter the passphrase used when this backup was exported.";
    els.confirmBackupCryptoBtn.textContent = "Decrypt & Restore";
  }

  els.backupCryptoModal.classList.remove("hidden");
  els.backupCryptoModal.classList.add("flex");
  setTimeout(() => els.backupPassphraseInput.focus(), 50);
}

function closeBackupCryptoModal() {
  backupCryptoState.pendingEncryptedPayload = null;
  els.backupCryptoModal.classList.add("hidden");
  els.backupCryptoModal.classList.remove("flex");
}

els.cancelBackupCryptoBtn.addEventListener("click", closeBackupCryptoModal);
els.backupCryptoModal.addEventListener("click", (e) => {
  if (e.target === els.backupCryptoModal) closeBackupCryptoModal();
});

els.exportBackupBtn.addEventListener("click", () => {
  openBackupCryptoModal("export");
});

els.importBackupInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast("Backup file exceeds 5 MB limit.");
    e.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ""));
      if (parsed && parsed.format === BACKUP_FORMAT && parsed.ciphertext && parsed.salt && parsed.iv) {
        openBackupCryptoModal("import", parsed);
      } else if (parsed && Array.isArray(parsed.notes)) {
        applyImportedBackupData(parsed);
        showToast("Legacy backup imported & sanitized!");
      } else {
        showToast("Invalid or unrecognized backup file.");
      }
    } catch {
      showToast("Invalid JSON backup file.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

els.backupCryptoForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const passphrase = els.backupPassphraseInput.value;
  if (!passphrase || passphrase.length < 6) {
    els.backupCryptoError.textContent = "Passphrase must be at least 6 characters.";
    els.backupCryptoError.classList.remove("hidden");
    return;
  }

  try {
    if (backupCryptoState.mode === "export") {
      const rawPayload = {
        version: "2.0.0",
        exportedAt: new Date().toISOString(),
        notes: state.notes,
        folders: state.folders,
        trash: state.trash,
        profile: state.profile,
        prefs: state.prefs,
      };
      const encryptedEnvelope = await encryptBackupPayload(rawPayload, passphrase);
      const blob = new Blob([JSON.stringify(encryptedEnvelope, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `notes-secure-backup-${todayISO}.json`;
      a.click();
      URL.revokeObjectURL(url);
      closeBackupCryptoModal();
      showToast("AES-256 encrypted backup downloaded!");
    } else {
      const decrypted = await decryptBackupPayload(backupCryptoState.pendingEncryptedPayload, passphrase);
      applyImportedBackupData(decrypted);
      closeBackupCryptoModal();
      showToast("Encrypted backup decrypted & restored!");
    }
  } catch (err) {
    els.backupCryptoError.textContent =
      err?.message?.includes("HTTPS")
        ? err.message
        : "Wrong passphrase or the backup file was tampered with.";
    els.backupCryptoError.classList.remove("hidden");
  }
});

// Keyboard Shortcuts (N to create note, Esc to close modals)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!els.noteViewModal.classList.contains("hidden")) closeNoteViewModal();
    if (!els.noteModal.classList.contains("hidden")) closeNoteModal();
    if (!els.pinModal.classList.contains("hidden")) closePinModal();
    if (!els.backupCryptoModal.classList.contains("hidden")) closeBackupCryptoModal();
    return;
  }
  const tagName = document.activeElement?.tagName;
  if (
    e.key.toLowerCase() === "n" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    tagName !== "INPUT" &&
    tagName !== "TEXTAREA" &&
    tagName !== "SELECT" &&
    els.noteModal.classList.contains("hidden") &&
    els.pinModal.classList.contains("hidden")
  ) {
    e.preventDefault();
    openNoteModal();
  }
});

// =========================================================
// Initialize App
// =========================================================
// Prevent browser autofill (e.g., saved email) from populating the search bar on load
els.searchInput.value = "";
setTimeout(() => {
  if (!state.searchQuery && els.searchInput.value) {
    els.searchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");
  }
}, 250);

applyPreferences();
saveState();
switchTab("home");
checkDueReminders();

// Launch 3-Step Welcome Introduction on first visit
if (localStorage.getItem(STORAGE_KEYS.ONBOARDED) !== "true") {
  openWelcomeModal();
}
})();
