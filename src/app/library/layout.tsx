import { LibraryProvider } from "@/lib/store";
import { LibraryShell } from "@/components/library/shell";

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return (
    <LibraryProvider>
      <LibraryShell>{children}</LibraryShell>
    </LibraryProvider>
  );
}
