import { NO_FILTERS, type ResultFilterValues } from "@/lib/searchFacets";
import { useState } from "react";

function toggled<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function useResultFilters() {
  const [values, setValues] = useState<ResultFilterValues>(NO_FILTERS);

  return {
    values,
    reset: () => setValues(NO_FILTERS),
    toggleCategory: (key: number) =>
      setValues((v) => ({ ...v, categories: toggled(v.categories, key) })),
    toggleQuality: (quality: string) =>
      setValues((v) => ({ ...v, qualities: toggled(v.qualities, quality) })),
    toggleCodec: (codec: string) => setValues((v) => ({ ...v, codecs: toggled(v.codecs, codec) })),
  };
}

export type ResultFilters = ReturnType<typeof useResultFilters>;
