import { cn } from "@/lib/utils";

interface AiIconProps {
  className?: string;
}

export const AiIcon = ({ className }: AiIconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={cn("size-5", className)}
  >
    <path d="M2.5 12h3.2l2-6.2 3.6 13 2.4-9 1.9 4.2h3.2" />
    <path
      d="M18.2 2.4l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);
