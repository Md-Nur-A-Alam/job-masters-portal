import { promises as fs } from "fs";
import path from "path";

export { BANK, bankParams, bankTopic } from "./bank-meta";

export async function loadBank(id) {
  const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "content-bank", id);
  let lecture = null, questions = [];
  try { lecture = await fs.readFile(/*turbopackIgnore: true*/ path.join(dir, "lecture.md"), "utf8"); } catch {}
  try { questions = JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ path.join(process.cwd(), "public", "bank", `${id}.json`), "utf8")); } catch {}
  return { lecture, questions };
}
