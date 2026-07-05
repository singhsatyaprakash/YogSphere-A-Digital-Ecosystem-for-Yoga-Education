import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "navy" | "ghost" | "green" | "danger" | "white";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-saffron text-white hover:bg-saffron-dark shadow-sm",
  navy: "bg-navy text-white hover:bg-navy-light",
  ghost:
    "bg-transparent text-navy border border-sand hover:border-navy/40 hover:bg-navy-soft/50",
  green: "bg-wa-green text-white hover:bg-wa-green-dark",
  danger: "bg-red-600 text-white hover:bg-red-700",
  white: "bg-white text-navy hover:bg-cream",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-[13px]",
  lg: "px-6 py-3 text-sm",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[9px] font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-px active:translate-y-0",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
