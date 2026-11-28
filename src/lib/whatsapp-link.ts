/** wa.me links (click-to-chat, no WhatsApp Business API needed). Shared by server routes and the browser. */

/** Support number in international format without "+". PLACEHOLDER until the real number is confirmed. */
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919000000000";

/** Chat with Superbeing support, with a prefilled message. */
export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Share a message with anyone (the visitor picks the chat). */
export function shareOnWhatsApp(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
