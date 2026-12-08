import meta from "../../content-bank/topics.json";

export const BANK = meta;
export const bankTopic = (id) => meta.topics.find((t) => t.id === id) || null;
export const bankParams = () => meta.topics.map((t) => ({ topic: t.id }));
