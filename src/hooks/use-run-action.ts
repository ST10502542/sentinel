"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/server/action";

/** Runs a server action, toasts the outcome, refreshes server data. */
export function useRunAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  function run<T>(call: () => Promise<ActionResult<T>>, o: { success?: string; onOk?: (data: T) => void } = {}) {
    start(async () => {
      let r: ActionResult<T>;
      try {
        r = await call();
      } catch {
        return void toast.error("Could not reach the server. Please try again.");
      }
      if (!r.ok) return void toast.error(r.error.message);
      if (o.success) toast.success(o.success);
      o.onOk?.(r.data);
      router.refresh();
    });
  }
  return { pending, run };
}
