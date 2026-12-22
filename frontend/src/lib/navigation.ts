import {
  Home,
  Compass,
  Wallet,
  Ticket,
  CircleHelp,
  LayoutDashboard,
  ClipboardList,
  ShoppingBag,
  Sparkles,
  Store,
  BarChart3,
  type LucideIcon,
} from 'lucide-react'
import type { UserRole } from '../types'

export interface CampusOption {
  id: string
  name: string
  shortName: string
  city: string
  outletsLabel: string
}

export const CAMPUSES: CampusOption[] = [
  {
    id: 'iitb',
    name: 'IIT Bombay – Powai',
    shortName: 'IIT Bombay',
    city: 'Mumbai',
    outletsLabel: '6 active kitchens',
  },
  {
    id: 'iisc',
    name: 'IISc Campus – Malleshwaram',
    shortName: 'IISc Bengaluru',
    city: 'Bengaluru',
    outletsLabel: '5 active kitchens',
  },
  {
    id: 'bits',
    name: 'BITS Pilani – Vidya Vihar',
    shortName: 'BITS Pilani',
    city: 'Rajasthan',
    outletsLabel: '4 active kitchens',
  },
  {
    id: 'nitk',
    name: 'NITK Surathkal',
    shortName: 'NIT Surathkal',
    city: 'Mangaluru',
    outletsLabel: '4 active kitchens',
  },
]

export interface NavItem {
  id: string
  label: string
  shortLabel?: string
  icon: LucideIcon
  description: string
}

export const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  STUDENT: [
    {
      id: 'home',
      label: 'Dashboard',
      shortLabel: 'Home',
      icon: Home,
      description: 'Unified overview of LastCall Marketplace & Food Runway',
    },
    {
      id: 'discover',
      label: 'LastCall Marketplace',
      shortLabel: 'LastCall',
      icon: Compass,
      description: 'Discover affordable surplus meals near your campus',
    },
    {
      id: 'runway',
      label: 'Food Runway',
      shortLabel: 'Runway',
      icon: Wallet,
      description: 'Plan meals, manage your monthly food budget & stay on track',
    },
    {
      id: 'reservations',
      label: 'My Reservations',
      shortLabel: 'Pickups',
      icon: Ticket,
      description: 'Active pickup passes and reservation history',
    },
    {
      id: 'how-it-works',
      label: 'How It Works',
      shortLabel: 'Guide',
      icon: CircleHelp,
      description: 'How surplus rescue and budget planning work together',
    },
  ],
  PARTNER: [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      description: 'Live metrics, pickups, and revenue snapshot',
    },
    {
      id: 'listings',
      label: 'Manage Listings',
      shortLabel: 'Listings',
      icon: ClipboardList,
      description: 'Publish, edit, pause, and adjust surplus stock',
    },
    {
      id: 'reservations',
      label: 'Reservations',
      icon: ShoppingBag,
      description: 'Verify student QR passes at the counter',
    },
    {
      id: 'intelligence',
      label: 'LastCall Intelligence',
      shortLabel: 'Insights',
      icon: Sparkles,
      description: 'Rule-based surplus and pricing assistant',
    },
  ],
  ADMIN: [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      description: 'Campus-wide commercial and sustainability metrics',
    },
    {
      id: 'restaurants',
      label: 'Restaurants',
      icon: Store,
      description: 'Manage restaurant partners and availability',
    },
    {
      id: 'listings',
      label: 'Listings',
      icon: ClipboardList,
      description: 'Inspect active, paused, and surplus-classified listings',
    },
    {
      id: 'reservations',
      label: 'Reservations',
      icon: ShoppingBag,
      description: 'Audit campus-wide student reservations',
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'Impact trends, category mix, and database controls',
    },
  ],
}

export const ROLE_META: Record<
  UserRole,
  { label: string; badge: string; defaultRoute: string; subtitle: string }
> = {
  STUDENT: {
    label: 'Student',
    badge: 'Campus Edition',
    defaultRoute: 'home',
    subtitle: 'Good food. Better prices. Less waste.',
  },
  PARTNER: {
    label: 'Restaurant Partner',
    badge: 'Kitchen Ops',
    defaultRoute: 'overview',
    subtitle: 'Recover unsold inventory',
  },
  ADMIN: {
    label: 'Admin',
    badge: 'Ops & Impact',
    defaultRoute: 'overview',
    subtitle: 'Campus sustainability hub',
  },
}
