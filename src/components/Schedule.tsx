"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FIELD_NAMES, schedules } from "@/data/schedules";
import { countdown, formatShopTime, nextRun } from "@/lib/cron";
import { useNow } from "@/lib/useNow";
import { Reveal } from "./Reveal";
import styles from "./Schedule.module.css";

function Tile({ value, index }: { value: string; index: number }) {
  const star = value === "*";
  return (
    <div className={styles.tileWrap}>
      <div className={`${styles.tile} ${star ? styles.star : ""}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ rotateX: -90, opacity: 0, y: -20 }}
            animate={{ rotateX: 0, opacity: 1, y: 0 }}
            exit={{ rotateX: 90, opacity: 0, y: 20 }}
            transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="label">{FIELD_NAMES[index]}</span>
    </div>
  );
}

function Countdown({ cron }: { cron: string }) {
  const now = useNow(1000);
  if (!now) return <div className={styles.countdown} />;
  const next = nextRun(cron, now);
  const c = countdown(next, now);
  const parts: [number, string][] = [
    [c.d, "d"],
    [c.h, "h"],
    [c.m, "m"],
    [c.s, "s"],
  ];
  return (
    <div className={styles.countdown} aria-live="polite">
      <span className="label">next run · {formatShopTime(next)} (BKK)</span>
      <div className={styles.digits}>
        {parts.map(([v, u]) => (
          <span key={u}>
            <b>{String(v).padStart(2, "0")}</b>
            <i>{u}</i>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Schedule() {
  const [active, setActive] = useState(0);
  const s = schedules[active];
  const fields = s.cron.split(" ");

  return (
    <section id="schedule" className={styles.section}>
      <div className="container">
        <Reveal>
          <p className="section-index">01</p>
          <h2 className="display">
            Your daily <span className="accent">routine.</span>
          </h2>
          <p className={`lede ${styles.lede}`}>
            A cron job is a task that runs on a schedule, every time, without being asked. We treat coffee the
            same way. Pick a schedule — it&apos;s real cron, and it&apos;s counting down right now.
          </p>
        </Reveal>

        <div className={styles.grid}>
          <Reveal className={styles.machine} delay={0.1}>
            <div className={styles.tiles} aria-label={`cron ${s.cron}`}>
              {fields.map((f, i) => (
                <Tile key={i} value={f} index={i} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={s.cron}
                className={styles.reading}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
              >
                = {s.reading.toLowerCase()} — <span>{s.note}</span>
                <small className="thai">{s.thai}</small>
              </motion.p>
            </AnimatePresence>

            <Countdown cron={s.cron} />
          </Reveal>

          <Reveal delay={0.2}>
            <p className="label" style={{ marginBottom: 12 }}>
              approved schedule library
            </p>
            <ul className={styles.library} role="listbox" aria-label="Schedules">
              {schedules.map((row, i) => (
                <li key={row.cron}>
                  <button
                    role="option"
                    aria-selected={i === active}
                    className={i === active ? styles.on : undefined}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                  >
                    <code>{row.cron}</code>
                    <span>{row.reading}</span>
                    <em>{row.note}</em>
                    {i === active && <motion.i layoutId="sched-active" className={styles.bar} />}
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
