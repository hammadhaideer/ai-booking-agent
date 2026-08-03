# AI Booking & Support Agent

A 24/7 AI receptionist that answers customer questions, captures every lead, and books appointments automatically — built as a no-code **n8n** workflow with a reasoning AI Agent, **Google Gemini**, conversation memory, and live data capture.

![Built with n8n](https://img.shields.io/badge/built%20with-n8n-EA4B71?style=flat-square)
![LLM: Google Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=flat-square)
![Stack: no-code](https://img.shields.io/badge/stack-no--code-0D9488?style=flat-square)
![Status: live & tested](https://img.shields.io/badge/status-live%20%26%20tested-2EA043?style=flat-square)
![License: MIT](https://img.shields.io/badge/license-MIT-green?style=flat-square)

![Demo](assets/demo.gif)

---

## Overview

Small service businesses — clinics, salons, gyms, coaches — lose customers who message after hours or don't get an instant reply. This project is a working AI assistant that lives on a website, answers questions from a business knowledge base, captures leads, and books appointments into a database on its own. It was built and tested live for a demo dental clinic (*BrightSmile Dental*) and is designed to be re-skinned for any business in under an hour.

## Features

- Answers FAQs (hours, services, pricing, location, insurance) grounded strictly in a business knowledge base — no hallucinated details.
- Captures leads: writes every interested visitor's name and contact to a **Leads** table.
- Books appointments: collects the details and writes them to a **Bookings** table, then confirms.
- Remembers context across the conversation via short-term memory.
- Reasons per message and chooses the right tool — genuine agentic behaviour, not a fixed script.

## Proven working

This is not a mockup. In a live run, from the single message *"book teeth whitening for Ali Raza, 03001234567, this Friday at 3pm"*, the agent extracted all five fields, called the Save Booking tool, wrote a real row to the Bookings table, and replied:

> "Done, Ali Raza! Your teeth whitening is booked for Friday at 3:00 PM. You'll get a reminder — please arrive 10 minutes early."

![Booking saved to the database](assets/bookings-table.png)

## Architecture

```mermaid
flowchart LR
    U[Website chat widget] -->|message| T[Chat Trigger]
    T --> A[AI Agent]
    A -->|reasons with| G[Google Gemini]
    A -->|remembers via| M[Conversation Memory]
    A -->|tool: Save Lead| L[(Leads · Data Table)]
    A -->|tool: Save Booking| B[(Bookings · Data Table)]
    A -->|streams reply| U
```

The AI Agent decides, on every message, whether to answer from the knowledge base, save a lead, or book an appointment — then calls the matching tool. That reasoning-plus-tool-use loop is what makes it an agent rather than a chatbot.

## Tech stack

| Layer | Choice |
|---|---|
| Orchestration | n8n (Cloud or self-hosted) |
| Language model | Google Gemini (free tier via AI Studio) |
| Memory | n8n Simple Memory (window buffer) |
| Data capture | n8n Data Tables (no external database, no OAuth) |
| Front-end | n8n hosted chat / embeddable website widget |

## Getting started

1. Import `workflow/n8n-booking-agent.json` into n8n.
2. Add a free Google Gemini API key ([AI Studio](https://aistudio.google.com/apikey)) to the Gemini node.
3. Create two Data Tables — `Leads` and `Bookings` — and point the Save Lead / Save Booking tools at them.
4. Open the chat, run the scripts in `docs/test-conversations.md`, and watch rows appear.

Full walkthrough: [`docs/setup-guide.md`](docs/setup-guide.md).

## Repository structure

```
ai-booking-agent/
├── assets/                       Demo video, GIF, and screenshots
├── agent/system-prompt.md        The agent's instructions (the reusable IP)
├── knowledge-base/               Demo business knowledge
├── workflow/n8n-booking-agent.json   Importable n8n workflow
└── docs/                         Architecture, setup, test scripts, client playbook
```

## Roadmap

- [x] FAQ answering, lead capture, and booking (live)
- [ ] Google Calendar availability check before booking
- [ ] WhatsApp channel
- [ ] Multilingual (English / Urdu / Chinese) with automatic language detection
- [ ] Analytics: leads per day and booking conversion rate

## About

Built by Hammad — AI automation and agent developer, available for custom AI assistant builds for small businesses. Contact: hammadhaideerr@gmail.com

## License

Released under the MIT License. See [`LICENSE`](LICENSE).
