import { useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { SITE } from "../config.js";
import { submitEnquiry } from "../lib/api.js";
import { useLocalStorage } from "../hooks/hooks.js";
import { todayISO, waLink } from "../lib/utils.js";

const EMPTY = { name: "", phone: "", email: "", gender: "", sharing: "", date: "", occupation: "", message: "" };
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Indian mobile: 10 digits starting 6-9, optional +91 / 0 prefix. Returns digits or "". */
function normalisePhone(v) {
  const d = v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

function validate(v, needsSharing) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!normalisePhone(v.phone)) e.phone = "Please enter a valid 10-digit mobile number.";
  if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email, or leave it blank.";
  if (!v.gender) e.gender = "Please choose Boy or Girl.";
  if (needsSharing && !v.sharing) e.sharing = "Please choose a room type.";
  if (!v.date) e.date = "Please choose a move-in date.";
  else if (v.date < todayISO()) e.date = "Move-in date can't be in the past.";
  if (!v.occupation) e.occupation = "Please choose Student or Working.";
  return e;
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
 * Enquiry form. Saves the enquiry to the database; the team is emailed
 * automatically (see supabase/functions/notify-enquiry).
 * Pass `room` to enquire about a specific listing.
 */
export default function EnquiryForm({ room = null, compact = false }) {
  const [values, setValues] = useLocalStorage("spacepg-enquiry-draft", EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [serverError, setServerError] = useState("");
  const [honeypot, setHoneypot] = useState("");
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

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(values, needsSharing);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      const el = formRef.current.elements[first];
      (el?.length ? el[0] : el)?.focus();
      return;
    }
    // Bots tend to fill the hidden field: pretend success, send nothing.
    if (honeypot) { setStatus("sent"); return; }

    setStatus("sending");
    setServerError("");
    try {
      await submitEnquiry({
        room_id: room?.id ?? null,
        room_label: roomLabel,
        name: values.name.trim(),
        phone: normalisePhone(values.phone),
        email: values.email.trim() || null,
        gender: values.gender,
        sharing: room ? null : values.sharing,
        move_in: values.date,
        occupation: values.occupation,
        message: values.message.trim() || null,
      });
      setStatus("sent");
      setValues({ ...EMPTY, name: values.name, phone: values.phone, email: values.email, gender: values.gender, occupation: values.occupation });
    } catch (err) {
      setStatus("error");
      setServerError(err.message);
    }
  };

  if (status === "sent") {
    return (
      <div className="enquiry-form form-done" role="status">
        <span className="done-icon"><Icon name="check" /></span>
        <h3>Enquiry received</h3>
        <p>Thanks, {values.name.split(" ")[0] || "there"}! Our team has your details and will get back to you soon.</p>
        <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>Send another enquiry</button>
      </div>
    );
  }

  const wa = waLink(`Hi ${SITE.brand}, I'm interested in ${roomLabel || "a room"}.`);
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
        <TextField id={`${idp}-phone`} name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel"
          maxLength={16} placeholder="10-digit mobile" value={values.phone} error={errors.phone}
          onChange={(e) => set("phone", e.target.value)} onBlur={() => onBlur("phone")} />
        <TextField id={`${idp}-email`} name="email" label="Email" optional type="email" autoComplete="email"
          maxLength={120} value={values.email} error={errors.email}
          onChange={(e) => set("email", e.target.value)} onBlur={() => onBlur("email")} />
      </div>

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

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${idp}-company`}>Company</label>
        <input id={`${idp}-company`} tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={status === "sending"}>
        {status === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <><Icon name="mail" /> Send enquiry</>}
      </button>

      <div aria-live="assertive">
        {status === "error" && (
          <p className="form-error">Sorry, your enquiry couldn't be sent: {serverError} Please try again.</p>
        )}
      </div>

      {wa && (
        <a className="btn btn-ghost btn-block" href={wa} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" /> Or chat on WhatsApp
        </a>
      )}
      <p className="form-note muted">We only use your details to reply to this enquiry.</p>
    </form>
  );
}
