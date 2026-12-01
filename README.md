# Country CV Maker (Cloudflare Pages + Supabase + GitHub)

A static web app that installs on phones (PWA). Supabase handles accounts and saved CVs.

```
public/                 <- everything Cloudflare publishes
  index.html style.css app.js
  config.js             <- YOUR Supabase URL and anon key go here
  manifest.webmanifest sw.js browserconfig.xml favicon.ico _headers
  icons/ svg/ png/ maskable/ jpg/ android/ ios/ windows/
supabase/schema.sql    <- run once in Supabase
tools/make-icons.js    <- optional icon generator
```

## 1. Supabase (accounts + database)
1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. Authentication > Providers > Email: keep Email on. Turn "Confirm email" on (recommended) and set minimum password length to 8.
4. Authentication > URL Configuration:
   - Site URL: your Cloudflare address, e.g. `https://country-cv-maker.pages.dev`
   - Redirect URLs: add `https://country-cv-maker.pages.dev/**` and `http://localhost:3000/**`
5. Project Settings > API: copy **Project URL** and the **anon public** key into `public/config.js`.
   Never use the `service_role` key anywhere in this project.
6. Production email: Supabase's built-in email sender allows only a few emails per hour. Under Authentication > SMTP Settings connect a real sender (Resend, Brevo, SendGrid, Gmail SMTP) so confirmation and reset emails always arrive.

## 2. GitHub
```
git init
git add .
git commit -m "Country CV Maker"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/country-cv-maker.git
git push -u origin main
```

## 3. Cloudflare Pages
Workers & Pages > Create > Pages > Connect to Git > pick the repo, then:
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `public`
Deploy. Every `git push` redeploys. Add your own domain under Custom domains.

## 4. Install on your phone
- Android (Chrome): open the site, tap **Install app** (or menu > Install app).
- iPhone (Safari): Share button > **Add to Home Screen**.
It opens full screen with the app icon. The app screen loads offline, but CVs need internet because they live in Supabase.

## Test on your computer
```
python3 -m http.server -d public 3000      # then open http://localhost:3000
```

## What Supabase does here
- Sign up, log in, log out, forgot password, change email, change password, log out all devices, delete account.
- Row Level Security: each user can read and change only their own CVs and profile; signed-out visitors get nothing.
- Limits: 50 CVs per user, 700 KB per CV.

## Icons
All sizes are already in `public/icons`. To change the design, edit the SVG in `tools/make-icons.js` and run it (needs Playwright).

## Not included yet
- Non-Latin scripts in the PDF (Bangla, Arabic, Chinese need an embedded font).
