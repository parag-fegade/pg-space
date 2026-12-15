import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import Photo, { toneFor } from "../components/Photo.jsx";
import Lightbox from "../components/Lightbox.jsx";
import RoomCard, { GenderBadge } from "../components/RoomCard.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import { AMENITY_ICON, SHARING_LABEL } from "../config.js";
import { getRoom, listRooms, photoUrl } from "../lib/api.js";
import { bedsInfo, rupees, scrollToId, setTitle } from "../lib/utils.js";

export default function RoomPage() {
  const { id } = useParams();
  const [room, setRoom] = useState(undefined); // undefined = loading, null = not found
  const [others, setOthers] = useState([]);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    let alive = true;
    setRoom(undefined);
    getRoom(id)
      .then((r) => {
        if (!alive) return;
        setRoom(r);
        setTitle(r ? `${r.title}, ${r.property?.area || ""}` : "Room not found");
        if (r) listRooms().then((all) => alive && setOthers(all.filter((o) => o.property_id === r.property_id && o.id !== r.id).slice(0, 3)));
      })
      .catch(() => alive && setRoom(null));
    return () => { alive = false; };
  }, [id]);

  if (room === undefined) {
    return (
      <div className="container room-page" aria-busy="true">
        <div className="skeleton gallery-skeleton" />
        <div className="skeleton line" /><div className="skeleton line short" />
      </div>
    );
  }

  if (room === null) {
    return (
      <div className="container section empty-state">
        <Icon name="search" />
        <h1>This room isn't available</h1>
        <p>It may have been filled or removed. Have a look at the other rooms.</p>
        <Link className="btn btn-primary" to="/#rooms">Browse rooms</Link>
      </div>
    );
  }

  const p = room.property || {};
  const photos = (room.photos || []).map((path, i) => ({ src: photoUrl(path), alt: `${room.title}: photo ${i + 1}` }));
  // AC comes from the room's `ac` flag; the rest from room + property lists
  const amenities = [...new Set([...(room.ac ? ["AC"] : []), ...(room.amenities || []).filter((a) => a !== "AC"), ...(p.amenities || [])])];
  const beds = bedsInfo(room);

  return (
    <div className="room-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/#rooms">Rooms</Link> <span aria-hidden="true">/</span> <span>{p.area}</span>
        </nav>

        {/* ---------- Photo gallery ---------- */}
        <div className={`room-gallery count-${Math.min(photos.length, 5)}`}>
          {photos.length === 0 ? (
            <Photo className="g-main" label="Photos coming soon" tone={toneFor(room.id)} icon="bed" />
          ) : (
            photos.slice(0, 5).map((ph, i) => (
              <button key={ph.src + i} type="button" className={i === 0 ? "g-main" : "g-thumb"}
                onClick={() => setLightbox(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
                <Photo src={ph.src} alt={ph.alt} eager={i === 0} width={1200} height={900} />
                {i === 4 && photos.length > 5 && <span className="g-more">+{photos.length - 5} photos</span>}
              </button>
            ))
          )}
        </div>

        <div className="room-layout">
          {/* ---------- Details ---------- */}
          <div className="room-main">
            <p className="room-area"><Icon name="pin" /> {p.area}</p>
            <h1 className="room-title">{room.title}</h1>
            <p className="room-property"><Icon name="building" /> {p.name}</p>
            <div className="room-badges">
              <GenderBadge gender={room.gender} />
              {beds && <span className={`badge-inline tone-${beds.tone}`}><span className="dot" aria-hidden="true" />{beds.text}</span>}
            </div>
            <ul className="feature-tiles" aria-label="Room details">
              <li><Icon name="users" /><span><strong>{SHARING_LABEL(room.sharing)}</strong>{room.total_beds} beds in room</span></li>
              <li><Icon name={room.ac ? "snow" : "ac"} /><span><strong>{room.ac ? "Air-conditioned" : "Non-AC"}</strong>Room cooling</span></li>
              <li><Icon name="bedfull" /><span><strong>{room.available_beds == null ? "Ask us" : `${room.available_beds} of ${room.total_beds}`}</strong>Beds available</span></li>
            </ul>

            {room.description && (
              <section className="room-section">
                <h2>About this room</h2>
                <p className="prewrap">{room.description}</p>
              </section>
            )}

            {amenities.length > 0 && (
              <section className="room-section">
                <h2>Amenities</h2>
                <ul className="amenity-grid">
                  {amenities.map((a) => (
                    <li key={a}><Icon name={AMENITY_ICON[a] || "check"} /> {a}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="room-section">
              <h2>Location</h2>
              <address className="address"><Icon name="pin" /><span><strong>{p.name}</strong><br />{p.address}</span></address>
              {p.map_url && (
                <div className="map-wrap">
                  <iframe src={p.map_url} title={`Map showing ${p.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                </div>
              )}
              {p.description && <p className="prewrap muted">{p.description}</p>}
            </section>
          </div>

          {/* ---------- Price + enquiry (sticky on desktop) ---------- */}
          <aside className="room-aside" aria-label="Price and enquiry">
            <div className="price-card">
              <p className="price big">
                {rupees(room.rent)}
                {room.rent != null && <span className="per"> / bed / month</span>}
              </p>
              <dl className="price-facts">
                <div><dt>Deposit</dt><dd>{rupees(room.deposit)}</dd></div>
                <div><dt>Beds</dt><dd>{room.available_beds == null ? "Ask for availability" : `${room.available_beds} of ${room.total_beds} available`}</dd></div>
              </dl>
              <h2 className="aside-title" id="enquire">Enquire about this room</h2>
              <EnquiryForm room={room} compact />
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <section className="room-section others">
            <h2>More rooms at {p.name}</h2>
            <ul className="room-grid">
              {others.map((o) => <li key={o.id}><RoomCard room={o} /></li>)}
            </ul>
          </section>
        )}
      </div>

      {/* Phone-only bottom bar: price + jump to the enquiry form */}
      <div className="mobile-bar">
        <p className="price">
          {rupees(room.rent)}
          {room.rent != null && <span className="per"> / bed / month</span>}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => scrollToId("enquire")}>Enquire</button>
      </div>

      {lightbox !== null && <Lightbox items={photos} start={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
