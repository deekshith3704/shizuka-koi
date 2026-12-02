import TLink from "./TLink";
import Logo from "./Logo";
import { BRAND, CREDIT_NAME, NAV } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="footer on-deep">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo size={34} />
            <p className="serif footer-tag">{BRAND.tagline}</p>
          </div>
          <div className="footer-cols">
            <div>
              <p className="eyebrow footer-h">Visit</p>
              <p>
                {BRAND.place}, Japan
                <br />
                Viewings by appointment, April to November
              </p>
            </div>
            <div>
              <p className="eyebrow footer-h">Pages</p>
              <ul className="footer-list">
                {NAV.map((l) => (
                  <li key={l.href}>
                    <TLink href={l.href} className="link">
                      {l.label}
                    </TLink>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow footer-h">Write to us</p>
              <a className="link" href={`mailto:${BRAND.email}`}>
                {BRAND.email}
              </a>
            </div>
          </div>
        </div>
        <p className="footer-word display" aria-hidden="true">
          Shizuka
        </p>
        <div className="footer-bottom">
          <span>© 2026 {BRAND.full}</span>
          <span>Concept project, not a real business · Design &amp; development by {CREDIT_NAME}</span>
        </div>
      </div>
    </footer>
  );
}
