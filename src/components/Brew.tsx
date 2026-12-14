"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { site } from "@/data/site";
import { Reveal } from "./Reveal";
import styles from "./Brew.module.css";

type Drink = {
  id: string;
  label: string;
  grind: string;
  brew: string;
  done: string;
  ms: number;
};

const DRINKS: Drink[] = [
  { id: "cold_brew", label: "cold brew", grind: "grinding 60g · doi chang · coarse", brew: "steeping… 18h (fast-forwarded)", done: "Cold brew successfully deployed.", ms: 2200 },
  { id: "latte", label: "hot latte", grind: "grinding 18g · doi chang", brew: "pulling ristretto… steaming milk 65°C", done: "Latte successfully deployed.", ms: 1800 },
  { id: "pour_over", label: "pour over", grind: "grinding 15g · ethiopia guji", brew: "brewing… 3m 30s", done: "Coffee successfully deployed.", ms: 2000 },
];

type Line = { kind: "cmd" | "info" | "ok" | "todo"; text: string };

/** Conceptual terminal: max six lines, always ends in success. */
export function Brew() {
  const [drink, setDrink] = useState(DRINKS[2]);
  const [lines, setLines] = useState<Line[]>([]);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const raf = useRef(0);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    cancelAnimationFrame(raf.current);
  };
  useEffect(() => clear, []);

  const run = () => {
    if (running) return;
    clear();
    setRunning(true);
    setProgress(0);
    setLines([{ kind: "cmd", text: `cronjob --run ${drink.id}` }]);
    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    at(350, () => setLines((l) => [...l, { kind: "info", text: drink.grind }]));
    at(800, () => {
      setLines((l) => [...l, { kind: "info", text: drink.brew }]);
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / drink.ms);
        setProgress(p);
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    });
    at(800 + drink.ms + 150, () => setLines((l) => [...l, { kind: "ok", text: drink.done }]));
    at(800 + drink.ms + 550, () => {
      setLines((l) => [...l, { kind: "todo", text: "// TODO: Have a good day." }]);
      setRunning(false);
    });
  };

  return (
    <section id="brew" className={`${styles.section} on-dark`}>
      <div className={`container ${styles.grid}`}>
        <Reveal>
          <p className="section-index">03</p>
          <h2 className="display">
            Order like
            <br />
            you <span className="accent">deploy.</span>
          </h2>
          <p className="lede" style={{ marginTop: 20 }}>
            Choose a drink, hit run. In real life it takes a few minutes and a LINE MAN rider — but the logs look
            exactly like this.
          </p>

          <div className={styles.choices} role="radiogroup" aria-label="Drink">
            {DRINKS.map((d) => (
              <button
                key={d.id}
                role="radio"
                aria-checked={drink.id === d.id}
                className={drink.id === d.id ? styles.picked : undefined}
                onClick={() => !running && setDrink(d)}
                disabled={running}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className={styles.actions}>
            <button className="btn btn--blue" onClick={run} disabled={running}>
              {running ? "brewing…" : "▶ run"}
            </button>
            <a href={site.links.lineman} className="btn btn--ghost">
              Order for real
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.15} className={styles.stack}>
          <div className={styles.window}>
            <div className={styles.bar}>
              <i />
              <i />
              <i />
              <span>~/cronjob-coffee</span>
            </div>
            <div className={styles.screen} aria-live="polite">
              {lines.length === 0 && (
                <p className={styles.dim}>
                  <span className={styles.p}>&gt;</span> press run to brew
                  <span className={styles.caret} />
                </p>
              )}
              {lines.map((l, i) => (
                <div key={`${i}-${l.text}`}>
                  <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={styles[l.kind]}>
                    {l.kind === "cmd" && <span className={styles.p}>&gt; </span>}
                    {l.kind === "info" && <b>[INFO] </b>}
                    {l.kind === "ok" && <mark>[SUCCESS]</mark>} {l.text}
                  </motion.p>
                  {i === 2 && (
                    <div className={styles.progress} aria-label={`progress ${Math.round(progress * 100)}%`}>
                      <span>brewing</span>
                      <div>
                        <i style={{ width: `${progress * 100}%` }} />
                      </div>
                      <span>{Math.round(progress * 100)}%</span>
                    </div>
                  )}
                </div>
              ))}
              {lines.length > 0 && !running && (
                <p>
                  <span className={styles.p}>&gt;</span>
                  <span className={styles.caret} />
                </p>
              )}
            </div>
          </div>

          <motion.div
            className={styles.delivery}
            animate={lines.some((l) => l.kind === "ok") ? { x: 0, opacity: 1, rotate: -4 } : { x: 60, opacity: 0, rotate: 8 }}
            transition={{ type: "spring", stiffness: 160, damping: 14 }}
          >
            <Image src="/cronny/delivering.png" alt="Cronny delivering a coffee" width={900} height={856} sizes="260px" />
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
