"use client";

/**
 * Order tracking, payment, cancel / return / refund, reorder, verified review and GST invoice
 * (Module 1 items 26–33, Module 36). Payments run through a mock UPI-first gateway locally; the
 * adapter shape matches Razorpay so the real gateway is a server-side swap.
 */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { api, useApi, whatsappLink } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { SampleBadge, Sheet, Verdict } from "@/components/sb/Kit";
import { PageHeader, WithRail } from "@/components/sb/PageHeader";

export interface OrderRow {
  id: string;
  placedAt: string;
  status: string;
  payment: string;
  paymentStatus: string;
  prepaidAmount: number;
  itemTotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  coupon: string | null;
  pin: string;
  gstin: string | null;
  lines: { slug: string; option: "standard" | "trial"; qty: number; subscribe: boolean; unitPrice: number }[];
  address: Record<string, string>;
  timeline: { status: string; at: string; note?: string }[];
}

const STEPS = ["placed", "packed", "shipped", "out-for-delivery", "delivered"];
const LABEL: Record<string, string> = { placed: "Placed", packed: "Packed", shipped: "Shipped", "out-for-delivery": "Out for delivery", delivered: "Delivered", cancelled: "Cancelled", "return-requested": "Return requested", refunded: "Refunded", rto: "Returned to us" };

/** Mock gateway: UPI first, then card / wallet / netbanking. "Fail" lets you test the retry path. */
export function PayDialog({ order, open, onClose, onDone }: { order: OrderRow; open: boolean; onClose: () => void; onDone: (o: OrderRow) => void }) {
  const [busy, setBusy] = useState(false);
  const pay = async (outcome: "success" | "fail") => {
    setBusy(true);
    track("payment_attempt", { method: order.payment });
    const r = await api<{ order: OrderRow }>(`/api/orders/${order.id}`, { body: { action: "pay", outcome } });
    setBusy(false);
    if (r.order.paymentStatus !== "failed") track("payment_success", { method: order.payment });
    onDone(r.order);
  };
  const amount = order.payment === "partial-cod" ? order.prepaidAmount : order.total;
  return (
    <Sheet open={open} onClose={onClose} title={`Pay ${formatINR(amount)}`}>
      <div className="space-y-3">
        <SampleBadge label="Test payment: no money moves" />
        <p className="text-[0.9375rem]">{order.payment === "partial-cod" ? `Pay ${formatINR(order.prepaidAmount)} now to confirm. The remaining ${formatINR(order.total - order.prepaidAmount)} is paid on delivery.` : `Order ${order.id}`}</p>
        <button type="button" disabled={busy} className="btn w-full" onClick={() => pay("success")}>
          {order.payment === "card" ? "Pay by card" : order.payment === "wallet" ? "Pay with wallet" : order.payment === "netbanking" ? "Pay by netbanking" : "Pay with any UPI app"}
        </button>
        <button type="button" disabled={busy} className="btn btn-outline w-full" onClick={() => pay("fail")}>
          Simulate a failed payment
        </button>
      </div>
    </Sheet>
  );
}

