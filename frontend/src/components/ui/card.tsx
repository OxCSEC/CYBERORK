import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[14px] border border-line bg-panel/92 p-6 shadow-panel backdrop-blur",
        className,
      )}
      {...props}
    />
  );
}
