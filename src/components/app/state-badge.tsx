import { CircleCheck, CircleDot, ScanSearch } from "lucide-react";
import type { ComponentType } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { STATE_LABEL, type IncidentState } from "@/server/domain/security";

const STYLE: Record<IncidentState, { cls: string; Icon: ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  open: { cls: "bg-card text-foreground border-input", Icon: CircleDot },
  investigating: { cls: "bg-investigating-tint text-accent-foreground border-primary/35", Icon: ScanSearch },
  resolved: { cls: "bg-resolved-tint text-resolved border-resolved/35", Icon: CircleCheck },
};

export function StateBadge({ state, testId, className }: { state: IncidentState; testId?: string; className?: string }) {
  const { cls, Icon } = STYLE[state];
  return (
    <Badge data-testid={testId ?? "state-badge"} className={cn("h-[22px] gap-1.5 rounded-sm px-2 font-medium", cls, className)}>
      <Icon className="size-3" strokeWidth={2.25} aria-hidden="true" />
      {STATE_LABEL[state]}
    </Badge>
  );
}
