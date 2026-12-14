import { useCallback } from "react";
import { useInView } from "../hooks/hooks.js";

/**
 * Fades/slides its content in when scrolled into view.
 * `as` picks the HTML tag; `delay` (ms) staggers items in a grid.
 * A `ref` passed in (React 19 passes it as a normal prop) is merged with the internal one.
 */
export default function Reveal({ as: Tag = "div", className = "", delay = 0, style, ref, children, ...rest }) {
  const [inViewRef, visible] = useInView();

  const setRefs = useCallback(
    (node) => {
      inViewRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref, inViewRef]
  );

  return (
    <Tag
      ref={setRefs}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { ...style, transitionDelay: `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
