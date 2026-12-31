/** Counts requests per address in memory for one window. Addresses are forgotten when it ends or the app restarts. */
export function rateLimit(max: number, seconds: number, maxAddresses = 10_000) {
  const seen = new Map<string, { count: number; ends: number }>();
  const forget = (now: number) => { for (const [key, w] of seen) if (w.ends <= now) seen.delete(key); };
  setInterval(() => forget(Date.now()), seconds * 1000).unref();

  /** Seconds to wait, or 0 when the request may go ahead. */
  return (address: string) => {
    const now = Date.now();
    const key = address.includes(':') && !address.includes('.') ? address.split(':').slice(0, 4).join(':') : address; // one IPv6 customer has a whole /64
    let w = seen.get(key);
    if (!w || w.ends <= now) {
      seen.delete(key);
      if (seen.size >= maxAddresses) seen.delete(seen.keys().next().value!);
      seen.set(key, (w = { count: 0, ends: now + seconds * 1000 }));
    }
    return ++w.count > max ? Math.ceil((w.ends - now) / 1000) : 0;
  };
}
