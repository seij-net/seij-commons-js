import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import type { DsFilterableField, DsQueryFilter, DsQueryFilters } from "./DsQuery";
import { DsToolbarFilterable } from "./DsToolbarFilterable";

const OPTIONS = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
];

const FIELDS: DsFilterableField[] = [
  { id: "text", label: "Texte", type: "text" },
  { id: "select", label: "Choix", type: "select", options: OPTIONS },
  {
    id: "ref",
    label: "Référence",
    type: "ref",
    useOptions: ({ selectedValues }) => ({
      options: OPTIONS,
      selectedLabels: OPTIONS.filter((option) => selectedValues.includes(option.value)),
      isPending: false,
    }),
  },
  { id: "boolean", label: "Booléen", type: "boolean" },
  { id: "instant", label: "Instant", type: "instant", optional: true },
  { id: "localdate", label: "Jour", type: "localdate", optional: true },
  { id: "decimal", label: "Nombre", type: "decimal", optional: true },
];

const TEXT_FILTER: DsQueryFilter = { id: "1", type: "text", field: "text", condition: "contains", value: "santé" };

/** Keeps the applied filters like the application does, and records each call to onChange. */
function setup(items: DsQueryFilter[] = []) {
  const onChange = vi.fn<(filters: DsQueryFilters) => void>();
  function Host() {
    const [filters, setFilters] = useState<DsQueryFilters>({ operator: "and", items });
    return (
      <FluentProvider theme={webLightTheme}>
        <DsToolbarFilterable
          filterable={FIELDS}
          filters={filters}
          onChange={(value) => {
            onChange(value);
            setFilters(value);
          }}
        />
      </FluentProvider>
    );
  }
  render(<Host />);
  openMenu();
  return onChange;
}

const openMenu = () => fireEvent.click(screen.getByTitle("Filtrer"));
const menu = () => screen.getByRole("group", { name: "Filtres" });
const isMenuOpen = () => screen.queryByRole("group", { name: "Filtres" }) !== null;
const applyButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Appliquer le filtre" });
const cancelButton = () => screen.getByRole("button", { name: "Annuler" });
const selects = () => Array.from(menu().querySelectorAll("select"));
const inputs = () => Array.from(menu().querySelectorAll("input"));

function addFilter(label: string) {
  fireEvent.click(screen.getByRole("button", { name: "Ajouter un filtre" }));
  const combobox = screen.getByPlaceholderText("Rechercher un champ…");
  fireEvent.change(combobox, { target: { value: label } });
  fireEvent.click(screen.getByRole("option", { name: label, hidden: true }));
}

const type = (input: HTMLInputElement, value: string) => fireEvent.change(input, { target: { value } });

function pickOption(label: string) {
  fireEvent.click(inputs()[0]);
  fireEvent.click(screen.getByRole("option", { name: label, hidden: true }));
}

afterEach(cleanup);

