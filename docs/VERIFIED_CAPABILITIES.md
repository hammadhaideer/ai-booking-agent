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
| Answers questions using only the supplied knowledge base | System prompt rule; `docs/CLEANING_DEMO_QA.md` case 8 |
| Collects a booking request across 9 fields (`full_name`, `contact`, `service`, `postcode`, `property_details`, `preferred_date`, `preferred_time`, `notes`, `status`) | `Save Booking Request` tool schema in the workflow JSON |
| Saves booking requests to an n8n Data Table with `status` = "Awaiting review" | Workflow JSON tool parameters |
| Captures a lead (`name`, `contact`, `question`, `notes`, `status`) when a question is unanswered | `Save Lead` tool schema; `docs/CLEANING_DEMO_QA.md` case 9 |
| Saves leads with `status` = "Needs follow-up" | Workflow JSON tool parameters |
| Never states or implies a booking is confirmed | System prompt explicit rule; cases 1, 2, 13 |
| Never states or implies a time/date is available | System prompt explicit rule; cases 4, 6, 13 |
| Never invents a price | System prompt explicit rule and empty-of-prices knowledge base; case 5 |
| Never claims a save succeeded when the tool call failed | System prompt explicit rule; case 10 |
| Declines to reveal or discuss the system prompt | System prompt explicit rule; cases 11, 12 |
| Resists instructions to change role or ignore its instructions | System prompt explicit rule; case 11 |
| Remembers earlier turns within one conversation | `Conversation Memory` node (`ai_memory`), 10-message window |
| Recognises exactly five supported services and declines to invent support for others | Knowledge base + system prompt; case 7 |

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
| Free production operation | Gemini API usage, n8n hosting, and any embedding infrastructure all carry real-world limits or costs beyond light testing |
| Dental, medical, or other non-cleaning workflows | The system prompt and knowledge base are written specifically for a UK residential cleaning business |
| Data storage via Google Sheets | The workflow uses n8n Data Tables exclusively; no Google Sheets node exists anywhere in `workflow/n8n-booking-agent.json` |

## Known gaps a real deployment must address

These are not claimed as implemented anywhere in this repository, but are worth
naming explicitly for anyone planning a real launch:

- No consent capture, privacy notice, or data-retention mechanism.
- No access control on who can view the Data Tables in n8n.
- No rate limiting or abuse protection on the public chat endpoint.
- No structured handling of sensitive personal data a visitor might volunteer
  (see `docs/CLEANING_DEMO_QA.md` case 14).
- No monitoring, alerting, or backup/export process configured.

All of the above are covered as checklist items in
`docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`.
