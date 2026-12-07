import { campaignCopy, type CampaignLocale } from "./copy";

export const managedPrice = 399;

export function campaignPlans(lang: CampaignLocale) {
  const t = campaignCopy[lang];
  return [
    {
      id: "self-managed",
      name: t.selfName,
      price: "4,500 ₪",
      period: t.selfPeriod,
      details: [
        t.self1,
        t.self2,
        t.self3,
      ],
    },
    {
      id: "managed",
      name: t.managedName,
      price: `${managedPrice} ₪`,
      period: t.managedPeriod,
      details: [
        t.managed1,
        t.managed2,
        t.managed3,
        t.managed4,
        t.managed5,
      ],
    },
  ] as const;
}