export function TrackView({ id }: { id: string }) {
  const { data, setData, error } = useApi<{ order: OrderRow }>(`/api/orders/${id}`);
  const [pay, setPay] = useState(false);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const add = useStore((s) => s.addToCart);
  if (error) return <div className="wrap py-20"><p>{error}</p><Link className="btn mt-6" href="/account">My account</Link></div>;
  if (!data) return <div className="wrap min-h-[60svh] py-20" aria-busy />;
  const o = data.order;
  const act = async (action: string, extra: Record<string, unknown> = {}) => {
    try {
      const r = await api<{ order: OrderRow }>(`/api/orders/${o.id}`, { body: { action, ...extra } });
      setData(r);
      setMsg(null);
      track("order_action", { action });
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const stepIndex = STEPS.indexOf(o.status);
  const reorder = () => {
    o.lines.forEach((l, i) => add(l.slug, { option: l.option, qty: l.qty, subscribe: l.subscribe, open: i === o.lines.length - 1 }));
    track("reorder", { id: o.id });
  };
  return (
    <div className="pb-24">
      <PageHeader
        crumbs={[{ href: "/account", label: "Account" }, { label: "Order" }]}
        title={`Order ${o.id}`}
        lead={`Placed ${new Date(o.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · ${formatINR(o.total)} · ${o.payment.toUpperCase().replace("-", " ")}`}
      />
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <ul className="divide-y divide-line rounded-3xl bg-surface ring-1 ring-line">
              {o.lines.map((l) => (
                <li key={l.slug + l.option} className="flex justify-between gap-3 p-4 text-[0.9375rem]">
                  <span>{PRODUCT_BY_SLUG[l.slug]?.name} <span className="text-graphite">· {l.option === "trial" ? "trial" : "pack"} × {l.qty}{l.subscribe ? " · monthly" : ""}</span></span>
                  <span className="tnum">{formatINR(l.unitPrice * l.qty)}</span>
                </li>
              ))}
              <li className="flex justify-between p-4 text-[0.875rem] text-graphite"><span>Discount{o.coupon ? ` (${o.coupon})` : ""}</span><span className="tnum">−{formatINR(o.discount)}</span></li>
              <li className="flex justify-between p-4 text-[0.875rem] text-graphite"><span>Delivery</span><span className="tnum">{o.deliveryFee ? formatINR(o.deliveryFee) : "Free"}</span></li>
              <li className="flex justify-between p-4 font-semibold text-charcoal"><span>Total</span><span className="tnum">{formatINR(o.total)}</span></li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn" onClick={reorder}>Reorder</button>
              <Link className="btn btn-outline" href={`/invoice/${o.id}`}>GST invoice</Link>
              <a className="btn btn-off" href={whatsappLink(`Hi, I need help with order ${o.id}.`)} target="_blank" rel="noopener noreferrer">Help on WhatsApp</a>
            </div>
          </>
        }
      >

      {o.paymentStatus === "pending" && (
        <div className="mt-6 rounded-2xl bg-accent-soft p-5">
          <p className="font-medium text-accent">Payment pending</p>
          <button type="button" className="btn mt-3" onClick={() => setPay(true)}>Pay now</button>
        </div>
      )}
      {o.paymentStatus === "failed" && (
        <div className="mt-6 rounded-2xl bg-accent-soft p-5">
          <p className="font-medium text-accent">Payment didn&apos;t go through. Nothing was charged.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={() => setPay(true)}>Try again</button>
          </div>
        </div>
      )}
      {o.payment === "cod" && o.status === "placed" && !o.timeline.some((t) => t.status === "cod-confirmed") && (
        <div className="mt-6 rounded-2xl bg-off p-5">
          <p className="font-medium text-charcoal">Confirm cash on delivery</p>
          <p className="text-[0.875rem]">A quick confirmation helps us ship faster and avoid returns.</p>
          <button type="button" className="btn mt-3" onClick={() => act("confirm-cod")}>Yes, I&apos;ll pay on delivery</button>
        </div>
      )}

      <ol className="mt-8 grid grid-cols-5 gap-1" aria-label="Delivery progress">
        {STEPS.map((s, i) => (
          <li key={s} className="text-center">
            <div className={`h-2 rounded-full ${i <= stepIndex ? "bg-accent" : "bg-line"}`} />
            <p className={`mt-2 text-[0.75rem] ${i <= stepIndex ? "font-medium text-charcoal" : "text-graphite"}`}>{LABEL[s]}</p>
          </li>
        ))}
      </ol>
      {!STEPS.includes(o.status) && <div className="mt-4"><Verdict tone="neutral">{LABEL[o.status] ?? o.status}</Verdict></div>}

      <ul className="mt-6 space-y-1 text-[0.875rem]">
        {o.timeline.slice().reverse().map((t, i) => (
          <li key={i}><span className="tnum text-graphite">{new Date(t.at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}</span> · <span className="font-medium text-charcoal">{LABEL[t.status] ?? t.status.replace(/-/g, " ")}</span>{t.note ? ` · ${t.note}` : ""}</li>
        ))}
      </ul>

      <div className="mt-8 space-y-3">
          {["placed", "packed"].includes(o.status) && <button type="button" className="link-u text-[0.875rem]" onClick={() => act("cancel")}>Cancel order</button>}
          {o.status === "delivered" && (
            <form className="space-y-2 rounded-xl bg-off p-3" onSubmit={(e) => (e.preventDefault(), act("return", { reason }))}>
              <label htmlFor="ret" className="label block">Something wrong? Request a return or refund</label>
              <select id="ret" className="w-full rounded-lg border border-line bg-snow p-2 text-[0.875rem]" value={reason} onChange={(e) => setReason(e.target.value)}>
                <option value="">Choose a reason</option>
                <option>Damaged or leaking pack</option>
                <option>Wrong item received</option>
                <option>Seal broken on arrival</option>
                <option>Other</option>
              </select>
              <button type="submit" className="btn btn-sm" disabled={!reason}>Request</button>
            </form>
          )}
          {["placed", "packed", "shipped", "out-for-delivery"].includes(o.status) && (
            <button type="button" className="link-u block text-[0.8125rem] text-graphite" onClick={() => act("advance")}>Demo: move to next step</button>
          )}
          {msg && <p className="text-[0.875rem] text-accent" role="alert">{msg}</p>}
      </div>

      {o.status === "delivered" && <ReviewForm order={o} />}
      </WithRail>
      <PayDialog order={o} open={pay} onClose={() => setPay(false)} onDone={(r) => (setData({ order: r }), setPay(false))} />
    </div>
  );
}

function ReviewForm({ order }: { order: OrderRow }) {
  const [slug, setSlug] = useState(order.lines[0].slug);
  const [body, setBody] = useState("");
  const [taste, setTaste] = useState(4);
  const [conv, setConv] = useState(4);
  const [done, setDone] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/api/reviews", { body: { slug, orderId: order.id, body, taste, convenience: conv } });
      setDone("Thanks. Your review will appear after a quick moderation check.");
      track("review_submit", { slug });
    } catch (x) {
      setDone((x as Error).message);
    }
  };
  return (
    <section className="mt-12 rounded-2xl border border-line p-5">
      <h2 className="h-section">Review what you received</h2>
      <p className="text-[0.875rem] text-graphite">Verified purchase. Tell others about taste, convenience and format. Please don&apos;t describe health results.</p>
      {done ? (
        <p className="mt-3" role="status">{done}</p>
      ) : (
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={submit}>
          <select aria-label="Product" className="rounded-lg border border-line p-2" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {order.lines.map((l) => <option key={l.slug} value={l.slug}>{PRODUCT_BY_SLUG[l.slug]?.name}</option>)}
          </select>
          <div className="flex gap-4 text-[0.875rem]">
            <label>Taste <input type="range" min={1} max={5} value={taste} onChange={(e) => setTaste(Number(e.target.value))} /></label>
            <label>Convenience <input type="range" min={1} max={5} value={conv} onChange={(e) => setConv(Number(e.target.value))} /></label>
          </div>
          <textarea aria-label="Your review" className="rounded-lg border border-line p-2 md:col-span-2" rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1200} />
          <button className="btn btn-sm w-fit" type="submit" disabled={body.length < 10}>Submit review</button>
        </form>
      )}
    </section>
  );
}

