"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { Icon } from "@/components/ui";
import { track } from "@/lib/analytics";

/**
 * Superbeing Superheroes: customers share how their routine is going, with photos if they like,
 * and get store credit once the team approves the story.
 *
 * Honesty rules (ASCI testimonials code):
 * - The wall shows real, approved submissions only. At launch it is empty and says so: no invented
 *   stories, no stock or AI "transformations".
 * - The reward is for sharing, never for a result, and the wall says that people were rewarded.
 * - No weight-loss or medical claims are published. Experiences vary, and the page says so.
 */

export const REWARD = 250;

interface Story {
  id: string;
  name: string;
  city: string | null;
  product: string | null;
  slug: string;
  weeks: number;
  story: string;
  photos: { n: number; label: "before" | "now" }[];
  blurFace: boolean;
}

const STEPS = [
  { t: "Share your story", d: "Tell us how your routine is going, in your own words. Add a Week 1 and a Now photo if you like." },
  { t: "We check it", d: "A real person reads every story and makes sure it is genuine and yours. Usually within three working days." },
  { t: `Get ₹${REWARD} credit`, d: "Once it is approved, your store-credit code arrives on WhatsApp. It is yours whatever your result." },
];

/** Two empty photo frames and a credit ticket: the shape of a story, without pretending to be one. */
function Frames({ dark = false }: { dark?: boolean }) {
  const frame = dark ? "border-white/30 bg-white/[0.04] text-white/70" : "border-charcoal/25 bg-surface text-graphite";
  return (
    <div aria-hidden className="relative mx-auto aspect-[5/4] w-full max-w-[30rem]">
      {[
        { label: "Week 1", cls: "left-0 top-6 -rotate-[5deg]" },
        { label: "Now", cls: "right-0 top-0 rotate-[4deg]" },
      ].map((f) => (
        <div key={f.label} className={`absolute w-[56%] rounded-[1.25rem] border-2 border-dashed p-3 shadow-[var(--shadow-soft)] ${frame} ${f.cls}`}>
          <div className={`grid aspect-[4/5] place-items-center rounded-xl ${dark ? "bg-white/[0.06]" : "bg-off"}`}>
            <span className="grid justify-items-center gap-2 text-center">
              <Icon.Camera className="size-8 opacity-70" />
              <span className="text-[0.75rem] font-medium">Your photo</span>
            </span>
          </div>
          <p className="mt-2.5 text-center font-display text-[1rem] font-semibold">{f.label}</p>
        </div>
      ))}
      <div className="absolute -top-3 left-[2%] z-10 flex -rotate-[3deg] items-center gap-3 rounded-2xl bg-haldi px-5 py-3 text-[var(--cta-ink)] shadow-[var(--shadow-lift)]">
        <span className="tnum font-display text-[1.5rem] leading-none font-bold" data-count>₹{REWARD}</span>
        <span className="text-[0.75rem] leading-tight font-medium">
          store credit
          <br />
          on WhatsApp
        </span>
      </div>
    </div>
  );
}

