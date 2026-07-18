"use client";

import { useState } from "react";
import { cn, initials } from "@/lib/utils";

const sizeMap = {
  sm: "size-[30px] text-[11px]",
  md: "size-[38px] text-[13px]",
  lg: "size-11 text-sm",
  xl: "size-16 text-xl",
};

export function Avatar({
  name,
  src,
  size = "md",
  tone = "navy",
  className,
}: {
  name: string;
  src?: string;
  size?: keyof typeof sizeMap;
  tone?: "navy" | "plum" | "soft";
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(src) && !broken;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        sizeMap[size],
        tone === "navy" && "bg-navy text-white",
        tone === "plum" && "bg-plum text-white",
        tone === "soft" && "bg-navy-soft text-navy",
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
