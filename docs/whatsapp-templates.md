# WhatsApp message templates (draft for Meta approval)

Tracker MMV-38. Submit these in Kapso as **Utility** templates (tracker MMV-19, owner: you). Wording is a reminder the person asked for about their own goal: no offers, no upsell, no promotion, no emoji. Nothing here is sent until the backend exists; Phase 1 sends at most the confirmation.

## 1. Opt-in confirmation
| Field | Value |
|---|---|
| Name | `mmv_optin_confirmation` |
| Category | Utility |
| Language | `en` |
| Body | `You asked MapMyVision to remind you about your goal: {{1}}. We will send you a check-in message from time to time. Reply STOP at any time to stop these messages.` |
| Variable {{1}} | The goal text, up to 140 characters |
| Example | `Run a 10k` |

## 2. Mid-point check-in reminder (Phase 2)
| Field | Value |
|---|---|
| Name | `mmv_midpoint_checkin` |
| Category | Utility |
| Language | `en` |
| Body | `Check-in on the goal you set on {{1}}: {{2}}. How is it going? You can reply with a short update. Reply STOP at any time to stop these messages.` |
| Variable {{1}} | Date the goal was set, for example `12 January` |
| Variable {{2}} | The goal text |
| Example | `12 January`, `Run a 10k` |

## Wording rules followed
- States why the person is receiving it (they asked for reminders about their own goal).
- Refers to something specific to them (their goal), not a generic message.
- No discounts, offers, upgrades, coupons, calls to buy, or urgency.
- A clear way to stop (STOP).
- Variables are never first or last in the body and carry real content, not filler.

## To verify before submitting
These rules are from general knowledge of Meta's template guidelines and were not checked against the live documentation from this environment. Re-read Meta's current "message template guidelines" and category definitions (Utility versus Marketing) before submitting, because Meta can recategorise a template as Marketing, which costs about 7 times more per message. If it is recategorised, tell the agent which template and why, and reword it.
