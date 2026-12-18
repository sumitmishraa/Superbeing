"use client";

/**
 * Internal growth & profit console (Modules 61–63, 66): contribution waterfall, profit by SKU /
 * pincode / channel / creator / payment / zone, CAC with Day-45 repeat and Day-90 contribution,
 * the funnel, zero-result searches, support queue, waitlists, and the promotion firewall.
 */

import { useState } from "react";
import { api, useApi } from "@/lib/api";
import { SampleBadge, Verdict } from "@/components/sb/Kit";
import { CommunityAdmin } from "./CommunityAdmin";
import { CroPanel, type Cro } from "./CroPanel";
import { DemandPanel, TargetPanel, type Demand, type Target } from "./TargetDemand";

interface Rollup { key: string; label?: string; orders: number; revenue: number; contribution: number; margin: number; aov: number }
interface Admin {
  demoData: boolean;
  totals: { orders: number; customers: number; netRevenue: number; contribution: number; margin: number; aov: number; rtoRate: number; deliveredRate: number; refunds: number };
  waterfall: { key: string; value: number }[];
  bySku: Rollup[]; byPincode: Rollup[]; byChannel: Rollup[]; byZone: Rollup[]; byPayment: Rollup[]; byCreator: Rollup[];
  cac: { campaign: { id: string; name: string; channel: string; spend: number }; newCustomers: number; cac: number | null; firstOrderContribution: number; day45Repeat: number; day90ContributionPerCustomer: number; paybackOrders: number | null; verdict: "scale" | "hold" | "cut" }[];
  funnel: { name: string; n: number }[];
  zeroResultSearches: [string, number][];
  tickets: { id: string; kind: string; message: string; priority: string; createdAt: string }[];
  waitlist: { slug: string; n: number }[];
  coupons: { code: string; status: string; rate: number; minOrder: number }[];
  cro: Cro;
  demand: Demand[];
  target: Target;
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const WF_LABEL: Record<string, string> = { netRevenue: "Net revenue (ex-GST)", cogs: "COGS", packaging: "Packaging", paymentCost: "Payment cost", fulfilment: "Fulfilment", freight: "Freight", expectedRto: "Expected RTO", expectedReturns: "Returns / refunds", commission: "Commission", support: "Variable support", contribution: "Contribution profit" };

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  return (
    <form className="wrap max-w-[420px] py-20" onSubmit={async (e) => {
      e.preventDefault();
      try { await api("/api/admin", { body: { action: "login", password: pw } }); onDone(); } catch (x) { setErr((x as Error).message); }
    }}>
      <h1 className="h-display">Admin</h1>
      <label htmlFor="pw" className="label mt-6 block">Password</label>
      <input id="pw" type="password" className="mt-2 w-full rounded-lg border border-line p-3" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
      <button className="btn mt-4" type="submit">Sign in</button>
      {err && <p className="mt-3 text-accent" role="alert">{err}</p>}
      <p className="mt-6 text-[0.8125rem] text-graphite">Local default: superbeing-admin (set ADMIN_PASSWORD).</p>
    </form>
  );
}

