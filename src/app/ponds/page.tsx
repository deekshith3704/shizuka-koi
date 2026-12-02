import type { Metadata } from "next";
import Image from "next/image";
import TLink from "@/components/TLink";
import { PROJECTS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Water gardens",
  description: "SHIZUKA designs, builds and cares for koi ponds in private gardens, hotels and rooftops, from Kyoto to London.",
};

const SERVICES = [
  {
    title: "Design",
    text: "We visit the site, read the light and the ground, and draw a pond around the koi that will live in it.",
  },
  {
    title: "Build",
    text: "Our own team digs, lines, filters and stones the pond, working with your architect where there is one.",
  },
  {
    title: "Care",
    text: "We stock the pond from our ponds in Ojiya and return each season for water tests and health checks.",
  },
];

export default function PondsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap" data-enter>
          <div className="page-hero-row">
            <div>
              <p className="eyebrow">The studio · Since 2019</p>
              <h1 className="h1">
                Ponds built
                <br />
                <span className="it">around the koi</span>
              </h1>
            </div>
            <p className="lead">
              Mei Arai&apos;s studio designs the water our koi go home to: private gardens, hotel courtyards and rooftops in twelve
              countries.
            </p>
          </div>
          <div className="photo big-photo" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
            <Image src="/projects/kyoto-2.webp" alt="A Kyoto garden pond under red maples, with koi beneath a small waterfall" fill priority sizes="100vw" />
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: "clamp(2rem, 5vw, 4rem)" }}>
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: "clamp(2rem, 4vw, 3rem)" }}>
            Design, build <span className="it">and care</span>
          </h2>
          <div className="services">
            {SERVICES.map((s, i) => (
              <div className="service" key={s.title}>
                <p className="step-num">0{i + 1}</p>
                <h3 className="h3">{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section on-paper">
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
            Selected ponds
          </h2>
          <div className="project-list">
            {PROJECTS.map((p) => (
              <article className="project-row" key={p.slug}>
                <TLink href={`/ponds/${p.slug}`} className="photo photo-hover" aria-label={`${p.title}, ${p.city}`}>
                  <Image src={p.image} alt="" fill sizes="(max-width: 900px) 100vw, 58vw" />
                </TLink>
                <div>
                  <p className="eyebrow">
                    {p.city} · {p.type} · {p.year}
                  </p>
                  <h3 className="h2" style={{ fontSize: "clamp(2rem, 3.6vw, 3.25rem)" }}>
                    {p.title}
                  </h3>
                  <p className="body">{p.intro}</p>
                  <TLink href={`/ponds/${p.slug}`} className="link">
                    See the {p.city} pond →
                  </TLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section on-blue">
        <div className="wrap sec-head" style={{ marginBottom: 0 }}>
          <h2 className="h2">
            Start with <span className="it">a conversation</span>
          </h2>
          <div className="sec-head-side">
            <p className="body">Tell us about your garden, roof or courtyard. Mei replies to every request herself.</p>
            <TLink href="/visit?koi=pond#book" className="btn btn-light">
              Ask about a pond <span className="arrow">→</span>
            </TLink>
          </div>
        </div>
      </section>
    </>
  );
}
