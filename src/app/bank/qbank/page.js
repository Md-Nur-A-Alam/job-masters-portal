import { Suspense } from "react";
import QBank from "@/components/bank/QBank";

export const metadata = { title: "Bank ICT MCQ question bank" };

export default function Page() {
  return <Suspense fallback={<div className="glass h-96 animate-pulse rounded-3xl" />}><QBank /></Suspense>;
}
