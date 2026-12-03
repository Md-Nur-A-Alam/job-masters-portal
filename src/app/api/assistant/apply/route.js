import { addLog, clearPending, isLocal, readPending, writeDataWithBackup } from "@/lib/assistant/store";

// Writes a reviewed proposal into src/data (a backup of the old file goes to .assistant/backups).
export async function POST(request) {
  if (!isLocal(request)) return Response.json({ error: "Local only." }, { status: 403 });
  const { task } = await request.json();
  const p = await readPending(task);
  if (!p) return Response.json({ error: "Nothing to apply. Run the update first." }, { status: 404 });
  await writeDataWithBackup(p.file, p.next);
  await clearPending(task);
  await addLog({ kind: "update-applied", task, file: p.file, changes: p.changes.length });
  return Response.json({ ok: true, file: p.file });
}
