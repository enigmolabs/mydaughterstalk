import { defaultSettings, fallbackEvents, fallbackPosts, fallbackGallery, fallbackFeedback } from "../config/site-config";
import type { DynamicSettings, EventItem, RegistrationItem, FeedbackItem } from "../types";

const APPS_URL = import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined || "https://script.google.com/macros/s/AKfycbwoc451f3sbsK_CLS4BQxJ0F36sglgnb1DLyInxp0QKQKlf66icyctvczoje5JXIHSStg/exec";
const STORE_KEY = "mdt_preview_v2";

// In-memory cache for bootstrap data (avoids repeated slow Apps Script round-trips)
const BOOTSTRAP_TTL_MS = 300000;
let bootstrapCache: any = null;
let bootstrapCacheAt = 0;
let bootstrapInflight: Promise<any> | null = null;
let adminBootstrapCache: any = null;
let adminBootstrapCacheAt = 0;
let adminBootstrapInflight: Promise<any> | null = null;
function invalidateBootstrap() { bootstrapCache = null; bootstrapCacheAt = 0; adminBootstrapCache = null; adminBootstrapCacheAt = 0; }

let cachedIp: string | null = null;

export async function getClientIp(): Promise<string> {
  if (cachedIp) return cachedIp;
  try {
    const stored = sessionStorage.getItem("mdt_client_ip");
    if (stored) { cachedIp = stored; return stored; }
  } catch {}
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch("https://api.ipify.org?format=json", { signal: ctrl.signal });
    clearTimeout(t);
    if (res.ok) {
      const data = await res.json();
      if (data && data.ip) {
        cachedIp = String(data.ip);
        try { sessionStorage.setItem("mdt_client_ip", cachedIp); } catch {}
        return cachedIp;
      }
    }
  } catch {}
  try {
    let dev = localStorage.getItem("mdt_device_id");
    if (!dev) { dev = `dev-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`; localStorage.setItem("mdt_device_id", dev); }
    cachedIp = dev;
    return dev;
  } catch {}
  return `dev-${Date.now()}`;
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = { settings: defaultSettings, events: fallbackEvents, posts: fallbackPosts, registrations: [] as RegistrationItem[], gallery: fallbackGallery, feedback: fallbackFeedback, eventUpdates: [] as any[], eventAccessCodes: [] as any[] };
  localStorage.setItem(STORE_KEY, JSON.stringify(init));
  return init;
}
function saveStore(s: any) { try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { console.warn("localStorage save failed", e); } }

const IMAGES_STORE_KEY = "mdt_images_v2";
function loadImagesStore() { try { const raw = localStorage.getItem(IMAGES_STORE_KEY); if (raw) return JSON.parse(raw); } catch {} return {}; }
function saveImagesStore(store: Record<string, string>) { try { localStorage.setItem(IMAGES_STORE_KEY, JSON.stringify(store)); } catch (e) { console.warn("localStorage image save failed", e); } }
function resolveAndStoreImage(url: string): string { if (!url || !url.startsWith("data:")) return url; const id = `IMG-${Date.now()}`; const imgStore = loadImagesStore(); imgStore[id] = url; saveImagesStore(imgStore); return `img:${id}`; }
function extractDriveId(url: string): string | null {
  // Matches: ...?id=ID, .../file/d/ID, .../d/ID (thumbnail, uc?export=view, open?id, etc.)
  let m = url.match(/[?&]id=([-\w]{10,})/);
  if (m) return m[1];
  m = url.match(/\/file\/d\/([-\w]{10,})/);
  if (m) return m[1];
  m = url.match(/\/d\/([-\w]{10,})/);
  if (m) return m[1];
  return null;
}
export function resolveImageUrl(url: string | undefined | null): string {
  if (!url) return "";
  if (url.startsWith("img:")) { const id = url.slice(4); const store = loadImagesStore(); return store[id] || url; }
  // Rewrite Google Drive links to the direct lh3 CDN URL. The /thumbnail endpoint
  // 302-redirects to lh3, and Chrome's ORB blocks that cross-origin redirect inside
  // <img>, so images never render. The direct lh3 URL returns the image with no redirect.
  const driveId = extractDriveId(url);
  if (driveId && !url.includes("lh3.googleusercontent.com")) return `https://lh3.googleusercontent.com/d/${driveId}=w2000`;
  return url;
}

