/** Server-side access to the Laravel ERP API (base URL and key come from .env). */
const BASES = [
  process.env.LARAVEL_API_BASE ?? "",
  // used automatically when the primary host cannot be reached
  process.env.LARAVEL_API_FALLBACK ?? "http://rpt.inforerp.com",
].filter(Boolean);
const KEY = process.env.LARAVEL_API_KEY ?? "";

/** Host that answered last, so later calls skip a dead primary for a while. */
let preferred = 0;
let preferredAt = 0;
const RETRY_PRIMARY_MS = 60_000;

/**
 * Forwards a GET to the ERP API with the shared key; callers handle non-OK responses.
 * A network failure on one host (e.g. the local Laravel is not running) falls through to the next.
 */
export async function erpGet(path: string): Promise<Response> {
  if (preferred !== 0 && Date.now() - preferredAt > RETRY_PRIMARY_MS) preferred = 0;
  const order = BASES.map((_, i) => i).sort((a, b) => (a === preferred ? -1 : b === preferred ? 1 : a - b));
  let lastErr: unknown;
  for (const i of order) {
    try {
      const res = await fetch(`${BASES[i]}${path}`, {
        headers: { "X-Api-Key": KEY, Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (i !== preferred) {
        preferred = i;
        preferredAt = Date.now();
      }
      return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}
