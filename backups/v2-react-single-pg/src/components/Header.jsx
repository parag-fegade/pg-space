import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { CONFIG, NAV_LINKS } from "../config.js";
import { useScrolled, useScrollSpy } from "../hooks/hooks.js";

const SECTION_IDS = [...NAV_LINKS.map(([id]) => id), "enquire"];

/** Sticky header with scroll-spy highlighting and a mobile menu. */
export default function Header() {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  const active = useScrollSpy(SECTION_IDS);
  const headerRef = useRef(null);
  const toggleRef = useRef(null);

  // Close the mobile menu on Escape or a click outside the header
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); }
    };
    const onClick = (e) => {
      if (!headerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <header ref={headerRef} className={`site-header ${scrolled ? "is-scrolled" : ""}`} id="top">
      <div className="container nav-bar">
        <a href="#top" className="brand" aria-label={`${CONFIG.pgName}: back to top`}>
          <span className="brand-mark"><Icon name="home" width="20" height="20" /></span>
          <span className="brand-name">{CONFIG.pgName}</span>
        </a>

        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>

        <nav className={`site-nav ${open ? "is-open" : ""}`} id="site-nav" aria-label="Main">
          <ul>
            {NAV_LINKS.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? "is-active" : undefined}
                  aria-current={active === id ? "location" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="#enquire" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
                Enquire
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
