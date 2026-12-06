import type { Metadata } from "next";
import { RecentView } from "@/components/library/recent-view";

export const metadata: Metadata = { title: "Recent searches" };

export default function RecentPage() {
  return <RecentView />;
}
