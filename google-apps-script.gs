/**
 * AIS Career Day 2027 — registration collector
 * ------------------------------------------------------------
 * Paste this whole file into Extensions → Apps Script of the ONE
 * Google Sheet that holds all registrations, then follow README.md.
 *
 * - Every registration is added as a new row in the "Registrations" tab.
 * - Each registrant's photo is saved in a Google Drive folder, linked in the sheet.
 * - Each registrant gets a confirmation email.
 * - The counselor picks 4 classes from the dropdowns in that row and ticks
 *   "Send classes email" → the professional is emailed their classes.
 * - Google limits how many emails a script can send per day. Over the limit,
 *   emails are marked "Queued" and sent automatically (checked hourly).
 */

const SHEET_NAME = "Registrations";
const PHOTO_FOLDER_NAME = "AIS Career Day 2027 – Registrant photos";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

// [column header, key]. Keys starting with "_" are filled by the script or the counselor.
const COLUMNS = [
  ["Submitted at", "_timestamp"],
  ["First name", "firstName"],
  ["Last name", "lastName"],
  ["Professional email", "email"],
  ["Mobile number", "phone"],
  ["Industry / professional field", "industry"],
  ["Job title", "jobTitle"],
  ["Company / organization", "organization"],
  ["LinkedIn", "linkedin"],
  ["Photo", "_photo"],
  ["Welcoming ceremony (7:30–8:30)", "welcomingCeremony"],
  ["Available time slots", "timeSlots"],
  ["Consent", "consent"],
  ["Confirmation email", "_emailStatus"],
  ["Note", "_note"],
  // ---- filled in by the counselor ----
  ["Kindergarten class", "_kg"],
  ["Elementary class", "_elem"],
  ["Middle school class", "_ms"],
  ["High school class", "_hs"],
  ["Note to professional (optional)", "_classNote"],
  ["Send classes email", "_sendClasses"],
  ["Classes email", "_classesStatus"],
];
const col = (key) => COLUMNS.findIndex(([, k]) => k === key) + 1;

// Class lists for the counselor's dropdowns
const letters = (s) => s.split("");
const gb = (g, b) => [...Array.from({ length: g }, (_, i) => `G${i + 1}`), ...Array.from({ length: b }, (_, i) => `B${i + 1}`)];
const expand = (grades) => grades.flatMap(([prefix, secs]) => secs.map((s) => prefix + s));
const CLASS_LISTS = {
  _kg: expand([["KG1 - ", letters("AB")], ["KG2 - ", letters("ABCDEF")]]),
  _elem: expand([["Grade 1 - ", letters("ABCDEF")], ["Grade 2 - ", letters("ABCDEF")], ["Grade 3 - ", letters("ABCDE")], ["Grade 4 - ", letters("ABCDE")], ["Grade 5 - ", letters("ABCDEF")]]),
  _ms: expand([["Grade 6 ", gb(3, 3)], ["Grade 7 ", gb(4, 3)], ["Grade 8 ", gb(4, 4)]]),
  _hs: expand([["Grade 9 ", gb(4, 5)], ["Grade 10 ", gb(5, 6)], ["Grade 11 ", gb(5, 7)], ["Grade 12 ", gb(6, 5)]]),
};
const CLASS_LABELS = { _kg: "Kindergarten", _elem: "Elementary", _ms: "Middle school", _hs: "High school" };

