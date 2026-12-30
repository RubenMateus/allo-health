/** Half the sweep of the 240° dials, in degrees either side of 12 o'clock. */
export const DIAL_SWEEP = 120;

/** The point at `degrees` clockwise from 12 o'clock on a circle around (cx, cy). */
export function polar(
  cx: number,
  cy: number,
  radius: number,
  degrees: number,
): [number, number] {
  const radians = (degrees * Math.PI) / 180;
  return [cx + radius * Math.sin(radians), cy - radius * Math.cos(radians)];
}

/** An SVG path for the clockwise arc from `from` to `to` degrees. */
export function arc(
  cx: number,
  cy: number,
  radius: number,
  from: number,
  to: number,
): string {
  const [x1, y1] = polar(cx, cy, radius, from);
  const [x2, y2] = polar(cx, cy, radius, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
}
