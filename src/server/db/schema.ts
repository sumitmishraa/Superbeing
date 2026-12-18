/**
 * Operational database (Drizzle + libSQL/SQLite). Local file in development (.data/superbeing.db);
 * the same schema moves to Turso/libSQL or Postgres for production.
 *
 * Product facts are NOT stored here: the catalogue and truth graph stay in version-controlled
 * TypeScript (src/data) so a formula change is a reviewed diff, never a silent row edit.
 * Every timestamp is an ISO-8601 string in UTC. Seeded demo rows carry demo = 1.
 */

import { sqliteTable, text, integer, real, index, primaryKey } from "drizzle-orm/sqlite-core";

const json = <T>(name: string) => text(name, { mode: "json" }).$type<T>();

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  phone: text("phone").unique(),
  name: text("name"),
  email: text("email"),
  anonymous: integer("anonymous", { mode: "boolean" }).notNull().default(true),
  referralCode: text("referral_code").unique(),
  referredBy: text("referred_by"),
  createdAt: text("created_at").notNull(),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
});

/** Customer Experience Twin (Module 14). Only written when the shopper has personalisation on. */
export const profiles = sqliteTable("profiles", {
  userId: text("user_id").primaryKey(),
  goals: json<string[]>("goals").notNull().default([]),
  format: text("format"),
  flavour: text("flavour"),
  budgetPerDay: integer("budget_per_day"),
  rejected: json<string[]>("rejected").notNull().default([]),
  language: text("language").notNull().default("en"),
  depth: text("depth").notNull().default("simple"),
  routinePref: text("routine_pref"),
  channel: text("channel").notNull().default("whatsapp"),
  lifeMoment: text("life_moment"),
  updatedAt: text("updated_at").notNull(),
});

export const consents = sqliteTable("consents", {
  userId: text("user_id").primaryKey(),
  personalisation: integer("personalisation", { mode: "boolean" }).notNull().default(false),
  analytics: integer("analytics", { mode: "boolean" }).notNull().default(true),
  marketing: integer("marketing", { mode: "boolean" }).notNull().default(false),
  whatsapp: integer("whatsapp", { mode: "boolean" }).notNull().default(false),
  updatedAt: text("updated_at").notNull(),
});

export const otps = sqliteTable("otps", {
  phone: text("phone").primaryKey(),
  code: text("code").notNull(),
  expiresAt: text("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
});

export const addresses = sqliteTable("addresses", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  line1: text("line1").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pin: text("pin").notNull(),
  createdAt: text("created_at").notNull(),
});

export interface OrderLineRow {
  slug: string;
  option: "standard" | "trial";
  qty: number;
  subscribe: boolean;
  unitPrice: number;
}
export interface TimelineStep {
  status: string;
  at: string;
  note?: string;
}

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    placedAt: text("placed_at").notNull(),
    status: text("status").notNull(), // placed | packed | shipped | out-for-delivery | delivered | cancelled | rto | return-requested | refunded
    payment: text("payment").notNull(), // upi | card | wallet | netbanking | cod | partial-cod
    paymentStatus: text("payment_status").notNull(), // pending | paid | cod-due | partially-paid | failed | refunded
    prepaidAmount: integer("prepaid_amount").notNull().default(0),
    itemTotal: integer("item_total").notNull(),
    discount: integer("discount").notNull(),
    deliveryFee: integer("delivery_fee").notNull(),
    total: integer("total").notNull(),
    coupon: text("coupon"),
    pin: text("pin").notNull(),
    zone: text("zone").notNull(),
    channel: text("channel").notNull().default("organic"),
    campaignId: text("campaign_id"),
    creatorId: text("creator_id"),
    referralCode: text("referral_code"),
    firstOrder: integer("first_order", { mode: "boolean" }).notNull().default(false),
    lines: json<OrderLineRow[]>("lines").notNull(),
    address: json<Record<string, string>>("address").notNull(),
    timeline: json<TimelineStep[]>("timeline").notNull(),
    gstin: text("gstin"),
    demo: integer("demo", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("orders_user").on(t.userId), index("orders_placed").on(t.placedAt)],
);

export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  slug: text("slug").notNull(),
  option: text("option").notNull().default("standard"),
  qty: integer("qty").notNull().default(1),
  everyDays: integer("every_days").notNull().default(30),
  nextShipAt: text("next_ship_at").notNull(),
  status: text("status").notNull(), // active | paused | cancelled
  createdAt: text("created_at").notNull(),
  skips: integer("skips").notNull().default(0),
  /** WhatsApp alert before each dispatch (needs consents.whatsapp too). */
  whatsappAlerts: integer("whatsapp_alerts", { mode: "boolean" }).notNull().default(true),
  /** UPI Autopay / e-mandate state from the payment gateway: pending | active | failed. */
  mandate: text("mandate").notNull().default("pending"),
  /** The nextShipAt a reminder was last sent for, so each dispatch gets one reminder. */
  remindedFor: text("reminded_for"),
});

export interface PantryIngredient {
  name: string;
  dose?: string;
}

