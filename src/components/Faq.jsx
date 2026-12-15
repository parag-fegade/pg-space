import { useId, useState } from "react";
import Icon from "./Icon.jsx";
import Reveal from "./Reveal.jsx";
import { FAQ } from "../config.js";

/** FAQ accordion: one answer open at a time, smooth height animation. */
export default function Faq() {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <div className="faq-list">
      {FAQ.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${uid}-q${i}`;
        const panelId = `${uid}-a${i}`;
        return (
          <Reveal className={`faq ${isOpen ? "is-open" : ""}`} key={item.q} delay={Math.min(i, 5) * 60}>
            <h3 className="faq-q">
              <button id={btnId} type="button" aria-expanded={isOpen} aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}>
                {item.q}
                <Icon name="chevron" />
              </button>
            </h3>
            <div className="faq-panel" id={panelId} role="region" aria-labelledby={btnId} inert={!isOpen}>
              <div className="faq-panel-inner"><p>{item.a}</p></div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
