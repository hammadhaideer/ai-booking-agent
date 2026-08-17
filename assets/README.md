# Assets

This folder is intentionally empty in this branch.

The previous demo media here (a cover image, a chat-preview screenshot, a demo
GIF/MP4, and a "bookings saved" screenshot) depicted the earlier prototype's
fictional business, **BrightSmile Dental**, including a chat transcript that
showed a confirmed appointment ("Done, Ali Raza! Your teeth whitening is booked
for Friday at 3:00 PM. You'll get a reminder..."). That media:

- Used a dental example, not the cleaning-industry niche this repository now
  demonstrates.
- Showed language ("booked", "you'll get a reminder") that this repository's
  product-correction removed, because the workflow does not confirm bookings or
  send reminders.

Rather than keep media that misrepresents the current product, it has been
removed. New demo media for **Hengivo Cleaning Demo** should be captured after
running the workflow against a real n8n instance (see `docs/setup-guide.md` and
`docs/CLEANING_DEMO_QA.md`), and should show only behaviour the assistant
actually performs — for example, an unconfirmed booking-request save and the
"Thanks — your request has been saved. The team will contact you to confirm
availability and pricing." reply, not a false confirmation.
