// ============================================================
// WHERE REGISTRATIONS GO
// Paste your Google Apps Script Web app URL below (see README.md).
// It ends in /exec, e.g. "https://script.google.com/macros/s/AKfy.../exec"
// Every registration becomes a row in your Google Sheet.
// ============================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjN8lEUIv9mowHzekxWT6cqUibISkqtgQWwabcPIkw-XY1cimqkGlrLfDAREWXzU-mhw/exec";

// ---------- Content ----------
const img = (name) => `images/industries/${name}.jpg`;

const INDUSTRIES = [
  ["Healthcare and Medicine", img("healthcare")],
  ["Education and Research", img("education")],
  ["Sports, Fitness and Nutrition", img("sports")],
  ["Artificial Intelligence & Machine Learning", img("ai")],
  ["Law and Politics", img("law")],
  ["Media, Communications and Journalism", img("media")],
  ["Hospitality, Tourism and Retail", img("hospitality")],
  ["Cuisine and Culinary Arts", img("cuisine")],
  ["Business, Finance and Entrepreneurship", img("business")],
  ["Creative Arts, Design and Fashion", img("creative")],
  ["Science and Environmental Studies", img("science")],
  ["Engineering and Technology", img("engineering")],
  ["Aviation and Aerospace", img("aviation")],
  ["Government and Public Services", img("government")],
];

// Lunch is 12:00–1:00 PM, so there is no slot then.
const TIME_SLOTS = [
  "8:30 AM – 9:30 AM", "9:30 AM – 10:30 AM", "10:30 AM – 11:30 AM",
  "11:30 AM – 12:00 PM", "1:00 PM – 1:30 PM", "1:30 PM – 1:50 PM",
];


const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// ---------- Render ----------
document.getElementById("industry-grid").innerHTML = INDUSTRIES.map(
  ([name, src]) => `<li class="reveal"><div class="industry-img"><img src="${src}" alt="" loading="lazy" width="640" height="480" /></div><h3>${esc(name)}</h3></li>`
).join("");

document.getElementById("slots").innerHTML = TIME_SLOTS.map(
  (s) => `<label class="slot"><input type="checkbox" name="timeSlots" value="${s}" /><span>${s}</span></label>`
).join("");

// ---------- Animations ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Stagger siblings that reveal together (grids, paragraph runs)
document.querySelectorAll(".industry-grid, .expect-grid, .prose, .facts-grid, .steps, .timeline, .faq-list").forEach((group) => {
  [...group.querySelectorAll(":scope > .reveal")].forEach((el, i) => el.style.setProperty("--delay", `${(i % 4) * 90}ms`));
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

// Hero entrance once the image is ready
const heroImg = document.querySelector(".hero-img");
const startHero = () => document.body.classList.add("loaded");
heroImg.complete ? startHero() : (heroImg.addEventListener("load", startHero), heroImg.addEventListener("error", startHero));
setTimeout(startHero, 1500);

// Header shadow, scroll progress bar, gentle parallax
const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");
const parallaxEls = [...document.querySelectorAll(".parallax")];
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 10);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!reduceMotion) {
    heroImg.style.transform = `translateY(${Math.min(y, 800) * 0.25}px)`;
    parallaxEls.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.06;
      el.style.transform = `translateY(${offset}px) scale(1.12)`;
    });
  }
  ticking = false;
}
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();

// Active nav link for the section in view
const navLinks = [...document.querySelectorAll(".site-nav a:not(.btn)")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("current", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
["top", "mission", "careers", "schedule", "faq"].forEach((id) => sectionObserver.observe(document.getElementById(id)));

// ---------- Mobile menu ----------
const toggle = document.querySelector(".menu-toggle");
const nav = document.getElementById("site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); }
});

// ---------- Multi-step form ----------
const form = document.getElementById("reg-form");
const steps = [...form.querySelectorAll(".step")];
const stepperItems = [...document.querySelectorAll(".stepper li")];
const errorEl = form.querySelector(".form-error");
const btnBack = form.querySelector("[data-back]");
const btnNext = form.querySelector("[data-next]");
const btnSubmit = form.querySelector("[data-submit]");
const industrySelect = document.getElementById("industry-select");
const otherWrap = document.getElementById("industry-other");
let current = 1;

industrySelect.insertAdjacentHTML("beforeend",
  INDUSTRIES.map(([n]) => `<option>${esc(n)}</option>`).join("") + `<option value="Other">Other</option>`);
industrySelect.addEventListener("change", () => {
  const isOther = industrySelect.value === "Other";
  otherWrap.hidden = !isOther;
  otherWrap.querySelector("input").required = isOther;
});

form.addEventListener("change", (e) => { e.target.removeAttribute("aria-invalid"); errorEl.textContent = ""; });

// ---------- Photo: resized in the browser so uploads stay small ----------
const MAX_PHOTO_PX = 800;
const photoInput = document.getElementById("photo-input");
const photoDrop = document.getElementById("photo-drop");
let photoData = ""; // JPEG data URL

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  photoData = "";
  photoDrop.classList.remove("has-photo", "invalid");
  if (!file) return;
  const status = document.getElementById("photo-status");
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { status.textContent = "Please choose a JPG or PNG image"; photoDrop.classList.add("invalid"); return; }
  if (file.size > 20 * 1024 * 1024) { status.textContent = "That image is over 20 MB. Please choose a smaller one"; photoDrop.classList.add("invalid"); return; }
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_PHOTO_PX / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); // PNG transparency -> white
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    photoData = c.toDataURL("image/jpeg", 0.85);
    document.getElementById("photo-preview").innerHTML = `<img src="${photoData}" alt="" />`;
    status.textContent = "Photo added. Click to change";
    photoDrop.classList.add("has-photo");
    errorEl.textContent = "";
  } catch {
    status.textContent = "That image couldn't be read. Please choose a JPG or PNG";
    photoDrop.classList.add("invalid");
  }
});

