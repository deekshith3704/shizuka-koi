import Image from "next/image";
import HeroWater from "@/components/gl/HeroWater";
import TLink from "@/components/TLink";
import KoiCard from "@/components/KoiCard";
import WaveEdge from "@/components/WaveEdge";
import Counter from "@/components/Counter";
import PondVideo from "@/components/PondVideo";
import { HERO_SKY_IMAGE, KOI, PROJECTS, STATS } from "@/lib/data";

export default function Home() {
  const [kyoto, singapore, london] = PROJECTS;
  return (
    <>
      {/* 1 · Hero: the headline on a still pond that reflects the dawn sky */}
      <section
        id="hero"
        className="hero hero-sky"
        style={HERO_SKY_IMAGE ? { backgroundImage: `url(${HERO_SKY_IMAGE})` } : undefined}
      >
        <HeroWater skyImage={HERO_SKY_IMAGE ?? undefined} />
        <div className="hero-inner wrap">
          <p className="eyebrow hero-top" data-enter>
            <span>Nishikigoi breeders · Ojiya, Niigata</span>
            <span className="hero-top-right">Since 1987</span>
          </p>
          <div className="hero-center">
            <h1 className="hero-title display" data-water-text>
              <span className="l1">Living</span>
              <span className="l2">Jewels</span>
            </h1>
          </div>
          <div className="hero-bottom" data-enter>
            <p className="lead">Hand-raised koi from our mud ponds in Niigata, and the water gardens we build to keep them.</p>
            <div className="hero-actions">
              <TLink href="/collection" className="btn">
                View the collection <span className="arrow">→</span>
              </TLink>
              <TLink href="/visit#book" className="btn btn-ghost">
                <span>Book a viewing</span>
              </TLink>
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Who raises them */}
      <section className="section on-blue intro">
        <WaveEdge color="#c2daf3" />
        <div className="wrap intro-grid">
          <div className="intro-text">
            <p className="eyebrow">The house of Arai</p>
            <h2 className="statement">
              We raise about three hundred koi a year, and choose <em>every one</em> by hand on the pond bank at dawn.
            </h2>
            <p className="body">
              Kenji Arai dug his first four ponds above Ojiya in 1987. His granddaughter Mei now runs the house with him: the
              koi in summer mud, the gardens all year round.
            </p>
            <TLink href="/story" className="link intro-link">
              Read our story →
            </TLink>
          </div>
          <div className="photo intro-photo">
            <Image
              src="/story/heritage.webp"
              alt="Kenji Arai holds a young Kohaku in a white bowl beside a misty mud pond at sunrise"
              fill
              sizes="(max-width: 900px) 100vw, 45vw"
            />
          </div>
        </div>
      </section>

      {/* 3 · The collection */}
      <section className="section collection-preview">
        <WaveEdge />
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2">
              The collection, <span className="it">this season</span>
            </h2>
            <div className="sec-head-side">
              <p className="body">Five koi ready for viewing, each raised from the egg in our ponds and wintered indoors.</p>
              <TLink href="/collection" className="link">
                See all five →
              </TLink>
            </div>
          </div>
        </div>
        <div className="koi-rail" role="list">
          {KOI.map((k, i) => (
            <div role="listitem" key={k.slug}>
              <KoiCard koi={k} index={i} />
            </div>
          ))}
        </div>
      </section>

      {/* 4 · Water gardens */}
      <section className="section on-paper ponds-preview">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2">
              Water gardens <span className="it">for our koi</span>
            </h2>
            <div className="sec-head-side">
              <p className="body">Since 2019 we also design and build the ponds our koi go home to, from Kyoto to London.</p>
              <TLink href="/ponds" className="link">
                Visit the studio →
              </TLink>
            </div>
          </div>
          <div className="ponds-grid">
            {[kyoto, singapore, london].map((p, i) => (
              <TLink key={p.slug} href={`/ponds/${p.slug}`} className={`card-link pond-card ${i === 0 ? "is-big" : ""}`}>
                <div className="photo pond-card-photo">
                  <Image src={p.image} alt={`The koi pond in ${p.city}`} fill sizes={i === 0 ? "(max-width: 900px) 100vw, 58vw" : "(max-width: 900px) 100vw, 38vw"} />
                </div>
                <div className="pond-card-meta">
                  <p className="eyebrow">
                    {p.city} · {p.year}
                  </p>
                  <p className="h3">{p.title}</p>
                </div>
              </TLink>
            ))}
          </div>
        </div>
      </section>

      {/* 5 · The ponds in Niigata, in numbers */}
      <section className="section on-deep numbers">
        <PondVideo className="numbers-film" />
        <div className="numbers-shade" aria-hidden="true" />
        <div className="wrap numbers-inner">
          <h2 className="h2">
            Three generations, <span className="it">one hillside</span>
          </h2>
          <dl className="stats">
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

      {/* 6 · Close */}
      <section className="close">
        <Image src="/visit/viewing-room.webp" alt="" fill sizes="100vw" className="close-bg" />
        <div className="close-shade" aria-hidden="true" />
        <div className="wrap close-inner">
          <h2 className="h1">
            Come and see
            <br />
            <span className="it">them swim</span>
          </h2>
          <p className="lead">
            Private viewings in Ojiya from April to November. Two hours from Tokyo by train; we meet you at Nagaoka station.
          </p>
          <TLink href="/visit#book" className="btn btn-light">
            Book a viewing <span className="arrow">→</span>
          </TLink>
        </div>
      </section>
    </>
  );
}
