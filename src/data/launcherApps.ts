export type PreviewScreen = 'home' | 'lock' | 'folder' | 'drawer' | 'settings';

export type BadgeMode = 'count' | 'dot' | 'hidden';

export interface LauncherAppItem {
  id: string;
  name: string;
  category: 'personal' | 'work';
  glyph:
    | 'genshin'
    | 'messages'
    | 'camera'
    | 'gallery'
    | 'browser'
    | 'music'
    | 'discord'
    | 'youtube'
    | 'clock'
    | 'notes'
    | 'mail'
    | 'settings'
    | 'phone'
    | 'maps'
    | 'calendar'
    | 'files'
    | 'weather'
    | 'terminal';
  accentColor: string;
  secondaryColor: string;
  badgeCount?: number;
  shortcuts: string[];
}

export const HOME_WALLPAPER_URL = '/src/assets/images/danica_home_wallpaper_1796984231607.jpg';
export const LOCK_WALLPAPER_URL = '/src/assets/images/danica_lock_wallpaper_1796984233740.jpg';

export const HOME_APPS: LauncherAppItem[] = [
  {
    id: 'genshin',
    name: 'Genshin',
    category: 'personal',
    glyph: 'genshin',
    accentColor: '#76C7C0',
    secondaryColor: '#B892FF',
    shortcuts: ['Daily Commissions', 'Resin Tracker', 'App Info'],
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'personal',
    glyph: 'discord',
    accentColor: '#9A7DFF',
    secondaryColor: '#7B42F6',
    badgeCount: 12,
    shortcuts: ['Direct Messages', 'Set Status', 'Mute Alerts'],
  },
  {
    id: 'music',
    name: 'Spotify',
    category: 'personal',
    glyph: 'music',
    accentColor: '#56D4A7',
    secondaryColor: '#45A29E',
    shortcuts: ['Snezhnaya OST', 'Liked Songs', 'Search Track'],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'personal',
    glyph: 'youtube',
    accentColor: '#EA5868',
    secondaryColor: '#C83E4D',
    shortcuts: ['Subscriptions', 'Watch Later', 'Search'],
  },
  {
    id: 'gallery',
    name: 'Gallery',
    category: 'personal',
    glyph: 'gallery',
    accentColor: '#76C7C0',
    secondaryColor: '#45A29E',
    shortcuts: ['Screenshots', 'Wallpapers', 'Favorites'],
  },
  {
    id: 'notes',
    name: 'Notes',
    category: 'work',
    glyph: 'notes',
    accentColor: '#F2C97D',
    secondaryColor: '#D49E48',
    shortcuts: ['New Note', 'Checklist', 'Pinned Notes'],
  },
  {
    id: 'mail',
    name: 'Mail',
    category: 'work',
    glyph: 'mail',
    accentColor: '#6EA8FF',
    secondaryColor: '#45A29E',
    badgeCount: 3,
    shortcuts: ['Compose', 'Unread Inbox', 'Search Mail'],
  },
  {
    id: 'settings',
    name: 'Lawnchair',
    category: 'personal',
    glyph: 'settings',
    accentColor: '#76C7C0',
    secondaryColor: '#7B42F6',
    shortcuts: ['Theme Settings', 'Icon Shape', 'Home Layout'],
  },
];

export const FOLDER_APPS: LauncherAppItem[] = [
  {
    id: 'calendar',
    name: 'Calendar',
    category: 'work',
    glyph: 'calendar',
    accentColor: '#76C7C0',
    secondaryColor: '#45A29E',
    shortcuts: ['New Event', 'Agenda'],
  },
  {
    id: 'clock',
    name: 'Clock',
    category: 'personal',
    glyph: 'clock',
    accentColor: '#B892FF',
    secondaryColor: '#7B42F6',
    shortcuts: ['Set Alarm', 'Timer'],
  },
  {
    id: 'weather',
    name: 'Weather',
    category: 'personal',
    glyph: 'weather',
    accentColor: '#8AD9E6',
    secondaryColor: '#45A29E',
    shortcuts: ['Forecast', 'Radar'],
  },
  {
    id: 'files',
    name: 'Files',
    category: 'work',
    glyph: 'files',
    accentColor: '#6EA8FF',
    secondaryColor: '#45A29E',
    badgeCount: 1,
    shortcuts: ['Downloads', 'APKs'],
  },
  {
    id: 'maps',
    name: 'Maps',
    category: 'personal',
    glyph: 'maps',
    accentColor: '#56D4A7',
    secondaryColor: '#45A29E',
    shortcuts: ['Navigate Home', 'Saved'],
  },
  {
    id: 'terminal',
    name: 'Termux',
    category: 'work',
    glyph: 'terminal',
    accentColor: '#B892FF',
    secondaryColor: '#76C7C0',
    shortcuts: ['New Session', 'Build Logs'],
  },
];

