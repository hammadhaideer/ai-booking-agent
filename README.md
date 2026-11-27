# AI Booking & Support Agent

An AI receptionist workflow built with **n8n** and **Google Gemini**. It answers business FAQs, keeps short-term conversation context, captures leads, and creates appointment records through tool-based actions.


![Demo](assets/demo.gif)

---

## Overview

This project explores a practical agent workflow for customer support and appointment booking. The assistant receives messages through a web chat interface, uses a business knowledge base for FAQ responses, stores lead information, and creates booking records when the required details are available.

The current implementation is configured and tested with a demo dental clinic, **BrightSmile Dental**, but the workflow and knowledge base are separated so the same structure can be adapted to another service business.

## What it does

- Answers business FAQs from a supplied knowledge base.
- Captures lead information in an n8n Data Table.
- Collects appointment details and writes booking records to a separate table.
- Maintains short-term conversation context with n8n Simple Memory.
- Uses tool calls to choose between FAQ handling, lead capture, and booking actions.
- Includes test conversations and a setup guide for reproducing the workflow.

## Example run

In one test, the user sent a single booking request containing the service, customer name, phone number, date, and time. The workflow extracted the structured fields, called the booking tool, stored the record, and returned a confirmation message.

![Booking saved to the database](assets/bookings-table.png)

## Architecture

```mermaid
flowchart LR
    U[Website chat widget] -->|message| T[Chat Trigger]
    T --> A[AI Agent]
    A -->|LLM| G[Google Gemini]
    A -->|context| M[Conversation Memory]
    A -->|tool: Save Lead| L[(Leads · Data Table)]
    A -->|tool: Save Booking| B[(Bookings · Data Table)]
    A -->|reply| U
```

The agent receives the message and decides whether the next step is to answer from the knowledge base, save a lead, or create a booking record. The corresponding tool is then called with structured data.

## Tech stack

| Layer | Choice |
|---|---|
| Orchestration | n8n (Cloud or self-hosted) |
| Language model | Google Gemini |
| Memory | n8n Simple Memory |
| Data capture | n8n Data Tables |
| Front end | n8n hosted chat / embeddable website widget |

## Implementation boundary

The exported workflow contains six nodes: Chat Trigger, AI Agent, Gemini model, ten-message Simple Memory, Save Lead, and Save Booking. Both tools insert rows into n8n Data Tables. A saved booking is a recorded appointment request; the workflow has no calendar availability check, conflict prevention, reminder sender, or automated human notification. A conversational confirmation must not be treated as evidence that those actions occurred.

The FAQ text is embedded in the agent node's `systemMessage`. Editing only `knowledge-base/brightsmile-dental-faq.md` or `agent/system-prompt.md` does not update that exported prompt automatically. Synchronize the live node and export when adapting the demo.

## Getting started

1. Import `workflow/n8n-booking-agent.json` into n8n.
2. Add a Google Gemini API credential to the Gemini node.
3. Create `Leads` and `Bookings` Data Tables and connect them to the matching tools.
4. Confirm the model named in the export is available to your Gemini account, or select a supported model in n8n. Provider pricing, quotas, and model availability vary.
5. Open the chat and run the test cases in `docs/test-conversations.md` using synthetic contact details. Inspect inserted rows and execution logs; example dialogue is an intended behavior, not an automated test result.

A longer walkthrough is available in [`docs/setup-guide.md`](docs/setup-guide.md).

No exact n8n application version or dependency lockfile is recorded. The workflow declares individual node type versions; import compatibility must be checked against your installation. This documentation review does not establish a new live execution or production deployment.

Use n8n credential storage for the Gemini key and configure the two table-ID placeholders after import. Public chat messages are processed by n8n and the configured model provider; use synthetic data for this demo and review consent, retention, and access before collecting real customer information.

## Repository structure

```text
ai-booking-agent/
├── assets/                            demo media and screenshots
├── agent/system-prompt.md             agent instructions
├── knowledge-base/                    demo business knowledge
├── workflow/n8n-booking-agent.json    importable n8n workflow
└── docs/                              architecture, setup, tests, and client notes
```

## Roadmap

- [x] FAQ answering, lead capture, and booking workflow
- [ ] Google Calendar availability check before booking
- [ ] WhatsApp channel
- [ ] Multilingual support with automatic language detection
- [ ] Basic lead and booking analytics

## Author

**Hammad Ali Haider**
MSc Researcher in Computer Science · Xinjiang University
[LinkedIn](https://www.linkedin.com/in/hammad-ali-haider/) · [Email](mailto:hammadhaideerr@gmail.com)

## License

Released under the MIT License. See [`LICENSE`](LICENSE).
