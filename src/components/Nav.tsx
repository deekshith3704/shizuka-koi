"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import TLink from "./TLink";
import Logo from "./Logo";
import { BRAND, NAV } from "@/lib/data";

export default function Nav() {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so it closes by itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean | ((o: boolean) => boolean)) =>
    setOpenOn((cur) => {
      const was = cur === pathname;
      const next = typeof value === "function" ? value(was) : value;
      return next ? pathname : null;
    });
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpenOn(null);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="nav">
      <div className="nav-inner">
        <TLink href="/" className="nav-pill nav-logo" aria-label={`${BRAND.name}, home`}>
          <Logo />
          <span className="nav-word">{BRAND.name}</span>
        </TLink>

        <nav className="nav-pill nav-links" aria-label="Main">
          {NAV.map((l) => (
            <TLink key={l.href} href={l.href} className="nav-link" aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </TLink>
          ))}
          <TLink href="/visit#book" className="nav-cta">
            Book a viewing
          </TLink>
        </nav>

        <button
          ref={btn}
          type="button"
          className="nav-pill nav-menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span className={`burger ${open ? "is-open" : ""}`} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div id="mobile-menu" className={`menu ${open ? "is-open" : ""}`} hidden={!open}>
        <nav aria-label="Mobile" className="menu-links">
          {[{ href: "/", label: "Home" }, ...NAV].map((l, i) => (
            <TLink key={l.href} href={l.href} className="menu-link" aria-current={pathname === l.href ? "page" : undefined}>
              <span className="menu-num">0{i + 1}</span>
              {l.label}
            </TLink>
          ))}
        </nav>
        <div className="menu-foot">
          <TLink href="/visit#book" className="btn btn-light">
            Book a viewing <span className="arrow">→</span>
          </TLink>
          <a className="menu-mail" href={`mailto:${BRAND.email}`}>
            {BRAND.email}
          </a>
        </div>
      </div>
    </header>
  );
}
