export function SkeletonCarCard({ compact }: { compact?: boolean }) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
      <div className={`${compact ? "aspect-[4/3]" : "aspect-[16/10]"} skeleton`} />
      <div className="p-3 md:p-4 space-y-3">
        <div className="h-4 skeleton w-3/4" />
        <div className="h-5 skeleton w-1/2" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          <div className="h-3 skeleton w-full" />
          <div className="h-3 skeleton w-full" />
          <div className="h-3 skeleton w-full" />
          <div className="h-3 skeleton w-full" />
        </div>
        {!compact && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="h-8 skeleton w-full" />
            <div className="h-8 skeleton w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4, compact }: { count?: number; compact?: boolean }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCarCard key={i} compact={compact} />
      ))}
    </>
  );
}
