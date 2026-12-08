// Stroke icons (24px grid). Decorative by default — label the button, not the svg.
const Icon = ({ children, className = "w-5 h-5", strokeWidth = 1.75 }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const TrashIcon = (p) => <Icon {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Icon>;
export const HeartIcon = (p) => <Icon {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></Icon>;
export const BookmarkIcon = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4V4Z" /></Icon>;
export const EditIcon = (p) => <Icon {...p}><path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" /></Icon>;
export const MinusIcon = (p) => <Icon {...p}><path d="M5 12h14" /></Icon>;
export const PlusIcon = (p) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const CloseIcon = (p) => <Icon {...p}><path d="M6 6l12 12M18 6 6 18" /></Icon>;
export const CheckIcon = (p) => <Icon {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>;
export const TruckIcon = (p) => <Icon {...p}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></Icon>;
export const ShieldIcon = (p) => <Icon {...p}><path d="M12 3 5 6v6c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></Icon>;
export const ReturnIcon = (p) => <Icon {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></Icon>;
export const BadgeIcon = (p) => <Icon {...p}><path d="M12 3l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2L12 3Z" /><path d="m9 12 2 2 4-4" /></Icon>;
export const TagIcon = (p) => <Icon {...p}><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.3" /></Icon>;
export const GiftIcon = (p) => <Icon {...p}><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S10.5 3 8 3.5 7 7 12 7Zm0 0s1.5-4 4-3.5S17 7 12 7Z" /></Icon>;
export const PinIcon = (p) => <Icon {...p}><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="9" r="2.5" /></Icon>;
export const BagIcon = (p) => <Icon {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Icon>;
export const ChevronRightIcon = (p) => <Icon {...p}><path d="m9 6 6 6-6 6" /></Icon>;
export const ChevronLeftIcon = (p) => <Icon {...p}><path d="m15 6-6 6 6 6" /></Icon>;
export const ArrowLeftIcon = (p) => <Icon {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></Icon>;
export const AlertIcon = (p) => <Icon {...p}><path d="M12 4 2.5 20h19L12 4Z" /><path d="M12 10v4M12 17h.01" /></Icon>;
export const InfoIcon = (p) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Icon>;
export const LockIcon = (p) => <Icon {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>;
export const RefreshIcon = (p) => <Icon {...p}><path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3" /><path d="M5 3v5h5M19 21v-5h-5" /></Icon>;

export const Spinner = ({ className = "w-4 h-4" }) => (
  <span className={`${className} inline-block rounded-full border-2 border-current border-r-transparent animate-spin`} aria-hidden="true" />
);

/* ─── Payment marks (simple, brand-neutral) ──────────────────────────── */
const Mark = ({ children, label }) => (
  <span className="inline-flex items-center h-7 px-2.5 rounded-lg bg-ink/5 border border-ink/12 text-[11px] font-semibold tracking-wide text-ink/75" title={label}>
    {children}
  </span>
);
export const PaymentMarks = () => (
  <ul className="flex flex-wrap gap-2" aria-label="Accepted payment methods">
    <li><Mark label="UPI">UPI</Mark></li>
    <li><Mark label="Credit and debit cards"><Icon className="w-3.5 h-3.5 mr-1"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18" /></Icon>Cards</Mark></li>
    <li><Mark label="Net banking">Net Banking</Mark></li>
    <li><Mark label="Cash on delivery">COD</Mark></li>
  </ul>
);
