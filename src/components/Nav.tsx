"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { nav, site } from "@/data/site";
import { countdown, nextRun } from "@/lib/cron";
import { useNow } from "@/lib/useNow";
import styles from "./Nav.module.css";

function NextBatch() {
  const now = useNow(1000);
  if (!now) return <span className={styles.eta}>sat 09:00</span>;
  const { d, h, m } = countdown(nextRun(site.ritual, now), now);
  return (
    <span className={styles.eta}>
      next batch {d}d {String(h).padStart(2, "0")}h {String(m).padStart(2, "0")}m
    </span>
  );
}

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40));

  return (
    <header className={`${styles.nav} ${solid ? styles.solid : ""}`}>
      <div className={`container ${styles.row}`}>
        <a href="#top" className={styles.logo} aria-label="cronjob coffee — home">
          <Image src="/brand/wordmark.png" alt="cronjob coffee" width={1000} height={495} priority />
        </a>

        <nav className={styles.links} aria-label="Main">
          {nav.map((l) => (
            <a key={l.href} href={l.href} className={styles.link}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className={styles.right}>
          <span className={`cron-pill ${styles.pill}`}>
            <b>0 9 * * 6</b>
            <NextBatch />
          </span>
          <a href={site.links.lineman} className={`btn btn--blue ${styles.cta}`}>
            Order
          </a>
          <button
            className={styles.burger}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span data-open={open} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className={styles.sheet}
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {nav.map((l, i) => (
              <motion.a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
              >
                <span className="mono">{String(i + 1).padStart(2, "0")}</span> {l.label}
              </motion.a>
            ))}
            <a href={site.links.lineman} className="btn btn--blue" onClick={() => setOpen(false)}>
              Order on LINE MAN
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
