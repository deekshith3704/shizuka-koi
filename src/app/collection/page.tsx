import type { Metadata } from "next";
import KoiCard from "@/components/KoiCard";
import TLink from "@/components/TLink";
import { KOI } from "@/lib/data";

export const metadata: Metadata = {
  title: "The collection",
  description: "Five hand-raised nishikigoi from our ponds in Ojiya, Niigata, ready for private viewing this season.",
};

const STEPS = [
  { title: "Choose", text: "Pick the koi you would like to meet, or ask us to show you the whole collection." },
  { title: "View", text: "See them swim in our viewing house in Ojiya. We lift each one into a bowl so you can look closely." },
  { title: "Quarantine", text: "Your koi rests with us for three weeks of health checks before it travels." },
  { title: "Travel", text: "We pack and fly it to you, or our team brings it to the pond we built for you." },
];

export default function CollectionPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap page-hero-row" data-enter>
          <div>
            <p className="eyebrow">Ready for viewing · Season 2026</p>
            <h1 className="h1">
              The collection
              <br />
              <span className="it">this season</span>
            </h1>
          </div>
          <p className="lead">
            Five koi, each raised from the egg in our mud ponds and wintered indoors. Prices are shared at the viewing.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 className="sr-only">Five koi</h2>
          <div className="collection-grid" role="list">
            {KOI.map((k, i) => (
              <div role="listitem" key={k.slug}>
                <KoiCard koi={k} index={i} eager />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section on-blue">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="h2">
              From our pond <span className="it">to yours</span>
            </h2>
            <div className="sec-head-side">
              <p className="body">Every koi leaves Ojiya the same way, in four steps, whether it travels to Tokyo or to Toronto.</p>
              <TLink href="/visit#book" className="btn btn-light">
                Book a viewing <span className="arrow">→</span>
              </TLink>
            </div>
          </div>
          <ol className="steps" style={{ listStyle: "none", padding: 0 }}>
            {STEPS.map((s, i) => (
              <li className="step" key={s.title}>
                <p className="step-num">0{i + 1}</p>
                <h3 className="h3">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
