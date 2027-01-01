import { Button, Select, Text } from "@fluentui/react-components";
import { DeleteRegular } from "@fluentui/react-icons";
import { useFilterRowStyles } from "../filter-row-styles";
import { IntegerInput } from "./IntegerInput";

export type DsQueryIntegerFilterCondition = "gt" | "gte" | "lt" | "lte" | "eq" | "between";
export type DsQueryIntegerOptionalFilterCondition =
  "gt" | "gte" | "lt" | "lte" | "eq" | "between" | "empty" | "notEmpty";

export type DsQueryIntegerFilter = {
  id: string;
  type: "integer";
  field: string;
  condition: DsQueryIntegerFilterCondition;
  value?: number;
  valueTo?: number;
};

export type DsQueryIntegerOptionalFilter = {
  id: string;
  type: "integerOptional";
  field: string;
  condition: DsQueryIntegerOptionalFilterCondition;
  value?: number;
  valueTo?: number;
};

export type DsFilterableIntegerField = {
  id: string;
  label: string;
  type: "integer";
  optional?: boolean;
};

const INTEGER_CONDITIONS: {
  value: DsQueryIntegerFilterCondition;
  label: string;
}[] = [
  { value: "gt", label: ">" },
  { value: "gte", label: ">=" },
  { value: "lt", label: "<" },
  { value: "lte", label: "<=" },
  { value: "eq", label: "=" },
  { value: "between", label: "entre" },
];

const INTEGER_OPTIONAL_CONDITIONS: {
  value: DsQueryIntegerOptionalFilterCondition;
  label: string;
}[] = [
  { value: "gt", label: ">" },
  { value: "gte", label: ">=" },
  { value: "lt", label: "<" },
  { value: "lte", label: "<=" },
  { value: "eq", label: "=" },
  { value: "between", label: "entre" },
  { value: "empty", label: "est vide" },
  { value: "notEmpty", label: "n'est pas vide" },
];

export function IntegerFilterRow({
  filter,
  fieldLabel,
  onUpdate,
  onRemove,
}: {
  filter: DsQueryIntegerFilter | DsQueryIntegerOptionalFilter;
  fieldLabel: string;
  onUpdate: (patch: Partial<DsQueryIntegerFilter> | Partial<DsQueryIntegerOptionalFilter>) => void;
  onRemove: () => void;
}) {
  const styles = useFilterRowStyles();
  const conditions = filter.type === "integerOptional" ? INTEGER_OPTIONAL_CONDITIONS : INTEGER_CONDITIONS;
  const needsValue = filter.condition !== "empty" && filter.condition !== "notEmpty";
  return (
    <div className={styles.filterRow}>
      <Text className={styles.fieldLabel}>{fieldLabel}</Text>
      <Select
        size="small"
        value={filter.condition}
        onChange={(_, data) =>
          onUpdate({
            condition: data.value as DsQueryIntegerFilterCondition | DsQueryIntegerOptionalFilterCondition,
            value: undefined,
            valueTo: undefined,
          })
        }
      >
        {conditions.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </Select>
      {needsValue && (
        <>
          <IntegerInput
            key={`value-${filter.condition}`}
            className={styles.filterValue}
            value={filter.value}
            onChange={(value) => onUpdate({ value })}
          />
          {filter.condition === "between" && (
            <IntegerInput
              key={`valueTo-${filter.condition}`}
              className={styles.filterValue}
              value={filter.valueTo}
              onChange={(valueTo) => onUpdate({ valueTo })}
            />
          )}
        </>
      )}
      <Button
        appearance="subtle"
        size="small"
        icon={<DeleteRegular />}
        title="Supprimer ce filtre"
        onClick={onRemove}
      />
    </div>
  );
}

export function isIntegerFilter(f: { type: string }): f is DsQueryIntegerFilter | DsQueryIntegerOptionalFilter {
  return f.type === "integer" || f.type === "integerOptional";
}

export function createDefaultIntegerFilter(
  base: { id: string; field: string },
  optional: boolean,
): DsQueryIntegerFilter | DsQueryIntegerOptionalFilter {
  return optional
    ? { ...base, type: "integerOptional", condition: "gt", value: undefined }
    : { ...base, type: "integer", condition: "gt", value: undefined };
}

export function formatIntegerFilterChip(
  filter: DsQueryIntegerFilter | DsQueryIntegerOptionalFilter,
  fieldLabel: string,
): string {
  switch (filter.condition) {
    case "gt":
      return `${fieldLabel} > ${filter.value ?? "..."}`;
    case "gte":
      return `${fieldLabel} >= ${filter.value ?? "..."}`;
    case "lt":
      return `${fieldLabel} < ${filter.value ?? "..."}`;
    case "lte":
      return `${fieldLabel} <= ${filter.value ?? "..."}`;
    case "eq":
      return `${fieldLabel} = ${filter.value ?? "..."}`;
    case "between":
      return `${fieldLabel} entre ${filter.value ?? "..."} et ${filter.valueTo ?? "..."}`;
    case "empty":
      return `${fieldLabel} vide`;
    case "notEmpty":
      return `${fieldLabel} non vide`;
  }
}
