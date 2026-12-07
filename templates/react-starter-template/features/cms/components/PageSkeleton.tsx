const SHIMMER =
  "bg-shell-sand bg-linear-to-r from-shell-sand via-shell-sand-strong to-shell-sand bg-[length:200%_100%] motion-safe:animate-[cms-shimmer_1.8s_linear_infinite]";

const TILES = ["tile-1", "tile-2", "tile-3", "tile-4"];

export function PageSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-screen-2xl flex-col gap-10 px-4 py-10 md:px-8 md:py-16"
      aria-busy="true"
      data-testid="loading"
    >
      <div className={`h-[50vh] min-h-64 w-full ${SHIMMER}`} />
      <div className="flex flex-col gap-3">
        <div className={`h-3 w-24 ${SHIMMER}`} />
        <div className={`h-12 w-2/3 max-w-xl ${SHIMMER}`} />
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-4 md:gap-x-4">
        {TILES.map((tile) => (
          <div key={tile} className="flex flex-col gap-3">
            <div className={`aspect-[3/4] w-full ${SHIMMER}`} />
            <div className={`h-3 w-3/4 ${SHIMMER}`} />
            <div className={`h-3 w-1/3 ${SHIMMER}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
