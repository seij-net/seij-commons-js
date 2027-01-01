# common-ui-ds

Displays and query datasources in various layouts.

## What it provides

- `DsViewSummary` that displays `DsQuery` results, with sort and filters and infinite scrolling
- `DsViewTable` that displays the same results in a table, where the user chooses the columns

## Adding widgets to the toolbar

`toolbarSlots` adds widgets at five places of the toolbar: `start`, `afterViews`, `beforeSearch`, `afterSearch` and `end`.

Each slot takes a widget, or a function that receives the current query and a way to change it:

```tsx
<DsViewTable
  toolbarSlots={{
    start: <Title />,
    end: ({ query }) => <ExportButton query={query} />,
  }}
/>
```
