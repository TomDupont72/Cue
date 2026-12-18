export type FacetSelection = { mode: "all" } | { mode: "include"; ids: readonly string[] };

export type FacetFilters<Key extends string> = Record<Key, FacetSelection>;

export type FacetMetrics = {
  count: number;
  watchedMinutes: number;
};

export type FacetItem = {
  id: string;
  label: string;
};

export type FacetOption = FacetItem & FacetMetrics & { disabled?: boolean };

export type FacetOptions<Key extends string> = Record<Key, readonly FacetOption[]>;
