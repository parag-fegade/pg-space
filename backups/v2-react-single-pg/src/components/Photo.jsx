import { useState } from "react";
import Icon from "./Icon.jsx";
import { imageUrl } from "../lib/utils.js";

/**
 * Photo slot. Shows the image from public/images, or a labelled placeholder
 * if the file is missing/not uploaded yet.
 */
export default function Photo({ file, alt, label, className = "", eager = false, width = 800, height = 600 }) {
  const [failed, setFailed] = useState(!file);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`photo ${loaded ? "is-loaded" : ""} ${className}`}>
      {failed ? (
        <div className="photo-placeholder">
          <Icon name="image" />
          <span>{label}</span>
        </div>
      ) : (
        <img
          src={imageUrl(file)}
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
