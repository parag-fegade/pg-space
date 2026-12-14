import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";

/**
 * Full-screen photo viewer. items: [{ src, alt }]
 * Arrow keys / swipe to move, Escape or backdrop click to close. Focus stays inside.
 */
export default function Lightbox({ items, start = 0, onClose }) {
  const [i, setI] = useState(start);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const returnFocus = useRef(document.activeElement);

  const go = (d) => setI((n) => (n + d + items.length) % items.length);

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
    if (e.key === "Escape") onClose(i);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "Tab") {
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
      aria-label={`Photo ${i + 1} of ${items.length}`}
      ref={dialogRef}
      onKeyDown={onKeyDown}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(i); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button ref={closeRef} type="button" className="lb-btn lb-close" aria-label="Close" onClick={() => onClose(i)}>
        <Icon name="close" />
      </button>
      <figure className="lb-figure">
        <img key={item.src} src={item.src} alt={item.alt} />
        <figcaption>
          <span className="lb-count">{i + 1} / {items.length}</span>
          {item.caption && <span className="lb-caption">{item.caption}</span>}
        </figcaption>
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
