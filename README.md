# ColdTalking

Want to start cold emailing without paying for a SaaS tool or wiring up a
pile of infrastructure? Clone this, point it at your own SMTP account, and
you have a working cold-email sender in a few minutes: a template with
placeholders, a pasted recipient list, one-at-a-time sending with a real
delay between emails, and a saved history of every campaign.

React (Vite) frontend, Node.js/Express backend, PostgreSQL storage,
Nodemailer for sending. No queues, no Redis, no Docker, no heavy component
libraries, no per-send fees — just your own SMTP account and this app.

## Project structure

```
client/    React (Vite) frontend
server/    Express backend
server/db/ PostgreSQL schema + connection pool
server/services/emailService.js   Nodemailer sending logic
```

## 1. Clone it

```bash
git clone <this-repo-url> coldtalking
cd coldtalking
```

## 2. Get SMTP credentials

The app sends through **your own** email account over SMTP — nothing is
routed through a third-party sending service. You need a host, port,
username, and password for that account.

### Gmail (the fastest way to get started)

Gmail won't accept your normal account password for SMTP — you need an
**App Password**, which only works if 2-Step Verification is on.

1. Turn on 2-Step Verification: [myaccount.google.com/security](https://myaccount.google.com/security) → **2-Step Verification** → follow the prompts.
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (you may be asked to sign in again).
3. Under **App name**, type something like `ColdTalking` and click **Create**.
4. Google shows a 16-character password. Copy it — you won't see it again.
5. Use these values in `server/.env` (next section):

   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your.email@gmail.com
   SMTP_PASS=the16charapppassword
   SMTP_FROM_EMAIL=your.email@gmail.com
   SMTP_FROM_NAME=Your Name
   SMTP_SECURE=false
   ```

Gmail caps regular accounts at ~500 sends/day (~2000/day on Google
Workspace) — plan your recipient list and `SEND_DELAY_MS` around that.

### Any other provider

Outlook/Microsoft 365, Zoho, SendGrid, Mailgun, Amazon SES, or your own mail
server all work the same way — no code changes needed, just fill in the
host/port/username/password from that provider's SMTP settings page into
`server/.env`. `SMTP_SECURE=true` if the port is 465, otherwise `false`
(587 or 25).

## 3. Set up PostgreSQL

Create a database:

```bash
createdb coldtalking
```

Load the schema:

```bash
psql -d coldtalking -f server/db/schema.sql
```

(Adjust the connection details as needed if you're not using local trust
auth — see `DATABASE_URL` below.)

## 4. Configure and start the server

```bash
cd server
cp .env.example .env
npm install
```

Edit `.env` and fill in:

- `DATABASE_URL` — your Postgres connection string
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — from step 2
- `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` — the sender identity recipients see
- `SMTP_SECURE` — `true` for port 465, otherwise `false`
- `SEND_DELAY_MS` — milliseconds to wait between each outgoing email (default `1000`)

SMTP credentials live only in this `.env` file. They are never sent to the
frontend or stored in the database.

```bash
npm run dev
```

It runs on `http://localhost:4000` by default.

## 5. Start the client

```bash
cd client
npm install
npm run dev
```

It runs on `http://localhost:5173` and proxies `/api` requests to the
server (see `vite.config.js`).

Open `http://localhost:5173` — it opens on a landing page. Click **Launch
Dashboard** (or go straight to `/app`) to reach the sending tool.

## 6. Start cold emailing

1. **Write your template** — a subject and body with placeholders:
   `{{first_name}}`, `{{last_name}}`, `{{company}}`, `{{email}}`.
2. **Paste your recipients**, one per line, as `email`,
   `email,first_name,company`, or `email,first_name,last_name,company`.
   The page shows valid/invalid/duplicate counts before you send anything.
3. **Send yourself a test** first — enter your own address and click *Send
   Test Email* to see exactly what recipients will get.
4. **Send Emails** → confirm in the modal → watch live progress (sent,
   failed, and the email currently being processed) as it works through
   the list one at a time, `SEND_DELAY_MS` apart. If one recipient fails,
   the error is recorded and sending continues with the next one.
5. Every campaign — and every individual recipient's result — is saved and
   shows up in **Campaign History** below.

Every outgoing email also gets a plain unsubscribe footer appended
automatically.

## Deploying the frontend to Vercel

Only `client/` is deployable to Vercel as-is — it's a static Vite build.
`server/` is **not** a fit for Vercel's serverless functions: it sends
campaign emails one at a time from a background loop that keeps running
after the HTTP request returns (`server/routes/campaigns.js`), and
serverless functions get frozen shortly after they respond. Deploy the
backend somewhere that runs a persistent Node process instead — Render,
Railway, Fly.io, or your own server all work with the code unchanged.

To deploy just the frontend for now:

1. Push this repo to GitHub (or GitLab/Bitbucket).
2. In the Vercel dashboard, **Add New → Project**, import the repo.
3. Under **Root Directory**, select `client/` (this is a monorepo — Vercel
   needs to know the frontend lives in a subfolder).
4. Framework preset should auto-detect as **Vite**. Build command
   `npm run build`, output directory `dist` — Vercel fills these in
   automatically; you shouldn't need to change them.
5. Deploy. You'll get a free `*.vercel.app` URL serving the landing page and
   dashboard shell.

The dashboard won't be able to reach a backend yet — API calls will fail
until you deploy `server/` somewhere and set an environment variable on the
Vercel project:

- `VITE_API_URL` = the backend's origin, e.g. `https://your-backend.onrender.com`
  (no trailing slash, no `/api` — the client adds that itself, see `client/src/api.js`)

Redeploy after adding the variable (Vercel only reads `VITE_*` vars at build
time, not at runtime). Locally, leave `VITE_API_URL` unset — `npm run dev`
keeps using Vite's `/api` proxy to your local server, as before.

`client/vercel.json` adds a catch-all rewrite to `index.html` so client-side
routes (`/app`) work on direct load/refresh, not just via in-app navigation.

## API endpoints

- `POST /api/campaigns/send` — start a campaign `{ subject, body, recipients }`
- `POST /api/campaigns/test-email` — send a single test email `{ subject, body, testEmail }`
- `GET /api/campaigns` — list recent campaigns
- `GET /api/campaigns/:id` — campaign status/counts
- `GET /api/campaigns/:id/recipients` — per-recipient status for a campaign

## Notes

- This app does not attempt to bypass spam filters or provider sending
  limits — keep `SEND_DELAY_MS` reasonable and respect your SMTP provider's
  own rate limits and policies.
- Email validation is a basic format check, not full RFC 5322 validation or
  mailbox verification.
