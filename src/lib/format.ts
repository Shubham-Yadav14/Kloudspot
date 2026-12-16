export function formatNumber(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return "—";
  }
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function formatDwellMinutes(minutes: number | null | undefined): string {
  if (minutes == null || Number.isNaN(minutes)) {
    return "—";
  }
  const total = Math.max(0, minutes);
  if (total < 1) {
    return `${total.toFixed(1)} min`;
  }
  const hours = Math.floor(total / 60);
  const remaining = Math.round(total % 60);
  if (hours <= 0) {
    return `${Math.round(total * 10) / 10} min`;
  }
  if (remaining === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remaining}m`;
}

export function formatPercent(part: number, total: number): string {
  if (!total) {
    return "0%";
  }
  return `${Math.round((part / total) * 100)}%`;
}

export function titleCase(value: string | null | undefined): string {
  if (!value) {
    return "Unknown";
  }
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}
