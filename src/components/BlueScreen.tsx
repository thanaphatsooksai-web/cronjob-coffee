"use client";

import { useRef } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useState } from "react";
import styles from "./BlueScreen.module.css";

/**
 * Retro blue-screen promo (CI §09): problem → reassurance → command → success.
 * Pixel type at 16 / 32 / 48 / 64 px only. Never alarming.
 * The progress bar is driven by scroll.
 */
export function BlueScreen() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const pct = useTransform(scrollYProgress, [0.15, 1], [0, 100], { clamp: true });
  const [p, setP] = useState(0);
  useMotionValueEvent(pct, "change", (v) => setP(Math.round(v)));
  const done = p >= 100;

  const step = (i: number) => ({
    initial: { opacity: 0 },
    animate: inView ? { opacity: 1 } : undefined,
    transition: { delay: 0.2 + i * 0.35, duration: 0.01 },
  });

  return (
    <section ref={ref} className={styles.section} aria-label="Caffeine not found — no worries">
      <div className={`container ${styles.inner}`}>
        <motion.p className={styles.face} {...step(0)}>
          :)
        </motion.p>
        <motion.h2 className={styles.title} {...step(1)}>
          CAFFEINE_NOT_FOUND
        </motion.h2>
        <motion.p className={styles.line} {...step(2)}>
          No worries. We know what to do.
        </motion.p>
        <motion.p className={styles.line} {...step(3)}>
          &gt; cronjob --run coffee
        </motion.p>
        <motion.p className={styles.line} {...step(4)}>
          <mark className={done ? styles.ok : undefined}>[{done ? "SUCCESS" : "RUNNING"}]</mark>{" "}
          {done ? "Coffee is on its way." : "Brewing your fix…"}
        </motion.p>
        <motion.p className={styles.line} {...step(5)}>
          The first cron you need is &quot;coffee&quot;.
        </motion.p>

        <div className={styles.foot}>
          <span>brewing</span>
          <div className={styles.bar}>
            <i style={{ width: `${p}%` }} />
          </div>
          <span>{p}%</span>
          <span className={styles.brand}>cronjob coffee</span>
        </div>
      </div>
    </section>
  );
}
