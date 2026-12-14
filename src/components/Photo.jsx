import { useState } from "react";
import Icon from "./Icon.jsx";

/** Pick one of the placeholder colour themes from any string (e.g. a room id). */
export function toneFor(seed = "") {
  let n = 0;
  for (const ch of String(seed)) n = (n + ch.charCodeAt(0)) % 997;
  return ["mint", "sand", "sky"][n % 3];
}

/**
 * Photo slot: shows `src`, or a styled placeholder when there's no photo
 * or it fails to load. `tone` = mint | sand | sky (placeholder colour).
 */
export default function Photo({
  src, srcSet, sizes, alt = "", label = "Photo coming soon", className = "", eager = false,
  width = 800, height = 600, tone = "mint", icon = "image",
}) {
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`photo tone-bg-${tone} ${loaded ? "is-loaded" : ""} ${className}`}>
      {failed ? (
        <div className="photo-placeholder">
          <span className="ph-icon"><Icon name={icon} /></span>
          <span>{label}</span>
        </div>
      ) : (
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
