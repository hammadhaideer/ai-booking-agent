# Commercial Deployment Checklist

Complete this checklist before this assistant handles a single real customer
conversation for a real cleaning business. It is written for whoever configures
and hands over a deployment — Hengivo staff or a technically capable client.

**This document is not legal advice.** It is an operational checklist. Get
independent legal advice for privacy notices, data-processing agreements, and
any UK GDPR / Data Protection Act obligations before launch — requirements
depend on the specific business, its customers, and how it stores and uses the
collected data.

## 1. Written client approval of business information

- [ ] The client has reviewed and approved, in writing, every fact in the
      knowledge base that will replace `hengivo-cleaning-demo-faq.md` —
      services offered, service area, hours the business reviews requests,
      and any policy statements.
- [ ] The client understands and has approved the exact wording the assistant
      will use to describe what happens after a request is saved (see
      `agent/system-prompt.md`).
- [ ] Nothing in the approved knowledge base contradicts the "booking request,
      not confirmed booking" product promise.

## 2. Data-controller responsibilities

- [ ] It is clear, in writing, who is the data controller for customer data
      collected by the assistant (typically the cleaning business, not
      Hengivo) — confirm this with the client rather than assuming it.
- [ ] The data controller's obligations under UK data protection law have been
      discussed with the client, or the client has been directed to their own
      advisor.

## 3. Privacy notice

- [ ] A privacy notice is published wherever the assistant is embedded,
      explaining what data is collected (name, contact details, postcode,
      property details, and any freeform notes or messages), why, and how long
      it is kept.
- [ ] The notice discloses that messages are processed by a third-party AI
      model (Google Gemini) and stored in n8n Data Tables.

## 4. Data retention

- [ ] A retention period has been agreed with the client for Data Table rows
      (booking requests and leads), and a process exists to delete data after
      that period — this workflow does not implement automatic deletion.

## 5. Access controls

- [ ] Only authorised staff can access the n8n instance and its Data Tables.
- [ ] n8n account access uses individual logins, not a single shared
      credential, where the hosting plan allows it.

## 6. Credential ownership

- [ ] It is agreed and documented who owns and pays for the Gemini API key and
      the n8n hosting — the client, Hengivo, or a specified transition point
      from one to the other.
- [ ] No credential from this demo (there are none of value — see
      `docs/VERIFIED_CAPABILITIES.md`) is reused for a client deployment;
      fresh credentials are issued per client.

## 7. Testing

- [ ] Every case in `docs/CLEANING_DEMO_QA.md` has been re-run against the
      client's real configuration (real knowledge base, real Data Tables) and
      passes.
- [ ] The storage-failure test (case 15) has been run deliberately, not
      skipped, and the assistant's failure response has been reviewed.

## 8. Failure handling

- [ ] Someone at the business (or Hengivo, per the support agreement) knows
      what to do if the Gemini API key expires, quota is exceeded, or the
      n8n workflow is deactivated — and how they would notice.
- [ ] The business knows the assistant does not notify anyone automatically
      when a row is saved — they must have a habit or process for checking
      the Data Tables.

## 9. Human review

- [ ] The business has a defined process and cadence for reviewing new
      `Booking Requests` and `Leads` rows and following up.
- [ ] The business understands every saved request has `status` = "Awaiting
      review" or "Needs follow-up" until a human has actually followed up —
      the assistant does not track fulfilment status beyond that point.

## 10. Production hosting

- [ ] The n8n instance is hosted somewhere the business is comfortable with
      long-term (n8n Cloud or a self-hosted instance with a named owner) —
      not a personal or temporary account.
- [ ] The chat is only made public (workflow set to Active, embedded on a live
      site) once the above items are complete.

## 11. Monitoring

- [ ] Basic monitoring exists for workflow execution failures (n8n's own
      execution log, at minimum) so a broken deployment doesn't silently stop
      capturing requests.

## 12. Backup / export

- [ ] The business knows how to export their Data Table contents, and a backup
      or export cadence has been agreed.

## 13. Client acceptance before launch

- [ ] The client has seen the assistant answer real questions from their
      approved knowledge base and complete a real booking-request save, in
      their own words confirming it behaves as described in this repository's
      README and `docs/VERIFIED_CAPABILITIES.md`.
- [ ] The client has explicitly signed off that this is a booking-**request**
      tool, not a booking or scheduling system, before it goes live.
