"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Delivery } from "@/lib/pricing";
import { formatINR } from "@/data/products";
import { useHydrated, useStore } from "@/lib/store";
import { api, attribution } from "@/lib/api";
import { track } from "@/lib/analytics";
import { PayDialog, type OrderRow } from "@/features/orders/TrackView";
import { MAX, cleanIndianMobile, cleanName, cleanPin, cleanText } from "@/lib/validate";
import { BillDetails } from "@/features/cart/BillDetails";
import { StickyPayBar } from "@/features/cart/StickyPayBar";
import { TrustRow } from "@/features/cart/TrustRow";
import { useBill } from "@/features/cart/useBill";
import { ADDRESS_FIELDS, CONTACT_FIELDS, placeForPin, validateCheckout, type CheckoutErrors, type CheckoutForm } from "./address";
import { AddressFields, ContactFields, DeliverySpeed, GiftNote, PaymentOptions, type Bind, type PayChoice, type PinInfo } from "./CheckoutFields";
import { OrderSummary } from "./OrderSummary";
import { StepChips, type Step } from "./StepChips";

/**
 * /checkout: contact, address, delivery speed and payment on the left; the order and bill on the
 * right; a pinned pay bar. The page's h1 is rendered by the route, so the big "Checkout" here is presentational.
 */
export function CheckoutView() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="wrap min-h-[70svh] py-16" aria-busy="true" />;
  return <Checkout />;
}

/** Starts the form from the saved address and profile, so returning shoppers see it filled in. */
function initialForm(): CheckoutForm {
  const { profile, addresses } = useStore.getState();
  const saved = addresses[0];
  const [first = "", ...rest] = (saved?.name || profile?.name || "").split(" ");
  return {
    first,
    last: rest.join(" "),
    email: profile?.email || "",
    phone: saved?.phone || profile?.phone || "",
    pin: saved?.pin || "",
    state: saved?.state || "",
    city: saved?.city || "",
    line1: saved?.line1 || "",
  };
}

