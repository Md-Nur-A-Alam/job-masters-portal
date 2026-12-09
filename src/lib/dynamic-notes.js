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
];
export const dynamicFor = (pdfKey) => DYNAMIC_NOTES.find((n) => n.pdf === pdfKey && n.ready);
