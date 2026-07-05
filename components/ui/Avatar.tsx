import { cn, initials } from "@/lib/utils";

const sizeMap = {
  sm: "size-[30px] text-[11px]",
  md: "size-[38px] text-[13px]",
  lg: "size-11 text-sm",
  xl: "size-16 text-xl",
};

export function Avatar({
  name,
  size = "md",
  tone = "navy",
  className,
}: {
  name: string;
  size?: keyof typeof sizeMap;
  tone?: "navy" | "saffron" | "soft";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizeMap[size],
        tone === "navy" && "bg-navy text-white",
        tone === "saffron" && "bg-saffron text-white",
        tone === "soft" && "bg-navy-soft text-navy",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
