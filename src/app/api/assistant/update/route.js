import { activeProfile, clearPending, isLocal, readPending } from "@/lib/assistant/store";
import { TASK_NAMES, runTask } from "@/lib/assistant/tasks";

// GET returns pending proposals; POST {task} runs a web-search update and returns a proposal to review.
export async function GET(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const pending = {};
  for (const t of TASK_NAMES) {
    const p = await readPending(t);
    if (p) { const { next, ...rest } = p; pending[t] = rest; }
  }
  return Response.json({ pending });
}

export async function POST(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const { task, discard } = await request.json();
  if (!TASK_NAMES.includes(task)) return Response.json({ error: "Unknown task." }, { status: 400 });
  if (discard) { await clearPending(task); return Response.json({ ok: true }); }
  const profile = await activeProfile();
  if (!profile) return Response.json({ error: "Add a Gemini API key on the Settings page first." }, { status: 400 });
  try {
    const { next, ...proposal } = await runTask(task, profile);
    return Response.json({ proposal });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 502 });
  }
}
