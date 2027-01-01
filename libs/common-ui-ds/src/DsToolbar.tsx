import type {
  DsFilterableField,
  DsPredefinedFilter,
  DsQuery,
  DsQueryFilters,
  DsQuerySnapshot,
  DsQuerySorting,
  DsQueryStorage,
} from "./DsQuery.ts";
import type { ReactNode } from "react";
import type { DsToolbarSlot, DsToolbarSlots } from "./DsToolbarSlots";
import { makeStyles, SearchBox, tokens } from "@fluentui/react-components";
import { DsToolbarSortable } from "./DsToolbarSortable";
import { DsToolbarFilterable } from "./DsToolbarFilterable";
import { DsToolbarSavedFilters } from "./DsToolbarSavedFilters";
import { DsToolbarChips } from "./DsToolbarChips";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXXS,
    marginBottom: tokens.spacingVerticalM,
  },
  mainRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "end",
    gap: tokens.spacingHorizontalS,
  },
  /** Pushes the rest of the toolbar to the right. */
  left: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    marginRight: "auto",
  },
});

export function DsToolbar({
  defaultQuery,
  onChange,
  sortable,
  filterable,
  queryStorage,
  queryDefaults,
  predefinedFilters,
  onApplySnapshot,
  activeFilterName,
  viewControls,
  completeSnapshot,
  slots,
  snapshotKey,
}: {
  defaultQuery: DsQuery;
  onChange: (value: DsQuery) => void;
  sortable?: { id: string; label: string }[];
  filterable?: DsFilterableField[];
  queryStorage?: DsQueryStorage;
  queryDefaults?: DsQuerySnapshot;
  predefinedFilters?: DsPredefinedFilter[];
  onApplySnapshot?: (snapshot: DsQuerySnapshot, name?: string) => void;
  activeFilterName?: string | null;
  viewControls?: ReactNode;
  completeSnapshot?: (snapshot: DsQuerySnapshot) => DsQuerySnapshot;
  slots?: DsToolbarSlots;
  /** Changes each time a view is applied. */
  snapshotKey?: number;
}) {
  const styles = useStyles();

  const handleChangeSearch = (value: string) => {
    onChange({ ...defaultQuery, search: value });
  };

  const handleSortingChange = (sorting: DsQuerySorting[]) => {
    onChange({ ...defaultQuery, sorting });
  };

  const handleFiltersChange = (filters: DsQueryFilters) => {
    onChange({ ...defaultQuery, filters });
  };

  const handleRemoveSort = (id: string) => {
    handleSortingChange(defaultQuery.sorting.filter((s) => s.id !== id));
  };

  const handleRemoveFilter = (id: string) => {
    handleFiltersChange({
      ...defaultQuery.filters,
      items: defaultQuery.filters.items.filter((f) => f.id !== id),
    });
  };

  /** The popover is worth showing as soon as there is something to list or to save. */
  const showSavedFilters = Boolean(queryStorage) || (predefinedFilters?.length ?? 0) > 0;

  const currentSnapshot = completeSnapshot?.({
    search: defaultQuery.search,
    sorting: defaultQuery.sorting,
    filters: defaultQuery.filters,
  }) ?? {
    search: defaultQuery.search,
    sorting: defaultQuery.sorting,
    filters: defaultQuery.filters,
  };

  const renderSlot = (slot: DsToolbarSlot) =>
    typeof slot === "function" ? slot({ query: defaultQuery, onQueryChange: onChange }) : slot;

  return (
    <div className={styles.root}>
      <div className={styles.mainRow}>
        <div className={styles.left}>
          {renderSlot(slots?.start)}
          {showSavedFilters && onApplySnapshot && (
            <DsToolbarSavedFilters
              key={snapshotKey}
              queryStorage={queryStorage}
              queryDefaults={queryDefaults}
              predefinedFilters={predefinedFilters}
              currentSnapshot={currentSnapshot}
              onApply={onApplySnapshot}
              activeFilterName={activeFilterName ?? null}
            />
          )}
          {renderSlot(slots?.afterViews)}
        </div>
        {renderSlot(slots?.beforeSearch)}
        <SearchBox value={defaultQuery.search ?? ""} onChange={(_, data) => handleChangeSearch(data.value)} />
        {renderSlot(slots?.afterSearch)}
        {sortable && sortable.length > 0 && (
          <DsToolbarSortable sortable={sortable} sorting={defaultQuery.sorting} onChange={handleSortingChange} />
        )}
        {filterable && filterable.length > 0 && (
          <DsToolbarFilterable filterable={filterable} filters={defaultQuery.filters} onChange={handleFiltersChange} />
        )}
        {viewControls}
        {renderSlot(slots?.end)}
      </div>
      <DsToolbarChips
        sorting={defaultQuery.sorting}
        filters={defaultQuery.filters}
        sortable={sortable}
        filterable={filterable}
        onRemoveSort={handleRemoveSort}
        onRemoveFilter={handleRemoveFilter}
      />
    </div>
  );
}
