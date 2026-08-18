# Setup Guide — Importing and Configuring the Demo

This gets the demo running against your own n8n instance and your own Gemini
credential. It does not deploy anything on your behalf, and it does not require
any paid service beyond your own n8n hosting.

## What you need

- An **n8n** instance — n8n Cloud, or self-hosted — with Data Table and
  LangChain nodes available.
- A **Google Gemini** API key from [Google AI Studio](https://aistudio.google.com/apikey).

## Step 1 — Import the workflow

n8n → **Workflows → Import from File →** select `workflow/n8n-booking-agent.json`.
Six nodes appear. The file contains no real credentials, table IDs, or personal
data — only `REPLACE_WITH_...` placeholders.

## Step 2 — Add your Gemini credential

1. In [Google AI Studio](https://aistudio.google.com/apikey), create an API key.
2. In n8n, open the **Google Gemini Model** node → **Create new credential** →
   paste the key → **Save**.

## Step 3 — Create the two Data Tables

In n8n's **Data Tables** section, create:

- **`Booking Requests`** — columns: `full_name`, `contact`, `service`,
  `postcode`, `property_details`, `preferred_date`, `preferred_time` (all seven
  customer-supplied and **essential**), `notes` (customer-supplied,
  **optional**), and `status` (**not** customer- or AI-supplied — the workflow
  writes the fixed literal `Awaiting review` on every row).
- **`Leads`** — columns: `name`, `contact`, `question`, `notes` (all
  customer-supplied), and `status` (fixed literal `Needs follow-up`, same as
  above).

Open the **Save Booking Request** and **Save Lead** nodes and point each at the
matching table (pick your table from the dropdown — this replaces the
`REPLACE_WITH_BOOKING_REQUESTS_TABLE_ID` / `REPLACE_WITH_LEADS_TABLE_ID`
placeholders). Leave the `status` column mapping as the fixed literal text
already in the JSON — do not change it to a `$fromAI(...)` expression, since
that would let the language model or the visitor set operational status.

## Step 4 — Test it

Open the **Chat** panel (bottom of the editor) and run the test cases in
[`docs/CLEANING_DEMO_QA.md`](CLEANING_DEMO_QA.md). Confirm rows appear in the
correct Data Table with the correct `status`, and confirm the assistant never
claims a booking is confirmed, that a date is available, or that a save
succeeded when it did not.

## Step 5 — Review before sharing or embedding

Before showing this to anyone outside your own testing:

- Confirm the knowledge base (`knowledge-base/hengivo-cleaning-demo-faq.md`, or
  the client's real replacement) is accurate and, for a real client, has their
  written approval.
- Confirm the system prompt's placeholders (`{{AGENT_NAME}}`, `{{BUSINESS_NAME}}`,
  `{{BUSINESS_LOCATION}}`, `{{BUSINESS_CONTACT}}`) are filled in correctly.
- Read `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md` in full before any real launch.

Flip the workflow **Active** (top-right) only once you're ready to get a public
chat URL. Embedding it on a website is your choice to make once you've completed
the checklist above — this guide intentionally does not walk through embedding
or going live, since that decision carries privacy and data-ownership
responsibilities documented in `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`.

### Troubleshooting

- **Agent errors with "credential with no ID":** open the Gemini node and
  re-select your credential from the dropdown.
- **A Save tool does nothing, or the agent claims success but no row appears:**
  confirm the node points at the right Data Table and the column names match
  exactly (case-sensitive). This is exactly the failure mode
  `docs/CLEANING_DEMO_QA.md` test case 15 is designed to catch — the assistant
  should not tell the visitor their request was saved if the tool call failed.
