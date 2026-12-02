/**
 * Checkout form shape, its validation (built on lib/validate.ts) and the PIN → state/city lookup
 * that pre-fills the address.
 */

import { MAX, cleanEmail, cleanIndianMobile, cleanName, cleanPin, cleanText } from "@/lib/validate";

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const each = (prefixes: string[], state: string): [string, string][] => prefixes.map((p) => [p, state]);

/**
 * India Post PIN prefixes (v8: every postal circle, not just eight metros). Longest prefix wins:
 * three digits cover the territories and states that share a two-digit circle, and name the city
 * only where one city owns the whole range. The state stays editable and is only filled when empty.
 */
const PIN_PREFIXES: [prefix: string, state: string, city?: string][] = [
  // Cities that own a whole three-digit range.
  ["560", "Karnataka", "Bengaluru"],
  ["400", "Maharashtra", "Mumbai"],
  ["411", "Maharashtra", "Pune"],
  ["600", "Tamil Nadu", "Chennai"],
  ["500", "Telangana", "Hyderabad"],
  ["700", "West Bengal", "Kolkata"],
  ["380", "Gujarat", "Ahmedabad"],
  ["160", "Chandigarh", "Chandigarh"],
  // Three-digit ranges inside another circle.
  ["403", "Goa"],
  ["194", "Ladakh"],
  ["396", "Dadra and Nagar Haveli and Daman and Diu"],
  ["605", "Puducherry"],
  ["737", "Sikkim"],
  ["744", "Andaman and Nicobar Islands"],
  ...each(["790", "791", "792"], "Arunachal Pradesh"),
  ...each(["793", "794"], "Meghalaya"),
  ["795", "Manipur"],
  ["796", "Mizoram"],
  ...each(["797", "798"], "Nagaland"),
  ["799", "Tripura"],
  ...each(["246", "247", "248", "249", "262", "263"], "Uttarakhand"),
  ...each(["814", "815", "816", "822", "825", "826", "827", "828", "829", "831", "832", "833", "834", "835"], "Jharkhand"),
  ...each(["501", "502", "503", "504", "505", "506", "507", "508", "509"], "Telangana"),
  // Two-digit postal circles.
  ["11", "Delhi", "Delhi"],
  ...each(["12", "13"], "Haryana"),
  ...each(["14", "15", "16"], "Punjab"),
  ["17", "Himachal Pradesh"],
  ...each(["18", "19"], "Jammu and Kashmir"),
  ...each(["20", "21", "22", "23", "24", "25", "26", "27", "28"], "Uttar Pradesh"),
  ...each(["30", "31", "32", "33", "34"], "Rajasthan"),
  ...each(["36", "37", "38", "39"], "Gujarat"),
  ...each(["40", "41", "42", "43", "44"], "Maharashtra"),
  ...each(["45", "46", "47", "48"], "Madhya Pradesh"),
  ["49", "Chhattisgarh"],
  ...each(["51", "52", "53"], "Andhra Pradesh"),
  ...each(["56", "57", "58", "59"], "Karnataka"),
  ...each(["60", "61", "62", "63", "64"], "Tamil Nadu"),
  ...each(["67", "68", "69"], "Kerala"),
  ...each(["70", "71", "72", "73", "74"], "West Bengal"),
  ...each(["75", "76", "77"], "Odisha"),
  ["78", "Assam"],
  ...each(["80", "81", "82", "83", "84", "85"], "Bihar"),
];

/** State and (where certain) city for a PIN, from the longest matching prefix. */
export function placeForPin(pin: string): { state?: string; city?: string } {
  let hit: (typeof PIN_PREFIXES)[number] | undefined;
  for (const row of PIN_PREFIXES) if (pin.startsWith(row[0]) && (!hit || row[0].length > hit[0].length)) hit = row;
  return hit ? { state: hit[1], city: hit[2] } : {};
}

export type CheckoutForm = { first: string; last: string; email: string; phone: string; pin: string; state: string; city: string; line1: string };
export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

/** Fields of each step, used to tick the step chips. */
export const CONTACT_FIELDS: (keyof CheckoutForm)[] = ["first", "phone"];
export const ADDRESS_FIELDS: (keyof CheckoutForm)[] = ["pin", "state", "city", "line1"];

/** Every problem with the form, keyed by field, in on-screen order (the first one gets focus). */
export function validateCheckout(f: CheckoutForm): CheckoutErrors {
  const e: CheckoutErrors = {};
  if (!cleanName(f.first)) e.first = "Enter your first name, using letters.";
  // Fewer required fields (Baymard): last name and email are optional, but must be valid if given.
  if (f.last.trim() && !cleanName(f.last)) e.last = "Use letters only, or leave it empty.";
  if (f.email.trim() && !cleanEmail(f.email)) e.email = "Enter an email like name@example.com, or leave it empty.";
  if (!cleanIndianMobile(f.phone)) e.phone = "Enter a 10-digit Indian mobile number.";
  if (!cleanPin(f.pin)) e.pin = "Enter a 6-digit PIN code.";
  if (!STATES.includes(f.state)) e.state = "Choose your state.";
  if (cleanText(f.city, MAX.city).length < 2) e.city = "Enter your city.";
  if (cleanText(f.line1, MAX.line).length < 6) e.line1 = "Enter your house, street and area.";
  return e;
}
