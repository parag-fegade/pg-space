import { useRef, useState } from "react";
import Icon from "../../components/Icon.jsx";
import { AMENITIES } from "../../config.js";
import { deletePhotos, photoUrl, saveRoom, uploadPhoto } from "../../lib/api.js";
import { AmenityPicker, Field, Switch, numOrNull, useToast } from "./ui.jsx";

const IN_ROOM_DEFAULT = ["Bed", "Mattress", "Pillow", "Cupboard"];

/** Add / edit one room, including photo upload and ordering. */
export default function RoomEditor({ room, properties, onCancel, onSaved }) {
  const isNew = !room.id;
  const [v, setV] = useState(() => ({
    property_id: properties[0]?.id || "",
    title: "",
    sharing: 2,
    gender: "any",
    rent: "",
    deposit: "",
    total_beds: 2,
    available_beds: 2,
    ac: true,
    amenities: IN_ROOM_DEFAULT,
    description: "",
    photos: [],
    is_published: true,
    ...room,
    rent: room.rent ?? "",
    deposit: room.deposit ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const uploaded = useRef([]);  // new files this session (deleted if you cancel)
  const removed = useRef([]);   // files removed (deleted from storage on save)
  const fileRef = useRef(null);
  const toast = useToast();

  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  // Keep beds consistent with sharing for a new room
  const setSharing = (n) => setV((s) => ({
    ...s, sharing: n,
    ...(isNew ? { total_beds: n, available_beds: n } : {}),
  }));

  /* ---------- photos ---------- */
  const addFiles = async (files) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setUploading((n) => n + list.length);
    for (const f of list) {
      try {
        const path = await uploadPhoto(f);
        uploaded.current.push(path);
        setV((s) => ({ ...s, photos: [...s.photos, path] }));
      } catch (e) {
        toast(`${f.name}: ${e.message}`, "error");
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };
  const movePhoto = (i, d) => setV((s) => {
    const p = [...s.photos]; const j = i + d;
    if (j < 0 || j >= p.length) return s;
    [p[i], p[j]] = [p[j], p[i]];
    return { ...s, photos: p };
  });
  const removePhoto = (i) => setV((s) => {
    removed.current.push(s.photos[i]);
    return { ...s, photos: s.photos.filter((_, k) => k !== i) };
  });

  /* ---------- save ---------- */
  const validate = () => {
    const e = {};
    if (!v.property_id) e.property_id = "Choose a property.";
    if (v.title.trim().length < 2) e.title = "Give the room a short title, e.g. \"Double sharing, 2nd floor\".";
    const total = Number(v.total_beds), avail = Number(v.available_beds);
    if (!(total >= 1 && total <= 50)) e.total_beds = "1 to 50.";
    if (!(avail >= 0 && avail <= total)) e.available_beds = "Between 0 and total beds.";
    if (v.rent !== "" && !(Number(v.rent) >= 0)) e.rent = "Enter a number, or leave blank.";
    if (v.deposit !== "" && !(Number(v.deposit) >= 0)) e.deposit = "Enter a number, or leave blank.";
    return e;
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Please fix the highlighted fields", "error"); return; }
    setSaving(true);
    try {
      const saved = await saveRoom({
        ...v,
        title: v.title.trim(),
        description: v.description.trim() || null,
        sharing: Number(v.sharing),
        total_beds: Number(v.total_beds),
        available_beds: Number(v.available_beds),
        rent: numOrNull(v.rent),
        deposit: numOrNull(v.deposit),
      });
      // Files removed from a saved room can now be deleted from storage
      const gone = removed.current.filter((p) => !saved.photos.includes(p));
      deletePhotos(gone).catch(() => {});
      onSaved(saved);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    const orphans = uploaded.current.filter((p) => !(room.photos || []).includes(p));
    deletePhotos(orphans).catch(() => {});
    onCancel();
  };

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      <div className="a-head">
        <h1>{isNew ? "Add a room" : "Edit room"}</h1>
        <div className="a-head-actions">
          <button type="button" className="btn btn-ghost" onClick={cancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving || uploading > 0}>
            {saving ? "Saving…" : uploading ? "Uploading photos…" : "Save room"}
          </button>
        </div>
      </div>

      <div className="a-grid">
        <div className="a-card">
          <h2>Basics</h2>
          <Field label="Property" error={errors.property_id}>
            <select value={v.property_id} onChange={(e) => set("property_id", e.target.value)}>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.area})</option>)}
            </select>
          </Field>
          <Field label="Sharing">
            <div className="seg">
              {[1, 2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={Number(v.sharing) === n} onClick={() => setSharing(n)}>
                  {n === 1 ? "Single" : n === 2 ? "Double" : n === 3 ? "Triple" : "4 sharing"}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Title" hint="Shown on the listing, e.g. “Double sharing, 2nd floor, balcony”" error={errors.title}>
            <input value={v.title} maxLength={120} onChange={(e) => set("title", e.target.value)} />
          </Field>
          <Field label="For">
            <div className="seg">
              {[["boys", "Boys"], ["girls", "Girls"], ["any", "Boys & girls"]].map(([val, label]) => (
                <button key={val} type="button" aria-pressed={v.gender === val} onClick={() => set("gender", val)}>{label}</button>
              ))}
            </div>
          </Field>
          <div className="a-row">
            <Field label="Rent per bed / month (₹)" hint="Blank = “On enquiry”" error={errors.rent}>
              <input type="number" min="0" step="100" inputMode="numeric" value={v.rent} onChange={(e) => set("rent", e.target.value)} />
            </Field>
            <Field label="Deposit (₹)" hint="Blank = “On enquiry”" error={errors.deposit}>
              <input type="number" min="0" step="100" inputMode="numeric" value={v.deposit} onChange={(e) => set("deposit", e.target.value)} />
            </Field>
          </div>
          <div className="a-row">
            <Field label="Total beds" error={errors.total_beds}>
              <input type="number" min="1" max="50" value={v.total_beds} onChange={(e) => set("total_beds", e.target.value)} />
            </Field>
            <Field label="Beds available now" error={errors.available_beds}>
              <input type="number" min="0" max={v.total_beds} value={v.available_beds} onChange={(e) => set("available_beds", e.target.value)} />
            </Field>
          </div>
          <Switch checked={v.ac} onChange={(c) => set("ac", c)} label="Air-conditioned" />
        </div>

        <div className="a-card">
          <h2>Photos <span className="muted small">({v.photos.length}) first photo is the cover</span></h2>
          <div
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
          >
            <Icon name="upload" />
            <p>Drag photos here or</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current.click()}>Choose photos</button>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <p className="a-hint">Photos are resized and converted to WebP automatically.</p>
          </div>
          {uploading > 0 && <p className="muted small"><span className="spinner dark" aria-hidden="true" /> Uploading {uploading}…</p>}
          <ul className="photo-grid">
            {v.photos.map((p, i) => (
              <li key={p}>
                <img src={photoUrl(p)} alt={`Photo ${i + 1}`} />
                {i === 0 && <span className="pill cover">Cover</span>}
                <div className="photo-tools">
                  <button type="button" className="icon-btn" aria-label="Move earlier" disabled={i === 0} onClick={() => movePhoto(i, -1)}><Icon name="arrow-left" /></button>
                  <button type="button" className="icon-btn" aria-label="Move later" disabled={i === v.photos.length - 1} onClick={() => movePhoto(i, 1)}><Icon name="arrow-right" /></button>
                  <button type="button" className="icon-btn danger" aria-label="Remove photo" onClick={() => removePhoto(i)}><Icon name="trash" /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="a-card">
          <h2>In-room amenities</h2>
          <p className="a-hint">AC is set with the “Air-conditioned” switch. Shared amenities (gym, kitchen…) are set on the property.</p>
          <AmenityPicker options={AMENITIES.filter(([a]) => a !== "AC")} value={v.amenities} onChange={(a) => set("amenities", a)} />
        </div>

        <div className="a-card">
          <h2>Description <span className="muted small">(optional)</span></h2>
          <Field label="About this room">
            <textarea rows={5} maxLength={3000} value={v.description || ""} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <Switch checked={v.is_published} onChange={(c) => set("is_published", c)} label="Show on website (live)" />
        </div>
      </div>
    </form>
  );
}
