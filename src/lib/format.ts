export function formatPen(value: number) {
  const numberFormatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `S/ ${numberFormatter.format(value)}`;
}
