import { useId, useState } from "react";
import Icon from "./Icon.jsx";
import Reveal from "./Reveal.jsx";
import { SectionHead } from "./Sections.jsx";
import { CONFIG } from "../config.js";
import { rupees } from "../lib/utils.js";

/** Fill {double}, {triple}, {deposit} in FAQ answers with the configured amounts. */
const fill = (text) =>
  text
    .replaceAll("{double}", rupees(CONFIG.rent.double))
    .replaceAll("{triple}", rupees(CONFIG.rent.triple))
    .replaceAll("{deposit}", rupees(CONFIG.deposit));

/** 8. FAQ accordion: one answer open at a time, smooth height animation. */
export default function Faq() {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <section className="section section-tint" id="faq" aria-labelledby="faq-title">
      <div className="container narrow">
        <SectionHead kicker="FAQ" title="Frequently asked questions" id="faq-title" />
        <div className="faq-list">
          {CONFIG.faq.map((item, i) => {
            const isOpen = open === i;
            const btnId = `${uid}-q${i}`;
            const panelId = `${uid}-a${i}`;
            return (
              <Reveal className={`faq ${isOpen ? "is-open" : ""}`} key={item.q} delay={i * 60}>
                <h3 className="faq-q">
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    {item.q}
                    <Icon name="chevron" />
                  </button>
                </h3>
                <div className="faq-panel" id={panelId} role="region" aria-labelledby={btnId} inert={!isOpen}>
                  <div className="faq-panel-inner">
                    <p>{fill(item.a)}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
