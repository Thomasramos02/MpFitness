export const dynamic = "force-dynamic";

const BACKEND = process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8080";

export async function POST(req: Request) {
  const url = `${BACKEND.replace(/\/$/, "")}/auth/login`;
  const body = await req.text();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": req.headers.get("content-type") || "application/json" },
    body,
    credentials: "include",
  });
  const text = await res.text();
  return new Response(text, { status: res.status, headers: { "content-type": res.headers.get("content-type") || "text/plain" } });
}
