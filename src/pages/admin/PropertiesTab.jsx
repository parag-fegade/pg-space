import { useEffect, useState } from "react";
import Icon from "../../components/Icon.jsx";
import { AMENITIES } from "../../config.js";
import { adminListProperties, deleteProperty, saveProperty } from "../../lib/api.js";
import { AmenityPicker, Field, Switch, confirmAction, useToast } from "./ui.jsx";

const SHARED_DEFAULT = ["Water purifier", "Geyser", "Wi-Fi", "Washing machine", "Kitchen", "Gas stove"];
const EMPTY = { name: "", area: "", address: "", map_url: "", description: "", amenities: SHARED_DEFAULT, is_published: true };

/** Properties = buildings/locations. Rooms belong to a property. */
export default function PropertiesTab() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const toast = useToast();

  useEffect(() => {
    adminListProperties().then(setList).catch((e) => { toast(e.message, "error"); setList([]); });
  }, [toast]);

  const remove = async (p) => {
    if (!confirmAction(`Delete "${p.name}" AND ALL ITS ROOMS? This can't be undone.`)) return;
    try { await deleteProperty(p.id); setList((l) => l.filter((x) => x.id !== p.id)); toast("Property deleted"); }
    catch (e) { toast(e.message, "error"); }
  };

  if (editing) {
    return (
      <PropertyEditor
        property={editing}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          setList((l) => (l.some((x) => x.id === saved.id) ? l.map((x) => (x.id === saved.id ? saved : x)) : [...l, saved]));
          setEditing(null);
          toast("Property saved");
        }}
      />
    );
  }

  return (
    <section aria-labelledby="props-h">
      <div className="a-head">
        <div>
          <h1 id="props-h">Properties</h1>
          <p className="muted">Buildings or locations. Each room belongs to one.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({ ...EMPTY })}><Icon name="plus" /> Add property</button>
      </div>
      {list === null ? <p className="muted">Loading…</p> : (
        <ul className="a-list">
          {list.map((p) => (
            <li key={p.id} className={`a-room ${p.is_published ? "" : "is-draft"}`}>
              <span className="a-thumb icon-thumb"><Icon name="building" /></span>
              <div className="a-room-info">
                <p className="a-room-title">{p.name} {!p.is_published && <span className="pill">Hidden</span>}</p>
                <p className="muted small">{p.area} · {p.address}</p>
              </div>
              <div className="a-actions">
                <button type="button" className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Icon name="edit" /></button>
                <button type="button" className="icon-btn danger" aria-label={`Delete ${p.name}`} onClick={() => remove(p)}><Icon name="trash" /></button>
              </div>
            </li>
          ))}
          {!list.length && <li className="muted">No properties yet. Add your first one.</li>}
        </ul>
      )}
    </section>
  );
}

function PropertyEditor({ property, onCancel, onSaved }) {
  const [v, setV] = useState({ ...EMPTY, ...property, map_url: property.map_url || "", description: property.description || "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  // Accept a whole <iframe ...> embed code and pull out its src
  const setMap = (val) => {
    const m = val.match(/src="([^"]+)"/);
    set("map_url", m ? m[1] : val.trim());
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (v.name.trim().length < 2) errs.name = "Required.";
    if (v.area.trim().length < 2) errs.area = "Required, e.g. “Waghbil, Thane West”.";
    if (v.address.trim().length < 5) errs.address = "Required.";
    if (v.map_url && !/^https:\/\/(www\.)?google\.[a-z.]+\/maps/.test(v.map_url)) errs.map_url = "Paste the Google Maps embed link (starts with https://www.google.com/maps).";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      onSaved(await saveProperty({
        ...v,
        name: v.name.trim(), area: v.area.trim(), address: v.address.trim(),
        map_url: v.map_url || null, description: v.description.trim() || null,
      }));
    } catch (err) { toast(err.message, "error"); }
    finally { setSaving(false); }
  };

  return (
    <form className="a-editor" onSubmit={save} noValidate>
      <div className="a-head">
        <h1>{property.id ? "Edit property" : "Add a property"}</h1>
        <div className="a-head-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save property"}</button>
        </div>
      </div>
      <div className="a-grid">
        <div className="a-card">
          <h2>Details</h2>
          <Field label="Name" hint="e.g. “Space PG Waghbil”" error={errors.name}>
            <input value={v.name} maxLength={120} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Area" hint="Used in the area filter, e.g. “Waghbil, Thane West”" error={errors.area}>
            <input value={v.area} maxLength={120} onChange={(e) => set("area", e.target.value)} />
          </Field>
          <Field label="Full address" error={errors.address}>
            <textarea rows={3} maxLength={300} value={v.address} onChange={(e) => set("address", e.target.value)} />
          </Field>
          <Field label="Google Maps embed link" hint="Google Maps › Share › Embed a map › Copy HTML, then paste here" error={errors.map_url}>
            <input value={v.map_url} onChange={(e) => setMap(e.target.value)} />
          </Field>
          <Switch checked={v.is_published} onChange={(c) => set("is_published", c)} label="Show this property's rooms on the website" />
        </div>
        <div className="a-card">
          <h2>Shared amenities</h2>
          <p className="a-hint">Shown on every room in this property.</p>
          <AmenityPicker options={AMENITIES} value={v.amenities} onChange={(a) => set("amenities", a)} />
          <Field label="About the property / nearby (optional)">
            <textarea rows={4} maxLength={3000} value={v.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
        </div>
      </div>
    </form>
  );
}
