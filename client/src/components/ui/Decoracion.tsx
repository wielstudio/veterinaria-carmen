/**
 * Huella y hueso dibujados como íconos clásicos de veterinaria (formas llenas, un solo color).
 * Las mismas formas se usan en la trama de fondo (styles/main.css) y en los banners.
 */
export const PATH_HUELLA =
  'M32 29c-9 0-16 8-16 16 0 6 5 9.5 10.5 9.5 2.2 0 3.700-.9 5.5-.9s3.300.9 5.5.9C43 54.5 48 51 48 45c0-8-7-16-16-16z';
export const TOES_HUELLA = [
  { cx: 12.5, cy: 29, rx: 6, ry: 8.2, r: -28 },
  { cx: 25, cy: 15.5, rx: 6.5, ry: 9, r: -9 },
  { cx: 39, cy: 15.5, rx: 6.5, ry: 9, r: 9 },
  { cx: 51.5, cy: 29, rx: 6, ry: 8.2, r: 28 },
];

export function Huella({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true" className={className} style={style}>
      <path d={PATH_HUELLA} />
      {TOES_HUELLA.map((t, i) => (
        <ellipse key={i} cx={t.cx} cy={t.cy} rx={t.rx} ry={t.ry} transform={`rotate(${t.r} ${t.cx} ${t.cy})`} />
      ))}
    </svg>
  );
}

export function Hueso({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 64 28" fill="currentColor" aria-hidden="true" className={className} style={style}>
      <rect x="10" y="9.5" width="44" height="9" rx="3" />
      <circle cx="10" cy="8.5" r="6.800" />
      <circle cx="10" cy="19.5" r="6.800" />
      <circle cx="54" cy="8.5" r="6.800" />
      <circle cx="54" cy="19.5" r="6.800" />
    </svg>
  );
}
