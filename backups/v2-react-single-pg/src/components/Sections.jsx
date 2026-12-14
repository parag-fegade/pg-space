/* Simple, mostly static sections: Hero, Highlights, Rooms, Facilities, Location, Footer, floating button. */
import Icon from "./Icon.jsx";
import Photo from "./Photo.jsx";
import Reveal from "./Reveal.jsx";
import { ADDRESS, CONFIG, FACILITIES, ROOMS, ROOM_INCLUDES } from "../config.js";
import { generalMessage, roomMessage, rupees, waLink } from "../lib/utils.js";

/** <a> that opens WhatsApp with a pre-filled message. */
export function WhatsAppLink({ message = generalMessage(), children, ...rest }) {
  return (
    <a href={waLink(message)} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

export function SectionHead({ kicker, title, id, lead }) {
  return (
    <Reveal as="header" className="section-head">
      <p className="kicker">{kicker}</p>
      <h2 id={id}>{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </Reveal>
  );
}

/* ---------- 1. Hero ---------- */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><Icon name="pin" /> Vijay Nagari Annex, Waghbil</p>
          <h1 id="hero-title">PG Accommodation for Boys &amp; Girls in Waghbil, Thane West</h1>
          <p className="hero-sub">
            Double &amp; triple sharing <span aria-hidden="true">·</span> Fully furnished{" "}
            <span aria-hidden="true">·</span> AC <span aria-hidden="true">·</span> Wi-Fi
          </p>
          <div className="hero-actions">
            <WhatsAppLink className="btn btn-primary btn-lg">
              <Icon name="whatsapp" /> Enquire on WhatsApp
            </WhatsAppLink>
            <a className="btn btn-ghost btn-lg" href="#rooms">View Rooms</a>
          </div>
        </div>
        <div className="hero-media">
          <Photo
            file={CONFIG.photos.hero}
            className="photo-hero"
            alt="PG building and rooms in Waghbil, Thane West"
            label="Hero photo: building or room"
            width={1200}
            height={900}
            eager
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- 2. Highlights ---------- */
const HIGHLIGHTS = [
  ["users", "Boys & Girls"],
  ["cot", "Cot basis"],
  ["snow", "AC rooms"],
  ["pool", "Gym & Swimming pool"],
];

export function Highlights() {
  return (
    <section className="highlights" aria-label="Highlights">
      <div className="container">
        <ul className="highlight-row">
          {HIGHLIGHTS.map(([icon, text], i) => (
            <Reveal as="li" key={text} delay={i * 70}>
              <span className="hl-icon"><Icon name={icon} /></span>
              {text}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 3. Rooms ---------- */
export function Rooms({ onChooseRoom }) {
  return (
    <section className="section" id="rooms" aria-labelledby="rooms-title">
      <div className="container">
        <SectionHead
          kicker="Rooms"
          title="Choose your sharing"
          id="rooms-title"
          lead="Beds are let on a cot basis: you pay only for your own bed."
        />
        <div className="room-grid">
          {ROOMS.map((room, i) => (
            <Reveal as="article" className="room-card" key={room.key} delay={i * 100}>
              <Photo
                file={CONFIG.photos[room.photoKey]}
                className="photo-room"
                alt={`${room.name} room`}
                label={`Photo: ${room.name} room`}
              />
              <div className="room-body">
                <h3>{room.name}</h3>
                <p className="price">
                  {rupees(CONFIG.rent[room.key])} <span className="per">/ month per bed</span>
                </p>
                <p className="deposit">Deposit: {rupees(CONFIG.deposit)}</p>
                <p className="includes-title">What's included</p>
                <ul className="includes">
                  {ROOM_INCLUDES.map((item) => (
                    <li key={item}><Icon name="check" />{item}</li>
                  ))}
                </ul>
                <div className="room-actions">
                  <WhatsAppLink message={roomMessage(room.name)} className="btn btn-primary btn-block">
                    <Icon name="whatsapp" /> Enquire
                    <span className="visually-hidden"> about {room.name.toLowerCase()} on WhatsApp</span>
                  </WhatsAppLink>
                  <button
                    type="button"
                    className="btn btn-ghost btn-block"
                    onClick={() => onChooseRoom(room.name)}
                  >
                    <Icon name="form" /> Fill enquiry form
                    <span className="visually-hidden"> for {room.name.toLowerCase()}</span>
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Facilities ---------- */
export function Facilities() {
  return (
    <section className="section section-tint" id="facilities" aria-labelledby="facilities-title">
      <div className="container">
        <SectionHead kicker="Facilities" title="Everything you need, already here" id="facilities-title" />
        <ul className="facility-grid">
          {FACILITIES.map(([label, icon], i) => (
            <Reveal as="li" className="facility" key={label} delay={(i % 7) * 50}>
              <Icon name={icon} />
              <span>{label}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 6. Location ---------- */
export function Location() {
  return (
    <section className="section section-tint" id="location" aria-labelledby="location-title">
      <div className="container location-grid">
        <Reveal className="location-copy">
          <p className="kicker">Location</p>
          <h2 id="location-title">Find us in Waghbil</h2>
          <address className="address">
            <Icon name="pin" />
            <span>
              <strong>{CONFIG.pgName}</strong><br />
              {ADDRESS.line1}<br />
              {ADDRESS.line2}
            </span>
          </address>
          <p className="muted">Distances to nearby stations and offices will be added soon.</p>
          <a className="btn btn-ghost" href={ADDRESS.mapsLink} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </Reveal>
        <Reveal className="map-wrap">
          {CONFIG.mapEmbedUrl && (
            <iframe
              src={CONFIG.mapEmbedUrl}
              title="Map showing the PG location in Vijay Nagari Annex, Waghbil, Thane West"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 9. Footer ---------- */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-name">{CONFIG.pgName}</p>
          <address>Vijay Nagari Annex, Waghbil, Thane West</address>
          <p className="footer-note">Enquiries on WhatsApp only</p>
        </div>
        <WhatsAppLink className="btn btn-light">
          <Icon name="whatsapp" /> Chat on WhatsApp
        </WhatsAppLink>
      </div>
      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} {CONFIG.pgName}. All rights reserved.</p>
      </div>
    </footer>
  );
}

/* ---------- Floating WhatsApp button ---------- */
export function WhatsAppFab() {
  return (
    <WhatsAppLink className="wa-float" aria-label="Enquire on WhatsApp">
      <Icon name="whatsapp" />
    </WhatsAppLink>
  );
}