function Table({ title, rows, label = "Key" }: { title: string; rows: Rollup[]; label?: string }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.contribution)));
  return (
    <section className="rounded-2xl border border-line p-4">
      <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">{title}</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[460px] text-[0.8125rem]">
          <thead className="text-left text-graphite"><tr><th className="py-1.5 font-medium">{label}</th><th className="text-right font-medium">Orders</th><th className="text-right font-medium">AOV</th><th className="text-right font-medium">Contribution</th><th className="text-right font-medium">Margin</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.slice(0, 12).map((r) => (
              <tr key={r.key}>
                <td className="py-1.5 pr-2">
                  <span className="text-charcoal">{r.label ?? r.key}</span>
                  <span className="mt-1 block h-1 rounded-full bg-off"><span className={`block h-1 rounded-full ${r.contribution < 0 ? "bg-accent" : "bg-save"}`} style={{ width: `${(Math.abs(r.contribution) / max) * 100}%` }} /></span>
                </td>
                <td className="tnum text-right">{r.orders}</td>
                <td className="tnum text-right">{inr(r.aov)}</td>
                <td className={`tnum text-right font-semibold ${r.contribution < 0 ? "text-accent" : "text-charcoal"}`}>{inr(r.contribution)}</td>
                <td className="tnum text-right">{pct(r.margin)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Firewall({ onCreated }: { onCreated: () => void }) {
  const [kind, setKind] = useState("coupon");
  const [rate, setRate] = useState("10");
  const [minOrder, setMinOrder] = useState("999");
  const [free, setFree] = useState(false);
  const [cac, setCac] = useState("");
  const [code, setCode] = useState("");
  const [res, setRes] = useState<{ verdict: "approve" | "needs-approval" | "reject"; margin: number; contribution: number; afterCac: number | null; reasons: string[] } | null>(null);
  const proposal = () => ({ kind, name: code || "Proposal", rate: Number(rate) / 100, minOrder: Number(minOrder), freeShipping: free, expectedCac: cac ? Number(cac) : undefined, code });
  const check = async () => setRes((await api<{ result: typeof res }>("/api/admin", { body: { action: "firewall", proposal: proposal() } })).result);
  const create = async () => {
    const r = await api<{ result: typeof res; created: boolean }>("/api/admin", { body: { action: "create-coupon", proposal: proposal() } });
    setRes(r.result);
    if (r.created) onCreated();
  };
  return (
    <section className="rounded-2xl border border-line p-4">
      <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Profitability firewall</h3>
      <p className="text-[0.8125rem] text-graphite">Every coupon, free-shipping rule, bundle, creator code or marketplace offer is tested at the worst-case mix (COD, regional freight) before launch.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[0.8125rem] md:grid-cols-3">
        <label>Type<select className="mt-1 w-full rounded border border-line p-1.5" value={kind} onChange={(e) => setKind(e.target.value)}>{["coupon", "free-shipping", "bundle", "creator-code", "marketplace-offer"].map((k) => <option key={k}>{k}</option>)}</select></label>
        <label>% off<input className="mt-1 w-full rounded border border-line p-1.5" inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
        <label>Min order ₹<input className="mt-1 w-full rounded border border-line p-1.5" inputMode="numeric" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} /></label>
        <label>Expected CAC ₹<input className="mt-1 w-full rounded border border-line p-1.5" inputMode="numeric" value={cac} onChange={(e) => setCac(e.target.value)} /></label>
        <label>Code<input className="mt-1 w-full rounded border border-line p-1.5 uppercase" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></label>
        <label className="check mt-5"><input type="checkbox" checked={free} onChange={(e) => setFree(e.target.checked)} /> Free shipping</label>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" className="btn btn-sm btn-outline" onClick={check}>Check economics</button>
        <button type="button" className="btn btn-sm" onClick={create} disabled={!code}>Create code</button>
      </div>
      {res && (
        <div className="mt-3 space-y-1 text-[0.875rem]" aria-live="polite">
          <Verdict tone={res.verdict === "approve" ? "good" : res.verdict === "reject" ? "stop" : "warn"}>{res.verdict === "approve" ? "Approved" : res.verdict === "reject" ? "Rejected" : "Needs approval"}</Verdict>
          <p>Contribution {inr(res.contribution)} · margin {pct(res.margin)}{res.afterCac != null ? ` · after CAC ${inr(res.afterCac)}` : ""}</p>
          <ul className="list-disc pl-5 text-graphite">{res.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}
    </section>
  );
}

export function AdminView() {
  const { data, error, reload } = useApi<Admin>("/api/admin");
  if (error?.includes("Sign in")) return <Login onDone={reload} />;
  if (error) return <div className="wrap py-20">{error}</div>;
  if (!data) return <div className="wrap py-20" aria-busy>Loading…</div>;
  const t = data.totals;
  const funnelMax = Math.max(1, ...data.funnel.map((f) => f.n));
  const wfMax = Math.max(...data.waterfall.map((w) => Math.abs(w.value)));
  return (
    <div className="wrap-wide space-y-6 pt-8 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-display">Growth & profit</h1>
        <div className="flex items-center gap-2">
          {data.demoData && <SampleBadge label="Includes demo orders" />}
          <button type="button" className="btn btn-sm btn-outline" onClick={async () => (await api("/api/admin", { body: { action: "reseed" } }), reload())}>Reset demo data</button>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        {[["Orders", String(t.orders)], ["Customers", String(t.customers)], ["Net revenue", inr(t.netRevenue)], ["Contribution", inr(t.contribution)], ["Margin", `${t.margin}%`], ["AOV", inr(t.aov)], ["COD RTO", `${t.rtoRate}%`], ["Delivered", `${t.deliveredRate}%`]].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-off p-3"><dt className="text-[0.75rem] text-graphite">{k}</dt><dd className="tnum font-display text-[1.375rem] font-semibold text-charcoal">{v}</dd></div>
        ))}
      </dl>

      <CroPanel cro={data.cro} onChange={reload} />

      <div className="grid gap-6 xl:grid-cols-2">
        <TargetPanel target={data.target} demo={data.demoData} />
        <DemandPanel demand={data.demand} />
      </div>

      <CommunityAdmin />

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line p-4">
          <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Contribution waterfall (all orders)</h3>
          <ul className="mt-3 space-y-1.5 text-[0.8125rem]">
            {data.waterfall.map((w) => (
              <li key={w.key} className="grid grid-cols-[150px_1fr_90px] items-center gap-2">
                <span className={w.key === "contribution" || w.key === "netRevenue" ? "font-semibold text-charcoal" : "text-body"}>{WF_LABEL[w.key]}</span>
                <span className="h-3 rounded-sm bg-off"><span className={`block h-3 rounded-sm ${w.key === "netRevenue" ? "bg-charcoal" : w.key === "contribution" ? "bg-save" : "bg-accent/70"}`} style={{ width: `${(Math.abs(w.value) / wfMax) * 100}%` }} /></span>
                <span className="tnum text-right">{w.key === "netRevenue" || w.key === "contribution" ? "" : "−"}{inr(w.value)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line p-4">
          <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Journey funnel (30 days)</h3>
          <ul className="mt-3 space-y-1.5 text-[0.8125rem]">
            {data.funnel.map((f) => (
              <li key={f.name} className="grid grid-cols-[150px_1fr_60px] items-center gap-2">
                <span className="text-body">{f.name.replace(/_/g, " ")}</span>
                <span className="h-3 rounded-sm bg-off"><span className="block h-3 rounded-sm bg-charcoal/80" style={{ width: `${(f.n / funnelMax) * 100}%` }} /></span>
                <span className="tnum text-right">{f.n.toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-line p-4">
        <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">CAC intelligence</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-[0.8125rem]">
            <thead className="text-left text-graphite"><tr><th className="py-1.5 font-medium">Campaign</th><th className="font-medium">Channel</th><th className="text-right font-medium">Spend</th><th className="text-right font-medium">New customers</th><th className="text-right font-medium">CAC</th><th className="text-right font-medium">1st-order contrib.</th><th className="text-right font-medium">Day-45 repeat</th><th className="text-right font-medium">Day-90 contrib./cust.</th><th className="text-right font-medium">Payback (orders)</th><th className="text-right font-medium">Call</th></tr></thead>
            <tbody className="divide-y divide-line">
              {data.cac.map((c) => (
                <tr key={c.campaign.id}>
                  <td className="py-1.5 text-charcoal">{c.campaign.name}</td><td>{c.campaign.channel}</td><td className="tnum text-right">{inr(c.campaign.spend)}</td><td className="tnum text-right">{c.newCustomers}</td><td className="tnum text-right">{c.cac != null ? inr(c.cac) : "n/a"}</td><td className="tnum text-right">{inr(c.firstOrderContribution)}</td><td className="tnum text-right">{pct(c.day45Repeat)}</td><td className="tnum text-right">{inr(c.day90ContributionPerCustomer)}</td><td className="tnum text-right">{c.paybackOrders ?? "n/a"}</td>
                  <td className="text-right"><Verdict tone={c.verdict === "scale" ? "good" : c.verdict === "cut" ? "stop" : "warn"}>{c.verdict}</Verdict></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[0.75rem] text-graphite">Ceiling rule: scale while Day-90 contribution per customer ≥ CAC; cut below 60% of CAC. Measured on delivered contribution, not follower counts.</p>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Table title="Profit by SKU" rows={data.bySku} label="SKU" />
        <Table title="Profit by channel" rows={data.byChannel} label="Channel" />
        <Table title="Profit by creator" rows={data.byCreator} label="Creator" />
        <Table title="Profit by pincode" rows={data.byPincode} label="PIN prefix" />
        <Table title="Profit by payment method" rows={data.byPayment} label="Payment" />
        <Table title="Shipping profitability by zone" rows={data.byZone} label="Zone" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Firewall onCreated={reload} />
        <section className="rounded-2xl border border-line p-4">
          <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Zero-result searches</h3>
          <ul className="mt-3 space-y-1 text-[0.875rem]">{data.zeroResultSearches.map(([q, n]) => <li key={q} className="flex justify-between"><span>&ldquo;{q}&rdquo;</span><span className="tnum">{n}</span></li>)}</ul>
          <h3 className="mt-6 font-display text-[1.125rem] font-semibold text-charcoal">Waitlists (demand before inventory)</h3>
          <ul className="mt-2 space-y-1 text-[0.875rem]">{data.waitlist.length ? data.waitlist.map((w) => <li key={w.slug} className="flex justify-between"><span>{w.slug}</span><span className="tnum">{w.n}</span></li>) : <li className="text-graphite">No sign-ups yet.</li>}</ul>
          <h3 className="mt-6 font-display text-[1.125rem] font-semibold text-charcoal">Coupons</h3>
          <ul className="mt-2 space-y-1 text-[0.875rem]">{data.coupons.length ? data.coupons.map((c) => <li key={c.code} className="flex justify-between"><span>{c.code} · {Math.round(c.rate * 100)}% from ₹{c.minOrder}</span><span>{c.status}</span></li>) : <li className="text-graphite">None created here yet.</li>}</ul>
        </section>
        <section className="rounded-2xl border border-line p-4">
          <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Support queue</h3>
          <ul className="mt-3 space-y-2 text-[0.8125rem]">
            {data.tickets.length ? data.tickets.map((tk) => (
              <li key={tk.id} className="rounded-lg bg-off p-2">
                <span className="flex justify-between"><span className="font-medium text-charcoal">{tk.kind}</span>{tk.priority === "urgent" && <Verdict tone="stop">urgent</Verdict>}</span>
                <span className="block text-graphite">{tk.message.slice(0, 120)}</span>
              </li>
            )) : <li className="text-graphite">Nothing open.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
