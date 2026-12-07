/**
 * My Daughter's Talk — Google Apps Script backend.
 * Sheets-backed store. Deploy as a Web App (Execute as: Me, Access: Anyone).
 * The /exec URL stays the same when you update an existing deployment.
 */

const ADMIN_PASSWORD = "DOREEN@2026";
const MEDIA_FOLDER_ID = "1FAKebJ3gcXttJ6JRLzflEOv8-QzT6F5r"; // Drive folder for uploaded flyers/banners

const SHEETS = {
  Settings: ["key", "value"],
  Events: ["id", "title", "date", "time", "location", "fee_type", "amount", "description", "image_url", "banner_url", "status", "prep_checklist"],
  Posts: ["id", "published_at", "category", "title", "excerpt", "content", "image_url"],
  Registrations: ["id", "submitted_at", "event_id", "event_title", "payer_name", "payer_phone", "attendee_name", "contact_whatsapp", "mpesa_code", "status", "verified_at"],
  Gallery: ["id", "created_at", "caption", "location", "image_url"],
  Feedback: ["id", "created_at", "author_name", "role", "kind", "message", "contact", "status", "reply", "replied_at", "reference_code", "client_ip"],
  EventUpdates: ["id", "event_id", "created_at", "title", "message", "author"],
  EventAccessCodes: ["id", "event_id", "code", "label", "active"]
};

// Actions callable without a password (public + read).
const PUBLIC_ACTIONS = ["getBootstrapData", "getMyFeedback", "registerEvent", "submitFeedback"];

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function genId(prefix) {
  return prefix + "-" + Utilities.getUuid().slice(0, 8);
}

function ensureSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("No bound spreadsheet. Create a Google Sheet, then Extensions > Apps Script.");
  const headers = SHEETS[name];
  if (!headers || !headers.length) throw new Error("Unknown sheet definition: " + name);
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers.length) sh.appendRow(headers);
  }
  return sh;
}

/** Run this once from the editor to create all sheets. */
function setupSheets() {
  Object.keys(SHEETS).forEach((name) => ensureSheet(name));
  return "Sheets ready: " + Object.keys(SHEETS).join(", ");
}

function readRows(name) {
  const sh = ensureSheet(name);
  const values = sh.getDataRange().getValues();
  const expected = SHEETS[name];
  const first = values[0] || [];
  const headerOk = first.length === expected.length && expected.every((h, i) => String(first[i]) === h);
  const headers = headerOk ? values.shift() : expected;
  return values
    .filter((r) => r.join("") !== "")
    .map((r) => {
      const o = {};
      headers.forEach((h, i) => { o[h] = r[i]; });
      return o;
    });
}

function writeRows(name, rows) {
  const sh = ensureSheet(name);
  const headers = SHEETS[name];
  sh.clearContents();
  sh.appendRow(headers);
  rows.forEach((r) => sh.appendRow(headers.map((h) => (r[h] !== undefined && r[h] !== null ? r[h] : ""))));
}

function appendRow(name, obj) {
  const sh = ensureSheet(name);
  sh.appendRow(SHEETS[name].map((h) => (obj[h] !== undefined && obj[h] !== null ? obj[h] : "")));
}

function readSettings() {
  const out = {};
  readRows("Settings").forEach((r) => { if (r.key) out[r.key] = r.value; });
  return out;
}

function writeSettings(obj) {
  writeRows("Settings", Object.keys(obj).map((k) => ({ key: k, value: obj[k] })));
}

function bootstrap() {
  return {
    settings: readSettings(),
    events: readRows("Events"),
    posts: readRows("Posts"),
    registrations: readRows("Registrations"),
    gallery: readRows("Gallery"),
    feedback: readRows("Feedback"),
    eventUpdates: readRows("EventUpdates"),
    eventAccessCodes: readRows("EventAccessCodes")
  };
}

// Public feedback view: strips private fields (contact, client_ip, reference_code)
// and only ever exposes items explicitly approved for public display.
function publicFeedbackItem(f) {
  return {
    id: f.id,
    created_at: f.created_at,
    author_name: f.author_name,
    role: f.role,
    kind: f.kind,
    message: f.message,
    status: f.status,
    reply: f.reply,
    replied_at: f.replied_at
  };
}

// Public bootstrap: same as bootstrap() but feedback is limited to PUBLISHED items
// with private fields removed. Safe to call without a password.
function publicBootstrap() {
  const b = bootstrap();
  b.feedback = (b.feedback || [])
    .filter(function (f) { return f.status === "PUBLISHED"; })
    .map(publicFeedbackItem);
  return b;
}

// A visitor's own threads, addressed by their reference code(s) (e.g. MDT-XXXX).
// Returns message/reply/status but never contact or client_ip. Covers both PUBLISHED
// and PENDING items so the visitor can see their full history.
function getMyFeedback(p) {
  p = p || {};
  const code = p.code;
  if (!code) return { ok: false, error: "Reference code required" };
  const codes = Array.isArray(code) ? code : [code];
  const rows = readRows("Feedback").filter(function (f) { return codes.indexOf(f.reference_code) !== -1; });
  return { ok: true, feedback: rows.map(publicFeedbackItem) };
}

