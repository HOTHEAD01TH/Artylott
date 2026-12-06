import type { Metadata } from "next";
import { SavedView } from "@/components/library/saved-view";

export const metadata: Metadata = { title: "Saved plates" };

export default function SavedPage() {
  return <SavedView />;
}
