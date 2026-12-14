import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import Photo from "./Photo.jsx";
import Reveal from "./Reveal.jsx";
import { SectionHead } from "./Sections.jsx";
import { CONFIG } from "../config.js";
import { imageUrl, prefersReducedMotion } from "../lib/utils.js";

/**
 * 5. Gallery: filter chips + swipeable scroll-snap carousel + full-screen lightbox.
 */
export default function Gallery() {
  const all = CONFIG.photos.gallery || [];
  const categories = useMemo(() => ["All", ...new Set(all.map((p) => p.caption))], [all]);
  const [filter, setFilter] = useState("All");
  const items = filter === "All" ? all : all.filter((p) => p.caption === filter);

  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [lightbox, setLightbox] = useState(null); // index of open photo, or null

  const slides = () => Array.from(trackRef.current?.children || []);

  const scrollToSlide = useCallback((i) => {
    const track = trackRef.current;
    const s = slides()[Math.max(0, Math.min(items.length - 1, i))];
    if (track && s) {
      track.scrollTo({ left: s.offsetLeft - track.offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [items.length]);

  // Work out the current slide and whether we're at either end
  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    let best = 0, bestDist = Infinity;
    slides().forEach((s, i) => {
      const d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    setIndex(best);
    setEdges({
      start: track.scrollLeft <= 2,
      end: track.scrollLeft >= track.scrollWidth - track.clientWidth - 2,
    });
  }, []);

  // Reset to the first slide whenever the filter changes
  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    update();
  }, [filter, update]);

  useEffect(() => {
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); scrollToSlide(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); scrollToSlide(index + 1); }
  };

  return (
    <section className="section" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <SectionHead kicker="Gallery" title="Take a look around" id="gallery-title" />

        {categories.length > 2 && (
          <Reveal className="chips" role="group" aria-label="Filter photos">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </Reveal>
        )}

        <Reveal className="carousel" aria-roledescription="carousel" aria-label="Photo gallery">
          <ul
            className="carousel-track"
            ref={trackRef}
            tabIndex={0}
            aria-label="Gallery photos: swipe or use arrow keys"
            onScroll={() => requestAnimationFrame(update)}
            onKeyDown={onKeyDown}
          >
            {items.map((item, i) => (
              <li
                className="carousel-slide"
                key={item.file + i}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${items.length}`}
              >
                <figure>
                  <button
                    type="button"
                    className="slide-open"
                    onClick={() => setLightbox(i)}
                    aria-label={`View ${item.caption} photo full screen`}
                  >
                    <Photo
                      key={item.file}
                      file={item.file}
                      alt={`${item.caption} at ${CONFIG.pgName}`}
                      label={`Photo: ${item.caption}`}
                    />
                    <span className="slide-zoom"><Icon name="expand" /></span>
                  </button>
                  <figcaption>{item.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>

          <div className="carousel-controls">
            <button className="carousel-btn" type="button" aria-label="Previous photo"
              disabled={edges.start} onClick={() => scrollToSlide(index - 1)}>
              <Icon name="arrow-left" />
            </button>
            <div className="carousel-dots">
              {items.map((item, i) => (
                <button
                  key={item.file + i}
                  type="button"
                  className="carousel-dot"
                  aria-label={`Go to photo ${i + 1}: ${item.caption}`}
                  aria-current={i === index}
                  onClick={() => scrollToSlide(i)}
                />
              ))}
            </div>
            <button className="carousel-btn" type="button" aria-label="Next photo"
              disabled={edges.end} onClick={() => scrollToSlide(index + 1)}>
              <Icon name="arrow-right" />
            </button>
          </div>
        </Reveal>
      </div>

      {lightbox !== null && (
        <Lightbox
          items={items}
          start={lightbox}
          onClose={(last) => { setLightbox(null); scrollToSlide(last); }}
        />
      )}
    </section>
  );
}

/** Full-screen photo viewer: arrow keys / swipe to move, Escape to close. */
function Lightbox({ items, start, onClose }) {
  const [i, setI] = useState(start);
  const [failed, setFailed] = useState({});
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const returnFocus = useRef(document.activeElement);

  const go = (d) => setI((n) => (n + d + items.length) % items.length);
  const close = () => onClose(i);

  useEffect(() => {
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const el = returnFocus.current;
    return () => {
      document.body.style.overflow = "";
      el?.focus?.();
    };
  }, []);

  const onKeyDown = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "Tab") {
      // Keep keyboard focus inside the dialog
      const f = dialogRef.current.querySelectorAll("button");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  const item = items[i];

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.caption} photo, ${i + 1} of ${items.length}`}
      ref={dialogRef}
      onKeyDown={onKeyDown}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button ref={closeRef} type="button" className="lb-btn lb-close" aria-label="Close" onClick={close}>
        <Icon name="close" />
      </button>

      <figure className="lb-figure">
        {failed[item.file] ? (
          <div className="lb-placeholder"><Icon name="image" /><span>Photo: {item.caption}</span></div>
        ) : (
          <img
            key={item.file}
            src={imageUrl(item.file)}
            alt={`${item.caption} at ${CONFIG.pgName}`}
            onError={() => setFailed((f) => ({ ...f, [item.file]: true }))}
          />
        )}
        <figcaption>{item.caption} <span className="lb-count">{i + 1} / {items.length}</span></figcaption>
      </figure>

      {items.length > 1 && (
        <>
          <button type="button" className="lb-btn lb-prev" aria-label="Previous photo" onClick={() => go(-1)}>
            <Icon name="arrow-left" />
          </button>
          <button type="button" className="lb-btn lb-next" aria-label="Next photo" onClick={() => go(1)}>
            <Icon name="arrow-right" />
          </button>
        </>
      )}
    </div>
  );
}