function showStep(n) {
  const dir = n > current ? "forward" : "back";
  current = n;
  steps.forEach((s) => {
    const on = Number(s.dataset.step) === n;
    s.hidden = !on;
    if (on && !reduceMotion) { s.classList.remove("enter-forward", "enter-back"); void s.offsetWidth; s.classList.add(`enter-${dir}`); }
  });
  stepperItems.forEach((li, i) => {
    li.classList.toggle("active", i + 1 === n);
    li.classList.toggle("done", i + 1 < n);
    li.toggleAttribute("aria-current", i + 1 === n);
  });
  btnBack.hidden = n === 1;
  btnNext.hidden = n === steps.length;
  btnSubmit.hidden = n !== steps.length;
  errorEl.textContent = "";
  if (n === steps.length) renderReview();
  document.querySelector(".form-panel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

const fieldLabel = (input) => input.closest("label").childNodes[0].textContent.trim();
const fail = (msg) => {
  errorEl.textContent = msg;
  if (!reduceMotion) { errorEl.classList.remove("shake"); void errorEl.offsetWidth; errorEl.classList.add("shake"); }
  return false;
};

function validate(n) {
  if (n === 1) {
    for (const input of steps[0].querySelectorAll("input, select")) {
      if (!input.checkValidity()) {
        input.setAttribute("aria-invalid", "true");
        input.focus();
        return fail(input.validity.valueMissing ? `Enter your ${fieldLabel(input).toLowerCase()}.`
          : input.type === "email" ? "Enter a valid email address, like email@company.com."
          : input.type === "url" ? "Enter a full LinkedIn link starting with https://"
          : `Check your ${fieldLabel(input).toLowerCase()}.`);
      }
    }
    if (!photoData) { photoDrop.classList.add("invalid"); photoInput.focus(); return fail("Upload a photo of yourself."); }
  }
  if (n === 2) {
    if (!form.welcomingCeremony.value) return fail("Choose Yes or No for the welcoming ceremony.");
    if (!form.querySelectorAll('input[name="timeSlots"]:checked').length) return fail("Select at least one available time slot.");
  }
  if (n === 3 && !form.consent.checked) return fail("Tick the box to agree to how your details and photo will be used.");
  errorEl.textContent = "";
  return true;
}

function collect() {
  const d = {};
  for (const [k, v] of new FormData(form)) d[k] = d[k] ? `${d[k]}, ${v}` : v;
  if (d.industry === "Other") d.industry = d.industryOther;
  delete d.industryOther;
  d.photo = photoData.split(",")[1] || "";
  return d;
}

function renderReview() {
  const d = collect();
  const rows = [
    ["Name", `${d.firstName} ${d.lastName}`], ["Professional email", d.email], ["Mobile number", d.phone],
    ["Industry / field", d.industry], ["Job title", d.jobTitle], ["Company / organization", d.organization],
    ["LinkedIn", d.linkedin], ["Welcoming ceremony", d.welcomingCeremony], ["Available time slots", d.timeSlots],
  ].filter(([, v]) => v);
  document.getElementById("review").innerHTML =
    `<dt>Photo</dt><dd><img class="review-photo" src="${photoData}" alt="Your photo" /></dd>` +
    rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
}

btnNext.addEventListener("click", () => validate(current) && showStep(current + 1));
btnBack.addEventListener("click", () => showStep(current - 1));
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT" && current < steps.length) { e.preventDefault(); btnNext.click(); }
});

// Sends to Google; retries up to 3 times if Google is busy (e.g. many people registering at once)
async function sendRegistration(d) {
  for (let attempt = 1; ; attempt++) {
    try {
      // text/plain avoids a CORS preflight, which Google Apps Script doesn't support
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(d),
      });
      const out = await res.json();
      if (out.ok) return;
      throw new Error(out.error);
    } catch (err) {
      if (attempt >= 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (current !== steps.length || !validate(3)) return;
  if (!GOOGLE_SCRIPT_URL) return fail("Registration isn't connected yet. The site owner needs to add the Google Script link in script.js.");

  const d = collect();

  btnSubmit.disabled = btnBack.disabled = true;
  btnSubmit.classList.add("loading");
  try {
    await sendRegistration(d);
    form.hidden = true;
    document.querySelector(".stepper").hidden = true;
    document.getElementById("success-name").textContent = d.firstName;
    const success = document.getElementById("success");
    success.hidden = false;
    success.focus();
  } catch {
    fail("Your registration couldn't be sent. Check your connection and select Complete Registration again.");
    btnSubmit.disabled = btnBack.disabled = false;
    btnSubmit.classList.remove("loading");
  }
});

// ---------- Add to calendar (.ics) ----------
document.getElementById("add-calendar").addEventListener("click", () => {
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AIS Dubai//Career Day 2027//EN",
    "BEGIN:VEVENT", "UID:ais-career-day-2027@aisdubai", "DTSTAMP:20261123T000000Z",
    "DTSTART:20270422T033000Z", // 7:30 AM Dubai (UTC+4)
    "DTEND:20270422T095000Z",   // 1:50 PM Dubai
    "SUMMARY:AIS Career Day 2027", "LOCATION:American International School Dubai",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "AIS-Career-Day-2027.ics";
  a.click();
  URL.revokeObjectURL(a.href);
});
