# AI Booking & Support Agent

An AI receptionist workflow built with **n8n** and **Google Gemini**. It answers business FAQs, keeps short-term conversation context, captures leads, and creates appointment records through tool-based actions.

![Built with n8n](https://img.shields.io/badge/built%20with-n8n-EA4B71?style=flat-square)
![LLM: Google Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=flat-square)
![Stack: no-code](https://img.shields.io/badge/stack-no--code-0D9488?style=flat-square)
![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)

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

## Getting started

1. Import `workflow/n8n-booking-agent.json` into n8n.
2. Add a Google Gemini API credential to the Gemini node.
3. Create `Leads` and `Bookings` Data Tables and connect them to the matching tools.
4. Open the chat and run the test cases in `docs/test-conversations.md`.

A longer walkthrough is available in [`docs/setup-guide.md`](docs/setup-guide.md).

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
AI Engineer · M.S. Computer Science Researcher  
[LinkedIn](https://www.linkedin.com/in/hammad-ali-haider/) · [Email](mailto:hammadhaideerr@gmail.com)

## License

Released under the MIT License. See [`LICENSE`](LICENSE).
