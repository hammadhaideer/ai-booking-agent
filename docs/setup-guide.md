# Setup Guide — From Zero to Live Agent

Time: ~30 minutes. Only **one** credential to set up (the free Gemini key).

## What you need (all free)
- An **n8n** instance — [n8n Cloud](https://n8n.io) free trial, or self-hosted via Docker.
- A free **Google Gemini** API key from [Google AI Studio](https://aistudio.google.com/apikey).

## Step 1 — Import the workflow
n8n → **Workflows → Import from File →** select `workflow/n8n-booking-agent.json`. Six nodes appear.

## Step 2 — Add the Gemini key
1. In [Google AI Studio](https://aistudio.google.com/apikey), click **Create API key** and copy it.
2. In n8n, open the **Google Gemini Model** node → **Create new credential** → paste the key → **Save.**

That's the only key you need. The model is set to `models/gemini-3-flash-preview`.

## Step 3 — Create the two Data Tables
In n8n's **Data Tables** section, create:
- **Leads** — columns: `name`, `contact`, `interest`, `notes`
- **Bookings** — columns: `name`, `contact`, `service`, `preferred_date`, `preferred_time`

Then open the **Save Lead** and **Save Booking** nodes and point each at the matching table (the JSON ships with `REPLACE_WITH_..._TABLE_ID` placeholders — just pick your table from the dropdown).

## Step 4 — Test it
Open the **Chat** panel (bottom of the editor) and run the scripts in `test-conversations.md`. Watch rows land in your **Leads** and **Bookings** tables in real time. That "the AI filled my database by itself" moment is the demo.

## Step 5 — Go live & embed
Flip the workflow **Active** (top-right) to get the public chat URL. To embed on a website:
```html
<link href="https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css" rel="stylesheet" />
<script type="module">
  import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';
  createChat({ webhookUrl: 'YOUR_CHAT_WEBHOOK_URL' });
</script>
```

### Troubleshooting
- **Agent errors with "credential with no ID":** open the Gemini node and re-select your credential from the dropdown.
- **A Save tool does nothing:** confirm the node points at the right Data Table and the column names match exactly.
