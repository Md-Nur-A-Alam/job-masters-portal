// Daily practice log for the dashboard graph: { "YYYY-MM-DD": { a: attempts, c: correct } }.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function logAnswers(attempts, correct) {
  try {
    const log = JSON.parse(localStorage.getItem("qlog")) || {};
    const k = dayKey();
    log[k] = { a: (log[k]?.a || 0) + attempts, c: (log[k]?.c || 0) + correct };
    localStorage.setItem("qlog", JSON.stringify(log));
  } catch {}
}
