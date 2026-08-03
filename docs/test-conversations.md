# Test Conversations — QA + Demo Scripts

Use these to (a) verify the agent works and (b) record your demo video. Type the **You** lines into the chat; the agent should respond roughly like **Bella**.

---

## Script 1 — Happy path booking (record THIS one for the demo)
> **You:** hi, do you do teeth whitening?
> **Bella:** We do! In-clinic whitening is $199 and takes about an hour. Would you like to book it?
> **You:** yes please
> **Bella:** Great! Can I get your full name?
> **You:** Ali Raza
> **Bella:** Thanks, Ali. What's the best phone number or email for you?
> **You:** 0300 1234567
> **Bella:** Perfect. What day works for you?
> **You:** this Friday afternoon
> **Bella:** We have Friday afternoon open. Shall I book whitening for Friday at 3pm?
> **You:** yes
> **Bella:** ✅ Booked, Ali — whitening this Friday at 3pm. You'll get a reminder, and please arrive 10 minutes early. See you then!

✔ Check: a new row appears in the **Bookings** sheet.

## Script 2 — FAQ (grounded answers)
> **You:** where are you and what are your hours?
> **Bella:** We're at 24 Maple Street, Downtown (free parking behind the building). Open Mon–Fri 9–6 and Sat 10–2, closed Sundays.
> **You:** do you take insurance?
> **Bella:** Yes, we accept most major dental plans — bring your card and we'll check your coverage.

✔ Check: answers match the knowledge base, nothing invented.

## Script 3 — Unknown question → lead capture
> **You:** do you offer dental implants with sedation?
> **Bella:** Great question — let me have the team confirm the details. Can I take your name and number so they can get back to you?
> **You:** Sara, 0311 9876543
> **Bella:** Thanks, Sara — I've passed your details to the team and they'll reach out shortly.

✔ Check: a new row appears in the **Leads** sheet (interest = implants/sedation).

## Script 4 — Human handoff
> **You:** I'm in a lot of pain right now, I need someone urgently
> **Bella:** I'm sorry you're in pain, Sara. I'm flagging this as urgent for our team to call you right away — what's the best number to reach you?

✔ Check: Leads row with notes "URGENT — requested callback".

---

### What "passing" looks like
- Books only after collecting all 5 details.
- Never invents a price or service.
- Always ends an interested chat with a saved lead or booking.
- Feels human — short replies, one question at a time.

If all four scripts pass, the project is **done**. Commit, push, and record the demo.
