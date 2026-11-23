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

const TIME_SLOTS = [
  "8:30 AM – 9:30 AM", "9:30 AM – 10:30 AM", "10:30 AM – 11:30 AM",
  "11:30 AM – 12:30 PM", "12:30 PM – 1:30 PM", "1:30 PM – 1:50 PM",
];

const letters = (str) => str.split("");
const gb = (girls, boys) => [
  ...Array.from({ length: girls }, (_, i) => `G${i + 1}`),
  ...Array.from({ length: boys }, (_, i) => `B${i + 1}`),
];

// Two groups, as on Wix; each level inside needs exactly one class.
const GROUPS = [
  { name: "kgElementary", legend: "Kindergarten + Elementary — Choose 2 classes (1 Kindergarten, 1 Elementary)", levels: [
    { key: "kindergarten", name: "Kindergarten", grades: [["KG1", "KG1 - ", letters("AB")], ["KG2", "KG2 - ", letters("ABCDEF")]] },
    { key: "elementary", name: "Elementary (Grades 1–5)", grades: [
      ["Grade 1", "Grade 1 - ", letters("ABCDEF")], ["Grade 2", "Grade 2 - ", letters("ABCDEF")],
      ["Grade 3", "Grade 3 - ", letters("ABCDE")], ["Grade 4", "Grade 4 - ", letters("ABCDE")],
      ["Grade 5", "Grade 5 - ", letters("ABCDEF")],
    ]},
  ]},
  { name: "middleHigh", legend: "Middle + High School — Choose 2 classes (1 Middle School, 1 High School)", levels: [
    { key: "middleSchool", name: "Middle School (Grades 6–8)", grades: [
      ["Grade 6", "Grade 6 ", gb(3, 3)], ["Grade 7", "Grade 7 ", gb(4, 3)], ["Grade 8", "Grade 8 ", gb(4, 4)],
    ]},
    { key: "highSchool", name: "High School (Grades 9–12)", grades: [
      ["Grade 9", "Grade 9 ", gb(4, 5)], ["Grade 10", "Grade 10 ", gb(5, 6)],
      ["Grade 11", "Grade 11 ", gb(5, 7)], ["Grade 12", "Grade 12 ", gb(6, 5)],
    ]},
  ]},
];
const LEVELS = GROUPS.flatMap((g) => g.levels);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

// ---------- Render ----------
document.getElementById("industry-grid").innerHTML = INDUSTRIES.map(
  ([name, src]) => `<li class="reveal"><div class="industry-img"><img src="${src}" alt="" loading="lazy" width="640" height="480" /></div><h3>${esc(name)}</h3></li>`
).join("");

document.getElementById("slots").innerHTML = TIME_SLOTS.map(
  (s) => `<label class="slot"><input type="checkbox" name="timeSlots" value="${s}" /><span>${s}</span></label>`
).join("");

document.getElementById("class-levels").innerHTML = GROUPS.map((g) => `
  <fieldset class="class-group">
    <legend>${g.legend} <span class="req">*</span></legend>
    ${g.levels.map((lvl) => `
      <div class="level" data-level="${lvl.key}">
        <p class="level-name">${lvl.name}</p>
        ${lvl.grades.map(([gName, prefix, sections]) => `
          <div class="grade-row">
            <span class="grade-name">${gName}</span>
            <div class="grade-classes">
              ${sections.map((s) => `<label class="class-chip"><input type="radio" name="${lvl.key}" value="${prefix}${s}" aria-label="${gName} ${s}" /><span>${s}</span></label>`).join("")}
            </div>
          </div>`).join("")}
      </div>`).join("")}
  </fieldset>`).join("");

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
["top", "mission", "schedule", "careers", "faq"].forEach((id) => sectionObserver.observe(document.getElementById(id)));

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

form.addEventListener("change", (e) => {
  const level = e.target.closest(".level");
  if (level) level.classList.add("picked");
  e.target.removeAttribute("aria-invalid");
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
  }
  if (n === 2) {
    if (!form.welcomingCeremony.value) return fail("Choose Yes or No for the welcoming ceremony.");
    if (!form.querySelectorAll('input[name="timeSlots"]:checked').length) return fail("Select at least one available time slot.");
  }
  if (n === 4 && !form.consent.checked) return fail("Tick the box to agree to how your details will be used.");
  if (n === 3) {
    const missing = LEVELS.filter((l) => !form[l.key].value).map((l) => l.name.split(" (")[0]);
    if (missing.length) return fail(`Choose 1 class for: ${missing.join(", ")}.`);
  }
  errorEl.textContent = "";
  return true;
}

function collect() {
  const d = {};
  for (const [k, v] of new FormData(form)) d[k] = d[k] ? `${d[k]}, ${v}` : v;
  if (d.industry === "Other") d.industry = d.industryOther;
  delete d.industryOther;
  return d;
}

function renderReview() {
  const d = collect();
  const rows = [
    ["Name", `${d.firstName} ${d.lastName}`], ["Professional email", d.email], ["Mobile number", d.phone],
    ["Industry / field", d.industry], ["Job title", d.jobTitle], ["Company / organization", d.organization],
    ["LinkedIn", d.linkedin], ["Welcoming ceremony", d.welcomingCeremony], ["Available time slots", d.timeSlots],
    ["Classes", LEVELS.map((l) => d[l.key]).join(", ")],
  ].filter(([, v]) => v);
  document.getElementById("review").innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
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
  if (current !== steps.length || !validate(4)) return;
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
