/**
 * The blue water pours over the top of the next (cream) section and settles as you scroll.
 * Pure CSS: a scroll-driven animation where the browser supports it, a still wave elsewhere.
 * Place it as the first child of the section below a blue one.
 */
export default function WaveEdge({ color = "#eaf3fc" }: { color?: string }) {
  return (
    <svg className="wave-edge" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,0 L1440,0 L1440,90 C1200,230 960,40 720,150 C480,260 240,60 0,170 Z" fill={color} />
    </svg>
  );
}
