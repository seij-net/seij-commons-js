import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { DsColumnPicker } from "./DsColumnPicker";
import { DsToolbarFilterable } from "./DsToolbarFilterable";
import { DsToolbarSortable } from "./DsToolbarSortable";

const LABELS = ["Échéance", "Statut"];
const FIELDS = LABELS.map((label) => ({ id: label, label }));
const nothing = () => {};

const show = (children: ReactNode) => render(<FluentProvider theme={webLightTheme}>{children}</FluentProvider>);

/** Each case opens a search and returns its input. */
const searches: [string, () => HTMLElement][] = [
  [
    "a column",
    () => {
      show(
        <DsColumnPicker
          options={FIELDS.map((field) => ({ ...field, checked: false }))}
          onChange={nothing}
          onMove={nothing}
        />,
      );
      fireEvent.click(screen.getByTitle("Colonnes"));
      return screen.getByPlaceholderText("Rechercher une colonne");
    },
  ],
  [
    "a field to sort",
    () => {
      show(<DsToolbarSortable sortable={FIELDS} sorting={[]} onChange={nothing} />);
      fireEvent.click(screen.getByTitle("Trier"));
      fireEvent.click(screen.getByRole("button", { name: /^Ajouter/ }));
      return screen.getByPlaceholderText(/^Rechercher/);
    },
  ],
  [
    "a field to filter",
    () => {
      show(
        <DsToolbarFilterable
          filterable={FIELDS.map((field) => ({ ...field, type: "text" }))}
          filters={{ operator: "and", items: [] }}
          onChange={nothing}
        />,
      );
      fireEvent.click(screen.getByTitle("Filtrer"));
      fireEvent.click(screen.getByRole("button", { name: "Ajouter un filtre" }));
      return screen.getByPlaceholderText("Rechercher un champ…");
    },
  ],
  [
    "a value of a select filter",
    () => {
      show(
        <DsToolbarFilterable
          filterable={[
            { id: "type", label: "Type", type: "select", options: LABELS.map((label) => ({ value: label, label })) },
          ]}
          filters={{
            operator: "and",
            items: [{ id: "1", type: "select", field: "type", condition: "anyOf", values: [] }],
          }}
          onChange={nothing}
        />,
      );
      fireEvent.click(screen.getByTitle("Filtrer"));
      const input = screen.getByRole("group", { name: "Filtres" }).querySelector("input")!;
      fireEvent.click(input);
      return input;
    },
  ],
];

afterEach(cleanup);

describe.each(searches)("search of %s", (_, openSearch) => {
  it.each(["echeance", "ÉCHÉANCE", "éche", " echeance ", "e\u0301che"])("finds « Échéance » with « %s »", (text) => {
    fireEvent.change(openSearch(), { target: { value: text } });
    expect(screen.queryAllByText("Échéance")).toHaveLength(1);
    expect(screen.queryAllByText("Statut")).toHaveLength(0);
  });

  it("finds a label without accent with an accented text", () => {
    fireEvent.change(openSearch(), { target: { value: "státut" } });
    expect(screen.queryAllByText("Statut")).toHaveLength(1);
    expect(screen.queryAllByText("Échéance")).toHaveLength(0);
  });
});
