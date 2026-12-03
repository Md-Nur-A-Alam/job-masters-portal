import { guard } from "@/lib/assistant/store";
import { indexSize, retrieve } from "@/lib/assistant/retrieve";

// GET ?q=... shows what the assistant would retrieve from the database (no AI call, no key needed).
export async function GET(request) {
  { const denied = guard(request); if (denied) return denied; }
  const q = new URL(request.url).searchParams.get("q") || "";
  const records = await retrieve(q);
  return Response.json({ q, indexed: await indexSize(), records: records.map(({ text, ...r }) => ({ ...r, preview: text.slice(0, 160) })) });
}
