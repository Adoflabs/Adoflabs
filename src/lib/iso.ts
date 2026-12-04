/**
 * Isometric projection helpers. World axes: x runs to the lower right, y to the lower
 * left, z is up. Units are SVG user units.
 */
export const COS30 = Math.cos(Math.PI / 6);
export const SIN30 = 0.5;

export function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * COS30, (x + y) * SIN30 - z];
}

/** "x,y" pair for SVG path data. */
export function pt(x: number, y: number, z = 0): string {
  const [a, b] = iso(x, y, z);
  return `${a.toFixed(2)},${b.toFixed(2)}`;
}

/** Path through world points: [[x,y,z], ...]. */
export function line(points: [number, number, number?][], close = false): string {
  return points.map((p, i) => `${i ? "L" : "M"}${pt(p[0], p[1], p[2] ?? 0)}`).join(" ") + (close ? " Z" : "");
}

/** The three visible faces of an axis-aligned box sitting on z. */
export function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  const t = z + h;
  return {
    top: line([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], true),
    left: line([[x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z]], true),
    right: line([[x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z]], true),
  };
}
