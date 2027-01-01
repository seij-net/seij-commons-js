import type { ReactNode } from "react";
import type { DsQuery } from "./DsQuery";

export type DsToolbarSlotContext = {
  /** Query currently applied to the datasource. */
  query: DsQuery;
  /** Applies a new query, as the toolbar does when the user changes a filter. */
  onQueryChange: (query: DsQuery) => void;
};

/**
 * A widget, or a function that renders it from the current query. The function is not a
 * component: hooks must be called in the component it returns.
 */
export type DsToolbarSlot = ReactNode | ((context: DsToolbarSlotContext) => ReactNode);

/**
 * Places where the application can add its own widgets in the toolbar.
 */
export type DsToolbarSlots = {
  /** On the left, before the views. */
  start?: DsToolbarSlot;
  /** On the left, after the views. */
  afterViews?: DsToolbarSlot;
  /** On the right, before the search. */
  beforeSearch?: DsToolbarSlot;
  /** On the right, between the search and the sort button. */
  afterSearch?: DsToolbarSlot;
  /** On the right, at the very end. */
  end?: DsToolbarSlot;
};
