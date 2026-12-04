import { Suspense } from "react";
import Exam from "@/components/learn/Exam";

export const metadata = { title: "Mock exams" };

export default function Page() {
  return (
    <Suspense fallback={<div className="glass h-64 animate-pulse rounded-3xl" />}>
      <Exam />
    </Suspense>
  );
}
