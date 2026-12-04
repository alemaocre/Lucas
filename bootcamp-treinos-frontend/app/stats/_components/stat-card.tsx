import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}

export const StatCard = ({
  icon: Icon,
  label,
  value,
  className,
}: StatCardProps) => (
  <Card
    className={cn(
      "items-center gap-1.5 rounded-3xl border-0 bg-[#EEF3FF] px-4 py-4 shadow-none",
      className,
    )}
  >
    <span className="flex size-9 items-center justify-center rounded-full bg-[#DCE6FF] text-primary">
      <Icon className="size-4" strokeWidth={1.8} />
    </span>
    <span className="text-3xl font-bold leading-none">{value}</span>
    <span className="text-sm text-muted-foreground">{label}</span>
  </Card>
);