describe("DsToolbarFilterable", () => {
  describe("adds a filter of each type with a single call", () => {
    const cases: { label: string; fill: () => void; expected: object }[] = [
      { label: "Texte", fill: () => type(inputs()[0], "santé"), expected: { type: "text", value: "santé" } },
      { label: "Choix", fill: () => pickOption("Option B"), expected: { type: "select", values: ["b"] } },
      { label: "Référence", fill: () => pickOption("Option A"), expected: { type: "select", values: ["a"] } },
      {
        label: "Booléen",
        fill: () => fireEvent.change(selects()[0], { target: { value: "false" } }),
        expected: { type: "boolean", value: false },
      },
      {
        label: "Instant",
        fill: () => type(inputs()[0], "2027-01-01T10:30"),
        expected: { type: "instantOptional", value: "2027-01-01T10:30" },
      },
      {
        label: "Jour",
        fill: () => type(inputs()[0], "2027-01-01"),
        expected: { type: "localdateOptional", value: "2027-01-01" },
      },
      { label: "Nombre", fill: () => type(inputs()[0], "0"), expected: { type: "decimalOptional", value: 0 } },
    ];

    it.each(cases)("$label", ({ label, fill, expected }) => {
      const onChange = setup();
      addFilter(label);
      fill();
      expect(onChange).not.toHaveBeenCalled();

      fireEvent.click(applyButton());
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange.mock.calls[0][0].items).toEqual([expect.objectContaining(expected)]);
      expect(isMenuOpen()).toBe(false);
    });
  });

  describe("disables the apply button while a value is missing", () => {
    it.each(["Texte", "Choix", "Référence", "Instant", "Jour", "Nombre"])("%s", (label) => {
      setup();
      addFilter(label);
      expect(applyButton().disabled).toBe(true);

      fireEvent.change(selects()[0], { target: { value: "empty" } });
      expect(applyButton().disabled).toBe(false);
    });

    it("accepts a new boolean filter as is", () => {
      setup();
      addFilter("Booléen");
      expect(applyButton().disabled).toBe(false);
    });

    it.each([
      ["Instant", "2027-01-01T10:30"],
      ["Jour", "2027-01-01"],
      ["Nombre", "12"],
    ])("requires both bounds of a range: %s", (label, value) => {
      setup();
      addFilter(label);
      fireEvent.change(selects()[0], { target: { value: "between" } });
      type(inputs()[0], value);
      expect(applyButton().disabled).toBe(true);

      type(inputs()[1], value);
      expect(applyButton().disabled).toBe(false);
    });

    it("blocks every change when one line is incomplete", () => {
      setup([TEXT_FILTER]);
      type(inputs()[0], "social");
      addFilter("Nombre");
      expect(applyButton().disabled).toBe(true);
    });
  });

  it("disables the apply button when nothing differs from the applied filters", () => {
    setup([TEXT_FILTER]);
    expect(applyButton().disabled).toBe(true);
    type(inputs()[0], "social");
    expect(applyButton().disabled).toBe(false);
    type(inputs()[0], "santé");
    expect(applyButton().disabled).toBe(true);
  });

  it("ignores an applied filter whose field is not displayed", () => {
    const unknown: DsQueryFilter = { ...TEXT_FILTER, id: "2", field: "gone", value: "" };
    const onChange = setup([TEXT_FILTER, unknown]);
    type(inputs()[0], "social");
    fireEvent.click(applyButton());
    expect(onChange.mock.calls[0][0].items).toEqual([{ ...TEXT_FILTER, value: "social" }, unknown]);
  });

  it("applies the removal of a line with the apply button only", () => {
    const onChange = setup([TEXT_FILTER]);
    fireEvent.click(screen.getByTitle("Supprimer ce filtre"));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(applyButton());
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ operator: "and", items: [] });
  });

  it("applies the removal of all lines with the apply button only", () => {
    const onChange = setup([TEXT_FILTER, { ...TEXT_FILTER, id: "2" }]);
    fireEvent.click(screen.getByRole("button", { name: "Supprimer les filtres" }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(applyButton());
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ operator: "and", items: [] });
  });

  it("applies the operator and the lines together", () => {
    const second = { ...TEXT_FILTER, id: "2" };
    const onChange = setup([TEXT_FILTER, second]);
    fireEvent.change(selects()[0], { target: { value: "or" } });
    type(inputs()[0], "social");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(applyButton());
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      operator: "or",
      items: [{ ...TEXT_FILTER, value: "social" }, second],
    });
  });

  it.each([
    ["the cancel button", () => fireEvent.click(cancelButton())],
    ["a click outside", () => fireEvent.click(document.body)],
  ])("drops the changes with %s", (_, close) => {
    const onChange = setup([TEXT_FILTER]);
    type(inputs()[0], "social");
    addFilter("Nombre");
    close();
    expect(isMenuOpen()).toBe(false);
    expect(onChange).not.toHaveBeenCalled();

    openMenu();
    expect(inputs().map((input) => input.value)).toEqual(["santé"]);
  });

  describe("Enter key", () => {
    it.each([
      ["Texte", "santé"],
      ["Instant", "2027-01-01T10:30"],
      ["Jour", "2027-01-01"],
      ["Nombre", "12"],
    ])("applies from a %s field", (label, value) => {
      const onChange = setup();
      addFilter(label);
      type(inputs()[0], value);
      fireEvent.keyDown(inputs()[0], { key: "Enter" });
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(isMenuOpen()).toBe(false);
    });

    it("does nothing while the apply button is disabled", () => {
      const onChange = setup();
      addFilter("Texte");
      fireEvent.keyDown(inputs()[0], { key: "Enter" });
      expect(onChange).not.toHaveBeenCalled();
      expect(isMenuOpen()).toBe(true);
    });

    it.each(["Choix", "Référence"])("does not apply from the option list of a %s field", (label) => {
      const onChange = setup();
      addFilter(label);
      pickOption("Option A");
      fireEvent.keyDown(inputs()[0], { key: "Enter" });
      expect(onChange).not.toHaveBeenCalled();
      expect(isMenuOpen()).toBe(true);
    });
  });
});