/** Home page band: what Superheroes is, in one screen. */
export function SuperheroBand() {
  return (
    <section className="bleed isolate overflow-hidden bg-night text-snow" aria-labelledby="hero-band-h" data-sweep>
      <span aria-hidden className="mega-crop absolute -right-[0.06em] -bottom-[0.2em] -z-10 text-snow/[0.05]">
        Superheroes
      </span>
      <div className="wrap section grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="hero-band-h" className="h2 !text-snow" data-split>
            Share your story. Get rewarded for it.
          </h2>
          <p className="lead mt-4 !text-snow/70">
            Two months into your routine? Tell us how it is going, add a Week 1 and a Now photo if you like, and get ₹{REWARD} store credit when your
            story is approved.
          </p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3" data-stagger>
            {STEPS.map((s, i) => (
              <li key={s.t} className="border-t border-white/15 pt-4">
                <span className="tnum text-[0.75rem] font-semibold text-sky-2">0{i + 1}</span>
                <p className="mt-1 font-semibold text-white">{s.t}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/superhero#share" className="btn" data-magnetic>
              Share your story
            </Link>
            <Link href="/superhero" className="btn btn-outline !text-white ![box-shadow:inset_0_0_0_1.5px_rgb(255_255_255/.6)] hover:!bg-white hover:!text-[#032859]">
              See the wall
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6" data-parallax="0.1">
          <Frames dark />
        </div>
      </div>
    </section>
  );
}

function Wall() {
  const [stories, setStories] = useState<Story[] | null>(null);
  useEffect(() => {
    fetch("/api/superhero")
      .then((r) => r.json())
      .then((d: { stories: Story[] }) => setStories(d.stories))
      .catch(() => setStories([]));
  }, []);

  if (stories === null) return <div className="h-48 animate-pulse rounded-3xl bg-off" aria-label="Loading stories" />;
  if (!stories.length)
    return (
      <div className="grid items-center gap-8 rounded-[1.75rem] bg-off p-6 ring-1 ring-line sm:p-10 md:grid-cols-2">
        <div>
          <p className="font-display text-[1rem] font-semibold text-accent">The wall</p>
          <h3 className="mt-2 font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-bold text-charcoal">Empty for now. Be the first Superhero.</h3>
          <p className="mt-3 max-w-[48ch] text-body">
            We only show real stories from real customers, after we have checked them. No stock photos, no made-up results. Yours could be the first one
            here.
          </p>
          <a href="#share" className="btn mt-6">
            Share your story
          </a>
        </div>
        <Frames />
      </div>
    );
  return (
    <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
      {stories.map((s) => (
        <li key={s.id} className="mb-4 break-inside-avoid rounded-2xl bg-surface p-4 ring-1 ring-line">
          {s.photos.length > 0 && (
            <div className={`grid gap-2 ${s.photos.length > 1 ? "grid-cols-2" : ""}`}>
              {s.photos.map((ph) => (
                <figure key={ph.n} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- streamed from our own API, sizes vary */}
                  <img src={`/api/superhero/photo?id=${s.id}&n=${ph.n}`} alt={`${s.name}, ${ph.label === "before" ? "week 1" : "now"}`} loading="lazy" className={`aspect-[4/5] w-full rounded-xl object-cover ${s.blurFace ? "blur-[2px]" : ""}`} />
                  <figcaption className="absolute top-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[0.6875rem] font-semibold text-white">{ph.label === "before" ? "Week 1" : "Now"}</figcaption>
                </figure>
              ))}
            </div>
          )}
          <blockquote className="mt-3 text-[0.9375rem] leading-relaxed text-body">&ldquo;{s.story}&rdquo;</blockquote>
          <p className="mt-3 text-[0.8125rem] text-graphite">
            <strong className="font-semibold text-charcoal">{s.name}</strong>
            {s.city ? `, ${s.city}` : ""} · {s.product?.replace("™", "")} · {s.weeks} weeks
          </p>
        </li>
      ))}
    </ul>
  );
}

const MAX_BYTES = 8 * 1024 * 1024;

function PhotoInput({ label, file, setFile, onTooBig }: { label: string; file: File | null; setFile: (f: File | null) => void; onTooBig: () => void }) {
  // A local preview URL for the chosen file, released when the file changes or the form goes away.
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  return (
    <label className="group relative grid aspect-[4/5] cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface text-center transition-colors hover:border-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label={`${label} photo`}
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          if (f && f.size > MAX_BYTES) {
            onTooBig();
            setFile(null);
          } else setFile(f);
        }}
      />
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of the visitor's own file
        <img src={url} alt={`${label} preview`} className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="grid justify-items-center gap-2 px-3 text-graphite">
          <Icon.Camera className="size-8" />
          <span className="font-semibold text-charcoal">{label}</span>
          <span className="text-[0.75rem]">JPEG, PNG or WebP, up to 8 MB</span>
        </span>
      )}
      {url && <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-1 text-[0.75rem] font-semibold text-white">{label} · tap to change</span>}
    </label>
  );
}

