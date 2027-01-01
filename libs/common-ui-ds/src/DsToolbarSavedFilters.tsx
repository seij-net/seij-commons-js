import type { DsPredefinedFilter, DsQuerySnapshot, DsQueryStorage } from "./DsQuery";
import { useState } from "react";
import {
  Button,
  Input,
  MenuButton,
  makeStyles,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Text,
  tokens,
} from "@fluentui/react-components";
import { ArrowResetRegular, BookmarkFilled, BookmarkRegular, DeleteRegular, SaveRegular } from "@fluentui/react-icons";

const useStyles = makeStyles({
  /** Pushes the rest of the toolbar to the right. */
  button: {
    marginRight: "auto",
  },
  surface: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    minWidth: "220px",
    padding: tokens.spacingVerticalM,
  },
  sectionTitle: {
    color: tokens.colorNeutralForeground3,
    paddingBottom: tokens.spacingVerticalXS,
  },
  savedRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  savedLabel: {
    flex: 1,
    cursor: "pointer",
    ":hover": { color: tokens.colorBrandForeground1 },
  },
  divider: {
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    marginTop: tokens.spacingVerticalXS,
    marginBottom: tokens.spacingVerticalXS,
  },
  saveRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
  },
  buttonLeft: {
    justifyContent: "flex-start",
  },
});

export function DsToolbarSavedFilters({
  queryStorage,
  queryDefaults,
  predefinedFilters,
  currentSnapshot,
  onApply,
  activeFilterName,
}: {
  queryStorage?: DsQueryStorage;
  queryDefaults?: DsQuerySnapshot;
  predefinedFilters?: DsPredefinedFilter[];
  currentSnapshot: DsQuerySnapshot;
  onApply: (snapshot: DsQuerySnapshot, name?: string) => void;
  activeFilterName: string | null;
}) {
  const styles = useStyles();
  const [savedFilters, setSavedFilters] = useState(() => queryStorage?.listSavedQueries() ?? []);
  const [savingName, setSavingName] = useState<string | null>(null);

  const predefined = predefinedFilters ?? [];

  /** A predefined name would create two homonymous rows, and an ambiguous active name. */
  const isNameTaken = (name: string) => predefined.some((filter) => filter.name === name);

  const handleSave = () => {
    const name = savingName?.trim();
    if (!name || !queryStorage || isNameTaken(name)) return;
    queryStorage.saveNamedQuery(name, currentSnapshot);
    setSavedFilters(queryStorage.listSavedQueries());
    setSavingName(null);
  };

  const handleDelete = (name: string) => {
    if (!queryStorage) return;
    queryStorage.deleteNamedQuery(name);
    setSavedFilters(queryStorage.listSavedQueries());
  };

  const handleReset = () => {
    onApply(
      queryDefaults ?? {
        sorting: [],
        filters: { operator: "and", items: [] },
      },
    );
  };

  return (
    <Popover
      positioning="below-start"
      onOpenChange={(_, data) => {
        if (!data.open) setSavingName(null);
      }}
    >
      <PopoverTrigger>
        <MenuButton
          appearance="subtle"
          icon={activeFilterName ? <BookmarkFilled /> : <BookmarkRegular />}
          className={styles.button}
          title="Vues"
        >
          {activeFilterName ?? "Vues"}
        </MenuButton>
      </PopoverTrigger>
      <PopoverSurface className={styles.surface}>
        {predefined.length > 0 && (
          <>
            <Text size={200} className={styles.sectionTitle}>
              Vues prédéfinies
            </Text>
            {predefined.map(({ code, name, query }) => (
              <div key={code} className={styles.savedRow}>
                <Text className={styles.savedLabel} onClick={() => onApply(query, name)}>
                  {name}
                </Text>
              </div>
            ))}
            <div className={styles.divider} />
          </>
        )}
        {queryStorage &&
          (savedFilters.length === 0 ? (
            <Text italic size={200} className={styles.sectionTitle}>
              Aucune vue enregistrée
            </Text>
          ) : (
            <>
              <Text size={200} className={styles.sectionTitle}>
                Mes vues
              </Text>
              {savedFilters.map(({ name, query }) => (
                <div key={name} className={styles.savedRow}>
                  <Text className={styles.savedLabel} onClick={() => onApply(query, name)}>
                    {name}
                  </Text>
                  <Button
                    appearance="subtle"
                    size="small"
                    icon={<DeleteRegular />}
                    title="Supprimer"
                    onClick={() => handleDelete(name)}
                  />
                </div>
              ))}
            </>
          ))}
        {queryStorage && (
          <>
            <div className={styles.divider} />
            {savingName === null ? (
              <Button
                appearance="subtle"
                size="small"
                icon={<SaveRegular />}
                className={styles.buttonLeft}
                onClick={() => setSavingName("")}
              >
                Enregistrer la vue actuelle
              </Button>
            ) : (
              <div className={styles.saveRow}>
                <Input
                  size="small"
                  placeholder="Nom…"
                  value={savingName}
                  autoFocus
                  onChange={(_, data) => setSavingName(data.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave();
                    if (e.key === "Escape") setSavingName(null);
                  }}
                />
                <Button
                  size="small"
                  appearance="primary"
                  disabled={!savingName.trim() || isNameTaken(savingName.trim())}
                  onClick={handleSave}
                >
                  OK
                </Button>
                <Button size="small" onClick={() => setSavingName(null)}>
                  ✕
                </Button>
              </div>
            )}
            {savingName !== null && isNameTaken(savingName.trim()) && (
              <Text italic size={200}>
                Ce nom est déjà celui d'une vue prédéfinie.
              </Text>
            )}
          </>
        )}
        {queryDefaults && (
          <Button
            appearance="subtle"
            size="small"
            icon={<ArrowResetRegular />}
            className={styles.buttonLeft}
            onClick={handleReset}
          >
            Réinitialiser
          </Button>
        )}
      </PopoverSurface>
    </Popover>
  );
}
