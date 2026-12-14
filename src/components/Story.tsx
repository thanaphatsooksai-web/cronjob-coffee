import Image from "next/image";
import { Reveal } from "./Reveal";
import styles from "./Story.module.css";

const TRAITS = [
  "Friendly, slightly nerdy",
  "Playful, not childish",
  "Technical, not intimidating",
  "Minimal, organised, subtle humour",
  "Independent, personal, thoughtful",
];

export function Story() {
  return (
    <section id="story" className={styles.section}>
      <div className={`container ${styles.grid}`}>
        <Reveal className={styles.photo}>
          <Image
            src="/photos/photo-cups-hot.jpg"
            alt="Two hot cups of cronjob coffee on a café counter"
            width={954}
            height={738}
            sizes="(max-width: 900px) 100vw, 560px"
          />
          <span className={`cron-pill ${styles.pill}`}>
            <b>0 9 * * 6</b> since day one
          </span>
        </Reveal>

        <div>
          <Reveal>
            <p className="section-index">06</p>
            <h2 className="h1">
              It started as a <span className="accent">Saturday ritual.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className={styles.body}>
              One programmer, one kettle, a few friends at uni. Every Saturday at nine, the same brew, the same
              table, the same people showing up — like a job that runs on its own.
            </p>
            <p className={styles.body}>
              cronjob coffee is that ritual, grown into a small home café. Still brewed at home, still on
              schedule, now delivered through LINE MAN.
            </p>
            <p className={`thai ${styles.thai}`}>กาแฟดี ตรงเวลา ทุกวันเสาร์</p>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className={styles.traits}>
              {TRAITS.map((t, i) => (
                <li key={t} className={i % 3 === 0 ? styles.filled : undefined}>
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
