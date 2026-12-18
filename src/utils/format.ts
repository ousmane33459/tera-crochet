export function formatPrice(value: number): string {
  return (
    new Intl.NumberFormat("fr-FR")
      .format(value)
      .replace(/[\u202f\u00a0]/g, " ") + " FCFA"
  );
}