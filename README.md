# Hengivo Cleaning Enquiry & Booking Request Assistant

A [Hengivo](https://hengivo.com) demonstration project: an n8n-based AI assistant
that answers cleaning-service questions from approved business information,
collects customer enquiries and **booking requests**, and saves them to an n8n
Data Table for the business to review.

The demonstration business used throughout this repository, **Hengivo Cleaning
Demo**, is entirely fictional. It does not represent, impersonate, or copy any
real cleaning company.

![Built with n8n](https://img.shields.io/badge/built%20with-n8n-EA4B71?style=flat-square)
![LLM: Google Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=flat-square)
![Stack: no-code](https://img.shields.io/badge/stack-no--code-0D9488?style=flat-square)
![Status: demo](https://img.shields.io/badge/status-demo-2EA043?style=flat-square)
![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## What this product does

- Answers FAQs about the (fictional) business using **only** the supplied
  knowledge base — it does not invent information that isn't there.
- Collects customer cleaning enquiries and booking requests through natural
  conversation, one question at a time.
- Saves a booking request into an n8n **Data Table** (`Booking Requests`) only
  once all seven essential fields are present and reasonably usable — it never
  saves an incomplete request, and never invents or placeholders a missing
  field. Every saved row gets a fixed, workflow-assigned `status` of
  `Awaiting review` — the customer and the language model never set this value.
- When it cannot answer a question, or a visitor cannot complete a booking
  request, offers to capture the visitor's contact details as a lead and saves
  that to a separate `Leads` Data Table. Every saved lead row gets a fixed,
  workflow-assigned `status` of `Needs follow-up`.
- Tells the customer plainly that the business will confirm availability, scope,
  and pricing separately — it never claims to confirm a booking itself.
- Remembers context within a single conversation via short-term memory.

## What this product deliberately does not do

This is a demonstration of enquiry capture, not a booking or scheduling system.
It does **not**:

- Confirm appointments or bookings, or claim any time slot "is available".
- Check or integrate with a live calendar.
- Send automatic reminders or automatic follow-up messages.
- Hand off to a human in real time, or claim that a human has been notified —
  no such mechanism is implemented.
- Include WhatsApp, CRM, or calendar integrations by default.
- Support multiple languages by default.
- Guarantee bookings, conversions, response times, or savings.
- Deploy or "re-skin" itself in under an hour — adapting it for a real business
  takes real setup and review work (see `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`).
- Handle dental, medical, or any other non-cleaning workflow. The knowledge base
  and system prompt in this repository are written specifically for a UK
  residential cleaning business.
- Perform deterministic, code-level validation of contact details or postcodes —
  field checks are prompt-level language-model judgement, not a technical
  validator (see `agent/system-prompt.md`).

**Cost:** this project is not free to run in production. Testing and production
costs depend entirely on the user's own n8n hosting plan and their Google
Gemini API usage — neither is provided or subsidised by this repository.

See [`docs/VERIFIED_CAPABILITIES.md`](docs/VERIFIED_CAPABILITIES.md) for the full,
itemised capability list, and [`docs/CLEANING_DEMO_QA.md`](docs/CLEANING_DEMO_QA.md)
for the test cases that verify these boundaries hold.

**The product promise:** the assistant collects and stores the customer's request.
The business reviews it and confirms availability, scope, and pricing separately.

## Demonstrated customer journey

1. Visitor opens the chat. The assistant greets them simply, e.g. "Hello. How can
   we help with your cleaning request?"
2. The assistant answers any questions it can from the knowledge base (supported
   services, what a booking request is, etc.).
3. If the visitor wants to make a request, the assistant collects, one at a
   time, the seven **essential** fields: `full_name`, `contact`, `service`,
   `postcode`, `property_details`, `preferred_date`, `preferred_time` — plus
   the **optional** `notes` field if the visitor volunteers anything extra.
   `status` is never asked of the visitor; it is assigned by the workflow, not
   the assistant or the customer.
4. Only once all seven essential fields are present and reasonably usable does
   the assistant save the request — it gets a fixed `status` of `Awaiting
   review` — and reply with wording equivalent to: "Thanks — your request has
   been saved. The team will contact you to confirm availability and pricing."
   If the visitor refuses or can't provide an essential field, no booking
   request is saved; the assistant explains this and, if a usable name and
   contact exist, offers to capture what's been given as a lead instead.
5. If the assistant can't answer a question (e.g. exact pricing, whether a date
   is free, an undocumented policy), it says so plainly and offers to save the
   visitor's details as a lead, which gets a fixed `status` of `Needs
   follow-up`.
6. If saving a request fails, the assistant does **not** claim it was saved — it
   gives a brief, non-technical response asking the visitor to try again or
   contact the business directly.

Full test scripts, including edge cases (ambiguous dates, prompt-injection
attempts, requests to confirm a booking, storage failure), are documented in
[`docs/CLEANING_DEMO_QA.md`](docs/CLEANING_DEMO_QA.md).

## Architecture

```mermaid
flowchart LR
    U[Website chat widget] -->|message| T[Chat Trigger]
    T --> A[Cleaning Enquiry & Booking Request Agent]
    A -->|reasons with| G[Google Gemini]
    A -->|remembers via| M[Conversation Memory]
    A -->|tool: Save Lead| L[(Leads · Data Table)]
    A -->|tool: Save Booking Request| B[(Booking Requests · Data Table)]
    A -->|streams reply| U
```

On every message, the agent decides whether to answer from the knowledge base,
save a lead, or save a booking request, then calls the matching tool. Full
node-by-node detail: [`docs/architecture.md`](docs/architecture.md).

## Tech stack

| Layer | Choice |
|---|---|
| Orchestration | n8n (Cloud or self-hosted) |
| Language model | Google Gemini |
| Memory | n8n Simple Memory (window buffer) |
| Data capture | n8n Data Tables (built into n8n — no external database, no OAuth) |
| Front-end | n8n hosted chat, or an embeddable website widget |

## Prerequisites

- An n8n instance (Cloud or self-hosted) with Data Tables and LangChain nodes
  available.
- A Google Gemini API key.
- No other paid service, calendar, CRM, or messaging account is required to run
  this demo as shipped.

## Safe setup instructions

The exported workflow JSON contains no real credentials, table IDs, or personal
data — only obvious `REPLACE_WITH_...` placeholders. You must:

1. Import `workflow/n8n-booking-agent.json` into n8n.
2. Create your own Google Gemini credential in n8n and attach it to the **Google
   Gemini Model** node (it ships pointing at a placeholder credential name).
3. Create two Data Tables in your own n8n instance — see schema below — and point
   the **Save Lead** / **Save Booking Request** tool nodes at your own table IDs
   by picking them from the dropdown (the JSON ships with
   `REPLACE_WITH_LEADS_TABLE_ID` / `REPLACE_WITH_BOOKING_REQUESTS_TABLE_ID`
   placeholders).
4. Run the test cases in [`docs/CLEANING_DEMO_QA.md`](docs/CLEANING_DEMO_QA.md) and
   confirm rows land correctly.

Full walkthrough: [`docs/setup-guide.md`](docs/setup-guide.md).

## Required Data Table schema

**`Booking Requests`**

| Column | Type | Who supplies it | Notes |
|---|---|---|---|
| `full_name` | string | Customer (essential) | |
| `contact` | string | Customer (essential) | Phone number or email |
| `service` | string | Customer (essential) | One of the five supported services |
| `postcode` | string | Customer (essential) | |
| `property_details` | string | Customer (essential) | Whatever the visitor volunteers |
| `preferred_date` | string | Customer (essential) | |
| `preferred_time` | string | Customer (essential) | |
| `notes` | string | Customer (optional) | May be empty |
| `status` | string | **Workflow (fixed)** | Always the literal `Awaiting review` — never set by the customer or the language model |

**`Leads`**

| Column | Type | Who supplies it | Notes |
|---|---|---|---|
| `name` | string | Customer | |
| `contact` | string | Customer | |
| `question` | string | Customer | The original unanswered question |
| `notes` | string | Customer (optional) | |
| `status` | string | **Workflow (fixed)** | Always the literal `Needs follow-up` — never set by the customer or the language model |

## Replacing the fictional demo information with a real client's

1. Replace `knowledge-base/hengivo-cleaning-demo-faq.md` with the client's real,
   **written-approved** business information (see
   `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md` — approval must happen before this
   step, not after).
2. In the AI Agent system message, update `{{AGENT_NAME}}`, `{{BUSINESS_NAME}}`,
   `{{BUSINESS_LOCATION}}`, and `{{BUSINESS_CONTACT}}` (see
   `agent/system-prompt.md`).
3. Point the Save Lead / Save Booking Request tools at the client's own Data
   Tables.
4. Re-run every test case in `docs/CLEANING_DEMO_QA.md` against the client's real
   configuration before showing it to them.
5. Do not add live calendar checks, automatic reminders, CRM sync, or WhatsApp
   without also updating the system prompt, the README, and
   `docs/VERIFIED_CAPABILITIES.md` to reflect what is genuinely implemented and
   verified — an unverified claim is worse than no claim.

## Testing

See [`docs/CLEANING_DEMO_QA.md`](docs/CLEANING_DEMO_QA.md) for the full documented
test suite (22 cases, including edge cases and adversarial prompts). All test
cases in this repository were reviewed statically against the system prompt and
workflow JSON; see that document for exactly which checks were static review
versus a live n8n run.

There is also a lightweight, dependency-free repository validator that checks
JSON validity, personal-identity strings (including in `LICENSE`), leftover
dental/BrightSmile wording, contradictory Google Sheets wording, prohibited
claims, wording that describes production use as costing nothing with no
qualification, required contact details, that both Data Table `status` values
are fixed literals rather than AI-generated, that incomplete-request language
hasn't regressed, workflow field/terminology consistency, and obvious secrets:

```bash
node scripts/validate-repo.mjs
```

It exits non-zero if any check fails. Run it before every commit.

## Privacy and production-readiness cautions

- This repository is a **demonstration**, not a production-ready product. Do not
  point it at real customer data without completing
  `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md` first.
- Conversation content and any personal data collected (name, contact details,
  postcode) will be sent to Google's Gemini API and stored in your n8n Data
  Tables. Review Google's and your n8n host's data-handling terms before using
  real customer data.
- This project does not implement consent capture, data retention limits, access
  controls, or a privacy notice — these are the deploying business's
  responsibility. See `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`.
- The materials in this repository are **not legal advice**.

## Repository structure

```
ai-booking-agent/
├── assets/                              Repository media (see assets/README.md)
├── agent/system-prompt.md               The agent's instructions
├── knowledge-base/                      Fictional demo business knowledge
├── workflow/n8n-booking-agent.json      Importable n8n workflow
├── scripts/validate-repo.mjs            Repository validator (see Testing)
└── docs/
    ├── architecture.md                  Node-by-node technical detail
    ├── setup-guide.md                   Step-by-step import and configuration
    ├── client-playbook.md               Adapting this demo for a real client
    ├── test-conversations.md            Quick manual demo scripts
    ├── VERIFIED_CAPABILITIES.md         What is and is not implemented
    ├── CLEANING_DEMO_QA.md              Full documented test suite
    └── COMMERCIAL_DEPLOYMENT_CHECKLIST.md  Checklist before any real launch
```

## About Hengivo

Built by [Hengivo](https://hengivo.com) — AI assistants, business automation, and
custom software for growing businesses.

- Website: [hengivo.com](https://hengivo.com)
- Email: [hello@hengivo.com](mailto:hello@hengivo.com)
- LinkedIn: [linkedin.com/company/hengivo](https://www.linkedin.com/company/hengivo/)
- GitHub: [github.com/hengivo](https://github.com/hengivo)

## License

Released under the MIT License. See [`LICENSE`](LICENSE). MIT is a permissive
licence: it allows anyone who obtains this repository to use, copy, modify, and
even resell it, with no obligation beyond keeping the copyright notice. If this
project is intended to remain protected Hengivo commercial IP rather than an
openly reusable sample, that is a licensing decision for Hengivo to make
separately — this file does not currently restrict reuse.
