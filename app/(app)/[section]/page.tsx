import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingLater } from "@/components/coming-later";
import { LATER_SECTIONS } from "@/lib/nav";

export function generateStaticParams() {
  return Object.keys(LATER_SECTIONS).map((section) => ({ section }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const item = LATER_SECTIONS[section];
  return { title: item ? `${item.label} · 2027 Tracker` : "2027 Tracker" };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const item = LATER_SECTIONS[section];
  if (!item) notFound();
  return <ComingLater item={item} />;
}
