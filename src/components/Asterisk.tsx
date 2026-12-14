import type { CSSProperties } from "react";

type Props = {
  /** arm thickness relative to a 100-unit box. 18 = glyph, 40+ = flower blob */
  weight?: number;
  color?: string;
  /** optional smaller asterisk drawn inside (the CI "flower" decoration) */
  inner?: string;
  className?: string;
  style?: CSSProperties;
  title?: string;
};

/**
 * The locked six-arm asterisk: one vertical bar and two diagonals at 60° and 120°.
 * Never five arms.
 */
export function Asterisk({ weight = 18, color = "currentColor", inner, className, style, title }: Props) {
  const arms = (w: number, len: number, fill: string) =>
    [0, 60, 120].map((deg) => (
      <rect
        key={deg}
        x={-w / 2}
        y={-len / 2}
        width={w}
        height={len}
        rx={w / 2}
        fill={fill}
        transform={`rotate(${deg})`}
      />
    ));

  return (
    <svg
      viewBox="-50 -50 100 100"
      className={className}
      style={style}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {arms(weight, 100, color)}
      {inner && arms(weight * 0.36, 44, inner)}
    </svg>
  );
}
