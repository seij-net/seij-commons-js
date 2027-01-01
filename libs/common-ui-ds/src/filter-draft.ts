import type { DsQueryFilter, DsQueryFilters } from "./DsQuery";

/** Tells if the filter has every value its condition needs, so that it can be applied. */
export function isFilterComplete(filter: DsQueryFilter): boolean {
  if (filter.condition === "empty" || filter.condition === "notEmpty") return true;
  switch (filter.type) {
    case "boolean":
      return true;
    case "text":
      return filter.value.trim() !== "";
    case "select":
      return filter.values.length > 0;
    case "integer":
    case "integerOptional":
      return (
        Number.isSafeInteger(filter.value) && (filter.condition !== "between" || Number.isSafeInteger(filter.valueTo))
      );
    default:
      return hasValue(filter.value) && (filter.condition !== "between" || hasValue(filter.valueTo));
  }
}

/** Compares filters by content. A missing value and an empty one are the same. */
export function isSameFilters(a: DsQueryFilters, b: DsQueryFilters): boolean {
  return (
    a.operator === b.operator &&
    a.items.length === b.items.length &&
    a.items.every((filter, index) => toComparable(filter) === toComparable(b.items[index]))
  );
}

function hasValue(value: string | number | undefined): boolean {
  return value !== undefined && value !== "";
}

function toComparable(filter: DsQueryFilter): string {
  const entries = Object.entries(filter).filter(([, value]) => value !== undefined && value !== "");
  return JSON.stringify(entries.sort(([a], [b]) => a.localeCompare(b)));
}
