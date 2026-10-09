import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="surface flex max-w-xl flex-col items-start gap-3 p-5">
      <SearchX className="size-5 text-subtle" aria-hidden="true" />
      <h1 className="text-2xl font-semibold">Incident not found</h1>
      <p className="text-sm text-muted-foreground">It may have been removed or the link is wrong.</p>
      <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "gap-1.5")}>
        <ArrowLeft aria-hidden="true" />
        Back to dashboard
      </Link>
    </div>
  );
}
