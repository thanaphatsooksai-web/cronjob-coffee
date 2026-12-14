"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./BootIntro.module.css";

const LINES = [
  { t: "> cronjob --run coffee", c: "" },
  { t: "[INFO] grinding 18g · doi chang", c: "info" },
  { t: "[INFO] brewing… 3m 30s", c: "info" },
  { t: "[SUCCESS] Coffee successfully deployed.", c: "ok" },
];

/** One short terminal boot, once per browser session. */
export function BootIntro() {
  const [show, setShow] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || sessionStorage.getItem("cronjob:booted")) return;
    sessionStorage.setItem("cronjob:booted", "1");
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setShow(true), 0));
    LINES.forEach((_, i) => timers.push(setTimeout(() => setN(i + 1), 180 + i * 260)));
    timers.push(setTimeout(() => setShow(false), 180 + LINES.length * 260 + 450));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={styles.boot}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          aria-hidden
        >
          <div className={styles.term}>
            {LINES.slice(0, n).map((l) => (
              <p key={l.t} className={l.c ? styles[l.c] : undefined}>
                {l.c === "ok" ? (
                  <>
                    <mark>[SUCCESS]</mark> Coffee successfully deployed.
                  </>
                ) : (
                  l.t
                )}
              </p>
            ))}
            <span className={styles.cursor} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