/** Mounted only after saved state has loaded, so the form can start prefilled. */
function Checkout() {
  const router = useRouter();
  const placeOrder = useStore((s) => s.placeOrder);
  const [delivery, setDelivery] = useState<Delivery>("standard");
  const [payment, setPayment] = useState<PayChoice>("upi");
  const [alerts, setAlerts] = useState(false);
  const hasSubscription = useStore((s) => s.cart.some((l) => l.subscribe));
  const { lines, bill } = useBill(delivery, payment);
  const [f, setF] = useState<CheckoutForm>(initialForm);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [pinFilled, setPinFilled] = useState(false);
  const [gift, setGift] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [pin, setPin] = useState<PinInfo | null>(null);
  const [serverOrder, setServerOrder] = useState<OrderRow | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Serviceability for the typed PIN: delivery promise and COD eligibility.
  useEffect(() => {
    if (!/^\d{6}$/.test(f.pin)) return;
    let live = true;
    api<{ serviceability: PinInfo }>("/api/pincode/" + f.pin)
      .then((r) => live && setPin(r.serviceability))
      .catch(() => live && setPin(null));
    return () => {
      live = false;
    };
  }, [f.pin]);
  useEffect(() => track("checkout_start", {}), []);
  // Serviceability only applies to the PIN currently typed.
  const pinInfo = /^\d{6}$/.test(f.pin) ? pin : null;

  // Validated on every render to tick the step chips; errors only show after a submit.
  const problems = validateCheckout(f);
  const contactDone = CONTACT_FIELDS.every((k) => !problems[k]);
  const addressDone = ADDRESS_FIELDS.every((k) => !problems[k]);
  const steps: Step[] = [
    { id: "co-contact", label: "Contact", done: contactDone },
    { id: "co-address", label: "Address", done: addressDone },
    { id: "co-payment", label: "Payment", done: contactDone && addressDone },
  ];

  /** Updates one field; a PIN also fills state and city, but only where they are still empty. */
  const update = (k: keyof CheckoutForm, value: string) => {
    const next = { ...f, [k]: value };
    if (k === "pin") {
      const place = placeForPin(value);
      const fillState = !f.state && place.state;
      const fillCity = !f.city && place.city;
      if (fillState) next.state = place.state!;
      if (fillCity) next.city = place.city!;
      if (fillState || fillCity) setPinFilled(true);
    }
    setF(next);
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const bind: Bind = (k) => ({
    id: `co-${k}`,
    value: f[k],
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `co-${k}-err` : undefined,
    // PIN keeps digits only, at most six.
    onChange: (e) => update(k, k === "pin" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) return document.getElementById(`co-${first}`)?.focus();
    setPlacing(true);
    setOrderError(null);
    const address = {
      name: [cleanName(f.first), cleanName(f.last)].filter(Boolean).join(" "),
      phone: cleanIndianMobile(f.phone)!,
      line1: cleanText(f.line1, MAX.line),
      city: cleanText(f.city, MAX.city),
      state: f.state,
      pin: cleanPin(f.pin)!,
    };
    const { cart, coupon } = useStore.getState();
    api<{ order: OrderRow; nextStep: "pay" | "confirm-cod" }>("/api/orders", { body: { lines: cart, coupon, delivery, payment, address, giftNote: gift ? giftNote : undefined, whatsappAlerts: hasSubscription && alerts, attribution: attribution() } })
      .then((r) => {
        track("order_placed", { payment, total: r.order.total });
        if (r.nextStep === "pay") setServerOrder(r.order);
        else finish(r.order, address);
      })
      .catch((err: Error) => {
        setOrderError(err.message);
        setPlacing(false);
      });
  };

  /** Clears the cart and keeps a local copy of the server's order (same id) for the account page. */
  const finish = (o: OrderRow, address = { name: o.address.name, phone: o.address.phone, line1: o.address.line1, city: o.address.city, state: o.address.state, pin: o.pin }) => {
    placeOrder(address, delivery, gift ? giftNote : undefined, o.id, o.total);
    router.push("/checkout/success?order=" + o.id);
  };

  if (lines.length === 0 && !placing) {
    return (
      <div className="wrap min-h-[60svh] pt-16 pb-24">
        <p className="h-display" aria-hidden="true">
          Checkout
        </p>
        <p className="mt-6 text-[1.0625rem]">Your cart is empty, so there is nothing to check out yet.</p>
        <Link href="/shop" className="btn mt-8">
          Shop all products
        </Link>
      </div>
    );
  }

  // v8: the button names the amount and the action, so nobody wonders what tapping it will do.
  const cod = payment === "cod" || payment === "partial-cod";
  const cta = placing
    ? "Placing your order…"
    : !contactDone
      ? "Add contact details"
      : !addressDone
        ? "Add address to continue"
        : cod
          ? `Place order · ${formatINR(bill.total)}`
          : `Pay ${formatINR(bill.total)} securely`;

  return (
    <div className="wrap pt-6 pb-10 lg:pt-12">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <p className="h-display" data-split aria-hidden="true">
          Checkout
        </p>
        <StepChips steps={steps} />
      </div>

      <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-8">
        {/* Order, savings and add-ons: first on phones, right column on desktop. */}
        <OrderSummary lines={lines} bill={bill} />

        <form id="checkout-form" className="min-w-0 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1" noValidate onSubmit={submit}>
          <ContactFields bind={bind} errors={errors} />
          <AddressFields bind={bind} errors={errors} pinFilled={pinFilled} hasCity={!!f.city} />
          <DeliverySpeed delivery={delivery} onChange={setDelivery} bill={bill} />
          {pinInfo && (
            <p className="mt-6 rounded-xl bg-off p-3 text-[0.875rem]" role="status">
              Delivers to {pinInfo.region} in {pinInfo.standardDays[0]}–{pinInfo.standardDays[1]} days{pinInfo.sameDay ? " (same day if ordered before 2pm)" : pinInfo.express ? " (express available)" : ""}. {pinInfo.cod ? "Cash on delivery available." : "Prepaid only for this PIN."}
            </p>
          )}
          <PaymentOptions value={payment} onChange={setPayment} pin={pinInfo} total={bill.total} />
          {hasSubscription && (
            <div className="mt-5 rounded-2xl bg-off p-4 ring-1 ring-line">
              <p className="font-semibold text-charcoal">Monthly auto-delivery</p>
              <p className="mt-1 text-[0.875rem] text-body">
                Your monthly items renew by UPI Autopay. You approve the mandate once in your UPI app; each month it charges only that month&apos;s order.
                {payment === "cod" || payment === "partial-cod" ? " Cash on delivery can't be used for monthly items: please choose UPI or card." : ""}
              </p>
              <label className="check mt-3 !py-0 text-[0.875rem]">
                <input type="checkbox" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />
                Send me a WhatsApp heads-up 3 days before each dispatch, so I can ship, skip or pause. (Recommended)
              </label>
            </div>
          )}
          {orderError && (
            <p className="mt-4 rounded-xl bg-accent-soft p-3 text-[0.9375rem] text-accent" role="alert">
              {orderError}
            </p>
          )}
          <GiftNote gift={gift} setGift={setGift} note={giftNote} setNote={setGiftNote} />
          {/* Desktop: the pay button also sits at the end of the form, where the eye already is. */}
          <button type="submit" className="btn mt-8 hidden w-full !min-h-14 !text-[1.0625rem] lg:flex" disabled={placing} aria-busy={placing}>
            {placing && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {cta}
          </button>
          <p className="mt-6 text-[0.8125rem] text-graphite">Food supplements are not for medicinal use.</p>
        </form>

        {/* The bill sits after the form on phones, under the order on desktop. */}
        <div className="min-w-0 space-y-5 self-start lg:col-span-5 lg:col-start-8 lg:row-start-2">
          <BillDetails bill={bill} />
          <TrustRow />
        </div>
      </div>

      {serverOrder && (
        <PayDialog
          order={serverOrder}
          open
          onClose={() => (setServerOrder(null), setPlacing(false), setOrderError("Payment not completed. Your cart is unchanged; you can try again or choose cash on delivery."))}
          onDone={(o) => (o.paymentStatus === "failed" ? (setServerOrder(null), setPlacing(false), setOrderError("Payment didn't go through and nothing was charged. Try again or pick another method.")) : finish(o))}
        />
      )}
      <StickyPayBar total={bill.total} saved={bill.savings.total}>
        <button type="submit" form="checkout-form" className="btn shrink-0 !px-5" disabled={placing} aria-busy={placing}>
          {placing && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {cta}
        </button>
      </StickyPayBar>
    </div>
  );
}
