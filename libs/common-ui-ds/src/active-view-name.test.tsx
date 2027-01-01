import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { DsPredefinedFilter, DsQuerySnapshot } from "./DsQuery";
import { createLocalStorageQueryStorage } from "./DsQueryStorage";
import { DsViewTable } from "./DsViewTable";

const QUERY: DsQuerySnapshot = {
  sorting: [{ id: "title", desc: true }],
  filters: { operator: "and", items: [] },
};
const PREDEFINED: DsPredefinedFilter[] = [{ code: "recent", name: "Récentes", query: QUERY }];

const source = () => ({
  items: [],
  total: 0,
  isPending: false,
  error: undefined,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: () => {},
});

const storage = () => createLocalStorageQueryStorage("test");

/** Displays the view from scratch, as a page reload does. */
function load(predefinedFilters = PREDEFINED) {
  cleanup();
  render(
    <FluentProvider theme={webLightTheme}>
      <DsViewTable
        source={source}
        emptyMessage="Vide"
        sortable={[{ id: "title", label: "Titre" }]}
        queryStorage={storage()}
        predefinedFilters={predefinedFilters}
        columns={[
          { id: "title", label: "Titre", cell: () => null },
          { id: "status", label: "Statut", cell: () => null },
        ]}
      />
    </FluentProvider>,
  );
}

const viewsButton = () => screen.getByTitle("Vues");

function chooseView(name: string) {
  fireEvent.click(viewsButton());
  fireEvent.click(screen.getByText(name));
  expect(viewsButton().textContent).toBe(name);
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("active view name", () => {
  it("is kept after a reload for a predefined view", () => {
    load();
    chooseView("Récentes");
    load();
    expect(viewsButton().textContent).toBe("Récentes");
  });

  it("is kept after a reload for a view saved by the user", () => {
    storage().saveNamedQuery("Ma vue", QUERY);
    load();
    chooseView("Ma vue");
    load();
    expect(viewsButton().textContent).toBe("Ma vue");
  });

  it("is dropped after a reload when the view no longer exists", () => {
    load();
    chooseView("Récentes");
    load([]);
    expect(viewsButton().textContent).toBe("Vues");
  });

  it("is absent from the data stored by a previous version", () => {
    storage().saveQuery(QUERY);
    load();
    expect(viewsButton().textContent).toBe("Vues");
  });

  it.each([
    ["the search", () => fireEvent.change(screen.getByRole("searchbox"), { target: { value: "a" } })],
    [
      "the columns",
      () => {
        fireEvent.click(screen.getByTitle("Colonnes"));
        fireEvent.click(screen.getByRole("checkbox", { name: "Statut" }));
      },
    ],
  ])("is cleared when the user changes %s", (_, change) => {
    load();
    chooseView("Récentes");
    change();
    expect(viewsButton().textContent).toBe("Vues");
    load();
    expect(viewsButton().textContent).toBe("Vues");
  });
});
