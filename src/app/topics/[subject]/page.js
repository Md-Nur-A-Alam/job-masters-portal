import { Suspense } from "react";
import { notFound } from "next/navigation";
import data from "@/data/topic-list.json";
import SubjectTopics from "@/components/SubjectTopics";

export function generateStaticParams() {
  return data.subjects.map((s) => ({ subject: s.id }));
}

export async function generateMetadata({ params }) {
  const { subject } = await params;
  const s = data.subjects.find((x) => x.id === subject);
  return { title: s ? `${s.name} topics` : "Topics" };
}

async function Subject({ params }) {
  const { subject } = await params;
  if (!data.subjects.some((s) => s.id === subject)) notFound();
  return <SubjectTopics id={subject} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="glass h-64 animate-pulse rounded-3xl" />}>
      <Subject params={params} />
    </Suspense>
  );
}
