import { useEffect, useMemo, useState } from "react";
import Icon from "../../components/Icon.jsx";
import { deleteEnquiry, listEnquiries, setEnquiryStatus } from "../../lib/api.js";
import { formatDate, formatDateTime } from "../../lib/utils.js";
import { confirmAction, useToast } from "./ui.jsx";

const STATUSES = [["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]];

/** Enquiries from the website, newest first. The team is also emailed for each one. */
export default function EnquiriesTab({ onChange }) {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("new");
  const toast = useToast();

  useEffect(() => {
    listEnquiries().then(setList).catch((e) => { toast(e.message, "error"); setList([]); });
  }, [toast]);

  useEffect(() => {
    if (list) onChange(list.filter((e) => e.status === "new").length);
  }, [list, onChange]);

  const counts = useMemo(() => Object.fromEntries(STATUSES.map(([s]) => [s, (list || []).filter((e) => e.status === s).length])), [list]);
  const shown = (list || []).filter((e) => !filter || e.status === filter);

  const setStatus = async (e, status) => {
    setList((l) => l.map((x) => (x.id === e.id ? { ...x, status } : x)));
    try { await setEnquiryStatus(e.id, status); }
    catch (err) { setList((l) => l.map((x) => (x.id === e.id ? e : x))); toast(err.message, "error"); }
  };

  const remove = async (e) => {
    if (!confirmAction(`Delete the enquiry from ${e.name}?`)) return;
    try { await deleteEnquiry(e.id); setList((l) => l.filter((x) => x.id !== e.id)); }
    catch (err) { toast(err.message, "error"); }
  };

  const exportCsv = () => {
    const cols = ["created_at", "status", "name", "phone", "email", "gender", "occupation", "room_label", "sharing", "move_in", "message"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...shown.map((e) => cols.map((c) => esc(e[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = `enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section aria-labelledby="enq-h">
      <div className="a-head">
        <div>
          <h1 id="enq-h">Enquiries</h1>
          <p className="muted">Each new enquiry is also emailed to the team.</p>
        </div>
        <button className="btn btn-ghost" onClick={exportCsv} disabled={!shown.length}><Icon name="upload" /> Export CSV</button>
      </div>

      <div className="seg a-filter" role="group" aria-label="Filter by status">
        {STATUSES.map(([s, label]) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>{label} ({counts[s]})</button>
        ))}
        <button type="button" aria-pressed={filter === ""} onClick={() => setFilter("")}>All ({list?.length ?? 0})</button>
      </div>

      {list === null ? <p className="muted">Loading…</p> : (
        <ul className="enq-list">
          {shown.map((e) => (
            <li key={e.id} className={`enq status-${e.status}`}>
              <div className="enq-top">
                <p className="enq-name">{e.name}</p>
                <span className="muted small">{formatDateTime(e.created_at)}</span>
              </div>
              <p className="enq-room"><Icon name="bed" /> {e.room_label || <em>General enquiry{e.sharing ? `: ${e.sharing}` : ""}</em>}</p>
              <dl className="enq-facts">
                <div><dt>Gender</dt><dd>{e.gender || "-"}</dd></div>
                <div><dt>Occupation</dt><dd>{e.occupation || "-"}</dd></div>
                <div><dt>Move-in</dt><dd>{e.move_in ? formatDate(e.move_in) : "-"}</dd></div>
              </dl>
              {e.message && <p className="enq-msg prewrap">{e.message}</p>}
              <div className="enq-actions">
                <a className="btn btn-primary btn-sm" href={`tel:${e.phone}`}><Icon name="phone" /> {e.phone}</a>
                {e.email && <a className="btn btn-ghost btn-sm" href={`mailto:${e.email}`}><Icon name="mail" /> Email</a>}
                <select aria-label={`Status for ${e.name}`} value={e.status} onChange={(ev) => setStatus(e, ev.target.value)}>
                  {STATUSES.map(([s, label]) => <option key={s} value={s}>{label}</option>)}
                </select>
                <button type="button" className="icon-btn danger" aria-label={`Delete enquiry from ${e.name}`} onClick={() => remove(e)}><Icon name="trash" /></button>
              </div>
            </li>
          ))}
          {!shown.length && <li className="muted">No enquiries here.</li>}
        </ul>
      )}
    </section>
  );
}
