/** Tells if a label contains the searched text, ignoring case, accents and surrounding spaces. */
export function matchesSearch(label: string, search: string): boolean {
  return toComparable(label).includes(toComparable(search.trim()));
}

/** Same rule as `naturalize` of @seij/common-services, which this package does not depend on. */
function toComparable(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