export const pantry = sqliteTable(
  "pantry",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    slug: text("slug"),
    label: text("label").notNull(),
    brand: text("brand").notNull(),
    ingredients: json<PantryIngredient[]>("ingredients").notNull().default([]),
    servingsTotal: integer("servings_total").notNull(),
    servingsPerDay: real("servings_per_day").notNull().default(1),
    startedAt: text("started_at").notNull(),
    usedOverride: integer("used_override"),
    unopened: integer("unopened").notNull().default(0),
    batch: text("batch"),
    expiry: text("expiry"),
    owner: text("owner").notNull().default("me"),
    status: text("status").notNull().default("active"), // active | paused | finished | removed
    subscriptionId: text("subscription_id"),
    source: text("source").notNull().default("manual"), // order | manual | scan
    createdAt: text("created_at").notNull(),
  },
  (t) => [index("pantry_user").on(t.userId)],
);

export interface PlacementRow {
  slug: string;
  slot: string;
}
export const routines = sqliteTable("routines", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  placements: json<PlacementRow[]>("placements").notNull(),
  shareCode: text("share_code").unique(),
  createdAt: text("created_at").notNull(),
});

export const referrals = sqliteTable("referrals", {
  id: text("id").primaryKey(),
  referrerId: text("referrer_id").notNull(),
  code: text("code").notNull(),
  refereeId: text("referee_id"),
  status: text("status").notNull(), // clicked | signed-up | ordered | rewarded
  orderId: text("order_id"),
  createdAt: text("created_at").notNull(),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
});

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  orderId: text("order_id").notNull(),
  slug: text("slug").notNull(),
  taste: integer("taste"),
  convenience: integer("convenience"),
  format: integer("format"),
  packaging: integer("packaging"),
  routineFit: text("routine_fit"),
  body: text("body").notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  createdAt: text("created_at").notNull(),
});

export const events = sqliteTable(
  "events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: text("user_id"),
    sessionId: text("session_id"),
    name: text("name").notNull(),
    path: text("path"),
    props: json<Record<string, unknown>>("props"),
    at: text("at").notNull(),
    demo: integer("demo", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("events_name").on(t.name), index("events_at").on(t.at)],
);

export const campaigns = sqliteTable("campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  channel: text("channel").notNull(),
  creatorId: text("creator_id"),
  slug: text("slug"),
  spend: integer("spend").notNull(),
  startedAt: text("started_at").notNull(),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
});

export const creators = sqliteTable("creators", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  handle: text("handle").notNull(),
  code: text("code").notNull().unique(),
  commission: real("commission").notNull().default(0.12),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
});

export const coupons = sqliteTable("coupons", {
  code: text("code").primaryKey(),
  kind: text("kind").notNull(),
  rate: real("rate").notNull().default(0),
  flat: integer("flat").notNull().default(0),
  minOrder: integer("min_order").notNull().default(0),
  status: text("status").notNull(), // active | pending-approval | rejected
  firewall: json<Record<string, unknown>>("firewall"),
  createdAt: text("created_at").notNull(),
});

export const tickets = sqliteTable("tickets", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  orderId: text("order_id"),
  kind: text("kind").notNull(), // order | delivery | refund | product-use | complaint | adverse-event | expert
  message: text("message").notNull(),
  status: text("status").notNull().default("open"),
  priority: text("priority").notNull().default("normal"),
  createdAt: text("created_at").notNull(),
});

export const waitlist = sqliteTable("waitlist", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  contact: text("contact").notNull(),
  createdAt: text("created_at").notNull(),
});

/**
 * Build It With Us (v9): one vote per person per white-space idea. The composite primary key is
 * the one-vote rule, enforced by the database rather than by the API alone. Ideas live in
 * src/data/ideas.ts; only the id is stored.
 */
export const votes = sqliteTable(
  "votes",
  {
    userId: text("user_id").notNull(),
    idea: text("idea").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.idea] }), index("votes_idea_idx").on(t.idea)],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: json<unknown>("value").notNull(),
});

/** Superhero wall: customers share their experience and photos; approved stories earn store credit. */
export interface StoryPhoto {
  key: string;
  label: "before" | "now";
  type: string;
}
export const superheroStories = sqliteTable("superhero_stories", {
  id: text("id").primaryKey(),
  userId: text("user_id"),
  name: text("name").notNull(),
  city: text("city"),
  slug: text("slug").notNull(),
  weeks: integer("weeks").notNull(),
  story: text("story").notNull(),
  photos: json<StoryPhoto[]>("photos").notNull().default([]),
  phone: text("phone").notNull(),
  blurFace: integer("blur_face", { mode: "boolean" }).notNull().default(false),
  consents: json<Record<string, boolean>>("consents").notNull(),
  /** Lint hits on the story, for the moderator (never shown publicly). */
  flags: json<string[]>("flags").notNull().default([]),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  rewardCode: text("reward_code"),
  createdAt: text("created_at").notNull(),
  reviewedAt: text("reviewed_at"),
});

/** Bulk and business enquiries (gyms, clinics, corporate wellness, retail, gifting). */
export const bulkEnquiries = sqliteTable("bulk_enquiries", {
  id: text("id").primaryKey(),
  business: text("business").notNull(),
  contact: text("contact").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  buyerType: text("buyer_type").notNull(),
  gstin: text("gstin"),
  pan: text("pan"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pin: text("pin").notNull(),
  lines: json<{ slug: string; qty: number }[]>("lines").notNull(),
  neededBy: text("needed_by"),
  notes: text("notes"),
  status: text("status").notNull().default("new"), // new | quoted | won | lost
  createdAt: text("created_at").notNull(),
});
