import type { Metadata } from "next";
import { SourcesView } from "@/components/library/sources-view";

export const metadata: Metadata = { title: "Sources" };

export default async function SourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const { group } = await searchParams;
  return <SourcesView initialGroup={group} />;
}
