"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion, useWebGL2 } from "@/lib/hooks";

/** The koi on its own page: a still picture first, then the same fish swimming (three.js loads on demand). */
export default function Specimen({ image, label }: { image: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const supported = useWebGL2();
  const [readyFor, setReadyFor] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported) return;
    let alive = true;
    let ctl: { dispose: () => void } | null = null;
    import("./specimenRuntime").then((m) => {
      if (alive) ctl = m.mountSpecimen(el, image, still, () => setReadyFor(image));
    });
    return () => {
      alive = false;
      ctl?.dispose();
    };
  }, [image, still, supported]);

  return (
    <div className="specimen" role="img" aria-label={label}>
      <Image
        src={image}
        alt=""
        width={887}
        height={1774}
        priority
        sizes="40vh"
        className={`specimen-still ${readyFor === image ? "is-hidden" : ""}`}
      />
      <div ref={ref} className="specimen-gl" aria-hidden="true" />
    </div>
  );
}
