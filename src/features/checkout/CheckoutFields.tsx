"use client";

import { formatINR } from "@/data/products";
import { COD_FEE, EXPRESS_FEE, type Delivery, type Quote } from "@/lib/pricing";
import { MAX } from "@/lib/validate";
import { Field, Icon } from "@/components/ui";
import { STATES, type CheckoutErrors, type CheckoutForm } from "./address";

/** The checkout form's fieldsets: contact, address, delivery speed, payment and gift note. */

/** Props that wire one input to the checkout form state (see `bind` in CheckoutView). */
type BoundField = {
  id: string;
  value: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
};
export type Bind = (k: keyof CheckoutForm) => BoundField;

export function ContactFields({ bind, errors }: { bind: Bind; errors: CheckoutErrors }) {
  return (
    <fieldset id="co-contact" className="scroll-mt-28">
      <legend className="h-section mb-4">1 · Contact</legend>
      <div className="grid gap-1.5 sm:grid-cols-2">
        <Field id="co-first" label="First name" error={errors.first}>
          <input {...bind("first")} autoComplete="given-name" maxLength={MAX.name} />
        </Field>
        <Field id="co-last" label="Last name (optional)" error={errors.last}>
          <input {...bind("last")} autoComplete="family-name" maxLength={MAX.name} />
        </Field>
        <Field id="co-phone" label="Mobile" error={errors.phone}>
          <input {...bind("phone")} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile" maxLength={16} />
        </Field>
        <Field id="co-email" label="E-mail for your invoice (optional)" error={errors.email}>
          <input {...bind("email")} type="email" autoComplete="email" maxLength={MAX.email} />
        </Field>
      </div>
    </fieldset>
  );
}

/** `pinFilled` shows a note that state and city came from the PIN. */
export function AddressFields({ bind, errors, pinFilled, hasCity }: { bind: Bind; errors: CheckoutErrors; pinFilled: boolean; hasCity: boolean }) {
  return (
    <fieldset id="co-address" className="mt-10 scroll-mt-28">
      <legend className="h-section mb-4">2 · Delivery address</legend>
      <div className="grid gap-1.5 sm:grid-cols-2">
        <Field id="co-pin" label="PIN code" error={errors.pin}>
          <input {...bind("pin")} inputMode="numeric" autoComplete="postal-code" className="tnum" />
        </Field>
        <Field id="co-state" label="State" error={errors.state} chevron>
          <select {...bind("state")} autoComplete="address-level1">
            <option value="">Choose</option>
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field id="co-city" label="City" error={errors.city}>
          <input {...bind("city")} autoComplete="address-level2" maxLength={MAX.city} />
        </Field>
        <Field id="co-line1" label="House, street and area" error={errors.line1}>
          <input {...bind("line1")} autoComplete="street-address" maxLength={MAX.line} />
        </Field>
      </div>
      {pinFilled && (
        <p className="mt-2 text-[0.8125rem] text-graphite" role="status">
          We filled in your state{hasCity ? " and city" : ""} from the PIN. Please check them.
        </p>
      )}
    </fieldset>
  );
}

export function DeliverySpeed({ delivery, onChange, bill }: { delivery: Delivery; onChange: (d: Delivery) => void; bill: Quote }) {
  return (
    <fieldset className="mt-10">
      <legend className="h-section mb-2">Delivery speed</legend>
      <label className="radio-row">
        <input type="radio" name="delivery" checked={delivery === "standard"} onChange={() => onChange("standard")} />
        <span>
          <span className="block text-[1rem]">Standard delivery</span>
          <span className="block text-[0.8125rem] text-graphite">3–5 business days. Free from ₹2,999.</span>
        </span>
        <span className={`tnum text-[1rem] ${bill.deliveryFee === 0 ? "font-semibold text-save" : ""}`}>{bill.deliveryFee ? formatINR(bill.deliveryFee) : "FREE"}</span>
      </label>
      <label className="radio-row">
        <input type="radio" name="delivery" checked={delivery === "express"} onChange={() => onChange("express")} />
        <span>
          <span className="block text-[1rem]">Express delivery</span>
          <span className="block text-[0.8125rem] text-graphite">1–2 business days in metro cities.</span>
        </span>
        <span className="tnum text-[1rem]">+{formatINR(EXPRESS_FEE)}</span>
      </label>
    </fieldset>
  );
}