/** Printable GST invoice (HSN 2106 90 99, 18% GST; CGST+SGST within Karnataka, IGST elsewhere). */
export function InvoiceView({ id }: { id: string }) {
  const { data } = useApi<{ order: OrderRow }>(`/api/orders/${id}`);
  if (!data) return <div className="wrap py-20" aria-busy />;
  const o = data.order;
  const intra = /^5[6-9]/.test(o.pin);
  const rows = o.lines.map((l) => {
    const gross = l.unitPrice * l.qty;
    const taxable = gross / 1.18;
    return { name: PRODUCT_BY_SLUG[l.slug]?.name ?? l.slug, qty: l.qty, taxable, tax: gross - taxable, gross };
  });
  const r2 = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const tax = rows.reduce((n, r) => n + r.tax, 0);
  return (
    <div className="wrap-narrow py-10 print:py-0">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display text-[1.5rem] font-bold text-charcoal">TAX INVOICE</p>
          <p className="text-[0.875rem]">Nuvexa Biotech Pvt. Ltd. · Bengaluru, Karnataka</p>
          <p className="text-[0.875rem] text-graphite">GSTIN: to be added at launch · FSSAI licence: to be added</p>
        </div>
        <button type="button" className="btn btn-sm print:hidden" onClick={() => print()}>Print / save PDF</button>
      </div>
      <SampleBadge label="Sample invoice" />
      <div className="mt-6 grid gap-4 text-[0.875rem] md:grid-cols-2">
        <p><span className="label block">Invoice</span>{o.id} · {new Date(o.placedAt).toLocaleDateString("en-IN")}</p>
        <p><span className="label block">Bill to</span>{o.address.name}, {o.address.line1}, {o.address.city}, {o.address.state} {o.pin}{o.gstin ? ` · GSTIN ${o.gstin}` : ""}</p>
      </div>
      <table className="mt-6 w-full text-left text-[0.875rem]">
        <thead className="border-b border-charcoal">
          <tr><th className="py-2">Item (HSN 21069099)</th><th>Qty</th><th className="text-right">Taxable</th><th className="text-right">{intra ? "CGST 9% + SGST 9%" : "IGST 18%"}</th><th className="text-right">Amount</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-line"><td className="py-2">{r.name}</td><td>{r.qty}</td><td className="tnum text-right">{r2(r.taxable)}</td><td className="tnum text-right">{r2(r.tax)}</td><td className="tnum text-right">{r2(r.gross)}</td></tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-4 ml-auto w-72 space-y-1 text-[0.875rem]">
        <div className="flex justify-between"><dt>Discount</dt><dd className="tnum">−{r2(o.discount)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd className="tnum">{r2(o.deliveryFee)}</dd></div>
        <div className="flex justify-between"><dt>Tax included</dt><dd className="tnum">{r2(tax)}</dd></div>
        <div className="flex justify-between border-t border-charcoal pt-1 font-semibold"><dt>Total</dt><dd className="tnum">₹{r2(o.total)}</dd></div>
      </dl>
      <p className="mt-10 text-[0.75rem] text-graphite">Food supplements. Not for medicinal use. Computer-generated invoice.</p>
    </div>
  );
}

export function TrackRoute() {
  return <TrackView id={useParams<{ id: string }>().id} />;
}
export function InvoiceRoute() {
  return <InvoiceView id={useParams<{ id: string }>().id} />;
}
