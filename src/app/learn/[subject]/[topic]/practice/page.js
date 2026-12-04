import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allTopicParams, findTopic, loadTopic } from "@/lib/content";
import Practice from "@/components/learn/Practice";

export const generateStaticParams = allTopicParams;

export async function generateMetadata({ params }) {
  const { subject, topic } = await params;
  const f = findTopic(subject, topic);
  return { title: f ? `Practice: ${f.topic.t}` : "Practice" };
}

async function Body({ params }) {
  const { subject, topic } = await params;
  const f = findTopic(subject, topic);
  if (!f) notFound();
  const { questions } = await loadTopic(subject, topic);
  if (!questions.length) notFound();
  return <Practice questions={questions} title={f.topic.t} backHref={`/learn/${subject}/${topic}`} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<div className="glass h-96 animate-pulse rounded-3xl" />}>
      <Body params={params} />
    </Suspense>
  );
}
