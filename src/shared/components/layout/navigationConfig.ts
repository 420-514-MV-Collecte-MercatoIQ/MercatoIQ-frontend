import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Globe2,
  LayoutDashboard,
  Mail,
  Radar,
  Trophy,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export interface AppNavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
}

export interface AppNavSection {
  id: string;
  labelKey: string;
  defaultTo: string;
  items: AppNavItem[];
}

export const APP_NAV_SECTIONS: AppNavSection[] = [
  {
    id: 'overview',
    labelKey: 'nav.overview',
    defaultTo: '/dashboard',
    items: [{ to: '/dashboard', labelKey: 'nav.overview', icon: LayoutDashboard }],
  },
  {
    id: 'europe-map',
    labelKey: 'nav.europeMap',
    defaultTo: '/europe-map',
    items: [{ to: '/europe-map', labelKey: 'nav.europeMap', icon: Globe2 }],
  },
  {
    id: 'analytics',
    labelKey: 'nav.analyticsGroup',
    defaultTo: '/club-roi',
    items: [
      { to: '/club-roi', labelKey: 'nav.clubRoi', icon: BarChart3 },
      { to: '/scouting', labelKey: 'nav.scouting', icon: Radar },
      { to: '/ucl-vs-domestic', labelKey: 'nav.ucl', icon: Trophy },
      { to: '/super-subs', labelKey: 'nav.superSubs', icon: Zap },
    ],
  },
  {
    id: 'silver-data',
    labelKey: 'nav.silverDataGroup',
    defaultTo: '/players',
    items: [
      { to: '/players', labelKey: 'nav.players', icon: Users },
      { to: '/transfers', labelKey: 'nav.transfers', icon: ArrowLeftRight },
    ],
  },
  {
    id: 'system',
    labelKey: 'nav.system',
    defaultTo: '/system',
    items: [
      { to: '/system', labelKey: 'nav.system', icon: Activity },
      { to: '/contact', labelKey: 'nav.contact', icon: Mail },
    ],
  },
];

export const APP_NAV_ITEMS: AppNavItem[] = APP_NAV_SECTIONS.flatMap((section) => section.items);

export function getActiveNavSection(pathname: string): AppNavSection | undefined {
  return APP_NAV_SECTIONS.find((section) =>
    section.items.some(
      (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
    ),
  );
}
