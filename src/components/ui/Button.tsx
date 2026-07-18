import * as React from "react";
import { cn } from "@/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "link" | "danger" | "gold";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-md font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-95 cursor-pointer",
          // Variants
          {
            "bg-gradient-to-r from-gold to-accent text-accent-foreground shadow-md hover:brightness-110 glow-gold-hover": variant === "primary",
            "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border": variant === "secondary",
            "border border-gold text-gold hover:bg-gold/10": variant === "outline",
            "hover:bg-secondary/50 text-foreground": variant === "ghost",
            "text-gold underline-offset-4 hover:underline bg-transparent p-0": variant === "link",
            "bg-destructive text-destructive-foreground hover:bg-destructive/95": variant === "danger",
            "bg-gold text-white hover:bg-gold/90 glow-gold-hover": variant === "gold",
          },
          // Sizes
          {
            "h-8 px-3 text-xs": size === "sm",
            "h-10 px-5 text-sm": size === "md",
            "h-12 px-8 text-base": size === "lg",
            "h-10 w-10 p-0": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