// ---------- Website posts here ----------
function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: "Bad request" });
  }
  if (d.hp_x7) return reply({ ok: true }); // spam bot filled the hidden field
  if (!d.firstName || !d.lastName || !d.email) return reply({ ok: false, error: "Missing required fields" });
  if (!d.photo) return reply({ ok: false, error: "Missing photo" });

  // Save the photo first (slow), outside the lock
  try {
    const bytes = Utilities.base64Decode(d.photo);
    if (bytes.length > MAX_PHOTO_BYTES) return reply({ ok: false, error: "Photo too large" });
    const name = `${clean_(d.lastName)}, ${clean_(d.firstName)} – ${clean_(d.email)}.jpg`;
    const file = getPhotoFolder_().createFile(Utilities.newBlob(bytes, "image/jpeg", name));
    d._photo = file.getUrl();
  } catch (err) {
    return reply({ ok: false, error: "Photo could not be saved" });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return reply({ ok: false, error: "Busy, please try again" });
  let row;
  try {
    const sheet = getSheet_();
    const email = String(d.email).toLowerCase().trim();
    const found = sheet.getLastRow() > 1 &&
      sheet.getRange(2, col("email"), sheet.getLastRow() - 1, 1)
        .createTextFinder(email).matchEntireCell(true).matchCase(false).findNext();
    d._note = found ? "Possible duplicate (same email)" : "";
    d._timestamp = new Date();
    d._emailStatus = "Queued";
    d._sendClasses = false;
    sheet.appendRow(COLUMNS.map(([, key]) => (key === "_photo" ? `=HYPERLINK("${d._photo}","View photo")` : clean_(d[key]))));
    row = sheet.getLastRow();
    formatRow_(sheet, row);
    SpreadsheetApp.flush();
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }

  // Email outside the lock so other registrations aren't kept waiting.
  try {
    if (MailApp.getRemainingDailyQuota() > 0) {
      sendConfirmation_(d);
      getSheet_().getRange(row, col("_emailStatus")).setValue("Sent");
    }
  } catch (err) {
    // stays "Queued"; the hourly job will retry
  }
  return reply({ ok: true });
}

// Dropdowns for the 4 class columns + a tickbox, on a new row
function formatRow_(sheet, row) {
  Object.keys(CLASS_LISTS).forEach((key) => {
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(CLASS_LISTS[key], true).setAllowInvalid(false).build();
    sheet.getRange(row, col(key)).setDataValidation(rule);
  });
  sheet.getRange(row, col("_sendClasses")).insertCheckboxes();
}

// ---------- Counselor ticks "Send classes email" (installable trigger) ----------
function onSheetEdit(e) {
  const range = e.range;
  const sheet = range.getSheet();
  if (sheet.getName() !== SHEET_NAME) return;
  const c = col("_sendClasses");
  if (range.getColumn() > c || range.getLastColumn() < c) return;
  for (let r = Math.max(2, range.getRow()); r <= range.getLastRow(); r++) {
    if (sheet.getRange(r, c).getValue() === true) processClassEmail_(sheet, r, false);
  }
}

