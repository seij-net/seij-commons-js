import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import type { DsToolbarSlots } from "./DsToolbarSlots";
import { DsViewSummary } from "./DsViewSummary";
import { DsViewTable } from "./DsViewTable";

const source = vi.fn(() => ({
  items: [],
  total: 0,
  isPending: false,
  error: undefined,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: () => {},
}));

const commonProps = {
  source,
  emptyMessage: "Vide",
  sortable: [{ id: "title", label: "Titre" }],
  predefinedFilters: [
    {
      code: "recent",
      name: "Récentes",
      query: { search: "abc", sorting: [], filters: { operator: "and" as const, items: [] } },
    },
  ],
};

const renderTable = (toolbarSlots?: DsToolbarSlots) =>
  render(
    <FluentProvider theme={webLightTheme}>
      <DsViewTable
        {...commonProps}
        toolbarSlots={toolbarSlots}
        columns={[{ id: "title", label: "Titre", cell: () => null }]}
      />
    </FluentProvider>,
  );

const renderSummary = (toolbarSlots?: DsToolbarSlots) =>
  render(
    <FluentProvider theme={webLightTheme}>
      <DsViewSummary {...commonProps} toolbarSlots={toolbarSlots} contentSlots={[{ id: "title", cell: () => null }]} />
    </FluentProvider>,
  );

const searchInput = () => screen.getByRole<HTMLInputElement>("searchbox");

function chooseView() {
  fireEvent.click(screen.getByTitle("Vues"));
  fireEvent.click(screen.getByText("Récentes"));
}

/** A widget with its own state, such as a text being typed. */
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Compteur {count}</button>;
}

afterEach(cleanup);

describe("toolbar slots", () => {
  it.each([
    ["DsViewTable", renderTable],
    ["DsViewSummary", renderSummary],
  ])("places each widget in %s", (_, renderView) => {
    renderView({
      start: <i data-testid="start" />,
      afterViews: <i data-testid="afterViews" />,
      beforeSearch: <i data-testid="beforeSearch" />,
      afterSearch: <i data-testid="afterSearch" />,
      end: <i data-testid="end" />,
    });
    const columns = screen.queryByTitle("Colonnes");
    const expected = [
      screen.getByTestId("start"),
      screen.getByTitle("Vues"),
      screen.getByTestId("afterViews"),
      screen.getByTestId("beforeSearch"),
      searchInput(),
      screen.getByTestId("afterSearch"),
      screen.getByTitle("Trier"),
      ...(columns ? [columns] : []),
      screen.getByTestId("end"),
    ];
    const sorted = [...expected].sort((a, b) =>
      a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    );
    expect(sorted).toEqual(expected);
  });

  it("gives the current query to a widget", () => {
    renderTable({ end: ({ query }) => <output>{query.search}</output> });
    fireEvent.change(searchInput(), { target: { value: "santé" } });
    expect(screen.getByRole("status").textContent).toBe("santé");
  });

  it("lets a widget change the query", () => {
    renderTable({
      end: ({ query, onQueryChange }) => (
        <button onClick={() => onQueryChange({ ...query, search: "social" })}>Chercher</button>
      ),
    });
    chooseView();
    fireEvent.click(screen.getByText("Chercher"));
    expect(searchInput().value).toBe("social");
    expect(source).toHaveBeenLastCalledWith(expect.objectContaining({ search: "social" }));
    expect(screen.getByTitle("Vues").textContent).toBe("Vues");
  });

  it("keeps the state of a widget when the user chooses a view", () => {
    renderTable({ start: <Counter /> });
    fireEvent.click(screen.getByText("Compteur 0"));
    chooseView();
    expect(screen.getByText("Compteur 1")).toBeTruthy();
    expect(searchInput().value).toBe("abc");
    expect(screen.queryByText("Vues prédéfinies")).toBeNull();
  });
});
