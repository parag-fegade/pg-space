/* Admin panel at /admin: login, then manage rooms, properties and enquiries.
   Loaded as a separate chunk, so visitors never download it. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon.jsx";
import { SITE } from "../../config.js";
import { MODE, getSession, isAdmin, listEnquiries, onAuthChange, signIn, signOut } from "../../lib/api.js";
import { ToastProvider } from "./ui.jsx";
import RoomsTab from "./RoomsTab.jsx";
import PropertiesTab from "./PropertiesTab.jsx";
import EnquiriesTab from "./EnquiriesTab.jsx";

export default function AdminApp() {
  const [session, setSession] = useState(undefined); // undefined = checking
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    document.title = `Admin | ${SITE.brand}`;
    getSession().then(setSession);
    return onAuthChange(setSession);
  }, []);

  useEffect(() => {
    setAdmin(null);
    if (session) isAdmin().then(setAdmin).catch(() => setAdmin(false));
  }, [session]);

  let body;
  if (MODE === "unconfigured") body = <SetupNeeded />;
  else if (session === undefined || (session && admin === null)) body = <p className="a-center muted">Loading…</p>;
  else if (!session) body = <Login />;
  else if (!admin) body = <NotAdmin email={session.user?.email} />;
  else body = <Dashboard email={session.user?.email} />;

  return (
    <ToastProvider>
      <div className="admin">
        {MODE === "demo" && <div className="mode-banner">Demo mode: changes are saved only in this browser.</div>}
        {body}
      </div>
    </ToastProvider>
  );
}

function SetupNeeded() {
  return (
    <div className="a-card a-narrow">
      <h1>Connect the database</h1>
      <p>The admin panel needs Supabase. Follow <strong>README.md › 1. Set up Supabase</strong>, add your keys to <code>.env</code>, then rebuild.</p>
      <Link to="/">Back to site</Link>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await signIn(email.trim(), password); }
    catch (err) { setError(err.message === "Invalid login credentials" ? "Wrong email or password." : err.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="a-card a-narrow" onSubmit={submit}>
      <span className="brand-mark big"><Icon name="home" /></span>
      <h1>{SITE.brand} team login</h1>
      <label className="a-field">
        <span className="a-label">Email</span>
        <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="a-field">
        <span className="a-label">Password</span>
        <input type="password" autoComplete="current-password" required={MODE !== "demo"} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {MODE === "demo" && <p className="a-hint">Demo: any email works.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <Link to="/" className="a-back">Back to site</Link>
    </form>
  );
}

function NotAdmin({ email }) {
  return (
    <div className="a-card a-narrow">
      <h1>No admin access</h1>
      <p>You're signed in as <strong>{email}</strong>, but this account isn't an admin yet. Ask the site owner to add it (README › Add a team member).</p>
      <button className="btn btn-ghost" onClick={signOut}>Sign out</button>
    </div>
  );
}

const TABS = [
  ["rooms", "Rooms", "bed"],
  ["properties", "Properties", "building"],
  ["enquiries", "Enquiries", "inbox"],
];

function Dashboard({ email }) {
  const [tab, setTab] = useState(() => sessionStorage.getItem("admin-tab") || "rooms");
  const [newCount, setNewCount] = useState(0);

  useEffect(() => { sessionStorage.setItem("admin-tab", tab); }, [tab]);
  useEffect(() => {
    listEnquiries().then((list) => setNewCount(list.filter((e) => e.status === "new").length)).catch(() => {});
  }, [tab]);

  return (
    <>
      <header className="a-top">
        <div className="a-top-inner">
          <Link to="/" className="brand"><span className="brand-mark"><Icon name="home" width="20" height="20" /></span><span className="brand-name">{SITE.brand}</span></Link>
          <span className="a-user muted">{email}</span>
          <button className="btn btn-ghost btn-sm" onClick={signOut}><Icon name="logout" /> <span className="hide-sm">Sign out</span></button>
        </div>
        <nav className="a-tabs" aria-label="Admin sections">
          {TABS.map(([id, label, icon]) => (
            <button key={id} type="button" className="a-tab" aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
              <Icon name={icon} /> {label}
              {id === "enquiries" && newCount > 0 && <span className="count-badge" aria-label={`${newCount} new`}>{newCount}</span>}
            </button>
          ))}
        </nav>
      </header>
      <div className="a-body">
        {tab === "rooms" && <RoomsTab goToProperties={() => setTab("properties")} />}
        {tab === "properties" && <PropertiesTab />}
        {tab === "enquiries" && <EnquiriesTab onChange={setNewCount} />}
      </div>
    </>
  );
}
