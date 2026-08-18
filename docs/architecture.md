# Architecture — How the Assistant Works

Six nodes. If you ever want to rebuild it from scratch, this is the map.

## The nodes

**1. When chat message received** — `Chat Trigger`
Entry point. Gives you a hosted chat URL and an embeddable widget.
`responseMode: streaming` so replies stream to the widget.

**2. Cleaning Enquiry & Booking Request Agent** — `AI Agent`
The brain. Holds the system prompt (see `agent/system-prompt.md`) and, per
message, decides whether to answer from the knowledge base, save a lead, or save
a booking request — then calls the matching tool. `promptType: auto` takes the
visitor's message from the Chat Trigger automatically.

**3. Google Gemini Model** — `Google Gemini Chat Model`
The LLM the agent reasons with. Connects to the Agent via **`ai_languageModel`**.
Ships with a placeholder credential name — attach your own Gemini API key.

**4. Conversation Memory** — `Simple Memory`
Short-term memory so the agent remembers earlier turns in the same conversation
(e.g. the visitor's name once given). `sessionIdType: fromInput`. Connects via
**`ai_memory`**. This memory does not persist between separate conversations or
across page reloads with a new session.

**5. Save Lead** — `Data Table Tool` → inserts a row into the **Leads** table.
Called when the knowledge base cannot answer a visitor's question, or a visitor
cannot complete a booking request. Connects via **`ai_tool`**. The agent fills
`name`, `contact`, `question`, and `notes` with `$fromAI(...)`. The `status`
column is **not** filled by the agent — the node's column mapping sets it to
the fixed literal `"Needs follow-up"` directly, so every row gets the same
value regardless of what the model or visitor says.

**6. Save Booking Request** — `Data Table Tool` → inserts a row into the
**Booking Requests** table. Called only once the agent has all seven essential
fields. The agent fills `full_name`, `contact`, `service`, `postcode`,
`property_details`, `preferred_date`, and `preferred_time` (essential) plus
`notes` (optional) with `$fromAI(...)`. As with Save Lead, `status` is **not**
an agent-filled field — the column mapping sets it to the fixed literal
`"Awaiting review"` directly in the node's parameters
(`columns.value.status`), not via a `$fromAI(...)` expression. This means the
value cannot be influenced by the conversation at all, even if the model
tried — it is a structural guarantee, not only a prompt instruction.

## Why Data Tables, not Google Sheets

Data Tables live inside n8n — no OAuth, no Google login, no external database.
That means one credential to set up (the Gemini key) instead of two. This
workflow does not use Google Sheets anywhere; any documentation or historical
reference to Google Sheets for this project is out of date.

## Connection types

| From | To | Connection |
|---|---|---|
| Chat Trigger | AI Agent | `main` |
| Google Gemini Model | AI Agent | `ai_languageModel` |
| Conversation Memory | AI Agent | `ai_memory` |
| Save Lead | AI Agent | `ai_tool` |
| Save Booking Request | AI Agent | `ai_tool` |

## What "agentic" means here, precisely

A fixed automation follows a hard-coded path: if X then Y. Here the agent reasons
about each message and chooses whether to answer, save a lead, or save a booking
request — the same workflow handles "what services do you offer?", "I'd like to
book a deep clean", and "can you check availability for Friday?" (correctly
declining the last one, since no availability data exists) without hard-coded
branches for each. That reasoning-plus-tool-use loop is the whole point — but it
is still bounded by the system prompt's explicit rules against confirming
bookings, checking availability, or inventing information. Reasoning ability does
not imply capabilities the workflow doesn't have.

## Known limitations of this architecture

- No calendar integration exists, so the agent cannot check or offer real
  availability.
- No outbound notification (email, SMS, Slack, etc.) exists when a row is saved —
  the business must check the Data Tables themselves, or wire up their own
  notification separately.
- Conversation memory is per-session and short-term; it is not a CRM and does not
  recognise a returning visitor across sessions.
- The Gemini model call and the Data Table writes can each fail independently.
  The system prompt instructs the agent not to claim success if the save tool
  did not succeed, but this depends on the model correctly interpreting a tool
  error — see `docs/CLEANING_DEMO_QA.md` test case 15 for how this is verified.
- Field validation (a plausible contact shape, a plausible UK postcode, a
  specific date/time, a non-empty essential field) happens entirely inside the
  language model's reasoning, per the system prompt. There is no separate
  validation node, regex, or schema check in the workflow itself — the
  `status` field is the one exception, which is fixed at the node level rather
  than left to the model (see nodes 5 and 6 above).
