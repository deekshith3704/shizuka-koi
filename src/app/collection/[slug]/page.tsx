import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Specimen from "@/components/gl/Specimen";
import TLink from "@/components/TLink";
import { KOI } from "@/lib/data";

export function generateStaticParams() {
  return KOI.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const koi = KOI.find((k) => k.slug === slug);
  if (!koi) return {};
  return {
    title: `${koi.name} · ${koi.variety}`,
    description: `${koi.name}, a ${koi.size} ${koi.variety} raised in Ojiya, Niigata. ${koi.note}`,
    openGraph: { images: [koi.image] },
  };
}

// The URL-independent shell renders instantly; the part that reads the slug streams in.
export default function KoiPage({ params }: PageProps<"/collection/[slug]">) {
  return (
    <Suspense fallback={<section className="koi-detail" style={{ minHeight: "100svh" }} />}>
      <KoiPageContent params={params} />
    </Suspense>
  );
}

async function KoiPageContent({ params }: { params: PageProps<"/collection/[slug]">["params"] }) {
  const { slug } = await params;
  const i = KOI.findIndex((k) => k.slug === slug);
  if (i < 0) notFound();
  const koi = KOI[i];
  const prev = KOI[(i - 1 + KOI.length) % KOI.length];
  const next = KOI[(i + 1) % KOI.length];

  return (
    <section className="koi-detail">
      <div className="wrap koi-detail-grid">
        <Specimen image={koi.image} label={`${koi.name}, a ${koi.variety} koi, swimming`} />

        <div className="koi-info" data-enter>
          <p className="eyebrow">
            <TLink href="/collection" className="link">
              Collection
            </TLink>{" "}
            / {koi.variety}
          </p>
          <p className="koi-kanji" lang="ja">
            {koi.kanji} · {koi.meaning}
          </p>
          <h1 className="h1">{koi.name}</h1>
          <p className="koi-note">{koi.note}</p>

          <dl className="specs">
            <div>
              <dt>Variety</dt>
              <dd>{koi.variety}</dd>
            </div>
            <div>
              <dt>Age</dt>
              <dd>{koi.age}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>{koi.size}</dd>
            </div>
            <div>
              <dt>Sex</dt>
              <dd>{koi.sex}</dd>
            </div>
            <div>
              <dt>Bloodline</dt>
              <dd>{koi.line}</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>Shared at the viewing</dd>
            </div>
          </dl>

          <p className="body">{koi.detail}</p>

          <div className="actions">
            <TLink href={`/visit?koi=${koi.slug}#book`} className="btn btn-blue">
              Request a viewing of {koi.name} <span className="arrow">→</span>
            </TLink>
            <TLink href="/collection" className="btn btn-ghost">
              <span>Back to the collection</span>
            </TLink>
          </div>

          <nav className="koi-pager" aria-label="More koi">
            <TLink href={`/collection/${prev.slug}`}>
              <span className="eyebrow">← Previous</span>
              <span className="h3">{prev.name}</span>
            </TLink>
            <TLink href={`/collection/${next.slug}`}>
              <span className="eyebrow">Next →</span>
              <span className="h3">{next.name}</span>
            </TLink>
          </nav>
        </div>
      </div>
    </section>
  );
}
