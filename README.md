# ColdTalking

A lightweight cold-email sending app: React (Vite) frontend, Node.js/Express
backend, PostgreSQL storage, Nodemailer over SMTP for sending.

No queues, no Redis, no Docker, no heavy component libraries — just a
dashboard page, an Express API, and a Postgres database.

## Project structure

```
client/    React (Vite) frontend
server/    Express backend
server/db/ PostgreSQL schema + connection pool
server/services/emailService.js   Nodemailer sending logic
```

## 1. Set up PostgreSQL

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

## 2. Set up the server

```bash
cd server
cp .env.example .env
npm install
```

Edit `.env` and fill in:

- `DATABASE_URL` — your Postgres connection string
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — your SMTP provider credentials
- `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` — the sender identity
- `SMTP_SECURE` — `true` if your SMTP provider requires TLS on connect (usually port 465), otherwise `false`
- `SEND_DELAY_MS` — milliseconds to wait between each outgoing email (default `1000`)

SMTP credentials live only in this `.env` file. They are never sent to the
frontend or stored in the database.

Start the server:

```bash
npm run dev
```

It runs on `http://localhost:4000` by default.

## 3. Set up the client

```bash
cd client
npm install
npm run dev
```

It runs on `http://localhost:5173` and proxies `/api` requests to the
server (see `vite.config.js`).

Open `http://localhost:5173` in your browser. It opens on a landing page —
click **Launch Dashboard** (or go to `/app` directly) to reach the sending
tool described below.

## How sending works

1. You write a subject/body template with placeholders (`{{first_name}}`,
   `{{last_name}}`, `{{company}}`, `{{email}}`) and paste a recipient list.
2. The client parses and validates the pasted list client-side, showing
   valid/invalid/duplicate counts before you send.
3. On "Send Emails" (after confirming in the modal), the server creates a
   campaign row and a row per recipient, then sends emails **one at a time**
   in the background, waiting `SEND_DELAY_MS` between each. If one recipient
   fails, the error is recorded and sending continues with the next one.
4. The client polls the campaign and recipient status every ~1.5s to show
   live progress (sent/failed counts and the email currently being
   processed).
5. Every outgoing email gets a plain unsubscribe footer appended
   automatically.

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
