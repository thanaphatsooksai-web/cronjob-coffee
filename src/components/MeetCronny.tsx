"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { site } from "@/data/site";
import { Asterisk } from "./Asterisk";
import { Cronny, type Mood } from "./Cronny";
import { Reveal } from "./Reveal";
import styles from "./MeetCronny.module.css";

/* Frames from the Cronny animation strip (Cronny.pdf), 1-indexed. */
const FRAMES = Array.from({ length: 11 }, (_, i) => `/cronny/strip-${i + 1}.png`);
const EXPRESSIONS: { label: string; frame: number }[] = [
  { label: "neutral", frame: 1 },
  { label: "side-eye", frame: 4 },
  { label: "unimpressed", frame: 8 },
  { label: "sleepy", frame: 9 },
  { label: "look away", frame: 10 },
];

function Flipbook() {
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState(1);
  const [playing, setPlaying] = useState(false);
  const id = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (!playing || reduce) return;
    id.current = setInterval(() => setFrame((f) => (f % FRAMES.length) + 1), 140);
    return () => clearInterval(id.current);
  }, [playing, reduce]);

  return (
    <div className={styles.flip}>
      <div
        className={styles.stage}
        onMouseEnter={() => setPlaying(true)}
        onMouseLeave={() => setPlaying(false)}
        onClick={() => setPlaying((p) => !p)}
      >
        {/* All frames stacked & preloaded; only one visible — no flicker. */}
        {FRAMES.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? "Flat 2D Cronny" : ""}
            width={500}
            height={573}
            sizes="240px"
            className={styles.frame}
            style={{ opacity: frame === i + 1 ? 1 : 0 }}
          />
        ))}
        <span className={`label ${styles.frameNo}`}>
          frame {String(frame).padStart(2, "0")}/11 {playing ? "▶" : "❚❚"}
        </span>
      </div>
      <div className={styles.chips}>
        {EXPRESSIONS.map((e) => (
          <button
            key={e.label}
            className={frame === e.frame && !playing ? styles.chipOn : undefined}
            onClick={() => {
              setPlaying(false);
              setFrame(e.frame);
            }}
          >
            {e.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MeetCronny() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const rot = useTransform(scrollYProgress, [0, 1], [-30, 60]);
  const [mood, setMood] = useState<Mood>("neutral");

  return (
    <section id="cronny" ref={ref} className={styles.section}>
      <div className="container">
        <Reveal>
          <p className="section-index">04</p>
          <h2 className="display">
            Meet <span className="accent">Cronny.</span>
          </h2>
          <p className="lede" style={{ marginTop: 20 }}>
            A six-armed asterisk who keeps the schedule. Big googly eyes, no mouth, never late. Cronny delivers
            the coffee, guards the batch, and occasionally falls asleep on a Sunday.
          </p>
        </Reveal>

        <div className={styles.grid}>
          <Reveal className={styles.hero3d}>
            <motion.div className={styles.bgStar} style={{ rotate: rot }} aria-hidden>
              <Asterisk weight={40} color="var(--light-blue)" inner="var(--deep-blue)" />
            </motion.div>
            <motion.div style={{ y }} className={styles.img3d}>
              {site.media.cronnyLoop ? (
                <video src={site.media.cronnyLoop} autoPlay muted loop playsInline poster="/photos/cronny-3d.jpg" />
              ) : (
                <Image
                  src="/photos/cronny-3d.jpg"
                  alt="Cronny in 3D, running with a coffee and a laptop"
                  width={1086}
                  height={906}
                  sizes="(max-width: 900px) 100vw, 640px"
                />
              )}
            </motion.div>
            <span className={`label ${styles.tag3d}`}>cronny.render(&quot;3d&quot;)</span>
          </Reveal>

          <div className={styles.side}>
            <Reveal delay={0.1} className={styles.card}>
              <p className="label">live · follows your cursor</p>
              <div className={styles.live}>
                <div className={styles.liveCronny}>
                  <Cronny mood={mood} />
                </div>
                <div className={styles.moods}>
                  {(["neutral", "sleepy"] as Mood[]).map((m) => (
                    <button key={m} onClick={() => setMood(m)} className={mood === m ? styles.chipOn : undefined}>
                      mood=&quot;{m}&quot;
                    </button>
                  ))}
                  <p className={styles.tip}>Click Cronny for a happy bounce.</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.2} className={styles.card}>
              <p className="label">flipbook · hover to play</p>
              <Flipbook />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
