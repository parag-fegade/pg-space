import { useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { SITE } from "../config.js";
import { useLocalStorage } from "../hooks/hooks.js";
import { formatDate, openWhatsApp, todayISO, waLink } from "../lib/utils.js";

const EMPTY = { name: "", gender: "", sharing: "", date: "", occupation: "", message: "" };

function validate(v, needsSharing) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!v.gender) e.gender = "Please choose Boy or Girl.";
  if (needsSharing && !v.sharing) e.sharing = "Please choose a room type.";
  if (!v.date) e.date = "Please choose a move-in date.";
  else if (v.date < todayISO()) e.date = "Move-in date can't be in the past.";
  if (!v.occupation) e.occupation = "Please choose Student or Working.";
  return e;
}

/** The WhatsApp message the visitor sends us. */
function buildMessage(v, roomLabel) {
  const lines = [
    `Hi ${SITE.brand}, I'd like to enquire about a room.`,
    "",
    roomLabel ? `Room: ${roomLabel}` : `Room type: ${v.sharing}`,
    `Name: ${v.name.trim()}`,
    `Gender: ${v.gender}`,
    `Occupation: ${v.occupation}`,
    `Move-in date: ${formatDate(v.date)}`,
  ];
  if (v.message.trim()) lines.push(`Message: ${v.message.trim()}`);
  if (roomLabel) lines.push("", window.location.href.split("#")[0]);
  return lines.join("\n");
}

function Choice({ name, legend, options, value, error, onChange }) {
  return (
    <fieldset className={`field ${error ? "has-error" : ""}`}>
      <legend>{legend}</legend>
      <div className="choice-row">
        {options.map((opt) => (
          <label className="choice" key={opt}>
            <input
              type="radio" name={name} value={opt}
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

function TextField({ id, name, label, optional, error, ...input }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}{optional && <span className="optional"> (optional)</span>}</label>
      <input id={id} name={name} aria-invalid={!!error} aria-describedby={error ? `err-${name}` : undefined} {...input} />
      {error && <p className="error" id={`err-${name}`}>{error}</p>}
    </div>
  );
}

/**
 * Enquiry form. Enquiries are taken ONLY as WhatsApp messages: submitting
 * opens WhatsApp with the details filled in; the visitor taps Send.
 * Pass `room` to enquire about a specific listing.
 */
export default function EnquiryForm({ room = null, compact = false }) {
  const [values, setValues] = useLocalStorage("spacepg-enquiry-draft", EMPTY);
  const [errors, setErrors] = useState({});
  const [sentUrl, setSentUrl] = useState("");
  const formRef = useRef(null);
  const needsSharing = !room;
  const roomLabel = room ? `${room.title}, ${room.property?.name || ""}`.replace(/, $/, "") : null;

  const set = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors((e) => ({ ...e, [name]: validate(next, needsSharing)[name] }));
  };
  const onBlur = (name) => {
    if (values[name]) setErrors((e) => ({ ...e, [name]: validate(values, needsSharing)[name] }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate(values, needsSharing);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      const el = formRef.current.elements[first];
      (el?.length ? el[0] : el)?.focus();
      return;
    }
    const url = waLink(buildMessage(values, roomLabel));
    setSentUrl(url);
    openWhatsApp(url); // must run straight from the click, or pop-up blockers stop it
  };

  if (sentUrl) {
    return (
      <div className="enquiry-form form-done" role="status">
        <span className="done-icon wa"><Icon name="whatsapp" /></span>
        <h3>Almost done: tap Send in WhatsApp</h3>
        <p>
          We've opened WhatsApp with your enquiry filled in for {SITE.whatsappDisplay}. Your enquiry
          reaches us only when you press <strong>Send</strong> there. We'll reply on WhatsApp.
        </p>
        <a className="btn btn-whatsapp" href={sentUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" /> Open WhatsApp again
        </a>
        <button type="button" className="link-btn" onClick={() => setSentUrl("")}>Edit my details</button>
      </div>
    );
  }

  const idp = room ? "r" : "g"; // keep ids unique if two forms ever render

  return (
    <form ref={formRef} className={`enquiry-form ${compact ? "is-compact" : ""}`} noValidate onSubmit={onSubmit} aria-label="Enquiry form">
      {room && (
        <p className="enquiry-room"><Icon name="bed" /> <span>Enquiring about <strong>{roomLabel}</strong></span></p>
      )}

      <TextField id={`${idp}-name`} name="name" label="Name" type="text" autoComplete="name" maxLength={80}
        value={values.name} error={errors.name}
        onChange={(e) => set("name", e.target.value)} onBlur={() => onBlur("name")} />

      <div className="field-row">
        <Choice name="gender" legend="Gender" options={["Boy", "Girl"]} value={values.gender} error={errors.gender} onChange={set} />
        <Choice name="occupation" legend="Occupation" options={["Student", "Working"]} value={values.occupation} error={errors.occupation} onChange={set} />
      </div>

      {needsSharing && (
        <Choice name="sharing" legend="Room type" options={["Double sharing", "Triple sharing", "Any"]}
          value={values.sharing} error={errors.sharing} onChange={set} />
      )}

      <TextField id={`${idp}-date`} name="date" label="Move-in date" type="date" min={todayISO()}
        value={values.date} error={errors.date}
        onChange={(e) => set("date", e.target.value)} onBlur={() => onBlur("date")} />

      <div className="field">
        <label htmlFor={`${idp}-message`}>Message <span className="optional">(optional)</span></label>
        <textarea id={`${idp}-message`} name="message" rows={compact ? 3 : 4} maxLength={1000}
          placeholder="Questions, budget, preferred area…" value={values.message}
          onChange={(e) => set("message", e.target.value)} />
      </div>

      <button type="submit" className="btn btn-whatsapp btn-lg btn-block">
        <Icon name="whatsapp" /> Send enquiry on WhatsApp
      </button>
      <p className="form-note muted">
        Enquiries by <strong>WhatsApp message only</strong> to {SITE.whatsappDisplay}. Please don't call.
      </p>
    </form>
  );
}
