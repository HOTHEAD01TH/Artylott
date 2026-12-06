import type { Metadata } from "next";
import { DiscoverView } from "@/components/library/discover";

export const metadata: Metadata = {
  title: "Search",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; src?: string }>;
}) {
  const params = await searchParams;
  const initialSources = (params.src || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return <DiscoverView initialQuery={(params.q || "").trim()} initialSources={initialSources} />;
}
