/**
 * WhatsApp Business messages through the Meta WhatsApp Cloud API.
 *
 * Every message is a pre-approved template (Meta requires templates for business-initiated messages):
 *   dispatch_reminder  "Your {{1}} refill ships on {{2}}. Reply SKIP or PAUSE, or manage it here: {{3}}"
 *   dispatched         "Your {{1}} refill is on its way. Track it: {{2}}"
 *   payment_failed     "We couldn't renew your {{1}} subscription. Update your UPI Autopay: {{2}}"
 *   superhero_reward   "Thanks for sharing your story, {{1}}. Your ₹{{2}} store credit: {{3}}"
 * Create these in WhatsApp Manager with the same names, then set WHATSAPP_TOKEN and WHATSAPP_PHONE_ID.
 * Without those variables nothing is sent: the message is logged as a dry run.
 * Only send to people who opted in to WhatsApp (consents.whatsapp).
 */

export type Template = "dispatch_reminder" | "dispatched" | "payment_failed" | "superhero_reward";

export interface SendResult {
  ok: boolean;
  dryRun: boolean;
  id?: string;
  error?: string;
}

const API_VERSION = "v21.0";

export async function sendWhatsApp(to: string, template: Template, params: string[]): Promise<SendResult> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const msisdn = to.replace(/\D/g, "").replace(/^(?=[6-9]\d{9}$)/, "91");
  if (!token || !phoneId) {
    console.info(`[whatsapp:dry-run] ${template} -> ${msisdn.slice(0, 4)}******${msisdn.slice(-2)}`, params);
    return { ok: true, dryRun: true };
  }
  try {
    const res = await fetch(`https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: msisdn,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_LANG ?? "en" },
          components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
        },
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
    return res.ok ? { ok: true, dryRun: false, id: body.messages?.[0]?.id } : { ok: false, dryRun: false, error: body.error?.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, dryRun: false, error: e instanceof Error ? e.message : "network error" };
  }
}
