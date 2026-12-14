import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import Reveal from "./Reveal.jsx";
import { SectionHead } from "./Sections.jsx";
import { CONFIG } from "../config.js";
import { useLocalStorage } from "../hooks/hooks.js";
import { formatDate, openWhatsApp, todayISO } from "../lib/utils.js";

const EMPTY = { name: "", gender: "", room: "", date: "", occupation: "", message: "" };
const REQUIRED = ["name", "gender", "room", "date", "occupation"];

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!v.gender) e.gender = "Please choose Boy or Girl.";
  if (!v.room) e.room = "Please choose a room type.";
  if (!v.date) e.date = "Please choose a move-in date.";
  else if (v.date < todayISO()) e.date = "Move-in date can't be in the past.";
  if (!v.occupation) e.occupation = "Please choose Student or Working.";
  return e;
}

/** The WhatsApp message, built live from the form values. */
function buildMessage(v) {
  const lines = [
    `Hi ${CONFIG.pgName}, I'd like to enquire about a PG bed.`,
    "",
    `*Name:* ${v.name.trim() || "…"}`,
    `*Gender:* ${v.gender || "…"}`,
    `*Room type:* ${v.room || "…"}`,
    `*Move-in date:* ${v.date ? formatDate(v.date) : "…"}`,
    `*Occupation:* ${v.occupation || "…"}`,
  ];
  if (v.message.trim()) lines.push(`*Message:* ${v.message.trim()}`);
  return lines.join("\n");
}

/** Renders WhatsApp-style *bold* in the preview bubble. */
function PreviewText({ text }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className="wa-line">
      {line.split(/(\*[^*]+\*)/g).map((part, j) =>
        part.startsWith("*") && part.endsWith("*") && part.length > 2
          ? <strong key={j}>{part.slice(1, -1)}</strong>
          : part
      )}
      {"\n"}
    </span>
  ));
}

/* Pill-style radio group */
function Choice({ name, legend, options, value, error, onChange }) {
  return (
    <fieldset className={`field ${error ? "has-error" : ""}`}>
      <legend>{legend}</legend>
      <div className="choice-row">
        {options.map((opt) => (
          <label className="choice" key={opt}>
            <input
              type="radio"
              name={name}
              value={opt}
              checked={value === opt}
              onChange={() => onChange(name, opt)}
              aria-invalid={!!error}
              aria-describedby={error ? `err-${name}` : undefined}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      {error && <p className="error" id={`err-${name}`}>{error}</p>}
    </fieldset>
  );
}

/**
 * 7. Enquiry form. Opens WhatsApp with a formatted message; nothing is sent to a server.
 * `preset` = { room, n } from the room cards ("Fill enquiry form"): pre-selects the room.
 */
export default function EnquiryForm({ preset }) {
  const [values, setValues] = useLocalStorage("pg-enquiry-draft", EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [sent, setSent] = useState(false);
  const formRef = useRef(null);

  // Room chosen from a room card → select it and focus the first empty field
  useEffect(() => {
    if (!preset?.room) return;
    setValues((v) => ({ ...v, room: preset.room }));
    setErrors((e) => ({ ...e, room: undefined }));
    const t = setTimeout(() => formRef.current?.elements.name.focus({ preventScroll: true }), 500);
    return () => clearTimeout(t);
  }, [preset, setValues]);

  const set = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    setSent(false);
    // Re-check a field live once it has shown an error or been visited
    if (errors[name] || touched[name]) setErrors((e) => ({ ...e, [name]: validate(next)[name] }));
  };

  const onBlur = (name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: validate(values)[name] }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    const first = REQUIRED.find((k) => errs[k]);
    if (first) {
      const el = formRef.current.elements[first];
      (el.length ? el[0] : el).focus();
      return;
    }
    openWhatsApp(buildMessage(values));
    setSent(true);
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setSent(false);
  };

  const filled = REQUIRED.filter((k) => !validate(values)[k]).length;

  return (
    <section className="section" id="enquire" aria-labelledby="enquire-title">
      <div className="container">
        <SectionHead
          kicker="Enquire"
          title="Send an enquiry on WhatsApp"
          id="enquire-title"
          lead="Fill this in and tap send. WhatsApp opens with your message ready. We take enquiries on WhatsApp only."
        />

        <div className="enquiry-layout">
          <Reveal as="form" id="enquiry-form" className="enquiry-form" ref={formRef} noValidate onSubmit={onSubmit}>
            <div className="progress" aria-hidden="true">
              <div className="progress-bar" style={{ width: `${(filled / REQUIRED.length) * 100}%` }} />
            </div>
            <p className="progress-label muted">{filled} of {REQUIRED.length} required fields done</p>

            <div className={`field ${errors.name ? "has-error" : ""}`}>
              <label htmlFor="f-name">Name</label>
              <input
                id="f-name" name="name" type="text" autoComplete="name" maxLength={60}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                onBlur={() => onBlur("name")}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "err-name" : undefined}
              />
              {errors.name && <p className="error" id="err-name">{errors.name}</p>}
            </div>

            <Choice name="gender" legend="Gender" options={["Boy", "Girl"]}
              value={values.gender} error={errors.gender} onChange={set} />

            <Choice name="room" legend="Room type" options={["Double sharing", "Triple sharing"]}
              value={values.room} error={errors.room} onChange={set} />

            <div className="field-row">
              <div className={`field ${errors.date ? "has-error" : ""}`}>
                <label htmlFor="f-date">Move-in date</label>
                <input
                  id="f-date" name="date" type="date" min={todayISO()}
                  value={values.date}
                  onChange={(e) => set("date", e.target.value)}
                  onBlur={() => onBlur("date")}
                  aria-invalid={!!errors.date}
                  aria-describedby={errors.date ? "err-date" : undefined}
                />
                {errors.date && <p className="error" id="err-date">{errors.date}</p>}
              </div>

              <Choice name="occupation" legend="Occupation" options={["Student", "Working"]}
                value={values.occupation} error={errors.occupation} onChange={set} />
            </div>

            <div className="field">
              <label htmlFor="f-message">Message <span className="optional">(optional)</span></label>
              <textarea
                id="f-message" name="message" rows={4} maxLength={500}
                placeholder="Any questions or requirements"
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
              />
              <p className="char-count muted" aria-hidden="true">{values.message.length}/500</p>
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block">
              <Icon name="whatsapp" /> Send on WhatsApp
            </button>

            <div aria-live="polite">
              {sent && (
                <p className="form-success">
                  <Icon name="check" /> WhatsApp opened with your message. Just tap send there.{" "}
                  <button type="button" className="link-btn" onClick={reset}>Clear form</button>
                </p>
              )}
            </div>
            <p className="form-note muted">
              This opens WhatsApp on your phone or computer. Your draft is kept only in this browser.
            </p>
          </Reveal>

          {/* Live preview of the WhatsApp message */}
          <Reveal as="aside" className="wa-preview" aria-label="Message preview" delay={120}>
            <div className="wa-preview-head">
              <span className="wa-avatar"><Icon name="whatsapp" /></span>
              <div>
                <p className="wa-title">{CONFIG.pgName}</p>
                <p className="wa-sub">Message preview</p>
              </div>
            </div>
            <div className="wa-chat">
              <p className="wa-bubble"><PreviewText text={buildMessage(values)} /></p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
