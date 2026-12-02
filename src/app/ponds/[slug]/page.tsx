import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import TLink from "@/components/TLink";
import { PROJECTS } from "@/lib/data";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ponds/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.title}, ${p.city}`, description: p.intro, openGraph: { images: [p.image] } };
}

// The URL-independent shell renders instantly; the part that reads the slug streams in.
export default function ProjectPage({ params }: PageProps<"/ponds/[slug]">) {
  return (
    <Suspense fallback={<section className="proj-hero" />}>
      <ProjectPageContent params={params} />
    </Suspense>
  );
}

async function ProjectPageContent({ params }: { params: PageProps<"/ponds/[slug]">["params"] }) {
  const { slug } = await params;
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <>
      <section className="proj-hero">
        <Image src={p.image} alt={`The finished koi pond in ${p.city}`} fill priority sizes="100vw" className="proj-hero-img" />
        <div className="close-shade" aria-hidden="true" />
        <div className="wrap proj-hero-inner" data-enter>
          <p className="eyebrow">
            {p.city} · {p.type}
          </p>
          <h1 className="h1">{p.title}</h1>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="statement" style={{ maxWidth: "26ch" }}>
            {p.intro}
          </p>
          <dl className="facts" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
            <div>
              <dt>Location</dt>
              <dd>{p.city}</dd>
            </div>
            <div>
              <dt>Completed</dt>
              <dd>{p.year}</dd>
            </div>
            <div>
              <dt>Water</dt>
              <dd>{p.volume}</dd>
            </div>
            <div>
              <dt>Koi</dt>
              <dd>{p.koi}</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>{p.duration}</dd>
            </div>
          </dl>
          <div className="two-col">
            <div>
              <h2 className="h3">The brief</h2>
              <p className="body">{p.brief}</p>
            </div>
            <div>
              <h2 className="h3">What we built</h2>
              <p className="body">{p.approach}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section on-paper" style={{ paddingTop: "clamp(3rem, 6vw, 5rem)" }}>
        <div className="wrap">
          <h2 className="sr-only">Photographs of the pond</h2>
          <div className="gallery" data-n={p.gallery.length} style={{ "--n": p.gallery.length } as React.CSSProperties}>
            {p.gallery.map((src) => (
              <div className="photo photo-hover" key={src}>
                <Image src={src} alt={`Detail of the ${p.city} pond`} fill sizes={p.gallery.length > 1 ? "(max-width: 800px) 100vw, 50vw" : "100vw"} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="on-blue">
        <div className="wrap">
          <TLink href={`/ponds/${next.slug}`} className="next-proj">
            <div>
              <p className="eyebrow">Next pond · {next.city}</p>
              <p className="h2">{next.title}</p>
            </div>
            <span className="next-proj-arrow" aria-hidden="true">
              →
            </span>
          </TLink>
        </div>
      </section>
    </>
  );
}
