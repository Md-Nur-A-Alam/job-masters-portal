import { Binary, Bot, BrainCircuit, Code2, Cpu, Database, GitBranch, Layers3, MonitorCog, Network, PenTool, Presentation, ShieldCheck, Sigma, Workflow } from "lucide-react";
import data from "@/data/topic-list.json";

// Display metadata for the topic-list subjects: group, icon and the matching Prep-map subjects for practice questions.
export const SUBJECT_META = {
  spl: { group: "programming", icon: Code2, prep: ["c-programming"] },
  oop: { group: "programming", icon: Layers3, prep: ["oop"] },
  ds: { group: "programming", icon: GitBranch, prep: ["data-structures"] },
  algo: { group: "theory", icon: Workflow, prep: ["algorithms"] },
  os: { group: "systems", icon: MonitorCog, prep: ["os"] },
  dbms: { group: "data", icon: Database, prep: ["dbms"] },
  net: { group: "systems", icon: Network, prep: ["networks"] },
  arch: { group: "systems", icon: Cpu, prep: ["digital-logic", "architecture"] },
  dm: { group: "theory", icon: Sigma, prep: ["discrete-math"] },
  toc: { group: "theory", icon: Binary, prep: ["toc"] },
  se: { group: "data", icon: PenTool, prep: ["software-eng", "web"] },
  ai: { group: "ai", icon: BrainCircuit, prep: ["ai", "ml", "dl"] },
  misc: { group: "data", icon: ShieldCheck, prep: [] },
  teach: { group: "interview", icon: Presentation, prep: ["pedagogy", "research", "interview"] },
};

export const GROUPS = [
  ["all", { en: "All", bn: "সব" }],
  ["programming", { en: "Programming", bn: "প্রোগ্রামিং" }],
  ["systems", { en: "Systems", bn: "সিস্টেম" }],
  ["theory", { en: "Theory & math", bn: "থিওরি ও গণিত" }],
  ["data", { en: "Data & software", bn: "ডেটা ও সফটওয়্যার" }],
  ["ai", { en: "AI & ML", bn: "এআই ও এমএল" }],
  ["interview", { en: "Interview", bn: "ইন্টারভিউ" }],
];

export const PRIO = { 1: ["Must", "rose"], 2: ["Should", "amber"], 3: ["Good to know", "slate"] };
export const KIND = { t: ["Theory", "slate"], m: ["Math", "indigo"], c: ["Code", "emerald"], d: ["Diagram", "sky"], v: ["Viva", "amber"] };
export const SRC = { N: ["Your list", "rose"], S: ["Syllabus", "sky"] };
export const TOTAL_WEIGHT = data.subjects.reduce((a, s) => a + s.weight, 0);
export const topicKey = (s, tp) => `${s.id}/${tp.t}`;
export const atomKey = (s, tp, a) => `${s.id}/${tp.t}/${a}`;
export const metaFor = (id) => SUBJECT_META[id] || { group: "data", icon: Bot, prep: [] };
export { data };
