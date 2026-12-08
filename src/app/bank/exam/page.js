import { Suspense } from "react";
import QBank from "@/components/bank/QBank";

export const metadata = { title: "Bank ICT mock exam" };

export default function Page() {
  return <Suspense fallback={<div className="glass h-64 animate-pulse rounded-3xl" />}><QBank variant="exam" /></Suspense>;
}
