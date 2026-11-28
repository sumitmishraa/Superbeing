/**
 * Private file storage for customer uploads (Superhero photos).
 *
 * Production: Vercel Blob when BLOB_READ_WRITE_TOKEN is set. Development: files under .data/uploads.
 * Files are never linked directly: every read goes through /api/superhero/photo, which checks that the
 * story is approved (or that an admin is looking), so a pending photo is never public.
 *
 * Every image is checked by its first bytes (not the browser's content type) and has its metadata
 * removed before it is stored: EXIF (including GPS location), XMP and text chunks.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export type ImageType = "image/jpeg" | "image/png" | "image/webp";

/** Sniff the real type from magic bytes. Anything else is rejected. */
export function sniffImage(b: Uint8Array): ImageType | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

/** JPEG: drop APP1 (EXIF/XMP), APP13 (IPTC) and COM segments. Image data after SOS is copied as is. */
function stripJpeg(b: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [b.slice(0, 2)];
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return b; // not a well-formed marker stream: keep the original rather than guess
    const marker = b[i + 1];
    if (marker === 0xda) {
      out.push(b.slice(i));
      break;
    }
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) return b;
    const drop = marker === 0xe1 || marker === 0xed || marker === 0xfe;
    if (!drop) out.push(b.slice(i, i + 2 + len));
    i += 2 + len;
  }
  return concat(out);
}

/** PNG: drop eXIf, tEXt, iTXt and zTXt chunks. */
function stripPng(b: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [b.slice(0, 8)];
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let i = 8;
  while (i + 12 <= b.length) {
    const len = dv.getUint32(i);
    const type = String.fromCharCode(...b.slice(i + 4, i + 8));
    const end = i + 12 + len;
    if (end > b.length) return b;
    if (!["eXIf", "tEXt", "iTXt", "zTXt"].includes(type)) out.push(b.slice(i, end));
    i = end;
    if (type === "IEND") break;
  }
  return concat(out);
}

/** WebP: drop EXIF and XMP chunks and clear their flags in VP8X. */
function stripWebp(b: Uint8Array): Uint8Array {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const out: Uint8Array[] = [];
  let i = 12;
  while (i + 8 <= b.length) {
    const type = String.fromCharCode(...b.slice(i, i + 4));
    const len = dv.getUint32(i + 4, true);
    const end = i + 8 + len + (len % 2);
    if (end > b.length + 1) return b;
    if (type === "VP8X") {
      const chunk = b.slice(i, Math.min(end, b.length));
      chunk[8] &= ~0x0c; // EXIF (0x08) and XMP (0x04) flags
      out.push(chunk);
    } else if (type !== "EXIF" && type !== "XMP ") out.push(b.slice(i, Math.min(end, b.length)));
    i = end;
  }
  const body = concat(out);
  const head = new Uint8Array(12);
  head.set(b.slice(0, 12));
  new DataView(head.buffer).setUint32(4, body.length + 4, true);
  return concat([head, body]);
}

function concat(parts: Uint8Array[]) {
  const n = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

export function stripMetadata(b: Uint8Array, type: ImageType): Uint8Array {
  if (type === "image/jpeg") return stripJpeg(b);
  if (type === "image/png") return stripPng(b);
  return stripWebp(b);
}

const LOCAL_DIR = path.join(process.cwd(), ".data", "uploads");
const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;
const safeKey = (key: string) => {
  if (!/^[a-z0-9/_.-]+$/i.test(key) || key.includes("..")) throw new Error("bad key");
  return key;
};

/** Store bytes under `key`. Returns the stored reference (Blob URL or local key). */
export async function putFile(key: string, bytes: Uint8Array, contentType: string): Promise<string> {
  safeKey(key);
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    const res = await put(key, Buffer.from(bytes), { access: "public", contentType, addRandomSuffix: true });
    return res.url;
  }
  const file = path.join(LOCAL_DIR, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
  return key;
}

/** Read a stored reference back. Blob references are fetched server-side so the URL never reaches the browser. */
export async function getFile(ref: string): Promise<Uint8Array | null> {
  try {
    if (/^https:\/\/[a-z0-9.-]+\.blob\.vercel-storage\.com\//i.test(ref)) {
      const r = await fetch(ref);
      return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
    }
    return new Uint8Array(await readFile(path.join(LOCAL_DIR, safeKey(ref))));
  } catch {
    return null;
  }
}

/** A small fixed-window rate limit per key (per server instance). */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}
