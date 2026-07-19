import { cn, thumbGradient } from "@/lib/utils";

/**
 * Course visual for the gradient-only surfaces (detail buy-box, dashboards,
 * admin list). Shows the uploaded featured image (with a legibility overlay)
 * when `imageSrc` is set, otherwise the preset color gradient. In both cases an
 * optional centered `label` (e.g. the level) sits on top.
 *
 * Presentational only (no hooks) so it works in server and client components.
 * Uses a plain <img> for the uploaded image (same-origin proxy URL), matching
 * the Avatar approach — no next/image optimizer on a dynamic route.
 */
export function CourseThumb({
  imageSrc,
  thumbnail,
  label,
  className,
  labelClassName,
}: {
  imageSrc?: string;
  thumbnail?: string | null;
  label?: React.ReactNode;
  className?: string;
  labelClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        className
      )}
      style={imageSrc ? undefined : { background: thumbGradient(thumbnail) }}
    >
      {imageSrc && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-navy/35" />
        </>
      )}
      {label != null && label !== "" && (
        <span className={cn("relative z-10", labelClassName)}>{label}</span>
      )}
    </div>
  );
}
