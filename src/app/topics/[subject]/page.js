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

export default async function Page({ params }) {
  const { subject } = await params;
  if (!data.subjects.some((s) => s.id === subject)) notFound();
  return <SubjectTopics id={subject} />;
}
