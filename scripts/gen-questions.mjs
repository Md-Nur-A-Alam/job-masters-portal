// Generates computed (verifiable) questions into content-bank/<topic>/q-gen.json. Deterministic: same seeds, same output.
// Run: node scripts/gen-questions.mjs   (then node scripts/build-bank.mjs)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as hw from "./gen/hardware.mjs";
import * as sw from "./gen/software.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content-bank");
const jobs = {
  "number-systems": hw.numberSystems, "digital-logic": hw.digitalLogic, "computer-architecture": hw.computerArchitecture,
  networking: sw.networking, dsa: sw.dsa, programming: sw.programming, "operating-system": sw.operatingSystem,
  security: sw.security, "dbms-sql": sw.dbmsSql, math: sw.math,
};
let total = 0;
for (const [topic, fn] of Object.entries(jobs)) {
  const rows = fn();
  const dir = path.join(root, topic);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "q-gen.json"), JSON.stringify(rows));
  console.log(topic.padEnd(22), rows.length);
  total += rows.length;
}
console.log("generated:", total);
