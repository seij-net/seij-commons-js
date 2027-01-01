import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { DsFilterableField, DsQueryFilter, DsQueryFilters } from "./DsQuery";
import { DsToolbarChips } from "./DsToolbarChips";
import { DsToolbarFilterable } from "./DsToolbarFilterable";

const field = (optional?: boolean): DsFilterableField => ({
  id: "commitCount",
  label: "Nb commits",
  type: "integer",
  optional,
});

const filterOf = (value?: number, rest?: object) =>
  ({ id: "1", type: "integer", field: "commitCount", condition: "gt", value, ...rest }) as DsQueryFilter;

function openMenu(items: DsQueryFilter[], optional?: boolean) {
  const onChange = vi.fn<(filters: DsQueryFilters) => void>();
  render(
    <FluentProvider theme={webLightTheme}>
      <DsToolbarFilterable filterable={[field(optional)]} filters={{ operator: "and", items }} onChange={onChange} />
    </FluentProvider>,
  );
  fireEvent.click(screen.getByTitle("Filtrer"));
  return onChange;
}

const menu = () => screen.getByRole("group", { name: "Filtres" });
const inputs = () => Array.from(menu().querySelectorAll("input"));
const condition = () => menu().querySelector("select")!;
const applyButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Appliquer le filtre" });
/** Replaces the whole text, as typing one more character or pasting does for the browser. */
const enter = (text: string, index = 0) => fireEvent.change(inputs()[index], { target: { value: text } });

function addFilter() {
  fireEvent.click(screen.getByRole("button", { name: "Ajouter un filtre" }));
  fireEvent.change(screen.getByPlaceholderText("Rechercher un champ…"), { target: { value: "commits" } });
  fireEvent.click(screen.getByRole("option", { name: "Nb commits", hidden: true }));
}

afterEach(cleanup);

describe("integer filter", () => {
  it.each([
    [false, "integer", ["gt", "gte", "lt", "lte", "eq", "between"]],
    [true, "integerOptional", ["gt", "gte", "lt", "lte", "eq", "between", "empty", "notEmpty"]],
  ])("with optional = %s, produces the type %s", (optional, type, conditions) => {
    const onChange = openMenu([], optional);
    addFilter();
    expect(Array.from(condition().options).map((option) => option.value)).toEqual(conditions);
    enter("10");
    fireEvent.click(applyButton());
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].items).toEqual([
      expect.objectContaining({ type, field: "commitCount", condition: "gt", value: 10 }),
    ]);
  });

  it.each([
    ["0", 0],
    ["-5", -5],
    ["-0", 0],
    ["1 000", 1000],
    ["1\u202f000", 1000],
    [" 42 ", 42],
  ])("accepts « %s »", (text, value) => {
    const onChange = openMenu([filterOf(7)]);
    enter(text);
    fireEvent.click(applyButton());
    expect(onChange.mock.calls[0][0].items).toEqual([filterOf(value)]);
  });

  it.each(["2,5", "2.5", "7,", "7.", "1e3", "abc", "5-", "--5", "+5"])("refuses « %s » and keeps the value", (text) => {
    openMenu([filterOf(7)]);
    enter(text);
    expect(inputs()[0].value).toBe("7");
    expect(applyButton().disabled).toBe(true);
  });

  it.each(["", "-", "99999999999999999999"])("cannot apply « %s »", (text) => {
    openMenu([filterOf(7)]);
    enter(text);
    expect(inputs()[0].value).toBe(text);
    expect(applyButton().disabled).toBe(true);
  });

  it("cannot apply a stored value that is not an integer", () => {
    openMenu([filterOf(2.5), filterOf(7, { id: "2" })]);
    enter("8", 1);
    expect(applyButton().disabled).toBe(true);
  });

  it("requires both bounds of a range", () => {
    const onChange = openMenu([filterOf(7)]);
    fireEvent.change(condition(), { target: { value: "between" } });
    enter("-1", 0);
    enter("-", 1);
    expect(applyButton().disabled).toBe(true);
    enter("3", 1);
    fireEvent.click(applyButton());
    expect(onChange.mock.calls[0][0].items).toEqual([filterOf(-1, { condition: "between", valueTo: 3 })]);
  });

  it("empties the input when the condition changes", () => {
    openMenu([filterOf(7)]);
    enter("-");
    fireEvent.change(condition(), { target: { value: "lt" } });
    expect(inputs()[0].value).toBe("");
  });

  it("needs no value for « est vide »", () => {
    openMenu([filterOf(7, { type: "integerOptional" })], true);
    fireEvent.change(condition(), { target: { value: "empty" } });
    expect(inputs()).toHaveLength(0);
    expect(applyButton().disabled).toBe(false);
  });

  it("applies with Enter", () => {
    const onChange = openMenu([filterOf(7)]);
    enter("8");
    fireEvent.keyDown(inputs()[0], { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it.each([
    [filterOf(10), "Nb commits > 10"],
    [filterOf(0, { condition: "lte" }), "Nb commits <= 0"],
    [filterOf(-1, { condition: "between", valueTo: 3 }), "Nb commits entre -1 et 3"],
    [filterOf(undefined, { type: "integerOptional", condition: "notEmpty" }), "Nb commits non vide"],
  ])("displays the active filter %#", (filter, text) => {
    render(
      <DsToolbarChips
        sorting={[]}
        filters={{ operator: "and", items: [filter] }}
        filterable={[field(true)]}
        onRemoveSort={() => {}}
        onRemoveFilter={() => {}}
      />,
    );
    expect(screen.getByText(text)).toBeTruthy();
  });
});
