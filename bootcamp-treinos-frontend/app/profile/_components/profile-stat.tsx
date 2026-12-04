import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

interface ProfileStatProps {
  icon: LucideIcon;
  value: string;
  label: string;
}

export const ProfileStat = ({ icon: Icon, value, label }: ProfileStatProps) => (
  <Card className="items-center gap-1.5 rounded-3xl border-0 bg-[#EEF3FF] px-4 py-4 shadow-none">
    <span className="flex size-9 items-center justify-center rounded-full bg-[#DCE6FF] text-primary">
      <Icon className="size-4" strokeWidth={1.8} />
    </span>
    <span className="text-3xl font-bold leading-none">{value}</span>
    <span className="text-sm uppercase tracking-wide text-muted-foreground">
      {label}
    </span>
  </Card>
);
