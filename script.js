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

// ---------- Speakers spotlight ----------
// SAMPLE PROFILES — replace with your real speakers before launch.
// photo: put the real photos in images/speakers/ and use e.g. "images/speakers/sara.jpg"
// To hide the whole section, make this list empty: const SPEAKERS = [];
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?w=900&h=1100&fit=crop&crop=faces&q=80`;
const SPEAKERS = [
  { name: "Daniel Reyes", role: "Lead Technician, Cloud Security", years: 22, field: "Engineering and Technology", photo: unsplash("1507003211169-0a1dd7228f2d") },
  { name: "Sara Al Mansoori", role: "Corporate Lawyer", years: 9, field: "Law and Politics", photo: unsplash("1573496359142-b8d87734a5a2") },
  { name: "James Whitford", role: "Chief Financial Officer", years: 25, field: "Business, Finance and Entrepreneurship", photo: unsplash("1560250097-0b93528c311a") },
  { name: "Lina Haddad", role: "Senior Product Designer", years: 11, field: "Creative Arts, Design and Fashion", photo: unsplash("1580489944761-15a19d654956") },
  { name: "Alex Morgan", role: "Airline Operations Manager", years: 14, field: "Aviation and Aerospace", photo: unsplash("1519085360753-af0119f7cbe7") },
  { name: "Maya Fernandes", role: "Emergency Physician", years: 15, field: "Healthcare and Medicine", photo: unsplash("1494790108377-be9c29b29330") },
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
["top", "mission", "speakers", "careers", "schedule", "faq"].forEach((id) => sectionObserver.observe(document.getElementById(id)));

// ---------- Speakers spotlight (crossfade "morph" between people) ----------
(function spotlight() {
  const section = document.getElementById("speakers");
  if (!SPEAKERS.length) { section.remove(); document.querySelector('.site-nav a[href="#speakers"]')?.remove(); return; }
  const media = document.getElementById("spotlight-media");
  const text = document.getElementById("spotlight-text");
  const thumbs = document.getElementById("spotlight-thumbs");
  const count = document.getElementById("sp-count");
  const pauseBtn = document.getElementById("sp-pause");
  const DURATION = 6000;
  let i = 0, timer = null, paused = reduceMotion;
  const hold = { hover: false, offscreen: false, hiddenTab: false };

  media.innerHTML = SPEAKERS.map((p, n) =>
    `<img src="${esc(p.photo)}" alt="${esc(p.name)}" ${n ? 'loading="lazy"' : ""} class="${n ? "" : "active"}" />`).join("");
  thumbs.innerHTML = SPEAKERS.map((p, n) =>
    `<li><button type="button" aria-label="${esc(p.name)}"><img src="${esc(p.photo.replace("w=900&h=1100", "w=160&h=160"))}" alt="" loading="lazy" /><span class="bar"></span></button></li>`).join("");
  const imgs = [...media.children];
  const btns = [...thumbs.querySelectorAll("button")];

  function render(n) {
    const p = SPEAKERS[n];
    text.innerHTML = `
      <p class="sp-field">${esc(p.field)}</p>
      <h3 class="sp-name">${esc(p.name)}</h3>
      <p class="sp-role">${esc(p.role)}</p>
      <p class="sp-years"><strong>${esc(p.years)}</strong> years of experience</p>`;
    count.textContent = `${n + 1} / ${SPEAKERS.length}`;
    imgs.forEach((im, k) => im.classList.toggle("active", k === n));
    btns.forEach((b, k) => { b.classList.toggle("active", k === n); b.setAttribute("aria-current", k === n); });
  }
  function go(n) { i = (n + SPEAKERS.length) % SPEAKERS.length; render(i); restart(); }
  function restart() {
    clearTimeout(timer);
    section.style.setProperty("--sp-duration", `${DURATION}ms`);
    btns.forEach((b) => b.classList.remove("run")); void thumbs.offsetWidth;
    if (paused || Object.values(hold).some(Boolean)) return;
    btns[i].classList.add("run");
    timer = setTimeout(() => go(i + 1), DURATION);
  }
  function setPaused(v) {
    paused = v;
    pauseBtn.classList.toggle("is-paused", v);
    pauseBtn.setAttribute("aria-label", v ? "Play slideshow" : "Pause slideshow");
    restart();
  }

  document.getElementById("sp-prev").addEventListener("click", () => go(i - 1));
  document.getElementById("sp-next").addEventListener("click", () => go(i + 1));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  btns.forEach((b, k) => b.addEventListener("click", () => go(k)));
  const spot = section.querySelector(".spotlight");
  spot.addEventListener("mouseenter", () => { hold.hover = true; restart(); });
  spot.addEventListener("mouseleave", () => { hold.hover = false; restart(); });
  spot.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(i + 1);
    if (e.key === "ArrowLeft") go(i - 1);
  });
  // only run while on screen and the tab is visible
  new IntersectionObserver(([e]) => { hold.offscreen = !e.isIntersecting; restart(); }).observe(spot);
  document.addEventListener("visibilitychange", () => { hold.hiddenTab = document.hidden; restart(); });

  render(0);
  setPaused(paused);
})();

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
