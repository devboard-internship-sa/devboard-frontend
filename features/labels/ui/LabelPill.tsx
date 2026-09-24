'use client';

function textColor(hex: string): string {
  try {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55 ? '#172B4D' : '#ffffff';
  } catch {
    return '#172B4D';
  }
}

export function LabelPill({ name, color, size = 'md' }: {
  name: string;
  color: string;
  size?: 'sm' | 'md';
}) {
  const cls = size === 'sm'
    ? 'px-2 py-0.5 text-[11px]'
    : 'px-2.5 py-0.5 text-[12px]';

  return (
    <span
      style={{ background: color, color: textColor(color) }}
      className={`inline-flex items-center rounded font-medium ${cls}`}
    >
      {name}
    </span>
  );
}
