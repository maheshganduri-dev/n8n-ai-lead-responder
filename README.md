# n8n AI Lead Responder

**Problem:** Leads from a website form wait hours for a reply and go cold.
**Result:** Every new lead gets a friendly, personalised email, is logged in Google Sheets, and the owner is alerted on Telegram. In a test from a public web form, all three were done in about 20 seconds.

Built for real estate agents in the US, UK and Australia. Easy to adapt to any business with an enquiry form.

> Demo video: _coming soon_

![How it works: website form, n8n webhook, Gemini, Gmail, Google Sheets, Telegram](docs/architecture.svg)

## What it does

1. A visitor sends the enquiry form.
2. Gemini writes a short, warm reply that uses their first name, answers what they asked and suggests one next step. It is told never to invent prices, addresses or availability.
3. Gmail sends the reply.
4. Google Sheets logs the lead and the reply.
5. Telegram alerts the owner.

**When something fails:** if Gemini is down, the lead gets a standard friendly reply. If the email or the sheet fails, the owner's alert says so, so they can follow up themselves.

![The enquiry form](docs/form.jpg)

## Stack and cost

| Piece | Tool | Cost |
|---|---|---|
| Automation | n8n (self-hosted in Docker) | Free |
| AI reply | Google Gemini API | Free tier |
| Email | Gmail | Free |
| Lead log | Google Sheets | Free |
| Owner alert | Telegram bot | Free |

Running it on your own computer costs nothing within the free limits. To run it around the clock you need a computer or server that stays on.

## Set it up

You need Docker Desktop, a Google account and Telegram. Node.js 18 or newer is only needed for `form/serve.mjs`.

### 1. Keys

Copy `.env.example` to `.env`, then fill in:

- `GEMINI_API_KEY`: create one at https://aistudio.google.com/apikey
- `TELEGRAM_BOT_TOKEN`: message [@BotFather](https://t.me/BotFather) on Telegram and send `/newbot`
- `TELEGRAM_CHAT_ID`: send your new bot a message, open `https://api.telegram.org/bot<token>/getUpdates` and copy `chat.id`
- `GOOGLE_SHEET_ID`: create a Google Sheet and copy the long ID from its address. Keep the tab name `Sheet1` and put these headers in row 1:

  `Timestamp | Name | Email | Phone | Property interest | Message | AI reply | Status`

`BUSINESS_NAME` and `BUSINESS_CONTACT_LINK` (a booking link) are optional and are used in the reply.

### 2. Start n8n

```
docker compose up -d
```

Open http://localhost:5678, create your owner account, and import `workflow/workflow.json`.

### 3. Connect Google

1. In the [Google Cloud console](https://console.cloud.google.com), create a project and enable the Gmail, Google Sheets and Google Drive APIs.
2. Set up the OAuth consent screen as External and add your Gmail address as a test user.
3. Create an OAuth client of type Web application, with this redirect URI: `http://localhost:5678/rest/oauth2-credential/callback`
4. In n8n, open the Gmail step, create a credential with that client ID and secret, and sign in with Google. Do the same in the Google Sheets step.

While the consent screen is in Testing mode, Google sign-ins expire after about 7 days and you have to sign in again. Publish the consent screen before real use.

### 4. Try it

Publish the workflow, open `form/index.html` in your browser and send an enquiry with your own email address.

## Put it online

Don't expose n8n itself. `form/serve.mjs` serves the form and passes on only the lead webhook, so the n8n editor stays private:

```
node form/serve.mjs
cloudflared tunnel --url http://localhost:8080
```

The second command prints a temporary public address. Before real use, add a CAPTCHA and rate limiting: anyone who can reach the form can make your Gmail account send an email.

## Files

```
workflow/      n8n workflow
form/          enquiry form and the small server for going public
sample-data/   example lead for testing
docs/          pictures
```

## Want this set up for your business?

Get in touch through [my GitHub profile](https://github.com/maheshganduri-dev).

## Licence

MIT
