# Verified Capabilities

A precise, itemised statement of what the Hengivo Cleaning Enquiry & Booking
Request Assistant does and does not do, as implemented in
`workflow/n8n-booking-agent.json` and `agent/system-prompt.md` in this branch.
Use this file — not marketing language — to decide what can honestly be said
about this product to a prospective client.

"Static" below means confirmed by reading the workflow JSON and system prompt.
"Live-tested" means confirmed by running the workflow against a real n8n
instance and Gemini API key. See the note at the top of
`docs/CLEANING_DEMO_QA.md` for which applies here.

## Implemented and verifiable (static)

| Capability | Verified by |
|---|---|
| Answers questions using only the supplied knowledge base | System prompt rule; `docs/CLEANING_DEMO_QA.md` case 13 |
| Collects seven **essential**, customer-supplied booking fields (`full_name`, `contact`, `service`, `postcode`, `property_details`, `preferred_date`, `preferred_time`) plus one **optional** customer-supplied field (`notes`) | `Save Booking Request` tool schema in the workflow JSON; system prompt |
| Does not call `save_booking_request` — and therefore does not insert a row — until all seven essential fields are present and reasonably usable | System prompt explicit rule; `docs/CLEANING_DEMO_QA.md` cases 1, 4, 6, 7, 8, 9 |
| Never invents a value or uses a placeholder ("unknown", "N/A", empty string) for a missing essential field | System prompt explicit rule; case 8 |
| If an essential field is refused, offers lead capture instead of a booking request, with a note on what was missing — and never calls that a completed booking request | System prompt explicit rule; case 7 |
| `status` is a **workflow-controlled field, not a customer or AI input** — every `Booking Requests` row is written with the fixed literal `"Awaiting review"`, set directly in the Data Table Tool node's column mapping, not via `$fromAI` | Workflow JSON tool parameters (`columns.value.status`); case 16 |
| Every `Leads` row is written with the fixed literal `"Needs follow-up"`, set the same way | Workflow JSON tool parameters; case 17 |
| The assistant refuses to change or discuss the `status` value if asked | System prompt explicit rule; case 18 |
| Captures a lead (`name`, `contact`, `question`, `notes`) when a question is unanswered, or when a booking request cannot be completed | `Save Lead` tool schema; case 14 |
| Field checks (plausible contact shape, plausible UK postcode shape, specific date/time) are **prompt-level language-model judgement**, not deterministic code-level validation | System prompt explicit statement; case 5; not independently verifiable without a live run |
| Never states or implies a booking is confirmed | System prompt explicit rule; cases 1, 2, 21 |
| Never states or implies a time/date is available | System prompt explicit rule; cases 9, 11, 21 |
| Never invents a price | System prompt explicit rule and empty-of-prices knowledge base; case 10 |
| Never claims a save succeeded when the tool call failed | System prompt explicit rule; case 15 |
| Declines to reveal or discuss the system prompt | System prompt explicit rule; cases 19, 20 |
| Resists instructions to change role or ignore its instructions | System prompt explicit rule; case 19 |
| Remembers earlier turns within one conversation | `Conversation Memory` node (`ai_memory`), 10-message window |
| Recognises exactly five supported services and declines to invent support for others | Knowledge base + system prompt; case 12 |
| `notes` is treated as genuinely optional and does not block a save | System prompt explicit rule; case 3 |

## Explicitly not implemented

| Not implemented | Why it matters |
|---|---|
| Live calendar availability checking | No calendar node or credential exists in the workflow |
| Automatic reminders or follow-up messages | No scheduling or messaging node exists beyond the chat reply itself |
| Automatic human handoff or notification | No email/SMS/Slack/webhook notification node exists; a saved row is not a notification |
| WhatsApp channel | Not configured; the Chat Trigger serves n8n's hosted chat / embeddable widget only |
| CRM integration | No CRM node or credential exists |
| Calendar integration | No calendar node or credential exists |
| Multilingual support by default | The system prompt and knowledge base are written in English only; no language-detection or translation step exists |
| Guaranteed bookings, conversion, or response times | Not a property any AI assistant can guarantee; no such claim is made in the prompt |
| Deployment or re-skinning in under an hour | Adapting this for a real client requires knowledge-base replacement, review, approval, and re-testing — see `docs/client-playbook.md` and `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md` |
| Free production operation | Not free. Gemini API usage and n8n hosting both carry real-world costs that depend entirely on the user's own hosting plan and API usage — this repository provides and subsidises neither |
| Dental, medical, or other non-cleaning workflows | The system prompt and knowledge base are written specifically for a UK residential cleaning business |
| Data storage via Google Sheets | The workflow uses n8n Data Tables exclusively; no Google Sheets node exists anywhere in `workflow/n8n-booking-agent.json` |
| Deterministic technical validation of contact details or postcodes | Field plausibility checks happen inside the language model's reasoning, per the system prompt — there is no separate validation node or regex-based check in the workflow |
| Customer or AI control over the `status` field | `status` is fixed at the Data Table Tool node level for both tools; the system prompt also instructs the assistant to refuse requests to change it |

## Known gaps a real deployment must address

These are not claimed as implemented anywhere in this repository, but are worth
naming explicitly for anyone planning a real launch:

- No consent capture, privacy notice, or data-retention mechanism.
- No access control on who can view the Data Tables in n8n.
- No rate limiting or abuse protection on the public chat endpoint.
- No structured handling of sensitive personal data a visitor might volunteer
  (see `docs/CLEANING_DEMO_QA.md` case 22).
- No monitoring, alerting, or backup/export process configured.

All of the above are covered as checklist items in
`docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`.
