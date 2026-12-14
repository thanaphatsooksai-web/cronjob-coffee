import { schedules } from "@/data/schedules";
import { Asterisk } from "./Asterisk";
import styles from "./Marquee.module.css";

/** Endless ticker of the approved schedule library. Pauses on hover. */
export function Marquee() {
  const items = schedules.map((s) => (
    <span key={s.cron} className={styles.item}>
      <b className="mono">{s.cron}</b>
      <span>{s.reading}</span>
      <Asterisk className={styles.star} weight={20} />
    </span>
  ));
  return (
    <div className={styles.marquee} aria-label="Our schedules">
      <div className={styles.track}>
        <div className={styles.group}>{items}</div>
        <div className={styles.group} aria-hidden>
          {items}
        </div>
      </div>
    </div>
  );
}
