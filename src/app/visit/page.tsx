import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import BookingForm from "@/components/BookingForm";
import { BRAND } from "@/lib/data";

export const metadata: Metadata = {
  title: "Book a private viewing",
  description: "Visit the SHIZUKA viewing house in Ojiya, Niigata. Private koi viewings by appointment, April to November.",
};

const FAQ = [
  {
    q: "Can you send a koi abroad?",
    a: "Yes. After three weeks of quarantine and health checks we fly koi to most countries with the paperwork they need. We have sent koi to twelve so far.",
  },
  {
    q: "How much does a koi cost?",
    a: "Each koi is priced on its own, and we share prices at the viewing. If you have a budget in mind, tell us in your request and we will show you the right fish.",
  },
  {
    q: "Do I need a pond before I buy?",
    a: "No. Many of our clients start with a koi and then ask the studio to design a pond for it. We can keep your koi in Ojiya until its new home is ready.",
  },
  {
    q: "How long is a viewing?",
    a: "Allow about two hours: tea in the viewing house, the koi you came to see, and a walk along the mud ponds if the season allows.",
  },
];

export default function VisitPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap" data-enter>
          <div className="page-hero-row">
            <div>
              <p className="eyebrow">Viewing house · {BRAND.place}</p>
              <h1 className="h1">
                Book a<br />
                <span className="it">private viewing</span>
              </h1>
            </div>
            <p className="lead">One visit at a time, by appointment, from April to November.</p>
          </div>
          <div className="photo big-photo" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
            <Image
              src="/visit/viewing-room.webp"
              alt="The viewing house: an indoor koi pond with a long wooden bench and a window onto misty mountains"
              fill
              priority
              sizes="100vw"
            />
          </div>
        </div>
      </section>

      <section className="section" id="book" style={{ paddingTop: "clamp(2rem, 5vw, 4rem)", scrollMarginTop: "var(--nav-h)" }}>
        <div className="wrap visit-grid">
          <div className="visit-info">
            <div>
              <h2 className="h3">Where we are</h2>
              <p>
                In the hills above {BRAND.place}. Two hours from Tokyo on the Joetsu Shinkansen to Nagaoka, where we meet you at
                the station.
              </p>
            </div>
            <div>
              <h2 className="h3">When to come</h2>
              <p>
                April to November. The koi come out of the mud ponds in October, so autumn viewings show the most fish.
              </p>
            </div>
            <div>
              <h2 className="h3">Write to us</h2>
              <p>
                <a className="link" href={`mailto:${BRAND.email}`} style={{ color: "var(--ink)" }}>
                  {BRAND.email}
                </a>
              </p>
            </div>
          </div>
          <div className="form-card">
            <h2 className="h2">Request a date</h2>
            <Suspense fallback={null}>
              <BookingForm />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="section on-paper">
        <div className="wrap visit-grid">
          <h2 className="h2">
            Before <span className="it">you visit</span>
          </h2>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
