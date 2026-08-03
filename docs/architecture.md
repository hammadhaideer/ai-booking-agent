# Architecture — How the Agent Works

Six nodes. If you ever want to rebuild it from scratch, this is the map.

## The nodes

**1. When chat message received** — `Chat Trigger`
Entry point. Gives you a hosted chat URL and an embeddable widget. `responseMode: streaming` so replies stream straight to the widget.

**2. Booking and Support Agent** — `AI Agent`
The brain. Holds the system prompt (see `agent/system-prompt.md`) and, per message, decides whether to answer, save a lead, or book — then calls the right tool. `promptType: auto` takes the visitor's message from the Chat Trigger automatically.

**3. Google Gemini Model** — `Google Gemini Chat Model`
The LLM the agent reasons with (`models/gemini-3-flash-preview`). Free tier via Google AI Studio. Connects to the Agent via **`ai_languageModel`**.

**4. Conversation Memory** — `Simple Memory`
Short-term memory so the agent remembers earlier turns (e.g. the visitor's name). `sessionIdType: fromInput`. Connects via **`ai_memory`**.

**5. Save Lead** — `Data Table Tool` → inserts a row into the **Leads** table.
A tool the agent calls to log an interested visitor. Connects via **`ai_tool`**. The agent fills the fields with `$fromAI(...)`.

**6. Save Booking** — `Data Table Tool` → inserts a row into the **Bookings** table.
The tool the agent calls once it has all five booking details.

## Why Data Tables (not Google Sheets)

Data Tables live inside n8n — **no OAuth, no Google login, no external database.** That means one credential to set up (the Gemini key) instead of two, which matters if you're deploying from a region where Google OAuth is fiddly. For a client who specifically wants a spreadsheet, the Save nodes can be swapped for Google Sheets in minutes.

## Connection types

| From | To | Connection |
|---|---|---|
| Chat Trigger | AI Agent | `main` |
| Google Gemini Model | AI Agent | `ai_languageModel` |
| Conversation Memory | AI Agent | `ai_memory` |
| Save Lead | AI Agent | `ai_tool` |
| Save Booking | AI Agent | `ai_tool` |

## Why this is "agentic"

A normal automation is a fixed path: if X then Y. Here the agent *reasons* about each message and *chooses* whether to answer, save a lead, or book — the same workflow handles "what are your hours?", "book me Friday 3pm", and "someone call me please" with no hard-coded branches. That reasoning + tool-use loop is the whole point.
