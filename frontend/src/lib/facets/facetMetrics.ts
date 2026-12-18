import type { FacetItem, FacetMetrics, FacetOption } from "@/lib/facets/facet.types";

type FacetRow = {
  ids: readonly string[];
  watchedMinutes: number;
};

export type FacetLimit = {
  limit: number;
  metric: keyof FacetMetrics;
};

function withMetrics(items: readonly FacetItem[], rows: readonly FacetRow[]): FacetOption[] {
  const options = items.map((item) => ({ ...item, count: 0, watchedMinutes: 0 }));
  const byId = new Map(options.map((option) => [option.id, option]));

  for (const row of rows) {
    for (const id of row.ids) {
      const option = byId.get(id);
      if (option) {
        option.count++;
        option.watchedMinutes += row.watchedMinutes;
      }
    }
  }

  return options;
}

export function getFacetOptions(
  items: readonly FacetItem[],
  rows: readonly FacetRow[],
  top?: FacetLimit & { allRows: readonly FacetRow[]; otherLabel: string }
): FacetOption[] {
  const options = withMetrics(items, rows);
  if (!top || top.limit >= options.length) return options;

  const global = top.allRows === rows ? options : withMetrics(items, top.allRows);
  const kept = new Set(
    global
      .toSorted((a, b) => b[top.metric] - a[top.metric])
      .slice(0, top.limit)
      .map((option) => option.id)
  );

  let otherId = "other";
  while (kept.has(otherId)) otherId = `_${otherId}`;
  const other = { id: otherId, label: top.otherLabel, count: 0, watchedMinutes: 0 };
  for (const row of rows) {
    // A series may have several genres outside the top N. Count it only once here.
    if (row.ids.some((id) => !kept.has(id))) {
      other.count++;
      other.watchedMinutes += row.watchedMinutes;
    }
  }

  return [...options.filter((option) => kept.has(option.id)), other];
}
