import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  tone?: "dark" | "light";
}

export const Logo = ({ className, tone = "dark" }: LogoProps) => (
  <span
    className={cn(
      "text-2xl font-black tracking-tighter",
      tone === "light" ? "text-white" : "text-foreground",
      className,
    )}
  >
    FIT.AI
  </span>
);
