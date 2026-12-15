/* Site chrome: header (sticky nav + mobile menu), footer,
   and scroll handling for /#section links. */
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Icon from "./Icon.jsx";
import { SITE } from "../config.js";
import { useScrolled, useScrollSpy } from "../hooks/hooks.js";
import { scrollToId, waLink } from "../lib/utils.js";

const NAV = [
  ["rooms", "Rooms"],
  ["gallery", "Gallery"],
  ["how", "How it works"],
  ["faq", "FAQ"],
];
const SPY_IDS = NAV.map(([id]) => id).concat("enquire");
const NO_IDS = [];

export default function Layout() {
  const { pathname, hash } = useLocation();

  // After navigation: scroll to #section if present, else to top
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      // wait a frame so the target page has rendered
      requestAnimationFrame(() => scrollToId(id));
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header isHome={pathname === "/"} />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      {SITE.whatsappNumber && (
        <a className="wa-float" href={waLink(`Hi ${SITE.brand}, I'd like to enquire about a room.`)}
          target="_blank" rel="noopener noreferrer"
          aria-label={`WhatsApp us at ${SITE.whatsappDisplay} (messages only, no calls). Opens WhatsApp.`}>
          <Icon name="whatsapp" />
          <span className="wa-float-text">WhatsApp us<small>Messages only</small></span>
        </a>
      )}
    </>
  );
}

function Header({ isHome }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  const active = useScrollSpy(isHome ? SPY_IDS : NO_IDS);
  const headerRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); } };
    const onClick = (e) => { if (!headerRef.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={headerRef} className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container nav-bar">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark"><Icon name="home" width="20" height="20" /></span>
          <span className="brand-name">{SITE.brand}</span>
        </Link>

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
            {NAV.map(([id, label]) => (
              <li key={id}>
                <Link
                  to={`/#${id}`}
                  className={active === id ? "is-active" : undefined}
                  aria-current={active === id ? "location" : undefined}
                  onClick={close}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/#enquire" className="btn btn-primary btn-sm" onClick={close}>Enquire</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand brand-light">
            <span className="brand-mark"><Icon name="home" width="20" height="20" /></span>
            <span className="brand-name">{SITE.brand}</span>
          </Link>
          <p className="footer-tag">{SITE.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <p className="footer-h">Explore</p>
          <ul className="footer-links">
            <li><Link to="/#rooms">Browse rooms</Link></li>
            <li><Link to="/#gallery">Gallery</Link></li>
            <li><Link to="/#how">How it works</Link></li>
            <li><Link to="/#faq">FAQ</Link></li>
            <li><Link to="/#enquire">Send an enquiry</Link></li>
          </ul>
        </nav>
        <div>
          <p className="footer-h">Visit us</p>
          <address className="footer-address">
            B19/44, Vijay Nagri Annex, Waghbil Naka,<br />
            Ghodbunder Road, Thane West,<br />
            Maharashtra 400615
          </address>
          <ul className="footer-links">
            {SITE.whatsappNumber && (
              <li>
                <a href={waLink()} target="_blank" rel="noopener noreferrer" className="wa-line">
                  <Icon name="whatsapp" /> {SITE.whatsappDisplay}
                </a>
                <span className="wa-note">Enquiries by WhatsApp message only, no calls</span>
              </li>
            )}
            {SITE.contactEmail && (
              <li><a href={`mailto:${SITE.contactEmail}`}><Icon name="mail" /> {SITE.contactEmail}</a></li>
            )}
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} {SITE.brand}. All rights reserved.</p>
      </div>
    </footer>
  );
}
