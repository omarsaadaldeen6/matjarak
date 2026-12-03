import type { ReactNode, SVGProps } from "react";

const paths: Record<string, ReactNode> = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.6" /><rect x="14" y="3" width="7" height="7" rx="1.6" /><rect x="3" y="14" width="7" height="7" rx="1.6" /><rect x="14" y="14" width="7" height="7" rx="1.6" /></>,
  package: <><path d="M21 8.2 12 3 3 8.2v7.6L12 21l9-5.2V8.2Z" /><path d="m3.4 8.3 8.6 5 8.6-5" /><path d="M12 13.3V21" /><path d="m7.5 5.6 9 5.1" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3.5 12.5 8.5 4.7 8.5-4.7" /><path d="m3.5 16.7 8.5 4.7 8.5-4.7" /></>,
  bag: <><path d="M6 8h12l1.2 12.2a1.6 1.6 0 0 1-1.6 1.8H6.4a1.6 1.6 0 0 1-1.6-1.8L6 8Z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></>,
  users: <><circle cx="9" cy="8" r="3.4" /><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0" /><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1" /><path d="M17.5 14.4a5.8 5.8 0 0 1 3.7 5.6" /></>,
  user: <><circle cx="12" cy="8" r="3.6" /><path d="M4.8 20.5a7.2 7.2 0 0 1 14.4 0" /></>,
  receipt: <><path d="M6 3h12v18l-2.4-1.6L13.2 21l-2.4-1.6L8.4 21 6 19.4V3Z" /><path d="M9 7.5h6" /><path d="M9 11.5h6" /><path d="M9 15.5h3.5" /></>,
  wallet: <><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 17.5v-10Z" /><path d="M4 8h16" /><circle cx="16.5" cy="13.5" r="1.2" /></>,
  chart: <><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8 16v-5" /><path d="M12 16V7" /><path d="M16 16v-3" /><path d="M20 16V9" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.7 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.7h.01A1.7 1.7 0 0 0 10.03 3.14V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z" /></>,
  bell: <><path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 14.5 18 8.5Z" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronLeft: <path d="m14 6-6 6 6 6" />,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.7 2.7 5.3-6" /></>,
  circle: <circle cx="12" cy="12" r="8.5" />,
  shield: <><path d="M12 3 5 6v5.5c0 4.6 3 8 7 9.5 4-1.5 7-4.9 7-9.5V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 9.8" /></>,
  sparkles: <><path d="m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /><path d="m5 15 .7 1.6L7.3 17.3l-1.6.7L5 19.6l-.7-1.6-1.6-.7 1.6-.7L5 15Z" /></>,
  arrowLeft: <><path d="M20 12H4" /><path d="m10 6-6 6 6 6" /></>,
  arrowRight: <><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></>,
  arrowUpLeft: <><path d="M17 17 7 7" /><path d="M7 15V7h8" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.4" /><path d="m3.8 6.5 8.2 6 8.2-6" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2.2" /><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" /><path d="M12 14.5v2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>,
  copy: <><rect x="9" y="9" width="12" height="12" rx="2.2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>,
  store: <><path d="M4 10v9.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V10" /><path d="M3 6.5 4.5 3h15L21 6.5c0 1.8-1.4 3.2-3.2 3.2a3.2 3.2 0 0 1-2.8-1.6 3.2 3.2 0 0 1-2.9 1.6 3.2 3.2 0 0 1-2.9-1.6 3.2 3.2 0 0 1-2.8 1.6C4.4 9.7 3 8.3 3 6.5Z" /><path d="M9 21v-5h6v5" /></>,
  alert: <><path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 16.5v.1" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5.2l3.4 2" /></>,
  menu: <><path d="M4 6.5h16" /><path d="M4 12h16" /><path d="M4 17.5h16" /></>,
  close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" /></>,
  key: <><circle cx="8" cy="16" r="4" /><path d="m11 13 8-8" /><path d="m17 3 4 4" /><path d="m15 5 4 4" /></>,
  send: <><path d="m21 3-7 18-4-7-7-4 18-7Z" /><path d="m10 14 4.5-4.5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" /></>,
  building: <><rect x="4" y="3" width="12" height="18" rx="1.6" /><path d="M16 9h3.2a1 1 0 0 1 1 1v11" /><path d="M8 7h4" /><path d="M8 11h4" /><path d="M8 15h4" /><path d="M2.5 21h19" /></>,
  creditCard: <><rect x="2.5" y="5" width="19" height="14" rx="2.4" /><path d="M2.5 10h19" /><path d="M6.5 15h4" /></>,
  zap: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8v.1" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6 7l1 13.5h10L18 7" /><path d="M10 11v5.5" /><path d="M14 11v5.5" /></>,
  edit: <><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>,
  crown: <><path d="M4 8l3.5 3L12 5l4.5 6L20 8l-1.5 10h-13L4 8Z" /><path d="M5.5 18h13" /></>,
  truck: <><path d="M3 6h11v10H3z" /><path d="M14 9h4l3 3v4h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17.5" cy="18" r="1.8" /></>,
  filter: <path d="M3 5h18l-7 8.5V20l-4-2v-4.5L3 5Z" />,
  shoppingCart: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2.5 3h2l2.6 12.2h11.2L21 7H6" /></>,
  refresh: <><path d="M20 11A8 8 0 0 0 5.6 6.6L3 9" /><path d="M3 4v5h5" /><path d="M4 13a8 8 0 0 0 14.4 4.4L21 15" /><path d="M21 20v-5h-5" /></>,
  shieldCheck: <><path d="M12 3 5 6v5.5c0 4.6 3 8 7 9.5 4-1.5 7-4.9 7-9.5V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 9.8" /></>,
  dot: <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />,
};

export type IconName = keyof typeof paths;

export function Icon({
  name,
  size = 20,
  strokeWidth = 1.7,
  className = "",
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
