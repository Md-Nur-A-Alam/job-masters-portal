import { Suspense } from "react";
import BankExam from "@/components/bank/BankExam";

export const metadata = { title: "Bank ICT mock exam" };

export default function Page() {
  return <Suspense fallback={<div className="glass h-64 animate-pulse rounded-3xl" />}><BankExam /></Suspense>;
}
