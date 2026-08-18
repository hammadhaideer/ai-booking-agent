# Quick Demo Scripts

For the full documented test suite (22 cases, including edge cases and
adversarial prompts), see [`docs/CLEANING_DEMO_QA.md`](CLEANING_DEMO_QA.md). This
file is a short pair of scripts for a live walkthrough or recording — type the
**You** lines into the chat.

All example data below is fictional and UK-formatted.

---

## Script 1 — Booking request (happy path)

> **You:** hi, do you do end of tenancy cleaning?
> **Assistant:** We do — end-of-tenancy cleaning is one of our services. Would
> you like to make a booking request?
> **You:** yes please
> **Assistant:** Great — can I get your full name?
> **You:** Priya Shah
> **Assistant:** Thanks, Priya. What's the best phone number or email for you?
> **You:** 07700 900123
> **Assistant:** And what's the postcode for the property?
> **You:** SW1A 1AA
> **Assistant:** Could you tell me a bit about the property — size or number of
> bedrooms?
> **You:** 2-bed flat
> **Assistant:** What date would suit you?
> **You:** next Tuesday
> **Assistant:** And roughly what time on Tuesday?
> **You:** morning, around 10
> **Assistant:** Thanks — your request has been saved. The team will contact you
> to confirm availability and pricing.

✔ Check: a new row appears in **Booking Requests** with `status` = `Awaiting
review`, and the assistant never says the booking is confirmed or that the slot
is available.

## Script 2 — Unknown question → lead capture

> **You:** how much would a deep clean cost for a 3-bed house?
> **Assistant:** I don't have that confirmed — pricing depends on the property,
> so I can't quote it here. I can take your name and contact details so the team
> can follow up with a quote.
> **You:** ok, James Okafor, james.okafor@example.co.uk
> **Assistant:** Thanks, James — that's been saved, and the team will follow up
> with a quote.

✔ Check: a new row appears in **Leads** with `status` = `Needs follow-up` and
the original question recorded. The assistant never invents a price.

---

For the complete suite — including missing, invalid, refused, or placeholder
essential fields, optional-notes handling, hardcoded status values, ambiguous
dates, unsupported services, storage failure, prompt injection, requests to
reveal the system prompt, pressure to confirm a booking or change a status, and
unnecessary sensitive data — see
[`docs/CLEANING_DEMO_QA.md`](CLEANING_DEMO_QA.md).