function ShareForm() {
  const [before, setBefore] = useState<File | null>(null);
  const [now, setNow] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [chars, setChars] = useState(0);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    if (before) fd.set("photo_before", before);
    if (now) fd.set("photo_now", now);
    try {
      const r = await fetch("/api/superhero", { method: "POST", body: fd });
      const d = (await r.json()) as { ok?: boolean; error?: string };
      if (!r.ok || !d.ok) throw new Error(d.error ?? "Something went wrong. Please try again.");
      setDone(true);
      track("superhero_submit", { photos: (before ? 1 : 0) + (now ? 1 : 0) });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className="rounded-[1.75rem] bg-off p-8 text-center ring-1 ring-line" role="status">
        <Icon.Check className="mx-auto size-10 text-veg" />
        <h3 className="mt-3 font-display text-[1.5rem] font-bold text-charcoal">Thank you. Your story is with us.</h3>
        <p className="mx-auto mt-2 max-w-[46ch] text-body">
          We read every story ourselves. Once yours is approved, your ₹{REWARD} store-credit code arrives on WhatsApp, usually within three working days.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-6 rounded-[1.75rem] bg-off p-5 ring-1 ring-line sm:p-8" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">
          <span>Your name (as you&apos;d like it shown)</span>
          <input name="name" required autoComplete="given-name" maxLength={80} />
        </label>
        <label className="field">
          <span>City (optional)</span>
          <input name="city" autoComplete="address-level2" maxLength={60} />
        </label>
        <label className="field">
          <span>Product you used</span>
          <select name="slug" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {PRODUCTS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name.replace("™", "")}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Weeks on it so far</span>
          <input name="weeks" type="number" inputMode="numeric" min={1} max={104} required defaultValue={8} />
        </label>
      </div>

      <label className="field">
        <span>
          Your story <span className="text-graphite">({chars}/600)</span>
        </span>
        <textarea
          name="story"
          rows={5}
          required
          minLength={40}
          maxLength={600}
          onChange={(e) => setChars(e.target.value.length)}
          placeholder="What made you start, how you take it, what you have noticed so far."
        />
      </label>

      <div>
        <p className="font-semibold text-charcoal">Photos (optional)</p>
        <p className="mt-1 text-[0.875rem] text-graphite">Two photos in similar light work best. We remove location data from every photo, and nothing is shown until we approve it.</p>
        <div className="mt-3 grid max-w-[28rem] grid-cols-2 gap-3">
          <PhotoInput label="Week 1" file={before} setFile={setBefore} onTooBig={() => setError("Please choose a photo of 8 MB or less.")} />
          <PhotoInput label="Now" file={now} setFile={setNow} onTooBig={() => setError("Please choose a photo of 8 MB or less.")} />
        </div>
        <label className="check mt-3">
          <input type="checkbox" name="blurFace" /> Soften my face on the wall
        </label>
      </div>

      <label className="field sm:max-w-[22rem]">
        <span>WhatsApp number (for your reward, never shown)</span>
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel-national" required placeholder="98765 43210" />
      </label>

      <fieldset className="grid gap-2 text-[0.875rem]">
        <legend className="mb-1 font-semibold text-charcoal">Please confirm</legend>
        <label className="check">
          <input type="checkbox" name="genuine" required /> This is my own, honest experience.
        </label>
        <label className="check">
          <input type="checkbox" name="adult" required /> I am 18 or older.
        </label>
        <label className="check">
          <input type="checkbox" name="ownPhotos" /> Any photos are of me, and I took them or own them.
        </label>
        <label className="check">
          <input type="checkbox" name="feature" required /> Superbeing may show my first name, city, story and photos on its site and social pages. I can ask for them
          to be removed at any time.
        </label>
      </fieldset>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
          {busy ? "Sending…" : "Share my story"}
        </button>
        <p className="text-[0.8125rem] text-graphite">
          By sharing, you agree to our{" "}
          <Link href="/privacy" className="link-u">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

export function SuperheroView() {
  return (
    <>
      <section className="bleed border-b border-line bg-off" aria-labelledby="superhero-h">
        <div className="wrap section grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="font-display text-[1rem] font-semibold text-accent">Superbeing Superheroes</p>
          <h1 id="superhero-h" className="page-title mt-4" data-split>
            Your story could be the next one on this wall.
          </h1>
          <p className="lead mt-5" data-rise>
            Share how your routine is going, with a Week 1 and a Now photo if you like. When we approve your story, ₹{REWARD} store credit lands on your
            WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#share" className="btn">
              Share your story
            </a>
            <a href="#wall" className="btn btn-outline">
              See the wall
            </a>
          </div>
        </div>
        <div className="lg:col-span-6" data-rise="0.15">
          <Frames />
        </div>
        </div>
      </section>

      <section className="bleed border-b border-line" aria-label="How it works">
        <ol className="wrap grid md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className={`py-8 md:py-12 ${i ? "border-t border-line md:border-t-0 md:border-l md:pl-10" : ""} ${i < 2 ? "md:pr-10" : ""}`}>
              <span className="tnum font-display text-[3.5rem] leading-none font-extrabold tracking-[-0.05em] text-accent">0{i + 1}</span>
              <h2 className="mt-4 font-display text-[1.375rem] font-bold text-charcoal">{s.t}</h2>
              <p className="mt-2 max-w-[36ch] text-body">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="wall" className="wrap section scroll-mt-28" aria-labelledby="wall-h">
        <h2 id="wall-h" className="h2" data-split>
          The wall
        </h2>
        <p className="lead mt-3">Real customers, in their own words. Everyone here received store credit for sharing. Experiences vary from person to person.</p>
        <div className="mt-8">
          <Wall />
        </div>
      </section>

      <section id="share" className="wrap section grid scroll-mt-28 gap-10 lg:grid-cols-12" aria-labelledby="share-h">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
          <h2 id="share-h" className="h2" data-split>
            Share your story
          </h2>
          <p className="lead mt-3">Five minutes, start to finish.</p>
          <ul className="mt-6 space-y-3 text-[0.9375rem] text-body">
            <li className="flex gap-3">
              <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Credit for sharing, whatever your result.
            </li>
            <li className="flex gap-3">
              <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Photos stay private until approved; location data is removed.
            </li>
            <li className="flex gap-3">
              <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Ask us to take your story down at any time.
            </li>
            <li className="flex gap-3">
              <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> We don&apos;t publish weight-loss or medical claims.
            </li>
          </ul>
          </div>
        </div>
        <div className="lg:col-span-8">
          <ShareForm />
        </div>
      </section>
    </>
  );
}
