"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

// Never prints error.message: it may leak internals.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="surface flex flex-col items-start gap-3 p-5">
      <CircleAlert className="size-5 text-critical" aria-hidden="true" />
      <h1 className="text-lg font-semibold">Something went wrong.</h1>
      <p className="text-sm text-muted-foreground">The console hit an unexpected error. Your data is unchanged.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
