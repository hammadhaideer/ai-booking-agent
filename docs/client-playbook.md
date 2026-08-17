# Adapting This Demo for a Real Client

This repository is a demonstration built around a fictional business (Hengivo
Cleaning Demo). Turning it into something used by a real UK cleaning company is
a real piece of work, not a one-hour reskin — treat it accordingly.

## What genuinely changes per client

1. Replace `knowledge-base/hengivo-cleaning-demo-faq.md` with the client's real
   business information, **only after they have approved it in writing** — see
   `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md`, which must be completed before
   launch.
2. Update the system prompt placeholders in `agent/system-prompt.md`
   (`{{AGENT_NAME}}`, `{{BUSINESS_NAME}}`, `{{BUSINESS_LOCATION}}`,
   `{{BUSINESS_CONTACT}}`).
3. Point the **Save Lead** / **Save Booking Request** tools at Data Tables the
   client owns or that Hengivo manages under a clear, agreed arrangement — see
   the credential-ownership section of the deployment checklist.
4. Re-run every test case in `docs/CLEANING_DEMO_QA.md` against the client's real
   configuration.

## What does not change without a real conversation with the client

Do not silently add capability the workflow doesn't have. If a client wants any
of the following, it requires new work, new credentials or paid services, and
updated documentation and testing — not a checkbox:

- Live calendar availability checking
- Automatic reminders or follow-up messages
- CRM integration
- WhatsApp as a channel
- Multilingual support
- Any claim of guaranteed bookings, conversion, or response time

If you build one of these for a client, update `docs/VERIFIED_CAPABILITIES.md`,
the README, and the system prompt to describe it accurately, and add test cases
covering it to `docs/CLEANING_DEMO_QA.md`. An unverified capability claim is a
liability, not a selling point.

## Talking to a prospective client honestly

Describe what the assistant actually does: it answers questions from the
information they give it, and it collects booking requests into a table they can
review — it does not book appointments or check their calendar. Being accurate
about this up front avoids a client discovering the gap after launch, which is a
worse outcome for the relationship than a more modest initial pitch.

## Before showing anyone a demo

- [ ] Knowledge base filled from the client's real, approved information (or,
      for a prospective-client demo, clearly still using the fictional Hengivo
      Cleaning Demo data)
- [ ] All test cases in `docs/CLEANING_DEMO_QA.md` pass
- [ ] The client understands this is a booking-**request** tool, not a booking
      or scheduling system
- [ ] `docs/COMMERCIAL_DEPLOYMENT_CHECKLIST.md` reviewed, with any items that
      apply to this deployment actioned
