"use client";

/** Tiny fetch helpers for the /api routes, plus a hook for the visitor's session. */

import { useCallback, useEffect, useState } from "react";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(path, {
    method: init?.method ?? (init?.body ? "POST" : "GET"),
    headers: init?.body ? { "content-type": "application/json" } : undefined,
    body: init?.body ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError((data as { error?: string } | null)?.error ?? "Something went wrong. Please try again.", res.status);
  return data as T;
}

/** Load-on-mount with reload; `error` is a friendly sentence. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!path);
  const reload = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    try {
      setData(await api<T>(path));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [path]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount; state updates arrive asynchronously
    void reload();
  }, [reload]);
  return { data, setData, error, loading, reload };
}

export interface Me {
  user: { id: string; phone: string | null; name: string | null; anonymous: boolean; referralCode: string | null };
  profile: { goals: string[]; format: string | null; budgetPerDay: number | null; language: string; depth: string; rejected: string[]; lifeMoment: string | null } | null;
  consent: { personalisation: boolean; analytics: boolean; marketing: boolean; whatsapp: boolean };
}

export function useMe() {
  return useApi<Me>("/api/me");
}

/** Attribution captured from the landing URL (utm_source, creator code, referral) for the order. */
export function attribution(): { source?: string; campaign?: string; creator?: string; referral?: string } {
  try {
    return JSON.parse(localStorage.getItem("sb-attr") ?? "{}");
  } catch {
    return {};
  }
}

export function captureAttribution(search: string) {
  const sp = new URLSearchParams(search);
  const next = {
    ...attribution(),
    ...(sp.get("utm_source") ? { source: sp.get("utm_source")! } : {}),
    ...(sp.get("utm_campaign") ? { campaign: sp.get("utm_campaign")! } : {}),
    ...(sp.get("creator") ? { creator: sp.get("creator")! } : {}),
    ...(sp.get("ref") ? { referral: sp.get("ref")! } : {}),
  };
  try {
    localStorage.setItem("sb-attr", JSON.stringify(next));
  } catch {
    /* private mode: attribution is best effort */
  }
}

/** wa.me link with a prefilled message (no WhatsApp Business API needed for click-to-chat). */
export const WHATSAPP_NUMBER = "919000000000"; // PLACEHOLDER: support number to be confirmed
export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
export function shareOnWhatsApp(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
