import type { TFunction } from "i18next";

import type { FacetItem } from "@/lib/facets/facet.types";

type FacetInfo = {
  label: string;
  searchParam: string;
};

type Facet<Row> = FacetInfo & {
  getIds: (row: Row) => string[];
  getOptions: (rows: readonly Row[], t: TFunction) => FacetItem[];
};

export function createFacetHelpers<Row>() {
  function single<const Id extends string>({
    values,
    getValue,
    getLabel,
    ...info
  }: FacetInfo & {
    values: readonly Id[];
    getValue: (row: Row) => NoInfer<Id> | null;
    getLabel: (value: Id, t: TFunction) => string;
  }): Facet<Row> {
    return {
      ...info,
      getIds(row) {
        const value = getValue(row);
        return value === null ? [] : [value];
      },
      getOptions: (_, t) => values.map((id) => ({ id, label: getLabel(id, t) }))
    };
  }

  function multiple<Item extends { id: string | number }>({
    getValues,
    getLabel,
    ...info
  }: FacetInfo & {
    getValues: (row: Row) => readonly Item[];
    getLabel: (item: Item, t: TFunction) => string;
  }): Facet<Row> {
    return {
      ...info,
      getIds: (row) => [...new Set(getValues(row).map((item) => String(item.id)))],
      getOptions(rows, t) {
        const byId = new Map<string, Item>();
        for (const row of rows) {
          for (const item of getValues(row)) byId.set(String(item.id), item);
        }
        return Array.from(byId, ([id, item]) => ({ id, label: getLabel(item, t) })).sort((a, b) =>
          a.label.localeCompare(b.label)
        );
      }
    };
  }

  return { single, multiple };
}

export function mapKeys<Key extends string, Value>(keys: readonly Key[], get: (key: Key) => Value) {
  return Object.fromEntries(keys.map((key) => [key, get(key)])) as Record<Key, Value>;
}
