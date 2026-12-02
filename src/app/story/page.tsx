import type { Metadata } from "next";
import Image from "next/image";
import PondVideo from "@/components/PondVideo";
import Counter from "@/components/Counter";
import TLink from "@/components/TLink";
import { STATS, TIMELINE } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our story",
  description: "Three generations of the Arai family, raising koi in the mud ponds above Ojiya, Niigata, since 1987.",
};

export default function StoryPage() {
  return (
    <>
      <section className="story-hero">
        <PondVideo eager />
        <div className="close-shade" aria-hidden="true" />
        <div className="wrap story-hero-inner" data-enter>
          <p className="eyebrow">Ojiya, Niigata · Since 1987</p>
          <h1 className="h1">
            Three generations
            <br />
            <span className="it">in the mud ponds</span>
          </h1>
          <p className="lead">Koi were first bred in these mountains two hundred years ago. We have been here for thirty-eight of them.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="photo">
            <Image
              src="/story/heritage.webp"
              alt="Kenji Arai looks into a white bowl holding a young red and white koi at dawn"
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </div>
          <div>
            <p className="eyebrow">Kenji Arai, founder</p>
            <h2 className="h2">
              Four ponds <span className="it">and twenty Kohaku</span>
            </h2>
            <p className="body">
              Kenji was a rice farmer&apos;s son. In 1987 he turned his father&apos;s terraces above Ojiya into four mud ponds and
              filled them with twenty Kohaku bought from a neighbour.
            </p>
            <p className="body">
              The mineral-rich clay of these hills is what gives Niigata koi their colour. Each summer the young fish live in it,
              and each October Kenji walks the banks before sunrise to choose the few he will keep.
            </p>
          </div>
        </div>
      </section>

      <section className="section on-blue">
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: "clamp(3rem, 6vw, 5rem)" }}>
            The house, <span className="it">year by year</span>
          </h2>
          <ol className="timeline">
            {TIMELINE.map((t) => (
              <li key={t.year}>
                <p className="tl-year">{t.year}</p>
                <h3 className="h3">{t.title}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section on-paper">
        <div className="wrap split is-wide">
          <div>
            <p className="eyebrow">Mei Arai, the third generation</p>
            <h2 className="h2">
              The same banks, <span className="it">a new eye</span>
            </h2>
            <p className="body">
              Mei grew up sorting fry in a blue floating basket beside her grandfather. After studying landscape design in Tokyo
              she came home and opened the studio, so the koi we raise could go to ponds we trust.
            </p>
            <p className="body">They still choose every koi together. Kenji looks at the fish. Mei looks at where it will live.</p>
          </div>
          <div className="photo">
            <Image
              src="/story/family.webp"
              alt="Kenji and Mei Arai kneel beside a floating basket of koi at a misty mud pond"
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="section on-deep">
        <div className="wrap">
          <blockquote style={{ margin: 0 }}>
            <p className="quote">&ldquo;A koi tells you what it will become. You only have to wait long enough to listen.&rdquo;</p>
            <footer className="quote-by">Kenji Arai</footer>
          </blockquote>
          <dl className="stats" style={{ marginTop: "clamp(4rem, 8vw, 7rem)" }}>
            {STATS.map((s) => (
              <div key={s.label} className="stat">
                <dt className="stat-label">{s.label}</dt>
                <dd className="stat-num serif">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="wrap sec-head" style={{ marginBottom: 0 }}>
          <h2 className="h2">
            Meet the koi <span className="it">in person</span>
          </h2>
          <div className="sec-head-side">
            <p className="body">Viewings run from April to November, when the koi are back from the mud ponds and at their brightest.</p>
            <TLink href="/visit#book" className="btn btn-blue">
              Book a viewing <span className="arrow">→</span>
            </TLink>
          </div>
        </div>
      </section>
    </>
  );
}
