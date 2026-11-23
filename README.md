AIS Career Day 2027

The registration website for AIS Dubai Career Day 2027, held at the American International School Dubai on April 22, 2027.

Professionals use the site to learn about the event and register to share their career journeys with students — choosing their available time slots and the four classes they would like to visit.

Live site: https://aiscareerfair.vercel.app

Features
Event information — mission, career fields, what to expect, the day's schedule and FAQs
Four-step registration form — details → availability → class selection → review, with validation at every step
Class selection by school level — exactly one class each from Kindergarten, Elementary, Middle School and High School
Google Sheets backend — every registration is saved as a row in one shared Google Sheet
Automatic confirmation emails — with a queue that keeps sending when Google's daily email limit is reached
Add to calendar — registrants can download the event straight into their calendar
Built for scale — tested for 2,000+ registrations, with automatic retries and duplicate detection
Spam protection — a hidden field that filters out bots
Responsive and accessible — works on phones, tablets and desktops, with keyboard support and reduced-motion support
Animated — page-load sequence, scroll reveals, progress bar and form transitions
Self-contained — no frameworks, no build step and no outside services apart from Google Fonts and Google Sheets
Tech stack
Part	Technology
Website	HTML, CSS, vanilla JavaScript
Hosting	Vercel (static)
Data storage	Google Sheets
Backend and emails	Google Apps Script
Fonts	Source Serif 4 and Public Sans (Google Fonts)
Project structure
ais-career-day/
├── index.html                    # Page content and layout
├── styles.css                    # Design, layout and animations
├── script.js                     # Form logic, class lists, animations, calendar file
├── images/
│   ├── hero.jpg, logo.png, share.jpg, register.jpg
│   └── industries/               # One photo per career field
├── setup/
│   └── google-apps-script.gs     # Paste into the Google Sheet (not deployed)
├── .vercelignore                 # Keeps setup files and this README off the live site
└── README.md
How registration works
Registrant fills in the form
        │
        ▼
Website sends the data to a Google Apps Script web app
        │
        ├──► New row in the "Registrations" tab of the Google Sheet
        │
        └──► Confirmation email to the registrant
                 (queued and sent hourly if the daily limit is reached)
Setup
1. Connect the Google Sheet
Create a Google Sheet, ideally under a dedicated event account.
Open Extensions → Apps Script, paste the contents of setup/google-apps-script.gs and save.
Select the setup function and click Run, then allow the permissions. This creates the Registrations tab and the hourly email job.
Go to Deploy → New deployment → Web app:
Execute as: Me
Who has access: Anyone
Copy the web app URL (it ends in /exec) and paste it into line 7 of script.js:
js
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";
Submit a test registration, check that the row and the email arrive, then delete the test row.

If you edit the Apps Script code later, go to Deploy → Manage deployments → Edit → New version. Otherwise the website keeps using the old code.

2. Deploy to Vercel
Push the project to a GitHub repository.
On vercel.com, choose Add New → Project and import the repository.
Leave Framework Preset as Other and click Deploy.

Every push to GitHub redeploys the site automatically.

After the first deploy, update the og:image line in index.html to use the full address so link previews work:

html
<meta property="og:image" content="https://your-site.vercel.app/images/hero.jpg" />
3. Preview locally

No installation is needed. Open index.html in a browser.

Customising
To change	Edit
Text and sections	index.html
Career fields, time slots, class lists	The lists at the top of script.js
Colours and fonts	The variables at the top of styles.css
Confirmation email wording	sendConfirmation_ in setup/google-apps-script.gs
Sheet columns	COLUMNS in setup/google-apps-script.gs
Capacity and limits
Registrations: every registration is saved, however many arrive.
Emails: Google allows 100 script emails per day on a regular Gmail account and 1,500 on Google Workspace. Above that limit, confirmations are marked Queued in the sheet and sent automatically once the limit resets.
Busy moments: if many people submit at once, the website retries up to 3 times.
Duplicates: a second registration with the same email is saved and marked Possible duplicate.
Privacy and data
Registration data is stored only in the event's Google Sheet. It is never stored on the website or on Vercel.
The sheet contains names, emails and phone numbers. Share it only with the organizing team.
Registrants must agree to their details being used to coordinate Career Day before they can submit.
After the event
Download the sheet (File → Download → Microsoft Excel) and hand it to the school team if needed.
In Apps Script: Deploy → Manage deployments → Archive, then delete the sendQueuedEmails trigger.
Delete the Google Sheet and empty the Drive bin.
Remove the script's access at myaccount.google.com/connections.
Delete the Vercel project or take the registration form offline.

Built for American International School Dubai · Career Day 2027
