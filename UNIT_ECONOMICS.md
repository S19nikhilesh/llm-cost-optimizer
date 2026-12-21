# Unit Economics

All figures are assumptions for a fictional company, to be replaced with real data.

## Value of one converted customer
- Customer spends $5,000/month at list price.
- Meterline charges 20% off: **$4,000/month revenue** ($48,000 ARR).
- Assume Meterline's capacity costs 30% below list ($3,500). Gross profit: **$500/month** (12.5%).
- Assume average life of 18 months.
- **Lifetime gross profit: $500 × 18 = $9,000.**

This is very sensitive to the buy price: at a 25% supplier discount, margin falls to $250/month.

## CAC by channel
No paid budget, so cost is founder time at $50/hour. Funnel assumption: 10% of reports qualify (large savings), 15% of those book a call, 20% of calls close. **Report → customer = 0.3%.**

| Channel | Monthly time | Cost | Reports | Customers (×0.3%) | CAC |
|---|---|---|---|---|---|
| Show HN and follow-up | 10 h | $500 | 60 | 0.18 | $2,800 |
| Community posts | 20 h | $1,000 | 40 | 0.12 | $8,300 |
| Direct outreach (assume 30% qualify, so 0.9%) | 30 h | $1,500 | 25 | 0.23 | $6,700 |
| Gateway data index | 20 h | $1,000 | 80 | 0.24 | $4,200 |

Show HN is a one-off spike, so its CAC will not repeat monthly.

## Conversion needed to be profitable
Blended cost: $4,000 / 205 reports ≈ $19.50 per report.
- Break-even: $19.50 / $9,000 = **0.22% report → customer**
- For LTV:CAC of 3: **0.65%**

Example path to 0.65%: 13% of reports qualify × 20% book × 25% close. The base case (0.3%) is profitable but only 1.4× LTV:CAC, which is not good enough to scale.

## $1M ARR in 18 months
- $1,000,000 / $48,000 = **21 active customers**
- With some churn, sign about 25.
- At 0.3%: 25 / 0.003 = **8,300 reports** (about 460/month)
- At 25% visitor → report: about **1,850 visitors/month**
- Calls needed at 20% close: 125 (about 7/month)

## What has to be true
1. Traffic of 460 reports/month is sustained, well above the 205 from the channels above. The viral loop and data index must more than double it.
2. At least 10% of reports come from teams with real spend, not hobbyists.
3. Average customer spend is $5k/month or more. At $2k, we need 53 customers.
4. Meterline can buy capacity cheaply enough to keep a margin after a 20% discount.
5. Recommendations are trusted: engineers test them and find quality holds.