import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";
import Photo, { toneFor } from "./Photo.jsx";
import { GENDER_LABEL, SHARING_LABEL } from "../config.js";
import { photoUrl } from "../lib/api.js";
import { bedsInfo, rupees } from "../lib/utils.js";

/** Coloured "Boys / Girls / Boys & girls" label. */
export function GenderBadge({ gender, className = "" }) {
  return <span className={`gender gender-${gender} ${className}`}>{GENDER_LABEL[gender]}</span>;
}

/** Listing card. The whole card links to the room's page. */
export default function RoomCard({ room }) {
  const beds = bedsInfo(room);
  const full = beds?.tone === "full";

  return (
    <article className={`room-card ${full ? "is-full" : ""}`}>
      <div className="room-card-media">
        <Photo
          src={photoUrl(room.photos?.[0], "800")}
          alt={`${room.title} at ${room.property?.name || "Space PG"}`}
          label="Photos coming soon"
          tone={toneFor(room.id)}
          icon="bed"
        />
        {beds && (
          <span className={`badge badge-beds tone-${beds.tone}`}>
            <span className="dot" aria-hidden="true" />{beds.text}
          </span>
        )}
        {room.photos?.length > 1 && (
          <span className="badge badge-count"><Icon name="image" /> {room.photos.length}</span>
        )}
      </div>
      <div className="room-body">
        <div className="room-meta">
          <p className="room-area"><Icon name="pin" /> {room.property?.area}</p>
          <GenderBadge gender={room.gender} />
        </div>
        <h3>
          <Link to={`/room/${room.id}`} className="stretched-link">{room.title}</Link>
        </h3>
        <ul className="feature-row" aria-label="Room details">
          <li><Icon name="users" /> {SHARING_LABEL(room.sharing)}</li>
          {room.ac && <li><Icon name="snow" /> AC</li>}
          <li><Icon name="bed" /> {room.total_beds} {room.total_beds === 1 ? "bed" : "beds"}</li>
        </ul>
        <div className="room-foot">
          <p className="price">
            {rupees(room.rent)}
            {room.rent != null && <span className="per"> / bed / month</span>}
          </p>
          <span className="room-cta" aria-hidden="true"><Icon name="arrow-right" /></span>
        </div>
      </div>
    </article>
  );
}
