export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-7 w-56 animate-pulse rounded-[9px] bg-navy-soft" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[76px] animate-pulse rounded-[14px] bg-white shadow-card"
          />
        ))}
      </div>
      <div className="h-[280px] animate-pulse rounded-[14px] bg-white shadow-card" />
    </div>
  );
}
