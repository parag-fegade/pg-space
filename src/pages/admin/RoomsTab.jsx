import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon.jsx";
import Photo from "../../components/Photo.jsx";
import { GENDER_LABEL, SHARING_LABEL } from "../../config.js";
import { adminListProperties, adminListRooms, deleteRoom, patchRoom, photoUrl } from "../../lib/api.js";
import { rupees } from "../../lib/utils.js";
import { Switch, confirmAction, useToast } from "./ui.jsx";
import RoomEditor from "./RoomEditor.jsx";

/** Rooms list with quick controls (beds left, published) + add/edit/delete. */
export default function RoomsTab({ goToProperties }) {
  const [rooms, setRooms] = useState(null);
  const [properties, setProperties] = useState([]);
  const [editing, setEditing] = useState(null); // room object, {} for new, or null
  const [q, setQ] = useState("");
  const [propFilter, setPropFilter] = useState("");
  const toast = useToast();

  const load = () =>
    Promise.all([adminListRooms(), adminListProperties()])
      .then(([r, p]) => { setRooms(r); setProperties(p); })
      .catch((e) => { toast(e.message, "error"); setRooms([]); });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => (rooms || []).filter((r) =>
    (!propFilter || r.property_id === propFilter) &&
    (!q || `${r.title} ${r.property?.name} ${r.property?.area}`.toLowerCase().includes(q.toLowerCase()))
  ), [rooms, q, propFilter]);

  const replace = (saved) => setRooms((list) => {
    const exists = list.some((r) => r.id === saved.id);
    return exists ? list.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...list];
  });

  const quick = async (room, patch, msg) => {
    replace({ ...room, ...patch }); // optimistic
    try { replace(await patchRoom(room.id, patch)); if (msg) toast(msg); }
    catch (e) { replace(room); toast(e.message, "error"); }
  };

  const remove = async (room) => {
    if (!confirmAction(`Delete "${room.title}"? Its photos will be deleted too. This can't be undone.`)) return;
    try { await deleteRoom(room); setRooms((l) => l.filter((r) => r.id !== room.id)); toast("Room deleted"); }
    catch (e) { toast(e.message, "error"); }
  };

  if (editing) {
    return (
      <RoomEditor
        room={editing}
        properties={properties}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => { replace(saved); setEditing(null); toast("Room saved"); }}
      />
    );
  }

  const stats = {
    live: (rooms || []).filter((r) => r.is_published).length,
    beds: (rooms || []).filter((r) => r.is_published).reduce((s, r) => s + r.available_beds, 0),
    drafts: (rooms || []).filter((r) => !r.is_published).length,
  };

  return (
    <section aria-labelledby="rooms-h">
      <div className="a-head">
        <div>
          <h1 id="rooms-h">Rooms</h1>
          {rooms && <p className="muted">{stats.live} live · {stats.beds} beds open · {stats.drafts} drafts</p>}
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({})} disabled={!properties.length}>
          <Icon name="plus" /> Add room
        </button>
      </div>

      {rooms && !properties.length && (
        <div className="a-card notice">
          <p>Add a property (building/location) first; every room belongs to one.</p>
          <button className="btn btn-primary btn-sm" onClick={goToProperties}>Add a property</button>
        </div>
      )}

      {rooms && rooms.length > 0 && (
        <div className="a-toolbar">
          <label className="a-search">
            <Icon name="search" />
            <input type="search" placeholder="Search rooms" aria-label="Search rooms" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {properties.length > 1 && (
            <select aria-label="Filter by property" value={propFilter} onChange={(e) => setPropFilter(e.target.value)}>
              <option value="">All properties</option>
              {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
        </div>
      )}

      {rooms === null ? <p className="muted">Loading rooms…</p> : (
        <ul className="a-list">
          {shown.map((r) => (
            <li key={r.id} className={`a-room ${r.is_published ? "" : "is-draft"}`}>
              <Photo src={photoUrl(r.photos?.[0])} alt="" label="No photo" className="a-thumb" />
              <div className="a-room-info">
                <p className="a-room-title">
                  {r.title}
                  {!r.is_published && <span className="pill">Draft</span>}
                </p>
                <p className="muted small">{r.property?.name} · {SHARING_LABEL(r.sharing)} · {GENDER_LABEL[r.gender]} · {rupees(r.rent, "No rent set")}</p>
              </div>

              <div className="a-beds" role="group" aria-label={`Beds available for ${r.title}`}>
                <button type="button" className="icon-btn" aria-label="One fewer bed available"
                  disabled={r.available_beds <= 0} onClick={() => quick(r, { available_beds: r.available_beds - 1 })}>
                  <Icon name="minus" />
                </button>
                <span><strong>{r.available_beds}</strong>/{r.total_beds}<span className="small muted"> beds free</span></span>
                <button type="button" className="icon-btn" aria-label="One more bed available"
                  disabled={r.available_beds >= r.total_beds} onClick={() => quick(r, { available_beds: r.available_beds + 1 })}>
                  <Icon name="plus" />
                </button>
              </div>

              <Switch checked={r.is_published} label="Live"
                onChange={(v) => quick(r, { is_published: v }, v ? "Room is live on the site" : "Room hidden from the site")} />

              <div className="a-actions">
                {r.is_published && (
                  <Link className="icon-btn" to={`/room/${r.id}`} target="_blank" aria-label={`View ${r.title} on site`}><Icon name="eye" /></Link>
                )}
                <button type="button" className="icon-btn" aria-label={`Edit ${r.title}`} onClick={() => setEditing(r)}><Icon name="edit" /></button>
                <button type="button" className="icon-btn danger" aria-label={`Delete ${r.title}`} onClick={() => remove(r)}><Icon name="trash" /></button>
              </div>
            </li>
          ))}
          {rooms.length > 0 && !shown.length && <li className="muted">No rooms match.</li>}
          {rooms.length === 0 && properties.length > 0 && <li className="muted">No rooms yet. Click <strong>Add room</strong>.</li>}
        </ul>
      )}
    </section>
  );
}
