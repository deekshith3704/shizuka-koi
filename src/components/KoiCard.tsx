import Image from "next/image";
import TLink from "./TLink";
import type { Koi } from "@/lib/data";

/** Pass `eager` where the card sits above the fold (the collection grid), so the fish is not lazy-loaded as the LCP image. */
export default function KoiCard({ koi, index, eager = false }: { koi: Koi; index: number; eager?: boolean }) {
  return (
    <TLink href={`/collection/${koi.slug}`} className="card-link koi-card" aria-label={`${koi.name}, ${koi.variety}, ${koi.size}`}>
      <div className="koi-card-pool">
        <span className="koi-card-kanji serif" aria-hidden="true">
          {koi.kanji}
        </span>
        <Image
          src={koi.image}
          alt=""
          width={887}
          height={1774}
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 1100px) 34vw, 12vw"
          className="koi-card-fish"
          style={{ "--tilt": `${index % 2 ? -28 : 24}deg` } as React.CSSProperties}
        />
      </div>
      <div className="koi-card-meta">
        <div>
          <p className="h3">{koi.name}</p>
          <p className="koi-card-sub">
            {koi.variety} · {koi.size}
          </p>
        </div>
        <span className="koi-card-arrow" aria-hidden="true">
          →
        </span>
      </div>
    </TLink>
  );
}