export const HOME_PAGE_2_APPS: LauncherAppItem[] = [
  FOLDER_APPS[2], // Weather
  FOLDER_APPS[3], // Files
  FOLDER_APPS[4], // Maps
  FOLDER_APPS[5], // Termux
];

export const DOCK_APPS: LauncherAppItem[] = [
  {
    id: 'phone',
    name: 'Phone',
    category: 'personal',
    glyph: 'phone',
    accentColor: '#5CD6B8',
    secondaryColor: '#45A29E',
    shortcuts: ['Dial Pad', 'Recents', 'Contacts'],
  },
  {
    id: 'browser',
    name: 'Chrome',
    category: 'personal',
    glyph: 'browser',
    accentColor: '#76C7C0',
    secondaryColor: '#7B42F6',
    shortcuts: ['New Tab', 'Incognito', 'Bookmarks'],
  },
  {
    id: 'messages',
    name: 'Messages',
    category: 'personal',
    glyph: 'messages',
    accentColor: '#76C7C0',
    secondaryColor: '#45A29E',
    badgeCount: 2,
    shortcuts: ['New Chat', 'Mark All Read', 'Search'],
  },
  {
    id: 'camera',
    name: 'Camera',
    category: 'personal',
    glyph: 'camera',
    accentColor: '#B892FF',
    secondaryColor: '#7B42F6',
    shortcuts: ['Portrait', 'Night Mode', 'Video'],
  },
];

export const ALL_DRAWER_APPS: LauncherAppItem[] = [
  ...HOME_APPS,
  ...DOCK_APPS,
  ...FOLDER_APPS,
].sort((a, b) => a.name.localeCompare(b.name));

export interface PaletteSwatch {
  name: string;
  role: string;
  hex: string;
  previewBg: string;
  darkText?: boolean;
}

export const ELECTRO_FROST_SWATCHES: PaletteSwatch[] = [
  {
    name: 'Glacial Teal',
    role: 'Primary Accent',
    hex: '#45A29E',
    previewBg: '#45A29E',
  },
  {
    name: 'Frost Cyan',
    role: 'Primary Highlight',
    hex: '#76C7C0',
    previewBg: '#76C7C0',
    darkText: true,
  },
  {
    name: 'Electro Violet',
    role: 'QSB Glow & Active Switches',
    hex: '#7B42F6',
    previewBg: '#7B42F6',
  },
  {
    name: 'Lightning Lavender',
    role: 'Secondary Focus Highlight',
    hex: '#B892FF',
    previewBg: '#B892FF',
    darkText: true,
  },
  {
    name: 'Crimson Trim',
    role: 'Notification Badges',
    hex: '#C83E4D',
    previewBg: '#C83E4D',
  },
  {
    name: 'Storm-Obsidian',
    role: 'Solid Background Surface',
    hex: '#12131A',
    previewBg: '#12131A',
  },
  {
    name: 'Frosted Obsidian',
    role: '70% Translucent Glass',
    hex: '#B312131A',
    previewBg: 'rgba(18, 19, 26, 0.70)',
  },
  {
    name: 'Crystal Base',
    role: '30% App Icon Glass Tile',
    hex: '#4D1A222B',
    previewBg: 'rgba(26, 34, 43, 0.30)',
  },
  {
    name: 'Porcelain White',
    role: 'On-Surface Text & Glyphs',
    hex: '#F4F7F8',
    previewBg: '#F4F7F8',
    darkText: true,
  },
];
