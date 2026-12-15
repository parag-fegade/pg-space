import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import Reveal from "../components/Reveal.jsx";
import Photo from "../components/Photo.jsx";
import RoomCard from "../components/RoomCard.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import Faq from "../components/Faq.jsx";
import Lightbox from "../components/Lightbox.jsx";
import { GENDER_LABEL, PROPERTY_PHOTOS, SHARING_LABEL, SITE } from "../config.js";
import { listRooms, photoUrl } from "../lib/api.js";
import { rupees, scrollToId, setTitle, waLink } from "../lib/utils.js";

/** Open = has free beds, or availability not filled in yet. */
const isOpen = (r) => r.available_beds == null || r.available_beds > 0;

const DEFAULT_FILTERS = { area: "", gender: "", sharing: "", budget: "", availableOnly: true, sort: "newest" };
const BUDGETS = [6000, 8000, 10000, 12000, 15000, 20000];

const FACTS = [
  ["users", "Boys & girls", "Rooms for both, clearly marked on every listing"],
  ["bed", "Cot basis", "Pay only for your own bed, not the whole room"],
  ["cupboard", "Fully furnished", "Bed, mattress, cupboard and more, ready to move in"],
  ["form", "Students & professionals", "Comfortable living for study or work"],
];

function SectionHead({ kicker, title, id, lead, center }) {
  return (
    <Reveal as="header" className={`section-head ${center ? "center" : ""}`}>
      <p className="kicker">{kicker}</p>
      <h2 id={id}>{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </Reveal>
  );
}

/** Area / For / Sharing selects, shared by the hero search and the filter bar. */
function FilterSelects({ filters, set, areas, sharings, labelClass }) {
  return (
    <>
      <label className={labelClass}>
        <span>Area</span>
        <select value={filters.area} onChange={(e) => set("area", e.target.value)}>
          <option value="">All areas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </label>
      <label className={labelClass}>
        <span>For</span>
        <select value={filters.gender} onChange={(e) => set("gender", e.target.value)}>
          <option value="">Anyone</option>
          <option value="boys">Boys</option>
          <option value="girls">Girls</option>
        </select>
      </label>
      <label className={labelClass}>
        <span>Sharing</span>
        <select value={filters.sharing} onChange={(e) => set("sharing", e.target.value)}>
          <option value="">Any</option>
          {sharings.map((n) => <option key={n} value={String(n)}>{SHARING_LABEL(n)}</option>)}
        </select>
      </label>
    </>
  );
}

/** Up to three listing photos as a floating collage; property photos fill any gaps. */
function HeroCollage({ rooms }) {
  const withPhotos = (rooms || []).filter((r) => r.photos?.length && isOpen(r)).slice(0, 3);
  const used = new Set(withPhotos.map((r) => r.photos[0]));
  const extra = PROPERTY_PHOTOS.filter((p) => !used.has(p.name)).slice(0, 3 - withPhotos.length);
  const fallback = [["bed", "mint"], ["wifi", "sand"], ["gym", "sky"]];

  return (
    <div className="collage" aria-hidden={!withPhotos.length}>
      {[0, 1, 2].map((i) => {
        const room = withPhotos[i];
        const pic = extra[i - withPhotos.length];
        return (
          <div key={i} className={`collage-tile t${i + 1}`}>
            {room ? (
              <Link to={`/room/${room.id}`} className="collage-link" aria-label={`${room.title}, ${rupees(room.rent)}`}>
                <Photo src={photoUrl(room.photos[0], "800")} alt="" eager={i === 0} />
                <span className="collage-chip">
                  <strong>{rupees(room.rent)}</strong> · {room.property?.area?.split(",")[0]}
                </span>
              </Link>
            ) : pic ? (
              <Photo src={pic.small} alt="" eager={i === 0} />
            ) : (
              <Photo tone={fallback[i][1]} icon={fallback[i][0]} label="" />
            )}
          </div>
        );
      })}
      <div className="collage-badge">
        <span className="dot" aria-hidden="true" /> New rooms added regularly
      </div>
    </div>
  );
}

/** "A look inside": property photo mosaic that opens in the lightbox. */
function PropertyGallery() {
  const [open, setOpen] = useState(null);
  if (!PROPERTY_PHOTOS.length) return null;
  const shown = PROPERTY_PHOTOS.slice(0, 5);

  return (
    <section className="section" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <SectionHead kicker="Gallery" title="A look inside Space PG" id="gallery-title"
          lead="Real photos of our rooms and shared spaces in Waghbil, Thane West." />
        <ul className="mosaic">
          {shown.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 60} className={i === 0 ? "mosaic-main" : ""}>
              <button type="button" className="mosaic-btn" onClick={() => setOpen(i)}
                aria-label={`View photo: ${p.caption}`}>
                <Photo src={i === 0 ? p.src : p.small}
                  srcSet={`${p.small} 800w, ${p.src} 1600w`}
                  sizes={i === 0 ? "(min-width: 980px) 50vw, 100vw" : "(min-width: 980px) 25vw, 50vw"}
                  alt="" />
                <span className="mosaic-cap">{p.caption}</span>
                {i === shown.length - 1 && PROPERTY_PHOTOS.length > shown.length && (
                  <span className="mosaic-more">+{PROPERTY_PHOTOS.length - shown.length} more</span>
                )}
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
      {open !== null && <Lightbox items={PROPERTY_PHOTOS} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export default function Home() {
  const [rooms, setRooms] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  useEffect(() => {
    setTitle();
    let alive = true;
    listRooms()
      .then((r) => alive && setRooms(r))
      .catch((e) => { if (alive) { setError(e.message); setRooms([]); } });
    return () => { alive = false; };
  }, []);

  const areas = useMemo(
    () => [...new Set((rooms || []).map((r) => r.property?.area).filter(Boolean))].sort(),
    [rooms]
  );
  const sharings = useMemo(
    () => [...new Set((rooms || []).map((r) => r.sharing))].sort((a, b) => a - b),
    [rooms]
  );

  const results = useMemo(() => {
    const f = filters;
    let list = (rooms || []).filter((r) =>
      (!f.area || r.property?.area === f.area) &&
      // a "Boys" search also shows rooms open to both
      (!f.gender || r.gender === f.gender || r.gender === "any") &&
      (!f.sharing || String(r.sharing) === f.sharing) &&
      (!f.budget || (r.rent != null && r.rent <= Number(f.budget))) &&
      (!f.availableOnly || isOpen(r))
    );
    const rent = (r) => r.rent ?? Infinity;
    if (f.sort === "price-asc") list = [...list].sort((a, b) => rent(a) - rent(b));
    if (f.sort === "price-desc") list = [...list].sort((a, b) => (b.rent ?? -1) - (a.rent ?? -1));
    return list;
  }, [rooms, filters]);

  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  // Live numbers for the hero
  const stats = useMemo(() => {
    const list = rooms || [];
    const open = list.filter(isOpen);
    const counted = open.filter((r) => r.available_beds != null);
    const rents = list.map((r) => r.rent).filter((n) => typeof n === "number");
    return {
      beds: counted.length ? counted.reduce((s, r) => s + r.available_beds, 0) : null,
      rooms: open.length,
      from: rents.length ? Math.min(...rents) : null,
    };
  }, [rooms]);

  const pickArea = (a) => { set("area", filters.area === a ? "" : a); };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-bg" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><Icon name="pin" /> PG rooms in {SITE.city}</p>
            <h1 id="hero-title">
              Find your <span className="accent">PG room</span> in Thane
            </h1>
            <p className="hero-sub">
              Fully furnished double &amp; triple sharing rooms for boys and girls, for students and working professionals.
            </p>

            {/* Quick search: sets the filters below and jumps to results */}
            <form
              className="search-panel"
              role="search"
              aria-label="Search rooms"
              onSubmit={(e) => { e.preventDefault(); scrollToId("rooms"); }}
            >
              <FilterSelects filters={filters} set={set} areas={areas} sharings={sharings} labelClass="search-field" />
              <button type="submit" className="btn btn-primary search-btn">
                <Icon name="search" /> <span>Search</span>
              </button>
            </form>

            <ul className="hero-stats" aria-live="polite">
              {rooms === null ? (
                <li className="skeleton-chip" aria-label="Loading availability" />
              ) : (
                <>
                  {stats.beds != null && <li><strong>{stats.beds}</strong> beds open now</li>}
                  <li><strong>{stats.rooms}</strong> {stats.rooms === 1 ? "room" : "rooms"} available</li>
                  {stats.from && <li>Rent from <strong>{rupees(stats.from)}</strong></li>}
                </>
              )}
            </ul>
          </div>

          <HeroCollage rooms={rooms} />
        </div>
      </section>

      {/* ---------- Key facts ---------- */}
      <section className="facts" aria-label="Why Space PG">
        <div className="container">
          <ul className="facts-grid">
            {FACTS.map(([icon, title, text], i) => (
              <Reveal as="li" key={title} delay={i * 70}>
                <span className="fact-icon"><Icon name={icon} /></span>
                <span>
                  <strong>{title}</strong>
                  <span className="fact-text">{text}</span>
                </span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Listings ---------- */}
      <section className="section" id="rooms" aria-labelledby="rooms-title">
        <div className="container">
          <div className="rooms-head">
            <SectionHead kicker="Rooms" title="Browse available rooms" id="rooms-title"
              lead="New rooms are added regularly. Filter by area, budget and sharing." />
            {areas.length > 1 && (
              <div className="area-chips" role="group" aria-label="Popular areas">
                {areas.slice(0, 6).map((a) => (
                  <button key={a} type="button" className="chip" aria-pressed={filters.area === a} onClick={() => pickArea(a)}>
                    <Icon name="pin" /> {a.split(",")[0]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="filter-bar" role="group" aria-label="Filter rooms">
            <FilterSelects filters={filters} set={set} areas={areas} sharings={sharings} labelClass="filter" />
            <label className="filter">
              <span>Budget</span>
              <select value={filters.budget} onChange={(e) => set("budget", e.target.value)}>
                <option value="">Any</option>
                {BUDGETS.map((b) => <option key={b} value={b}>Up to {rupees(b)}</option>)}
              </select>
            </label>
            <label className="filter">
              <span>Sort</span>
              <select value={filters.sort} onChange={(e) => set("sort", e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="price-asc">Rent: low to high</option>
                <option value="price-desc">Rent: high to low</option>
              </select>
            </label>
            <label className="toggle">
              <input type="checkbox" checked={filters.availableOnly} onChange={(e) => set("availableOnly", e.target.checked)} />
              <span className="toggle-ui" aria-hidden="true" />
              <span>Available only</span>
            </label>
          </div>

          <div className="results-bar" aria-live="polite">
            {rooms !== null && (
              <p>
                <strong>{results.length}</strong> {results.length === 1 ? "room" : "rooms"}
                {filters.gender && ` for ${GENDER_LABEL[filters.gender].toLowerCase()}`}
                {filters.area && ` in ${filters.area}`}
              </p>
            )}
            {isFiltered && (
              <button type="button" className="link-btn" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear filters</button>
            )}
          </div>

          {rooms === null ? (
            <div className="room-grid" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="room-card skeleton-card">
                  <div className="skeleton" /><div className="skeleton line" /><div className="skeleton line short" />
                </div>
              ))}
            </div>
          ) : results.length ? (
            <ul className="room-grid">
              {results.map((r, i) => (
                <Reveal as="li" key={r.id} delay={(i % 3) * 80}><RoomCard room={r} /></Reveal>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><Icon name="search" /></span>
              {!rooms.length ? (
                <>
                  <h3>Room listings are coming soon</h3>
                  <p>Tell us what you're looking for and we'll get back to you.</p>
                  <a className="btn btn-primary" href="#enquire">Send an enquiry</a>
                </>
              ) : error ? (
                <>
                  <h3>Couldn't load rooms</h3>
                  <p>Please refresh the page. If it keeps happening, send us an enquiry below.</p>
                </>
              ) : (
                <>
                  <h3>No rooms match these filters</h3>
                  <p>Try a different area or budget, or send us an enquiry and we'll tell you when one opens up.</p>
                  {isFiltered && <button type="button" className="btn btn-ghost" onClick={() => setFilters(DEFAULT_FILTERS)}>Clear filters</button>}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      <PropertyGallery />

      {/* ---------- How it works ---------- */}
      <section className="section section-tint" id="how" aria-labelledby="how-title">
        <div className="container">
          <SectionHead kicker="How it works" title="Move in, in three simple steps" id="how-title" center />
          <ol className="steps">
            {[
              ["search", "Browse rooms", "Filter by area, budget and sharing, and check photos, amenities and beds left."],
              ["whatsapp", "Enquire on WhatsApp", "Pick a room and send your details as a WhatsApp message. It takes under a minute."],
              ["calendar", "Visit and move in", "Our team gets back to you to answer questions and arrange a visit."],
            ].map(([icon, title, text], i) => (
              <Reveal as="li" className="step" key={title} delay={i * 100}>
                <span className="step-num" aria-hidden="true">{i + 1}</span>
                <span className="step-icon"><Icon name={icon} /></span>
                <h3><span className="visually-hidden">Step {i + 1}: </span>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Image band ---------- */}
      <section className="photo-band" aria-labelledby="band-title">
        <div className="container">
          <Reveal className="photo-band-copy">
            <p className="kicker">Students &amp; working professionals</p>
            <h2 id="band-title">Your home away from home in Thane</h2>
            <p>Furnished rooms with Wi-Fi, a shared kitchen and a gym, so you can focus on your studies or your work.</p>
            <div className="band-actions">
              <a className="btn btn-primary" href="#rooms">Browse rooms</a>
              <a className="btn btn-light" href="#enquire">Send an enquiry</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section" id="faq" aria-labelledby="faq-title">
        <div className="container faq-layout">
          <SectionHead kicker="FAQ" title="Questions, answered" id="faq-title"
            lead="Can't find what you're looking for? Send us an enquiry and our team will help." />
          <Faq />
        </div>
      </section>

      {/* ---------- General enquiry ---------- */}
      <section className="section section-dark" id="enquire" aria-labelledby="enquire-title">
        <div className="container enquire-layout">
          <Reveal className="enquire-copy">
            <p className="kicker">Enquire</p>
            <h2 id="enquire-title">Not sure which room? Tell us what you need</h2>
            <p className="section-lead">Share your budget, preferred area and move-in date, and our team will suggest rooms that fit.</p>
            <ul className="next-steps">
              <li><span><Icon name="whatsapp" /></span> Fill in this form: it opens WhatsApp with your details</li>
              <li><span><Icon name="check" /></span> Tap Send, and our team replies on WhatsApp</li>
              <li><span><Icon name="calendar" /></span> Visit the room and move in</li>
            </ul>
            <p className="wa-only">
              <Icon name="whatsapp" />
              <span>Enquiries by <strong>WhatsApp message only</strong>: <a href={waLink()} target="_blank" rel="noopener noreferrer">{SITE.whatsappDisplay}</a>. Please don't call.</span>
            </p>
          </Reveal>
          <Reveal delay={120}><EnquiryForm /></Reveal>
        </div>
      </section>
    </>
  );
}