// Sends one row's class email, or marks it Queued / Missing classes.
function processClassEmail_(sheet, r, fromQueue) {
  const d = rowData_(sheet, r);
  const statusCell = sheet.getRange(r, col("_classesStatus"));
  const missing = Object.keys(CLASS_LABELS).filter((k) => !d[k]).map((k) => CLASS_LABELS[k]);
  if (missing.length) {
    statusCell.setValue("Not sent: choose " + missing.join(", "));
    sheet.getRange(r, col("_sendClasses")).setValue(false);
    return;
  }
  if (MailApp.getRemainingDailyQuota() < 1) {
    if (!fromQueue) statusCell.setValue("Queued");
    return;
  }
  try {
    sendClasses_(d);
    statusCell.setValue("Sent " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM, HH:mm"));
    sheet.getRange(r, col("_sendClasses")).setValue(false); // untick, so ticking again re-sends
  } catch (err) {
    statusCell.setValue("Failed: " + String(err).slice(0, 80));
  }
}

// ---------- Hourly job: send anything that was queued ----------
function sendQueuedEmails() {
  const sheet = getSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return;
  const values = sheet.getRange(2, 1, last - 1, COLUMNS.length).getValues();
  for (let i = 0; i < values.length; i++) {
    if (MailApp.getRemainingDailyQuota() < 1) return; // try again next hour
    const r = i + 2;
    if (values[i][col("_emailStatus") - 1] === "Queued") {
      try {
        sendConfirmation_(rowData_(sheet, r));
        sheet.getRange(r, col("_emailStatus")).setValue("Sent");
      } catch (err) {
        sheet.getRange(r, col("_emailStatus")).setValue("Failed: " + String(err).slice(0, 80));
      }
    }
    if (values[i][col("_classesStatus") - 1] === "Queued") processClassEmail_(sheet, r, true);
  }
}

// ---------- Emails ----------
function sendConfirmation_(d) {
  const lines = [
    `Dear ${d.firstName},`,
    "",
    "Thank you for registering for AIS Dubai Career Day 2027.",
    "",
    "Date: April 22, 2027",
    "Location: American International School Dubai",
    "",
    "Your registration:",
    `• Industry / professional field: ${d.industry}`,
    `• Welcoming ceremony (7:30–8:30): ${d.welcomingCeremony}`,
    `• Available time slots: ${d.timeSlots}`,
    "",
    "Your selections indicate your availability and do not represent confirmed session assignments. The school team will email your class assignments once they are confirmed.",
    "",
    "American International School Dubai",
  ];
  MailApp.sendEmail({ to: d.email, subject: "AIS Career Day 2027: registration received", body: lines.join("\n"), name: "AIS Career Day 2027" });
}

function sendClasses_(d) {
  const lines = [
    `Dear ${d.firstName},`,
    "",
    "Your classroom visits for AIS Dubai Career Day 2027 have been confirmed.",
    "",
    "Date: April 22, 2027",
    "Location: American International School Dubai",
    "",
    "Your classes:",
    ...Object.keys(CLASS_LABELS).map((k) => `• ${CLASS_LABELS[k]}: ${d[k]}`),
  ];
  if (d._classNote) lines.push("", d._classNote);
  lines.push("", "We look forward to welcoming you.", "", "American International School Dubai");
  MailApp.sendEmail({ to: d.email, subject: "AIS Career Day 2027: your class assignments", body: lines.join("\n"), name: "AIS Career Day 2027" });
}

// ---------- Helpers ----------
function rowData_(sheet, r) {
  const v = sheet.getRange(r, 1, 1, COLUMNS.length).getDisplayValues()[0];
  const d = {};
  COLUMNS.forEach(([, key], c) => (d[key] = String(v[c]).replace(/^'/, "")));
  return d;
}

function getSheet_() {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function getPhotoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("PHOTO_FOLDER_ID");
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* deleted: make a new one */ }
  }
  const folder = DriveApp.createFolder(PHOTO_FOLDER_NAME);
  props.setProperty("PHOTO_FOLDER_ID", folder.getId());
  return folder;
}

// Stop text like "+971…" or "=…" being read as a formula, and cap length.
function clean_(v) {
  if (v instanceof Date || typeof v === "boolean") return v;
  const s = String(v == null ? "" : v).slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Run ONCE from the editor (and again after updating this code) ----------
// Writes the header row, creates the photo folder, grants permissions and
// starts the hourly email job and the "Send classes email" tickbox trigger.
function setup() {
  const sheet = getSheet_();
  const header = sheet.getRange(1, 1, 1, COLUMNS.length);
  header.setValues([COLUMNS.map(([h]) => h)]).setFontWeight("bold").setBackground("#0e2a5a").setFontColor("#ffffff");
  // counselor columns in gold so they stand out
  sheet.getRange(1, col("_kg"), 1, COLUMNS.length - col("_kg") + 1).setBackground("#c9a227").setFontColor("#091c3d");
  sheet.setFrozenRows(1);
  getPhotoFolder_();

  const triggers = ScriptApp.getProjectTriggers().map((t) => t.getHandlerFunction());
  if (!triggers.includes("sendQueuedEmails")) ScriptApp.newTrigger("sendQueuedEmails").timeBased().everyHours(1).create();
  if (!triggers.includes("onSheetEdit")) ScriptApp.newTrigger("onSheetEdit").forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  Logger.log("Ready. Photos folder: " + getPhotoFolder_().getUrl() + " | Emails you can still send today: " + MailApp.getRemainingDailyQuota());
}
