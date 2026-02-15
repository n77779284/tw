export function ExploreShimmerCard() {
  return (
    <div className="flex flex-col gap-1.5 animate-pulse">
      <div className="relative rounded-lg overflow-hidden h-[250px] bg-zinc-200 dark:bg-zinc-800">
        <div className="w-full h-full bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800" />
      </div>
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  );
}
