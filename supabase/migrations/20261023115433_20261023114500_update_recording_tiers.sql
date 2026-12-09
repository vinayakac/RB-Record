/*
# Update recording tiers and overage pricing

1. Changes
- Renames the 15-minute creator tier to a 10-minute tier and changes its duration to 600 seconds.
- Sets the 30-minute tier overage price to ₹0.35 per minute.

2. Notes
- The free tier remains 60 seconds.
- Subscription records are not deleted or recreated.
*/

UPDATE public.subscription_plans
SET name = 'Creator 10 min', max_duration_seconds = 600
WHERE name = 'Creator 15 min';

UPDATE public.subscription_plans
SET overage_per_minute = 0.35
WHERE name = 'Creator 30 min';
