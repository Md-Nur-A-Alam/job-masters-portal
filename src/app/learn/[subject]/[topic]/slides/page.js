import { Suspense } from "react";
import { notFound } from "next/navigation";
import { allTopicParams, findTopic, loadTopic, parseSlides } from "@/lib/content";
import Deck from "@/components/learn/Deck";

export const generateStaticParams = allTopicParams;

export async function generateMetadata({ params }) {
  const { subject, topic } = await params;
  const f = findTopic(subject, topic);
  return { title: f ? `Slides: ${f.topic.t}` : "Slides" };
}

async function Slides({ params }) {
  const { subject, topic } = await params;
  const f = findTopic(subject, topic);
  if (!f) notFound();
  const slides = parseSlides((await loadTopic(subject, topic)).slides);
  if (!slides.length) notFound();
  return <Deck slides={slides} title={f.topic.t} subject={f.subject.name} backHref={`/learn/${subject}/${topic}`} />;
}

export default function Page({ params }) {
  return (
    <Suspense fallback={null}>
      <Slides params={params} />
    </Suspense>
  );
}
