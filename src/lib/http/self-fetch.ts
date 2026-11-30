export function resolveRequestOrigin(h: Pick<Headers, "get">): string {
  const host =
    firstValue(h.get("x-forwarded-host")) ?? firstValue(h.get("host"));
  if (!host) {
    return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  }

  const proto =
    firstValue(h.get("x-forwarded-proto")) ??
    (isLoopback(host) ? "http" : "https");

  return `${proto}://${host}`;
}

function firstValue(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim();
  return first ? first : null;
}

function isLoopback(host: string): boolean {
  const hostname = host.replace(/:\d+$/, "");
  return (
    hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]"
  );
}
