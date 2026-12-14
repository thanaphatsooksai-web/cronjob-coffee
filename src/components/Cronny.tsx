"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion, useAnimationControls } from "motion/react";
import styles from "./Cronny.module.css";

/* Geometry in the body artwork's own pixel space (body-2.png is 700 × 862). */
const W = 700;
const H = 862;
const EYES = [
  { cx: 280, cy: 330 },
  { cx: 437, cy: 330 },
];
const RX = 75;
const RY = 103;
const PUPIL_RX = 32;
const PUPIL_RY = 42;
const MAX_X = RX - PUPIL_RX - 10;
const MAX_Y = RY - PUPIL_RY - 12;

export type Mood = "neutral" | "happy" | "sleepy";

type Props = {
  className?: string;
  /** resting mood; clicking always makes Cronny happy for a moment */
  mood?: Mood;
  label?: string;
  priority?: boolean;
};

/**
 * Cronny — the six-armed asterisk who keeps the schedule.
 * Flat body artwork + live SVG eyes that follow the pointer and blink.
 */
export function Cronny({ className, mood = "neutral", label = "Cronny, the cronjob coffee mascot", priority }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const [happy, setHappy] = useState(false);
  const lids = useAnimationControls();
  const body = useAnimationControls();

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 260, damping: 22, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 260, damping: 22, mass: 0.6 });

  /* follow the pointer anywhere on the page */
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width * 0.51;
      const cy = r.top + r.height * 0.383;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, dist / 380);
      px.set((dx / dist) * MAX_X * reach);
      py.set((dy / dist) * MAX_Y * reach);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [px, py, reduce]);

  /* blink at random intervals, sometimes twice */
  useEffect(() => {
    if (reduce || mood === "sleepy") return;
    let t: ReturnType<typeof setTimeout>;
    let alive = true;
    const blink = async () => {
      await lids.start({ scaleY: 0.06, transition: { duration: 0.07 } });
      await lids.start({ scaleY: 1, transition: { duration: 0.12 } });
    };
    const loop = () => {
      t = setTimeout(async () => {
        if (!alive) return;
        await blink();
        if (Math.random() < 0.25) await blink();
        loop();
      }, 2200 + Math.random() * 3600);
    };
    loop();
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [lids, mood, reduce]);

  const poke = () => {
    setHappy(true);
    if (!reduce) {
      body.start({
        scaleY: [1, 0.86, 1.08, 0.97, 1],
        scaleX: [1, 1.1, 0.95, 1.02, 1],
        y: [0, 6, -18, 0, 0],
        transition: { duration: 0.7, ease: "easeOut" },
      });
    }
    window.setTimeout(() => setHappy(false), 1400);
  };

  const face: Mood = happy ? "happy" : mood;

  return (
    <motion.button
      ref={ref}
      type="button"
      className={`${styles.cronny} ${className ?? ""}`}
      onClick={poke}
      aria-label={`${label} — click to say hi`}
      animate={body}
      style={{ transformOrigin: "50% 100%" }}
    >
      <span className={reduce ? undefined : styles.idle}>
        <Image
          src="/cronny/body-2.png"
          alt=""
          width={W}
          height={H}
          priority={priority}
          sizes="(max-width: 700px) 50vw, 320px"
          className={styles.body}
          draggable={false}
        />
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.face} aria-hidden>
          {face === "happy" &&
            EYES.map((e, i) => (
              <path
                key={i}
                d={`M ${e.cx - 46} ${e.cy + 14} Q ${e.cx} ${e.cy - 52} ${e.cx + 46} ${e.cy + 14}`}
                fill="none"
                stroke="#000"
                strokeWidth={16}
                strokeLinecap="round"
              />
            ))}

          {face !== "happy" && (
            <motion.g
              animate={lids}
              initial={{ scaleY: 1 }}
              style={{ transformOrigin: `${W / 2}px ${EYES[0].cy}px`, transformBox: "view-box" }}
            >
              {EYES.map((e, i) => (
                <g key={i}>
                  <ellipse cx={e.cx} cy={e.cy} rx={RX} ry={RY} fill="#F5F4EE" stroke="#000" strokeWidth={8} />
                  <motion.g style={{ x: sx, y: sy }}>
                    <ellipse cx={e.cx} cy={e.cy + 6} rx={PUPIL_RX} ry={PUPIL_RY} fill="#000" />
                    <circle cx={e.cx - 9} cy={e.cy - 10} r={9} fill="#fff" />
                  </motion.g>
                  {face === "sleepy" && (
                    <path
                      d={`M ${e.cx - RX - 4} ${e.cy - RY - 4} H ${e.cx + RX + 4} V ${e.cy + 4} Q ${e.cx} ${e.cy + 14} ${e.cx - RX - 4} ${e.cy + 4} Z`}
                      fill="#0053CC"
                      stroke="#000"
                      strokeWidth={8}
                    />
                  )}
                </g>
              ))}
            </motion.g>
          )}
        </svg>
      </span>
    </motion.button>
  );
}
