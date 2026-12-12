// Dynamic (interactive web) versions of the PDF lecture notes. `pdf` is the file under public/materials.
export const DYNAMIC_NOTES = [
  {
    id: "os",
    href: "/dynamic/os",
    pdf: "os/OS.pdf",
    title: { en: "Operating System", bn: "অপারেটিং সিস্টেম" },
    blurb: {
      en: "Every topic of the 14 scanned pages rewritten in order, with book page numbers, an interactive process-state diagram, scheduling and page-replacement simulators, a Banker's algorithm solver and the 20-question model test.",
      bn: "স্ক্যান করা ১৪ পাতার প্রতিটি টপিক ক্রম অনুযায়ী নতুন করে লেখা, বইয়ের পৃষ্ঠা নম্বর সহ। সাথে ইন্টারেক্টিভ স্টেট ডায়াগ্রাম, scheduling ও page-replacement সিমুলেটর, Banker's algorithm সলভার এবং ২০টি মডেল টেস্ট।",
    },
    pages: "634–647",
    ready: true,
  },
  {
    id: "dld",
    kind: "notes",
    href: "/dynamic/dld",
    pdf: "digital-logic/DLD.pdf",
    title: { en: "Digital Logic Design", bn: "ডিজিটাল লজিক ডিজাইন" },
    blurb: {
      en: "Plain notes of all 26 scanned pages in order, with book page numbers: gates, De Morgan, Boolean laws, K-map, adders, MUX/DEMUX, decoder, flip-flops, counters and both model tests.",
      bn: "স্ক্যান করা ২৬ পাতার সাধারণ নোট, ক্রম অনুযায়ী, বইয়ের পৃষ্ঠা নম্বর সহ: গেট, De Morgan, বুলিয়ান সূত্র, K-map, অ্যাডার, MUX/DEMUX, ডিকোডার, ফ্লিপ-ফ্লপ, কাউন্টার ও মডেল টেস্ট।",
    },
    pages: "410–435",
    ready: true,
  },
  {
    id: "ra",
    kind: "notes",
    href: "/dynamic/ra",
    pdf: "dbms/Relational-Algebra.pdf",
    title: { en: "Relational Algebra & SQL", bn: "রিলেশনাল অ্যালজেব্রা ও SQL" },
    blurb: {
      en: "Plain notes of all 16 scanned pages in order, with book page numbers: σ, Π, joins, SQL practice queries, Oracle PL/SQL (function, procedure, trigger), previous year questions with solutions and the model test.",
      bn: "স্ক্যান করা ১৬ পাতার সাধারণ নোট, ক্রম অনুযায়ী, বইয়ের পৃষ্ঠা নম্বর সহ: σ, Π, join, SQL প্র্যাকটিস কোয়েরি, Oracle PL/SQL (function, procedure, trigger), সমাধানসহ বিগত বছরের প্রশ্ন ও মডেল টেস্ট।",
    },
    pages: "565–580",
    ready: true,
  },
];
export const dynamicFor = (pdfKey) => DYNAMIC_NOTES.find((n) => n.pdf === pdfKey && n.ready);
