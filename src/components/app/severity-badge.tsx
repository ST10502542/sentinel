import { OctagonAlert, TriangleAlert, CircleAlert } from "lucide-react";
import type { ComponentType } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { SEVERITY_LABEL, type Severity } from "@/server/domain/security";

// Severity speaks three ways: hue, icon shape, uppercase word.
const STYLE: Record<Severity, { cls: string; Icon: ComponentType<{ className?: string; strokeWidth?: number }> }> = {
  critical: { cls: "bg-critical-tint text-critical border-critical/35", Icon: OctagonAlert },
  high: { cls: "bg-high-tint text-high border-high/35", Icon: TriangleAlert },
  medium: { cls: "bg-medium-tint text-medium border-medium/35", Icon: CircleAlert },
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const { cls, Icon } = STYLE[severity];
  return (
    <Badge className={cn("label-meta h-[22px] min-w-[5.75rem] justify-start gap-1.5 rounded-sm px-2", cls, className)}>
      <Icon className="size-3" strokeWidth={2.25} aria-hidden="true" />
      {SEVERITY_LABEL[severity]}
    </Badge>
  );
}
