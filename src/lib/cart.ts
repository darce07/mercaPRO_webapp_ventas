export function formatCartUnitsBadge(totalUnits: number) {
  if (totalUnits <= 0) return null;
  if (totalUnits >= 100) return "99+";
  return String(totalUnits);
}
