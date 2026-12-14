import { useState } from "react";
import Header from "./components/Header.jsx";
import Gallery from "./components/Gallery.jsx";
import EnquiryForm from "./components/EnquiryForm.jsx";
import Faq from "./components/Faq.jsx";
import {
  Facilities, Footer, Hero, Highlights, Location, Rooms, WhatsAppFab,
} from "./components/Sections.jsx";
import { scrollToId } from "./lib/utils.js";

export default function App() {
  // Set by a room card's "Fill enquiry form" button; `n` makes repeat clicks re-trigger.
  const [preset, setPreset] = useState(null);

  const chooseRoom = (room) => {
    setPreset((p) => ({ room, n: (p?.n || 0) + 1 }));
    scrollToId("enquire");
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Highlights />
        <Rooms onChooseRoom={chooseRoom} />
        <Facilities />
        <Gallery />
        <Location />
        <EnquiryForm preset={preset} />
        <Faq />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
