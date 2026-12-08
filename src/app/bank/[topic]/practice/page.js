import { notFound, redirect } from "next/navigation";
import { bankParams, bankTopic } from "@/lib/bank";

export const generateStaticParams = bankParams;

export default async function Page({ params }) {
  const id = (await params).topic;
  if (!bankTopic(id)) notFound();
  redirect(`/bank/qbank?topic=${id}`);
}
