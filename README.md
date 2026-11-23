# AIS Career Day 2027

A plain HTML/CSS/JS website with no build step, ready for Vercel.

```
index.html                     page content
styles.css                     design and animations
script.js                      industries, registration form, add-to-calendar
images/                        all photos and the logo
setup/google-apps-script.gs    collects registrations into a Google Sheet (not deployed)
```

Preview: double-click `index.html`.

---

## 1. Connect the registration form to ONE Google Sheet (≈10 minutes)

All registrations go into a single Google Sheet — each one is added as a new row. That sheet is your complete list.

1. Go to https://sheets.new and name it, e.g. **Career Day 2027 Registrations**.
   Use the account that should own the list — ideally a **school Google Workspace account** (see "2,000 registrations" below).
2. In the sheet: **Extensions → Apps Script**. Delete what's there, paste everything from `setup/google-apps-script.gs`, click **Save**.
3. In the function menu at the top choose **setup** → **Run**, and allow the permissions.
   (If you see "Google hasn't verified this app": **Advanced → Go to … (unsafe)** — it's your own script.)
   This creates the **Registrations** tab and the hourly job that sends any queued emails.
4. **Deploy → New deployment** → gear icon → **Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy** and copy the **Web app URL** (ends in `/exec`).
5. Paste it into `script.js`, line 7:
   `const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfy.../exec";`
6. Test: register yourself on the site → a row appears and the confirmation email arrives. Delete the test row afterwards.

**Sharing the sheet**
Click **Share** in the sheet:
- **Recommended:** add the organizing team by email as Editors, or set General access to your school's domain only.
- **"Anyone with the link"** works too (set it to **Viewer**), but then anyone who gets the link can see every registrant's phone number and email. Only do this if you're comfortable with that.

**Get notified of new registrations:** in the sheet, **Tools → Notification settings → Edit notifications → "Any changes are made"**. This doesn't use any email quota.

**2,000 registrations — what happens at scale**
- Every registration is always saved, however many arrive.
- Google limits script emails per day: **100** for a regular Gmail account, **1,500** for a Google Workspace (school) account. Above that, confirmation emails are marked **Queued** in the sheet and sent automatically within hours of the limit resetting. The "Confirmation email" column shows Sent / Queued for every row.
- With a school account, even a rush of 2,000 in one day is fully emailed by the next day. With a personal Gmail it would take about 20 days, so use a school account.
- If many people press submit in the same second, the website quietly retries up to 3 times.
- Same email registering twice: both rows are kept, the second is marked "Possible duplicate".
- If you change the script later: **Deploy → Manage deployments → Edit → Version: New version → Deploy** (otherwise the site keeps using the old code).

## 2. Deploy on Vercel

**Option A — GitHub (recommended)**
1. Create a GitHub repository and upload these files.
2. On https://vercel.com: **Add New → Project** → import the repository.
3. Framework Preset: **Other** → **Deploy**.

Every push to GitHub redeploys automatically. To use your own domain: Project → Settings → Domains.

**Option B — Vercel CLI**
```
npm i -g vercel
cd ais-career-day
vercel --prod
```

## Editing

- Text: `index.html`.
- Industries, time slots, class lists: the lists at the top of `script.js`.
- Colours: variables at the top of `styles.css`.

## Images

All images are in the `images/` folder — nothing depends on Wix.

Link previews (WhatsApp, LinkedIn, etc.) need the full address of the preview image: once you have your Vercel link, change `content="images/hero.jpg"` in the `og:image` line of `index.html` to e.g. `content="https://your-site.vercel.app/images/hero.jpg"`.
