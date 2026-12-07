# Tevel Print · Q1 campaign

- Landing pages: `/q1` (Hebrew), `/en/q1` (English), and `/ar/q1` (colloquial Levantine Arabic). Campaign prices are in ILS across all three pages.
- Demonstration: `/q1/showcase` (noindex, no signup, order, charge, or upload). Inline artwork previews use browser object URLs only. The Hebrew storefront has a demonstration banner and a link back to the landing page.
- The calculator shows time value and estimates after the monthly service fee.
- Commercial terms are read from `src/app/[lang]/q1/plans.ts`; both plan IDs and their terms are unchanged.
- Leads use the existing SMTP server action. Vercel Preview validates the form but never sends mail and never records campaign events.
- WhatsApp is a click to Tevel's published business number. Confirm this number accepts WhatsApp before running ads; a click is not a confirmed lead.

## Campaign URLs and measurement

Example: `https://dfus.tevel.space/q1?utm_source=facebook&utm_medium=paid_social&utm_campaign=dfus_il`

Use non-personal UTM values; use letters, digits and `_.~-`. `fbclid` is not stored or passed on; it is used only as a fallback indicator that the source is Facebook. No name, phone, image name, calculator input, message content or full URL is included in the tracked payload.

| Event | Meaning |
| --- | --- |
| campaign_view | Campaign landing page mounted |
| campaign_cta | Call-to-action clicked (label distinguishes section and plan) |
| campaign_demo | Click through to the standalone demonstration |
| campaign_demo_step | Demo step or interaction |
| campaign_calculator | First manual edit or click on the sample |
| campaign_form_start | First form input |
| campaign_lead | A valid form was accepted by the SMTP service |
| campaign_whatsapp | A WhatsApp link was clicked, not a verified lead |

First-party events go to the existing `/api/track` endpoint; they honor Global Privacy Control and the existing opt-out. The admin print Analytics page reports visits, form starts, successful form sends and WhatsApp clicks by source/campaign, counted by session. It is attribution for the landing page only; paid customers and WhatsApp conversations are not inferred.

For Meta Ads, only after validating the applicable consent setup and the owner's Pixel/Dataset, map the optional existing `dataLayer` event `campaign_lead` to Meta `Lead`. Keep `campaign_whatsapp` separate. No Meta Pixel, GTM script or Conversions API is installed by this change. Before paid traffic, verify a real consented submission and a test event in Meta Events Manager once configured.
