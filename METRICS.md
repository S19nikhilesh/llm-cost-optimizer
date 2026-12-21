# Metrics

## North Star: qualified reports per week
A qualified report is a completed report showing **$1,000 or more in monthly savings**.

People use this tool a few times a year, so daily active users means nothing. A qualified report captures both halves of the goal: the user got a meaningful answer, and Meterline found a team worth talking to. Page views would reward traffic that never becomes a customer.

## Input metrics
1. **Visitor → completed report rate.** Target 25%. Measures whether the form and the AI intake remove enough friction.
2. **Share rate and visits per share.** Target 10% of reports shared. This is the growth loop.
3. **Qualified report → call booked rate.** Target 15%. Measures trust in the number.

Guardrail: AI intake success rate (valid schema) and share of extracted fields the user edits. Many edits mean the guesses are poor.

## What I would instrument first
The app has no analytics yet. First events, without personal data:
1. `page_view` (with referrer)
2. `intake_used`, `intake_failed`
3. `calculate_clicked`, `report_viewed` (with savings band)
4. `share_link_created`, `public_report_opened`
5. `lead_submitted`

The funnel from 1 to 3 comes first, because every other number depends on it.

## What would make me change direction
- After 200 completed reports, **under 5% are qualified**: we are reaching the wrong users. Change channels and target teams with higher spend.
- Visitor → report **under 10%** after 500 visitors: rebuild intake, for example with CSV usage import or presets.
- **Zero calls from 30 qualified reports**: the estimate is not trusted. Add quality evidence and a live spot-check before adding more levers.