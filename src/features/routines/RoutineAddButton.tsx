"use client";

import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { routinePrice, type Routine } from "@/data/routines";
import { track } from "@/lib/analytics";
import { useHydrated, useStore } from "@/lib/store";
import { missingFromCart, useAddRoutine } from "./useAddRoutine";

/**
 * "Add the routine": adds the products that are missing from the cart and opens the cart.
 * The label follows the cart: both missing, one missing ("Add Hair Root 2.0, save ₹400"), or none.
 * `source` names the surface for analytics (routine page, product page, cart, home band, landing page).
 */
export function RoutineAddButton({
  routine,
  source,
  className = "",
  withPrice = false,
  onAdd,
}: {
  routine: Routine;
  source: string;
  className?: string;
  /** Show the routine price on the button. */
  withPrice?: boolean;
  onAdd?: (added: string[]) => void;
}) {
  const add = useAddRoutine();
  const cart = useStore((s) => s.cart);
  const hydrated = useHydrated();
  // Before the saved cart loads, render as if nothing is in it, so server and client HTML match.
  const missing = hydrated ? missingFromCart(routine, cart) : routine.slugs;
  const { price, saves } = routinePrice(routine);

  const label =
    missing.length === 2
      ? `Add the routine${withPrice ? ` · ${formatINR(price)}` : ""}`
      : missing.length === 1
        ? `Add ${PRODUCT_BY_SLUG[missing[0]]?.name.replace("™", "") ?? "the other one"}, save ${formatINR(saves)}`
        : "Routine in your cart";

  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={() => {
        const added = add(routine);
        track("routine_add", { routine: routine.id, source, added });
        onAdd?.(added);
      }}
      aria-label={missing.length ? `${label}: ${routine.name}` : `${routine.name} is in your cart. Open the cart`}
    >
      {label}
    </button>
  );
}
