export type { DsQueryTextFilterCondition, DsQueryTextFilter, DsFilterableTextField } from "./type-text";
export type { DsQuerySelectFilterCondition, DsQuerySelectFilter, DsFilterableSelectField } from "./type-select";
export type { DsQueryBooleanFilterCondition, DsQueryBooleanFilter, DsFilterableBooleanField } from "./type-boolean";
export type {
  DsQueryInstantFilterCondition,
  DsQueryInstantOptionalFilterCondition,
  DsQueryInstantFilter,
  DsQueryInstantOptionalFilter,
  DsFilterableInstantField,
} from "./type-instant";
export type {
  DsQueryLocalDateFilterCondition,
  DsQueryLocalDateOptionalFilterCondition,
  DsQueryLocalDateFilter,
  DsQueryLocalDateOptionalFilter,
  DsFilterableLocalDateField,
} from "./type-localdate";
export type {
  DsQueryDecimalFilterCondition,
  DsQueryDecimalOptionalFilterCondition,
  DsQueryDecimalFilter,
  DsQueryDecimalOptionalFilter,
  DsFilterableDecimalField,
} from "./type-decimal";
export type {
  DsQueryIntegerFilterCondition,
  DsQueryIntegerOptionalFilterCondition,
  DsQueryIntegerFilter,
  DsQueryIntegerOptionalFilter,
  DsFilterableIntegerField,
} from "./type-integer";

import type { DsFilterableTextField, DsQueryTextFilter } from "./type-text";
import type { DsFilterableSelectField, DsQuerySelectFilter, DsQuerySelectFilterCondition } from "./type-select";
import type { DsFilterableBooleanField, DsQueryBooleanFilter } from "./type-boolean";
import type { DsFilterableInstantField, DsQueryInstantFilter, DsQueryInstantOptionalFilter } from "./type-instant";
import type {
  DsFilterableLocalDateField,
  DsQueryLocalDateFilter,
  DsQueryLocalDateOptionalFilter,
} from "./type-localdate";
import type { DsFilterableDecimalField, DsQueryDecimalFilter, DsQueryDecimalOptionalFilter } from "./type-decimal";
import type { DsFilterableIntegerField, DsQueryIntegerFilter, DsQueryIntegerOptionalFilter } from "./type-integer";

/**
 * A query to a datasource
 */
export type DsQuery = {
  search?: string;
  sorting: DsQuerySorting[];
  pagination: DsQueryPagination;
  filters: DsQueryFilters;
};

export type DsQueryPagination = {
  limit: number;
  offset: number;
};

export type DsQuerySorting = {
  id: string;
  desc: boolean;
};

export type DsQueryFilterOperator = "and" | "or";

/**
 * Discriminated union of all supported filter types.
 */
export type DsQueryFilter =
  | DsQueryTextFilter
  | DsQuerySelectFilter
  | DsQueryBooleanFilter
  | DsQueryInstantFilter
  | DsQueryInstantOptionalFilter
  | DsQueryLocalDateFilter
  | DsQueryLocalDateOptionalFilter
  | DsQueryDecimalFilter
  | DsQueryDecimalOptionalFilter
  | DsQueryIntegerFilter
  | DsQueryIntegerOptionalFilter;

export type DsQueryFilters = {
  operator: DsQueryFilterOperator;
  items: DsQueryFilter[];
};

export type DsQuerySnapshot = {
  search?: string;
  sorting: DsQuerySorting[];
  filters: DsQueryFilters;
  visibleColumnIds?: string[];
  /**
   * Name of the saved or predefined view this state comes from, so that the toolbar still
   * shows it after a reload. Absent as soon as the user changes something.
   */
  activeName?: string;
};

/**
 * A named query provided by the code, not by the user: it cannot be edited nor deleted
 * from the toolbar.
 */
export type DsPredefinedFilter = {
  /** Stable identifier, free of any wording change. */
  code: string;
  /** Wording shown to the user. */
  name: string;
  query: DsQuerySnapshot;
};

export interface DsQueryStorage {
  loadQuery(): DsQuerySnapshot | null;
  saveQuery(snapshot: DsQuerySnapshot): void;
  listSavedQueries(): Array<{ name: string; query: DsQuerySnapshot }>;
  saveNamedQuery(name: string, query: DsQuerySnapshot): void;
  deleteNamedQuery(name: string): void;
}

export type DsFilterableRefField = {
  id: string;
  label: string;
  type: "ref";
  conditions?: readonly DsQuerySelectFilterCondition[];
  useOptions: (params: { search: string; limit: number; selectedValues: string[] }) => {
    options: { value: string; label: string }[];
    selectedLabels: { value: string; label: string }[];
    isPending: boolean;
  };
};

/**
 * Discriminated union of all filterable field descriptors.
 */
export type DsFilterableField =
  | DsFilterableTextField
  | DsFilterableSelectField
  | DsFilterableRefField
  | DsFilterableBooleanField
  | DsFilterableInstantField
  | DsFilterableLocalDateField
  | DsFilterableDecimalField
  | DsFilterableIntegerField;