function doGet(e) {
  if (!e || !e.parameter) return json({ ok: true, hint: "Call with ?action=bootstrap" });
  if (e.parameter.action === "bootstrap") return json(publicBootstrap());
  if (e.parameter.action === "getAdminBootstrap") return json(bootstrap());
  if (e.parameter.action === "getMyFeedback") return json(getMyFeedback({ code: e.parameter.code }));
  if (e.parameter.action === "submitFeedback") return json(submitFeedback({ authorName: e.parameter.authorName || "Anonymous", contact: e.parameter.contact || "", role: e.parameter.role || "Parent / Guardian", kind: e.parameter.kind || "REVIEW", message: e.parameter.message || "", clientIp: e.parameter.clientIp || "" }));
  if (e.parameter.action === "replyToFeedback") return json(replyToFeedback({ id: e.parameter.id, reply: e.parameter.reply }));
  return json({ ok: true });
}

function doPost(e) {
  if (!e || !e.postData || !e.postData.contents) return json({ ok: false, error: "No POST body" });
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: "Invalid JSON" });
  }
  const action = payload.action;
  try {
    if (PUBLIC_ACTIONS.indexOf(action) !== -1) {
      if (action === "getBootstrapData") return json(publicBootstrap());
      if (action === "getMyFeedback") return json(getMyFeedback(payload));
      if (action === "registerEvent") return json(registerEvent(payload));
      if (action === "submitFeedback") return json(submitFeedback(payload));
    }
    if (payload.password !== ADMIN_PASSWORD) return json({ ok: false, error: "Unauthorized" });

    switch (action) {
      case "getAdminBootstrap": return json(bootstrap());
      case "updateSettings": return json(updateSettings(payload));
      case "createEvent": return json(createEvent(payload));
      case "updateEvent": return json(updateEvent(payload));
      case "toggleEventStatus": return json(toggleEventStatus(payload));
      case "deleteEvent": return json(deleteEvent(payload));
      case "createPost": return json(createPost(payload));
      case "verifyRegistration": return json(verifyRegistration(payload));
      case "addGalleryItem": return json(addGalleryItem(payload));
      case "deleteGalleryItem": return json(deleteGalleryItem(payload));
      case "updateFeedbackStatus": return json(updateFeedbackStatus(payload));
      case "replyToFeedback": return json(replyToFeedback(payload));
      case "createEventUpdate": return json(createEventUpdate(payload));
      case "deleteEventUpdate": return json(deleteEventUpdate(payload));
      case "createEventAccessCode": return json(createEventAccessCode(payload));
      case "deleteEventAccessCode": return json(deleteEventAccessCode(payload));
      case "deletePost": return json(deletePost(payload));
      case "uploadImage": return json(uploadImage(payload));
      default: return json({ ok: false, error: "Unknown action" });
    }
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function registerEvent(p) {
  const id = genId("REG");
  appendRow("Registrations", {
    id,
    submitted_at: new Date().toISOString(),
    event_id: p.eventId || "",
    event_title: p.eventTitle || "",
    payer_name: p.payerName || "",
    payer_phone: p.payerPhone || "",
    attendee_name: p.attendeeName || "",
    contact_whatsapp: p.contactWhatsapp || "",
    mpesa_code: p.feeType === "PAID" ? String(p.mpesaCode || "").trim().toUpperCase() : "FREE_RSVP",
    status: "PENDING",
    verified_at: ""
  });
  return { ok: true, id };
}

function updateSettings(p) {
  const s = readSettings();
  Object.keys(p).forEach((k) => { if (k !== "password" && k !== "action") s[k] = p[k]; });
  writeSettings(s);
  return { ok: true };
}

function createEvent(p) {
  const id = genId("EVT");
  appendRow("Events", {
    id,
    title: p.title || "",
    date: p.date || "",
    time: p.time || "",
    location: p.location || "",
    fee_type: p.feeType || "FREE",
    amount: p.amount || "0",
    description: p.description || "",
    image_url: p.imageUrl || "",
    banner_url: p.bannerUrl || p.banner_url || "",
    status: "OPEN",
    prep_checklist: p.prepChecklist || ""
  });
  return { ok: true, id };
}

function updateEvent(p) {
  const rows = readRows("Events");
  const r = rows.filter((x) => x.id === p.id)[0];
  if (r) {
    if (typeof p.prepChecklist === "string") r.prep_checklist = p.prepChecklist;
    if (typeof p.title === "string") r.title = p.title;
    if (typeof p.description === "string") r.description = p.description;
    if (typeof p.location === "string") r.location = p.location;
    writeRows("Events", rows);
  }
  return { ok: true };
}

function toggleEventStatus(p) {
  const rows = readRows("Events");
  const r = rows.filter((x) => x.id === p.id)[0];
  if (r) { r.status = p.status; writeRows("Events", rows); }
  return { ok: true };
}

function deleteEvent(p) {
  writeRows("Events", readRows("Events").filter((x) => x.id !== p.id));
  return { ok: true };
}

function createPost(p) {
  const id = genId("PST");
  appendRow("Posts", {
    id,
    published_at: new Date().toISOString().slice(0, 10),
    category: p.category || "JOURNAL",
    title: p.title || "",
    excerpt: p.excerpt || "",
    content: p.content || "",
    image_url: p.imageUrl || p.image_url || ""
  });
  return { ok: true, id };
}

function verifyRegistration(p) {
  const rows = readRows("Registrations");
  const r = rows.filter((x) => x.id === p.id)[0];
  if (r) {
    r.status = p.status;
    if (p.status === "VERIFIED") r.verified_at = new Date().toISOString();
    writeRows("Registrations", rows);
  }
  return { ok: true };
}

function addGalleryItem(p) {
  const id = genId("GAL");
  appendRow("Gallery", {
    id,
    created_at: new Date().toISOString(),
    caption: p.caption || "",
    location: p.location || "",
    image_url: p.imageUrl || ""
  });
  return { ok: true, id };
}

function deleteGalleryItem(p) {
  writeRows("Gallery", readRows("Gallery").filter((x) => x.id !== p.id));
  return { ok: true };
}

function submitFeedback(p) {
  const id = genId("FB");
  const providedCode = p.reference_code || "MDT-" + id.slice(-4).toUpperCase();
  appendRow("Feedback", {
    id,
    created_at: new Date().toISOString(),
    author_name: p.authorName || "Anonymous",
    role: p.role || "",
    kind: p.kind || "REVIEW",
    message: p.message || "",
    contact: p.contact || "",
    status: "PENDING",
    reply: "",
    replied_at: "",
    reference_code: providedCode,
    client_ip: p.clientIp || ""
  });
  return { ok: true, id, reference_code: providedCode };
}

function updateFeedbackStatus(p) {
  const rows = readRows("Feedback");
  const r = rows.filter((x) => x.id === p.id)[0];
  if (r) { r.status = p.status; writeRows("Feedback", rows); }
  return { ok: true };
}

function replyToFeedback(p) {
  const rows = readRows("Feedback");
  const r = rows.filter((x) => x.id === p.id)[0];
  if (r) { r.reply = p.reply || ""; r.replied_at = new Date().toISOString(); writeRows("Feedback", rows); }
  return { ok: true };
}

function createEventUpdate(p) {
  const id = genId("EU");
  appendRow("EventUpdates", {
    id,
    event_id: p.eventId || "",
    created_at: new Date().toISOString(),
    title: p.title || "",
    message: p.message || "",
    author: p.author || ""
  });
  return { ok: true, id };
}

function deleteEventUpdate(p) {
  writeRows("EventUpdates", readRows("EventUpdates").filter((x) => x.id !== p.id));
  return { ok: true };
}

function createEventAccessCode(p) {
  const id = genId("EAC");
  appendRow("EventAccessCodes", {
    id,
    event_id: p.eventId || "",
    code: p.code || "",
    label: p.label || "",
    active: true
  });
  return { ok: true, id };
}

function deleteEventAccessCode(p) {
  writeRows("EventAccessCodes", readRows("EventAccessCodes").filter((c) => c.id !== p.id));
  return { ok: true };
}

function deletePost(p) {
  const rows = readRows("Posts");
  writeRows("Posts", rows.filter((x) => x.id === p.id));
  return { ok: true };
}

function getMediaFolder() {
  let id = String(MEDIA_FOLDER_ID || "");
  const m = id.match(/[-\w]{25,}/); // extract ID if a full URL was pasted
  if (m) id = m[0];
  if (id && id !== "YOUR_DRIVE_FOLDER_ID") {
    return DriveApp.getFolderById(id);
  }
  const name = "My Daughter's Talk Media";
  const it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}

/** Run once to grant Drive write permission (creates then deletes a temp file). */
function authorizeDrive() {
  const f = getMediaFolder().createFile("auth-check.txt", "ok", MimeType.PLAIN_TEXT);
  f.setTrashed(true);
  return "Drive write authorized";
}

function uploadImage(p) {
  p = p || {};
  const parts = String(p.file || "").split(",");
  if (parts.length < 2) return { ok: false, error: "Invalid image data" };
  const bytes = Utilities.base64Decode(parts[1]);
  const blob = Utilities.newBlob(bytes, p.type || "image/png", p.name || "image");
  const file = getMediaFolder().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  // Direct lh3 CDN URL. The /thumbnail endpoint 302-redirects to lh3 and Chrome's
  // ORB blocks that cross-origin redirect inside , so images never render.
  const url = "https://lh3.googleusercontent.com/d/" + file.getId() + "=w2000";
  return { ok: true, url };
}
