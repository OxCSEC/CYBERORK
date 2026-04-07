import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[999px] border border-line bg-panel2 px-3 py-1 text-xs font-semibold text-text",
        className,
      )}
      {...props}
    />
  );
}
