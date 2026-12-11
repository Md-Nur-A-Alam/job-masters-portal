import { guard, isAuthed, isLocal } from "@/lib/assistant/store";
import { clean, mode, readProgress, writeProgress } from "@/lib/planner/store";

// GET → current ticks plus whether this browser may save. POST { topics, questions } → saves them.
export async function GET(request) {
  try {
    const progress = await readProgress();
    return Response.json({ progress, mode: mode(), canSave: isAuthed(request) && mode() !== "readonly", local: isLocal(request) });
  } catch (e) {
    return Response.json({ error: e.message, mode: mode() }, { status: 500 });
  }
}

export async function POST(request) {
  const denied = guard(request);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Body must be JSON." }, { status: 400 }); }
  const data = clean(body);
  try {
    const saved = await writeProgress(data);
    return Response.json({ ok: true, progress: data, saved });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
