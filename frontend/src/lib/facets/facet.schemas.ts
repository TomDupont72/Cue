import { z } from "zod";

import type { FacetFilters, FacetSelection } from "@/lib/facets/facet.types";

import { mapKeys } from "@/lib/facets/defineFacet";
import { setUrlListParam } from "@/lib/utils";

const selectionSchema = z.array(z.string().min(1)).transform((ids): FacetSelection => {
  if (!ids.length) return { mode: "all" };
  if (ids.length === 1 && ids[0] === "null") return { mode: "include", ids: [] };
  return { mode: "include", ids: [...new Set(ids)] };
});

export function createFacetSearchParams<Key extends string>(
  facets: Record<Key, { searchParam: string }>,
  keys: readonly Key[]
) {
  const schema = z.preprocess(
    (params) =>
      params instanceof URLSearchParams
        ? mapKeys(keys, (key) => params.getAll(facets[key].searchParam))
        : undefined,
    z.object(mapKeys(keys, () => selectionSchema))
  );

  function set(params: URLSearchParams, filters: FacetFilters<Key>) {
    for (const key of keys) {
      const selection = filters[key];
      const ids = selection.mode === "all" ? [] : selection.ids.length ? selection.ids : ["null"];
      setUrlListParam(params, facets[key].searchParam, ids);
    }
  }

  return { schema, set };
}
