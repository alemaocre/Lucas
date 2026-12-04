import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface NavItemProps {
  href?: string;
  icon: LucideIcon;
  label: string;
  active?: boolean;
}

export const NavItem = ({ href, icon: Icon, label, active }: NavItemProps) => {
  const content = (
    <Icon
      className={cn(
        "size-6 transition-colors",
        active ? "text-foreground" : "text-muted-foreground/60",
      )}
      strokeWidth={active ? 2.2 : 1.8}
    />
  );

  if (!href) {
    return (
      <span
        className="flex flex-1 items-center justify-center py-2 opacity-40"
        aria-label={label}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className="flex flex-1 items-center justify-center py-2"
      aria-label={label}
      aria-current={active ? "page" : undefined}
    >
      {content}
    </Link>
  );
};
