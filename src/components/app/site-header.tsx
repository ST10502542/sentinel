import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/app/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md text-base font-semibold tracking-tight text-foreground outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
          Sentinel
        </Link>
        <div className="flex items-center gap-3">
          <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 shrink-0 rounded-full bg-subtle" aria-hidden="true" />
            <span>
              Simulated data<span className="hidden min-[480px]:inline"> · Northwind Dynamics</span>
            </span>
          </p>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
