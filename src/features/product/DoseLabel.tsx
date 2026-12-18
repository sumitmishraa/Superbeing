/** The "Full label" table on the product page. */

import { type Product } from "@/data/products";

/** The back of the pack as a table: every active, every dose, per serve. Tone steps, no rules. */
export function DoseLabel({ product: p, className = "" }: { product: Product; className?: string }) {
  const hasProprietary = p.formula.some((g) => g.items.some((i) => i.dose === "Not disclosed"));
  return (
    <div className={className} data-label>
      <p className="c-note">
        Per serve: {p.serve}. {p.packCount}.
      </p>
      <table className="mt-3 w-full border-separate border-spacing-0 text-[1rem]">
        <caption className="sr-only">Formula of {p.name}, amount per serve</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Active</th>
            <th scope="col">Per serve</th>
          </tr>
        </thead>
        {p.formula.map((g) => (
          <tbody key={g.group}>
            <tr>
              <th scope="rowgroup" colSpan={2} className="pt-5 pb-1.5 text-left font-display text-[1.0625rem] font-semibold text-[var(--c-ink)]">
                {g.group}
              </th>
            </tr>
            {g.items.map((i, n) => (
              <tr key={i.name} className={n % 2 === 0 ? "bg-[var(--c-raised)]" : ""}>
                <th scope="row" className="rounded-l-xl py-2.5 pr-4 pl-3 text-left font-normal">
                  {i.name}
                </th>
                <td className={`c-num rounded-r-xl py-2.5 pr-3 text-right font-semibold whitespace-nowrap ${i.dose === "Not disclosed" ? "text-[var(--c-soft)]" : ""}`}>
                  {i.dose === "Not disclosed" ? "Proprietary" : i.dose}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="c-note mt-4">
        {hasProprietary
          ? "One proprietary complex is listed by name. Its dose is not disclosed; every other active is."
          : "Nothing hidden in a blend. Every active is listed with its dose."}
      </p>
    </div>
  );
}
