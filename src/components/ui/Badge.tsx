import * as React from "react";
import { cn } from "@/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "gold" | "secondary" | "outline" | "danger" | "success";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "bg-primary border-transparent text-primary-foreground": variant === "default",
          "bg-gradient-to-r from-gold to-accent text-accent-foreground border-transparent": variant === "gold",
          "bg-secondary border-transparent text-secondary-foreground": variant === "secondary",
          "text-gold border-gold bg-transparent": variant === "outline",
          "bg-destructive border-transparent text-white": variant === "danger",
          "bg-emerald-600 border-transparent text-white": variant === "success",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
