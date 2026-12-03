import { AUTH_COOKIE, ON_VERCEL, authToken, isAuthed, isLocal, sameSecret } from "@/lib/assistant/store";

// GET: may this browser use the assistant? POST {password}: log in. DELETE: log out.
export async function GET(request) {
  return Response.json({ authed: isAuthed(request), local: isLocal(request), configured: !!process.env.ASSISTANT_PASSWORD, onVercel: ON_VERCEL });
}

const failures = new Map(); // ip -> { n, until }: slows down password guessing on a warm instance

export async function POST(request) {
  const pw = process.env.ASSISTANT_PASSWORD;
  if (!pw) return Response.json({ error: "Remote use is off: set ASSISTANT_PASSWORD in the host's environment variables, then redeploy." }, { status: 400 });
  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  const f = failures.get(ip);
  if (f && f.until > Date.now()) return Response.json({ error: "Too many wrong tries. Wait a minute and try again." }, { status: 429 });
  const { password = "" } = await request.json().catch(() => ({}));
  if (!sameSecret(password, pw)) {
    const n = (f?.n || 0) + 1;
    failures.set(ip, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  failures.delete(ip);
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return Response.json({ authed: true }, { headers: { "set-cookie": `${AUTH_COOKIE}=${authToken(pw)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}${secure}` } });
}

export async function DELETE() {
  return Response.json({ authed: false }, { headers: { "set-cookie": `${AUTH_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` } });
}
