/* Simple line icons (24×24, 1.6px stroke). Usage: <Icon name="wifi" /> */

const LINE = {
  bed: <><path d="M3 18V6" /><path d="M3 14h18v4" /><path d="M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /><path d="M3 18v1M21 18v1" /></>,
  dressing: <><ellipse cx="12" cy="7" rx="4" ry="4.5" /><path d="M12 11.5V14" /><rect x="4" y="14" width="16" height="4" rx="1" /><path d="M6 18v3M18 18v3M12 15.5v1" /></>,
  cupboard: <><rect x="5" y="3" width="14" height="17" rx="1.5" /><path d="M12 3v17M10 10.5v2M14 10.5v2M7 20v1.5M17 20v1.5" /></>,
  ac: <><rect x="2.5" y="4" width="19" height="8" rx="2" /><path d="M6 9.5h12" /><path d="M8 15.5c0 1.5-1 2-1 3.5M12 15.5v4M16 15.5c0 1.5 1 2 1 3.5" /></>,
  mattress: <><rect x="2.5" y="8" width="19" height="8" rx="2.5" /><path d="M7 8v8M12 8v8M17 8v8" /><path d="M5 16v2M19 16v2" /></>,
  pillow: <><path d="M4 7c3-1.5 13-1.5 16 0 1 3 1 7 0 10-3 1.5-13 1.5-16 0-1-3-1-7 0-10z" /><path d="M8 10.5c2.5-.8 5.5-.8 8 0" /></>,
  purifier: <><rect x="6" y="2.5" width="12" height="13" rx="2" /><path d="M9 6.5h6" /><path d="M12 15.5v2h2.5" /><path d="M12 19.5c0 .9-.6 1.5-1.2 1.5s-1.3-.6-1.3-1.5c0-.8 1.3-2.5 1.3-2.5" /></>,
  geyser: <><rect x="6" y="2.5" width="12" height="15" rx="6" /><circle cx="12" cy="9" r="2" /><path d="M12 7v.5" /><path d="M10 17.5v3M14 17.5v3" /></>,
  wifi: <><path d="M2.5 9a14 14 0 0 1 19 0" /><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0" /><path d="M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19.2" r=".9" fill="currentColor" /></>,
  washer: <><rect x="4" y="2.5" width="16" height="19" rx="2" /><path d="M4 7h16" /><circle cx="12" cy="14" r="4.5" /><path d="M9.5 14.5c1.5-1 3.5 1 5 0" /><path d="M7 4.8h.01M10 4.8h.01" /></>,
  kitchen: <><path d="M7 14.5A4 4 0 0 1 6 6.6 4.5 4.5 0 0 1 12 4a4.5 4.5 0 0 1 6 2.6 4 4 0 0 1-1 7.9" /><path d="M7 14.5V20h10v-5.5" /><path d="M7 17h10" /></>,
  stove: <><rect x="2.5" y="13" width="19" height="6" rx="1.5" /><path d="M7 16h.01M17 16h.01" /><path d="M12 11c-2 0-3-1.3-3-3 0-2 3-4.5 3-4.5s3 2.5 3 4.5c0 1.7-1 3-3 3z" /><path d="M5 19v1.5M19 19v1.5" /></>,
  gym: <><path d="M8 12h8" /><rect x="5" y="7" width="3" height="10" rx="1" /><rect x="16" y="7" width="3" height="10" rx="1" /><path d="M5 10H3v4h2M19 10h2v4h-2" /></>,
  pool: <><path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 0-4 0" /><path d="M8 8h8M8 11.5h8" /><path d="M2.5 17c1.6 0 1.6 1 3.2 1s1.6-1 3.2-1 1.6 1 3.1 1 1.6-1 3.2-1 1.6 1 3.2 1 1.6-1 3.1-1" /><path d="M2.5 20.5c1.6 0 1.6 1 3.2 1s1.6-1 3.2-1 1.6 1 3.1 1 1.6-1 3.2-1 1.6 1 3.2 1 1.6-1 3.1-1" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14.5a5 5 0 0 1 4.5 5" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 9" /></>,
  snow: <><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6" /><path d="M9.5 4l2.5 2 2.5-2M9.5 20l2.5-2 2.5 2" /></>,
  cot: <><path d="M3 9v10M21 12v7M3 15h18M3 12h18" /><path d="M5 12V9.5a1.5 1.5 0 0 1 1.5-1.5H10a1.5 1.5 0 0 1 1.5 1.5V12" /></>,
  form: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  expand: <><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5l8.5 6 8.5-6" /></>,
  phone: <><path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.5 1.5A16.5 16.5 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4z" /></>,
  building: <><rect x="4" y="3" width="11" height="18" rx="1" /><path d="M15 9h4a1 1 0 0 1 1 1v11H15" /><path d="M7.5 7h4M7.5 11h4M7.5 15h4M9.5 21v-2.5" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  sliders: <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3" /></>,
  edit: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  eye: <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></>,
  inbox: <><path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></>,
  bedfull: <><path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /></>,
};

const BOLD = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevron: <path d="M6 9l6 6 6-6" />,
  "arrow-left": <path d="M15 5l-7 7 7 7" />,
  "arrow-right": <path d="M9 5l7 7-7 7" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  "arrow-up": <path d="M5 15l7-7 7 7" />,
};

/* WhatsApp-style chat bubble (filled) */
const WHATSAPP = (
  <>
    <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z" />
    <path fill="currentColor" d="M8.2 7.4c.2-.4.4-.4.7-.4h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.2.3 0 .6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3 0 .2 0 .8-.2 1.4-.3.7-1.5 1.3-2 1.3-.5.1-1.1.2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4z" />
  </>
);

export default function Icon({ name, className = "icon", ...rest }) {
  let children, stroke;
  if (name === "whatsapp") children = WHATSAPP;
  else if (BOLD[name]) { children = BOLD[name]; stroke = 2; }
  else { children = LINE[name]; stroke = 1.6; }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={stroke ? "currentColor" : undefined}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {children}
    </svg>
  );
}
