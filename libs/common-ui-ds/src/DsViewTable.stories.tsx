import { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Switch, Text } from "@fluentui/react-components";
import { SeijUIProvider } from "@seij/common-ui";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DsViewTable } from "./DsViewTable";
import type { DsViewColumn } from "./DsViewTableProps";
import { createLocalStorageQueryStorage } from "./DsQueryStorage";
import { filterableConfig, sortableConfig, STATUS_OPTIONS, Task, useFetchTasks } from "./DsViewSummary.stories.repo";

const queryClient = new QueryClient();

const columns: DsViewColumn<Task>[] = [
  { id: "title", label: "Titre", width: 300, cell: ({ item }) => item.title },
  {
    id: "status",
    label: "Statut",
    cell: ({ item }) => STATUS_OPTIONS.find((status) => status.value === item.status)?.label ?? item.status,
  },
  { id: "categoryId", label: "Catégorie", cell: ({ item }) => item.categoryLabel },
  { id: "finished", label: "Terminé", cell: ({ item }) => (item.finished ? "Oui" : "Non") },
  { id: "createdAt", label: "Date de création", cell: ({ item }) => item.createdAt },
  { id: "effort", label: "Effort (j)", cell: ({ item }) => item.effort },
  { id: "commitCount", label: "Nb commits", cell: ({ item }) => item.commitCount },
];

const meta = {
  title: "DS/DsViewTable",
  component: DsViewTable,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story: React.ComponentType) => (
      <QueryClientProvider client={queryClient}>
        <SeijUIProvider>
          <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
            <Story />
          </div>
        </SeijUIProvider>
      </QueryClientProvider>
    ),
  ],
} satisfies Meta<typeof DsViewTable>;

export default meta;

type Story = StoryObj<typeof DsViewTable>;

export const Default: Story = {
  render: () => (
    <DsViewTable
      source={useFetchTasks}
      emptyMessage="Aucune tâche."
      onNavigateItem={(id) => alert(`Navigate to task ${id}`)}
      columns={columns}
    />
  ),
};

/** Only some columns are displayed at first: the others are in the "Colonnes" menu. */
export const WithHiddenColumns: Story = {
  render: () => (
    <DsViewTable
      source={useFetchTasks}
      emptyMessage="Aucune tâche."
      queryDefaults={{
        sorting: [],
        filters: { operator: "and", items: [] },
        visibleColumnIds: ["title", "status", "effort"],
      }}
      columns={columns}
    />
  ),
};

/** Sorting, filters and columns are kept in the browser storage. */
export const WithFilters: Story = {
  render: () => (
    <DsViewTable
      source={useFetchTasks}
      emptyMessage="Aucune tâche."
      sortable={sortableConfig}
      filterable={filterableConfig}
      queryStorage={createLocalStorageQueryStorage("story-table-with-filters")}
      predefinedFilters={[
        {
          code: "in-progress",
          name: "Tâches en cours",
          query: {
            sorting: [{ id: "createdAt", desc: true }],
            filters: {
              operator: "and",
              items: [{ id: "status", type: "select", field: "status", condition: "anyOf", values: ["inProgress"] }],
            },
          },
        },
      ]}
      columns={columns}
    />
  ),
};

/** Widgets of the application in each slot. Some of them read or change the query. */
export const WithToolbarSlots: Story = {
  render: () => (
    <DsViewTable
      source={useFetchTasks}
      emptyMessage="Aucune tâche."
      sortable={sortableConfig}
      filterable={filterableConfig}
      queryStorage={createLocalStorageQueryStorage("story-table-with-toolbar-slots")}
      toolbarSlots={{
        start: <Text weight="semibold">Tâches</Text>,
        afterViews: ({ query }) => <Badge appearance="tint">{query.filters.items.length} filtre(s)</Badge>,
        beforeSearch: ({ query, onQueryChange }) => (
          <Switch
            label="Récentes d'abord"
            checked={query.sorting.some((sort) => sort.id === "createdAt" && sort.desc)}
            onChange={(_, data) =>
              onQueryChange({ ...query, sorting: data.checked ? [{ id: "createdAt", desc: true }] : [] })
            }
          />
        ),
        afterSearch: <Button appearance="subtle">Aide</Button>,
        end: ({ query }) => <Button onClick={() => alert(JSON.stringify(query, null, 2))}>Exporter</Button>,
      }}
      columns={columns}
    />
  ),
};
