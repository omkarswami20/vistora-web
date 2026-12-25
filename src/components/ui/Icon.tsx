const PATHS = {
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z',
  heart: 'M12 20s-7-4.4-9-8.6C1.4 7.9 3.6 4.5 7 4.5c2 0 3.7 1.1 5 3 1.3-1.9 3-3 5-3 3.4 0 5.6 3.4 4 6.9C19 15.6 12 20 12 20z',
  pin: 'M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
  users: 'M16 19v-1.500a4 4 0 00-4-4H7a4 4 0 00-4 4V19M9.500 10a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM21 19v-1.500a4 4 0 00-3-3.900M16 3.100a3.500 3.500 0 010 6.800',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  share: 'M12 15V4m0 0L8 8m4-4l4 4M5 13v5a2 2 0 002 2h10a2 2 0 002-2v-5',
  upload: 'M12 16V5m0 0L7.500 9.500M12 5l4.500 4.500M4 19h16',
  sparkle: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3zM19 16l.800 2.200L22 19l-2.200.800L19 22l-.800-2.200L16 19l2.200-.800L19 16z',
  filter: 'M4 6h16M7 12h10M10 18h4',
  arrow: 'M19 12H5m0 0l6-6m-6 6l6 6',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'size-4', filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
