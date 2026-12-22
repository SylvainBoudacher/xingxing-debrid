const LAYER =
  "absolute inset-0 h-full w-full origin-top rounded-xl object-cover transition-transform duration-300 ease-out";

/** Jaquettes glissées derrière celle d'une série : une par saison, deux au plus. */
export function PosterStack({ posterPath, seasons }: { posterPath: string; seasons: number }) {
  const src = `https://image.tmdb.org/t/p/w342${posterPath}`;
  return (
    <>
      {seasons > 2 && (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className={`${LAYER} -translate-y-3.5 scale-[0.84] brightness-[0.45] group-hover:-translate-x-1.5 group-hover:-translate-y-2.5 group-hover:-rotate-3 group-hover:scale-95`}
        />
      )}
      {seasons > 1 && (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className={`${LAYER} -translate-y-2 scale-[0.92] brightness-[0.68] group-hover:translate-x-1.5 group-hover:-translate-y-2.5 group-hover:rotate-3 group-hover:scale-95`}
        />
      )}
    </>
  );
}