async function call(action: string, payload?: unknown) {
  if (action !== "getBootstrapData") invalidateBootstrap();
  if (!APPS_URL) {
    const s = loadStore();
    switch (action) {
      case "getBootstrapData":
        return s;
      case "registerEvent": {
        const p: any = payload;
        const id = `REG-${Date.now()}`;
        s.registrations.push({ id, submitted_at: new Date().toISOString(), event_id: p.eventId, event_title: p.eventTitle, payer_name: p.payerName, payer_phone: p.payerPhone, attendee_name: p.attendeeName, contact_whatsapp: p.contactWhatsapp, mpesa_code: p.feeType === "PAID" ? String(p.mpesaCode).trim().toUpperCase() : "FREE_RSVP", status: "PENDING" });
        saveStore(s); return { success: true };
      }
      case "createEvent": {
        const p: any = payload;
        const id = `EVT-${Date.now()}`;
        s.events = [{ id, title: p.title, date: p.date, time: p.time, location: p.location, fee_type: p.feeType, amount: p.amount || "0", description: p.description, image_url: resolveAndStoreImage(p.imageUrl || ""), banner_url: resolveAndStoreImage(p.bannerUrl || p.banner_url || ""), status: "OPEN", prep_checklist: p.prepChecklist || "" }, ...s.events];
        saveStore(s); return { success: true };
      }
      case "updateEvent": {
        const p: any = payload;
        const e = s.events.find((x: EventItem) => x.id === p.id);
        if (e) {
          if (typeof p.prepChecklist === "string") e.prep_checklist = p.prepChecklist;
          if (typeof p.title === "string") e.title = p.title;
          if (typeof p.description === "string") e.description = p.description;
          if (typeof p.location === "string") e.location = p.location;
        }
        saveStore(s); return { success: true };
      }
      case "toggleEventStatus": {
        const p: any = payload;
        const e = s.events.find((x: EventItem) => x.id === p.id);
        if (e) e.status = p.status;
        saveStore(s); return { success: true };
      }
      case "createPost": {
        const p: any = payload;
        const id = `PST-${Date.now()}`;
        s.posts.unshift({ id, published_at: new Date().toISOString().slice(0, 10), category: p.category, title: p.title, excerpt: p.excerpt, content: p.content, image_url: resolveAndStoreImage(p.imageUrl || p.image_url || "") });
        saveStore(s); return { success: true };
      }
      case "verifyRegistration": {
        const p: any = payload;
        const r = s.registrations.find((x: RegistrationItem) => x.id === p.id);
        if (r) {
          r.status = p.status;
          if (p.status === "VERIFIED") r.verified_at = new Date().toISOString();
        }
        saveStore(s); return { success: true };
      }
      case "updateSettings": {
        const p: any = payload;
        s.settings = { ...s.settings, ...p };
        delete s.settings.password;
        saveStore(s); return { success: true };
      }
      case "addGalleryItem": {
        const p: any = payload;
        const id = `GAL-${Date.now()}`;
        s.gallery = [{ id, created_at: new Date().toISOString(), caption: p.caption, location: p.location, image_url: resolveAndStoreImage(p.imageUrl) }, ...(s.gallery || [])];
        saveStore(s); return { success: true };
      }
      case "deleteGalleryItem": {
        const p: any = payload;
        s.gallery = (s.gallery || []).filter((g: any) => g.id !== p.id);
        saveStore(s); return { success: true };
      }
      case "submitFeedback": {
        const p: any = payload;
        const id = `FB-${Date.now()}`;
        const clientIp = await getClientIp();
        const item: FeedbackItem = { id, created_at: new Date().toISOString(), author_name: p.authorName || "Anonymous", role: p.role, kind: p.kind, message: p.message, contact: p.contact, status: "PENDING", client_ip: clientIp };
        s.feedback = [item, ...(s.feedback || [])];
        saveStore(s);
        try {
          const ids = JSON.parse(localStorage.getItem("mdt_my_feedback_ids") || "[]");
          ids.push(id);
          localStorage.setItem("mdt_my_feedback_ids", JSON.stringify(ids));
        } catch {}
        return { success: true, item };
      }
      case "replyToFeedback": {
        const p: any = payload;
        const f = (s.feedback || []).find((x: any) => x.id === p.id);
        if (f) { f.reply = p.reply; f.replied_at = new Date().toISOString(); }
        saveStore(s); return { success: true };
      }
      case "updateFeedbackStatus": {
        const p: any = payload;
        const f = (s.feedback || []).find((x: any) => x.id === p.id);
        if (f) f.status = p.status;
        saveStore(s); return { success: true };
      }
      case "createEventUpdate": {
        const p: any = payload;
        const id = `EU-${Date.now()}`;
        s.eventUpdates = [{ id, event_id: p.eventId, created_at: new Date().toISOString(), title: p.title, message: p.message, author: p.author }, ...(s.eventUpdates || [])];
        saveStore(s); return { success: true };
      }
      case "deleteEvent": {
        const p: any = payload;
        s.events = s.events.filter((x: EventItem) => x.id !== p.id);
        saveStore(s); return { success: true };
      }
      case "deleteEventUpdate": {
        const p: any = payload;
        s.eventUpdates = (s.eventUpdates || []).filter((u: any) => u.id !== p.id);
        saveStore(s); return { success: true };
      }
      case "createEventAccessCode": {
        const p: any = payload;
        const id = `EAC-${Date.now()}`;
        s.eventAccessCodes = [{ id, eventId: p.eventId, event_id: p.eventId, code: p.code, label: p.label, active: true, createdAt: new Date().toISOString(), created_at: new Date().toISOString() }, ...(s.eventAccessCodes || [])];
        saveStore(s); return { success: true };
      }
      case "deleteEventAccessCode": {
        const p: any = payload;
        s.eventAccessCodes = (s.eventAccessCodes || []).filter((c: any) => c.id !== p.id);
        saveStore(s); return { success: true };
      }
      default:
        return null;
    }
  }
  try {
    const isBootstrap = action === "getBootstrapData";
    const isAdminBootstrap = action === "getAdminBootstrap";
    const isMyFeedback = action === "getMyFeedback";
    const isSubmitFeedback = action === "submitFeedback";
    const isReplyFeedback = action === "replyToFeedback";
    let url = APPS_URL;
    let opts: RequestInit;
    if (isBootstrap || isAdminBootstrap) {
      url = APPS_URL + "?action=" + (isAdminBootstrap ? "getAdminBootstrap" : "bootstrap");
      opts = { method: "GET" };
    } else if (isMyFeedback) {
      const code = (payload as { code?: string })?.code || "";
      url = APPS_URL + "?action=getMyFeedback&code=" + encodeURIComponent(String(code));
      opts = { method: "GET" };
    } else if (isSubmitFeedback) {
      const p = payload as { authorName?: string; contact?: string; role?: string; kind?: string; message?: string; clientIp?: string; reference_code?: string };
      const params = new URLSearchParams({ action: "submitFeedback" });
      if (p.authorName) params.append("authorName", p.authorName);
      if (p.contact) params.append("contact", p.contact);
      if (p.role) params.append("role", p.role);
      if (p.kind) params.append("kind", p.kind);
      if (p.message) params.append("message", p.message);
      if (p.clientIp) params.append("clientIp", p.clientIp);
      if (p.reference_code) params.append("reference_code", p.reference_code);
      url = APPS_URL + "?action=submitFeedback&" + params.toString();
      opts = { method: "GET" };
    } else if (isReplyFeedback) {
      const p = payload as { id: string; reply: string };
      const params = new URLSearchParams({ action: "replyToFeedback", id: p.id, reply: p.reply });
      url = APPS_URL + "?" + params.toString();
      opts = { method: "GET" };
    } else if (action === "registerEvent") {
      const p = payload as Record<string, unknown>;
      const params = new URLSearchParams({ action: "registerEvent" });
      Object.entries(p).forEach(([k, v]) => params.append(k, String(v)));
      url = APPS_URL + "?" + params.toString();
      opts = { method: "GET" };
    } else {
      const body: Record<string, unknown> = { action, ...((payload as object) || {}) };
      const PUBLIC_ACTIONS = ["getBootstrapData", "getMyFeedback", "registerEvent", "submitFeedback", "replyToFeedback"];
      if (PUBLIC_ACTIONS.indexOf(action) === -1 && !body.password) {
        try { body.password = sessionStorage.getItem("mdt_admin_pw") || ""; } catch {}
      }
      opts = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    let res: Response;
    try {
      res = await fetch(url, { ...opts, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
    if (res.type === "opaque") return { ok: true };
    if (!res.ok) throw new Error(`Apps Script "${action}" failed with HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`Apps Script call "${action}" failed; using local fallback.`, err);
    return null;
  }
}

function normalizeBootstrap(data: any) {
  const fallback = { settings: defaultSettings, events: fallbackEvents, posts: fallbackPosts, registrations: [] as RegistrationItem[], gallery: fallbackGallery, feedback: fallbackFeedback, eventUpdates: [] as any[], eventAccessCodes: [] as any[] };
  const desc = (arr: any[]) => [...arr].reverse(); // newest (appended last) first
  return !data || typeof data !== "object" ? fallback : {
    settings: { ...defaultSettings, ...((data.settings as object) || {}) },
    events: Array.isArray(data.events) ? desc(data.events.filter((e: any) => e && e.id)) : fallback.events,
    posts: Array.isArray(data.posts) ? desc(data.posts) : fallback.posts,
    registrations: Array.isArray(data.registrations) ? data.registrations : fallback.registrations,
    gallery: Array.isArray(data.gallery) ? desc(data.gallery) : fallback.gallery,
    feedback: Array.isArray(data.feedback) ? desc(data.feedback) : fallback.feedback,
    eventUpdates: Array.isArray(data.eventUpdates) ? desc(data.eventUpdates) : fallback.eventUpdates,
    eventAccessCodes: Array.isArray(data.eventAccessCodes) ? data.eventAccessCodes : fallback.eventAccessCodes,
  };
}

export async function getBootstrapData() {
  const fresh = Date.now() - bootstrapCacheAt < BOOTSTRAP_TTL_MS;
  if (bootstrapCache && fresh) return bootstrapCache;
  if (bootstrapInflight) return bootstrapInflight;
  bootstrapInflight = (async () => {
    const result = normalizeBootstrap(await call("getBootstrapData"));
    bootstrapCache = result;
    bootstrapCacheAt = Date.now();
    return result;
  })();
  try {
    return await bootstrapInflight;
  } finally {
    bootstrapInflight = null;
  }
}

// Admin-only full bootstrap (includes private feedback). Requires the admin password.
export async function getAdminBootstrap() {
  const fresh = Date.now() - adminBootstrapCacheAt < BOOTSTRAP_TTL_MS;
  if (adminBootstrapCache && fresh) return adminBootstrapCache;
  if (adminBootstrapInflight) return adminBootstrapInflight;
  adminBootstrapInflight = (async () => {
    const result = normalizeBootstrap(await call("getAdminBootstrap"));
    adminBootstrapCache = result;
    adminBootstrapCacheAt = Date.now();
    return result;
  })();
  try {
    return await adminBootstrapInflight;
  } finally {
    adminBootstrapInflight = null;
  }
}

// A visitor's own feedback threads, addressed by the reference code(s) shown at submit time.
export async function getMyFeedback(code: string | string[]): Promise<FeedbackItem[]> {
  const res: any = await call("getMyFeedback", { code });
  if (!res?.ok) return [];
  return Array.isArray(res.feedback) ? res.feedback : [];
}

export async function registerEvent(payload: unknown) { return call("registerEvent", payload) ?? { success: true }; }
export async function uploadImage(file: File) {
  if (!APPS_URL) {
    const dataUrl = await fileToBase64(file);
    return { url: dataUrl };
  }
  let password = "";
  try { password = sessionStorage.getItem("mdt_admin_pw") || ""; } catch {}
  return call("uploadImage", { file: await fileToBase64(file), name: file.name, type: file.type, password });
}
export async function verifyRegistration(id: string, status: string, password?: string) { return call("verifyRegistration", { id, status, password }) ?? { success: true }; }
export async function createEvent(payload: unknown) { return call("createEvent", payload) ?? { success: true }; }
export async function updateEvent(payload: unknown) { return call("updateEvent", payload) ?? { success: true }; }
export async function toggleEventStatus(id: string, status: string, password?: string) { return call("toggleEventStatus", { id, status, password }) ?? { success: true }; }
export async function createPost(payload: unknown) { return call("createPost", payload) ?? { success: true }; }
export async function updateSettings(payload: Partial<DynamicSettings> & { password?: string }) { return call("updateSettings", payload) ?? { success: true }; }
export function resetPreviewData() { localStorage.removeItem(STORE_KEY); }
export async function addGalleryItem(payload: unknown) { return call("addGalleryItem", payload) ?? { success: true }; }
export async function deleteGalleryItem(id: string) { return call("deleteGalleryItem", { id }) ?? { success: true }; }
export async function submitFeedback(payload: unknown) {
  const p: Record<string, unknown> = { ...((payload as object) || {}) };
  if (!p.reference_code) {
    p.reference_code = "MDT-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  }
  const res = await call("submitFeedback", p);
  if (res && res.id) {
    try {
      const ids = JSON.parse(localStorage.getItem("mdt_my_feedback_ids") || "[]");
      if (ids.indexOf(res.id) === -1) ids.push(res.id);
      localStorage.setItem("mdt_my_feedback_ids", JSON.stringify(ids));
      if (res.reference_code) {
        const codes = JSON.parse(localStorage.getItem("mdt_feedback_codes") || "[]");
        if (codes.indexOf(res.reference_code) === -1) codes.push(res.reference_code);
        localStorage.setItem("mdt_feedback_codes", JSON.stringify(codes));
      }
    } catch {}
  }
  return res ?? { ok: true, id: p.id || "client", reference_code: p.reference_code };
}
export async function updateFeedbackStatus(id: string, status: string) { return call("updateFeedbackStatus", { id, status }); }
export async function replyToFeedback(id: string, reply: string) { return call("replyToFeedback", { id, reply }); }
export async function createEventUpdate(payload: unknown) { return call("createEventUpdate", payload); }
export async function deleteEvent(id: string) { return call("deleteEvent", { id }); }
export async function deleteEventUpdate(id: string) { return call("deleteEventUpdate", { id }); }
export async function createEventAccessCode(payload: unknown) { return call("createEventAccessCode", payload); }
export async function deleteEventAccessCode(id: string) { return call("deleteEventAccessCode", { id }) ?? { success: true }; }
export async function deletePost(id: string) { return call("deletePost", { id }) ?? { success: true }; }

function compressImageToDataUrl(file: File, maxWidth = 1000, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxWidth / img.width);
      const w = img.width * scale;
      const h = img.height * scale;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve(URL.createObjectURL(file)); return; }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL(file.type, quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Failed to load image")); };
    img.src = url;
  });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec} seconds ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? "s" : ""} ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? "s" : ""} ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

async function fileToBase64(file: File): Promise<string> {
  return compressImageToDataUrl(file);
}