"use server";

import { headers } from "next/headers";
import { transport } from "@/lib/order-email";
import { plans } from "./plans";

type LeadResult = { status: "sent" | "preview" | "ignored" } | {
  status: "error";
  message: string;
  attempt: number;
  values: { name: string; phone: string; plan: string };
};
const failure = "לא הצלחנו לשלוח את הפנייה כרגע. נסו שוב בעוד כמה דקות.";
const sendAttempts = new Map<string, number>();
const hour = 60 * 60 * 1000;
let resetAt = 0;

export async function submitLead(previous: LeadResult | null, form: FormData): Promise<LeadResult> {
  if (form.get("website")) return { status: "ignored" };

  const rawName = form.get("name");
  const rawPhone = form.get("phone");
  const name = typeof rawName === "string" ? rawName.trim() : "";
  const phone = typeof rawPhone === "string" ? rawPhone.trim() : "";
  const plan = plans.find(({ id }) => id === form.get("plan"));

  const invalid = (message: string): LeadResult => ({
    status: "error",
    message,
    attempt: previous?.status === "error" ? previous.attempt + 1 : 1,
    values: { name: name.slice(0, 80), phone: phone.slice(0, 25), plan: plan?.id ?? "" },
  });

  if (name.length < 2 || name.length > 80 || /[\r\n]/.test(name)) {
    return invalid("הזינו שם מלא.");
  }
  const digits = phone.replace(/\D/g, "");
  if (phone.length > 25 || !/^\+?[\d ()-]+$/.test(phone) || digits.length < 9 || digits.length > 15) {
    return invalid("הזינו מספר טלפון תקין.");
  }
  if (!plan) return invalid("בחרו את המסלול שמעניין אתכם.");
  if (process.env.VERCEL_ENV === "preview") return { status: "preview" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  if (now >= resetAt) {
    sendAttempts.clear();
    resetAt = now + hour;
  }
  const attempts = sendAttempts.get(ip) ?? 0;
  if (attempts >= 5) return invalid("נשלחו יותר מדי פניות. נסו שוב מאוחר יותר.");
  sendAttempts.set(ip, attempts + 1);

  try {
    const to = process.env.NOTIFY_EMAIL;
    const mail = await transport();
    if (!to || !mail) {
      console.error("[q1] Lead delivery is not configured");
      return invalid(failure);
    }

    await mail.t.sendMail({
      from: mail.from("דפוס"),
      to,
      subject: `פנייה מדף תבל דפוס | ${plan.name}`,
      text: `שם: ${name}\nטלפון לחזרה: ${phone}\nמסלול: ${plan.name} (${plan.price} · ${plan.period})`,
    });
    return { status: "sent" };
  } catch (error) {
    console.error("[q1] Lead delivery failed", error instanceof Error ? error.name : "Unknown error");
    return invalid(failure);
  }
}