export type PayChoice = "upi" | "card" | "wallet" | "netbanking" | "cod" | "partial-cod";
export interface PinInfo {
  cod: boolean;
  partialCod: boolean;
  codLimit: number;
  standardDays: [number, number];
  express: boolean;
  sameDay: boolean;
  region: string;
}

/** UPI first (most Indian online payments), then cards, wallets, netbanking; COD only where the PIN allows. */
export function PaymentOptions({ value, onChange, pin, total }: { value: PayChoice; onChange: (v: PayChoice) => void; pin: PinInfo | null; total: number }) {
  const limit = pin?.codLimit ?? 5000;
  const codOk = !pin || (pin.cod && total <= limit);
  const options: [PayChoice, string, string, boolean][] = [
    ["upi", "UPI", `Opens your UPI app. No extra fee: \u20b9${COD_FEE} less than cash on delivery.`, true],
    ["card", "Credit or debit card", "Visa, Mastercard, RuPay. No extra fee.", true],
    // v8: wallets folded into UPI (Paytm and PhonePe pay by UPI), so the list is five short choices.
    ["netbanking", "Netbanking", "All major banks. No extra fee.", true],
    ["partial-cod", "\u20b999 now, rest on delivery", "No cash-handling fee, and no confirmation call.", !pin || pin.partialCod],
    ["cod", `Cash or UPI on delivery (+\u20b9${COD_FEE})`, pin && !pin.cod ? "Not available for this PIN code." : total > limit ? "Available up to \u20b9" + limit + "." : `Pay the courier when it arrives. \u20b9${COD_FEE} cash-handling fee.`, codOk],
  ];
  return (
    <fieldset id="co-payment" className="mt-10 scroll-mt-28">
      <legend className="h-section mb-2">3 · Payment</legend>
      {options.map(([id, label, hint, ok]) => (
        <label key={id} className={"radio-row " + (ok ? "" : "cursor-default text-graphite")} aria-disabled={!ok}>
          <input type="radio" name="pay" checked={value === id} disabled={!ok} onChange={() => onChange(id)} />
          <span>
            <span className="block text-[1rem]">
              {label}
              {id === "upi" && <span className="ml-2 rounded-full bg-save-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-save uppercase">Recommended</span>}
            </span>
            <span className="block text-[0.8125rem] text-graphite">{hint}</span>
            {id === "upi" && value === "upi" && (
              <span className="mt-2 flex flex-wrap gap-1.5" aria-label="Works with">
                {["Google Pay", "PhonePe", "Paytm", "BHIM", "Any UPI app"].map((a) => (
                  <span key={a} className="rounded-full bg-off px-2.5 py-1 text-[0.75rem] text-charcoal">
                    {a}
                  </span>
                ))}
              </span>
            )}
          </span>
          <span />
        </label>
      ))}
      {process.env.NODE_ENV !== "production" && <p className="mt-3 text-[0.8125rem] text-graphite">Test mode: payments go through a sample gateway and no money moves.</p>}
      <p className="mt-3 flex items-center gap-1.5 text-[0.8125rem] text-graphite">
        <Icon.Shield className="size-4" /> Payments are encrypted. We never see or store your card or UPI PIN.
      </p>
    </fieldset>
  );
}

export function GiftNote({ gift, setGift, note, setNote }: { gift: boolean; setGift: (v: boolean) => void; note: string; setNote: (v: string) => void }) {
  return (
    <fieldset className="mt-8">
      <legend className="sr-only">Extras</legend>
      <label className="check min-h-11">
        <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} aria-controls="co-gift" />
        This is a gift, add a note
      </label>
      {gift && (
        <Field id="co-gift" label="Gift note (printed on the packing slip)" className="mt-2">
          <textarea id="co-gift" value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={200} className="resize-y" />
        </Field>
      )}
    </fieldset>
  );
}
