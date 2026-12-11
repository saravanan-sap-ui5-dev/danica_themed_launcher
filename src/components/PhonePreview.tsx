import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  BatteryCharging,
  ChevronRight,
  CloudSnow,
  Fingerprint,
  Mic,
  Pause,
  Play,
  ScanSearch,
  Search,
  Signal,
  SkipForward,
  Wifi,
  X,
} from 'lucide-react';
import {
  ALL_DRAWER_APPS,
  BadgeMode,
  DOCK_APPS,
  FOLDER_APPS,
  HOME_APPS,
  HOME_PAGE_2_APPS,
  HOME_WALLPAPER_URL,
  LOCK_WALLPAPER_URL,
  LauncherAppItem,
  PreviewScreen,
} from '../data/launcherApps';
import { CrystalIcon } from './CrystalIcon';

interface PhonePreviewProps {
  screen: PreviewScreen;
  onScreenChange: (screen: PreviewScreen) => void;
  themedMonochrome: boolean;
  onToggleThemedMonochrome: () => void;
  glassOpacity: number;
  showSpecularRim: boolean;
  onToggleSpecularRim: () => void;
  badgeMode: BadgeMode;
  onBadgeModeChange: (mode: BadgeMode) => void;
  showTextShadow: boolean;
  onToggleTextShadow: () => void;
  showElectroGlow: boolean;
  onToggleElectroGlow: () => void;
}

const LAUNCHER_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 36,
  mass: 0.85,
};

const PLAYLIST = [
  { title: 'Zapolyarny Nocturne', artist: 'HOYO-MiX · Snezhnaya' },
  { title: 'Electro-Frost Overture', artist: 'Court Chamber Ensemble' },
  { title: 'Winter Palace Lullaby', artist: 'HOYO-MiX · Crystal Strings' },
];

function formatClock(date: Date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const shortDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const longDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  return { time: `${hours}:${minutes}`, shortDate, longDate };
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  screen,
  onScreenChange,
  themedMonochrome,
  onToggleThemedMonochrome,
  glassOpacity,
  showSpecularRim,
  onToggleSpecularRim,
  badgeMode,
  onBadgeModeChange,
  showTextShadow,
  onToggleTextShadow,
  showElectroGlow,
  onToggleElectroGlow,
}) => {
  const [drawerQuery, setDrawerQuery] = useState('');
  const [drawerTab, setDrawerTab] = useState<'personal' | 'work'>('personal');
  const [workspacePage, setWorkspacePage] = useState<0 | 1>(0);
  const [folderName, setFolderName] = useState('Court Tools');
  const [editingFolderName, setEditingFolderName] = useState(false);
  const [popupApp, setPopupApp] = useState<LauncherAppItem | null>(null);
  const [launchedApp, setLaunchedApp] = useState<{
    app: LauncherAppItem;
    shortcut?: string;
  } | null>(null);
  const [clearedBadges, setClearedBadges] = useState<Record<string, boolean>>({});
  const [homeImgFailed, setHomeImgFailed] = useState(false);
  const [lockImgFailed, setLockImgFailed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [trackIndex, setTrackIndex] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const gestureStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const drawerScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (launchedApp) {
        setLaunchedApp(null);
      } else if (popupApp) {
        setPopupApp(null);
      } else if (screen !== 'home') {
        onScreenChange('home');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [launchedApp, popupApp, screen, onScreenChange]);

  // Reset transient overlays when switching screens externally
  useEffect(() => {
    setPopupApp(null);
    setEditingFolderName(false);
    if (screen !== 'home' && screen !== 'folder') {
      setLaunchedApp(null);
    }
  }, [screen]);

  const clock = useMemo(() => formatClock(now), [now]);

  const decorateApp = (app: LauncherAppItem): LauncherAppItem =>
    clearedBadges[app.id] ? { ...app, badgeCount: 0 } : app;

  const folderAppsDecorated = useMemo(
    () => FOLDER_APPS.map(decorateApp),
    [clearedBadges]
  );

  const folderUnreadCount = useMemo(
    () => folderAppsDecorated.reduce((sum, app) => sum + (app.badgeCount ?? 0), 0),
    [folderAppsDecorated]
  );

  const filteredDrawerApps = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return ALL_DRAWER_APPS.filter((app) => {
      if (drawerTab === 'work' && app.category !== 'work') return false;
      if (!q) return true;
      return app.name.toLowerCase().includes(q);
    }).map(decorateApp);
  }, [drawerQuery, drawerTab, clearedBadges]);

  const launchApp = (app: LauncherAppItem, shortcut?: string) => {
    setPopupApp(null);
    if (app.id === 'settings') {
      setLaunchedApp(null);
      onScreenChange('settings');
      return;
    }
    if (screen === 'drawer' || screen === 'folder') {
      onScreenChange('home');
    }
    setLaunchedApp({ app: decorateApp(app), shortcut });
  };

  const openAppShortcuts = (app: LauncherAppItem) => {
    setLaunchedApp(null);
    setPopupApp(decorateApp(app));
  };

  const handleClearBadge = (appId: string) => {
    setClearedBadges((prev) => ({ ...prev, [appId]: true }));
    setPopupApp((current) =>
      current && current.id === appId ? { ...current, badgeCount: 0 } : current
    );
  };

  // Unified smooth touch/mouse gesture recognizer for launcher swipes
  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button === 2) return;
    const target = e.target as HTMLElement;
    if (target.closest('input')) return;
    gestureStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = gestureStartRef.current;
    gestureStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (launchedApp) {
      if (dy < -48 && absY > absX) {
        setLaunchedApp(null);
      }
      return;
    }

    if (popupApp) return;

    if (screen === 'lock') {
      if (dy < -45 && absY > absX) {
        onScreenChange('home');
      }
      return;
    }

    if (screen === 'home') {
      // Swipe up → App Drawer
      if (dy < -46 && absY > absX * 1.15) {
        onScreenChange('drawer');
        return;
      }
      // Swipe left / right → Switch Workspace Page 1 / Page 2
      if (absX > 42 && absX > absY * 1.15) {
        if (dx < 0 && workspacePage === 0) {
          setWorkspacePage(1);
        } else if (dx > 0 && workspacePage === 1) {
          setWorkspacePage(0);
        }
      }
      return;
    }

    if (screen === 'drawer') {
      const atScrollTop = (drawerScrollRef.current?.scrollTop ?? 0) <= 4;
      if (atScrollTop && dy > 48 && absY > absX * 1.15) {
        onScreenChange('home');
      }
    }
  };

  const isLockScreen = screen === 'lock';
  const wallpaperParallaxX = screen === 'home' || screen === 'folder' ? (workspacePage === 1 ? -10 : 0) : 0;
  const wallpaperScale =
    screen === 'drawer' || screen === 'folder' || launchedApp ? 1.07 : 1.02;

  const currentTrack = PLAYLIST[trackIndex];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative mx-auto w-[364px] max-w-full select-none">
        {/* Subtle outer frame inspired by Vivo flagship slim bezel */}
        <div className="relative h-[752px] w-full overflow-hidden rounded-[44px] border border-[#45A29E]/25 bg-[#12131A] p-[9px] shadow-[0_32px_70px_rgba(0,0,0,0.68)]">
          {/* Inner display viewport */}
          <div
            onPointerDown={handleViewportPointerDown}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={() => {
              gestureStartRef.current = null;
            }}
            className={`relative flex h-full w-full flex-col overflow-hidden rounded-[36px] bg-[#12131A] ${
              screen === 'drawer' || screen === 'settings' ? 'touch-pan-y' : 'touch-none'
            }`}
          >
            {/* Wallpaper Layer with smooth parallax & zoom */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <AnimatePresence mode="sync">
                {isLockScreen ? (
                  <motion.div
                    key="lock-wallpaper"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    {lockImgFailed ? (
                      <div
                        className="h-full w-full"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 35%, #7B42F6 0%, #24134A 42%, #12131A 100%)',
                        }}
                      />
                    ) : (
                      <img
                        src={LOCK_WALLPAPER_URL}
                        alt="Electro-violet burst crystal courtyard lock screen wallpaper"
                        referrerPolicy="no-referrer"
                        onError={() => setLockImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="home-wallpaper"
                    initial={{ opacity: 0.4 }}
                    animate={{
                      opacity: 1,
                      scale: wallpaperScale,
                      x: wallpaperParallaxX,
                    }}
                    transition={LAUNCHER_SPRING}
                    className="absolute -inset-3 will-change-transform"
                  >
                    {homeImgFailed ? (
                      <div
                        className="h-full w-full"
                        style={{
                          background:
                            'linear-gradient(90deg, #12131A 0%, #45A29E 32%, #E8F4F5 50%, #45A29E 68%, #12131A 100%)',
                        }}
                      />
                    ) : (
                      <img
                        src={HOME_WALLPAPER_URL}
                        alt="Glacial-teal Zapolyarny crystal court home screen wallpaper"
                        referrerPolicy="no-referrer"
                        onError={() => setHomeImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Gentle top/bottom legibility gradient */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0C0D13]/35 via-transparent to-[#0C0D13]/52"
              />
            </div>

            {/* Android Status Bar + Punch-hole Camera */}
            <div className="relative z-40 flex items-center justify-between px-6 pt-3 pb-2 text-[11px] font-semibold text-[#F4F7F8]">
              <span className="tabular-nums frost-label-shadow">{clock.time}</span>
              <div
                aria-hidden="true"
                className="h-[14px] w-[14px] rounded-full bg-[#090A0F] ring-1 ring-white/10"
              />
              <div className="flex items-center gap-1.5 frost-label-shadow">
                <Signal size={12} strokeWidth={2.2} />
                <Wifi size={12} strokeWidth={2.2} />
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  94%
                  <BatteryCharging size={13} strokeWidth={2.2} className="text-[#76C7C0]" />
                </span>
              </div>
            </div>

            {/* Persistent Home Screen Base Layer (stays underneath overlays for zero-jump spring transitions) */}
            <motion.div
              animate={{
                scale:
                  screen === 'drawer' || screen === 'lock'
                    ? 0.94
                    : screen === 'folder' || screen === 'settings'
                      ? 0.97
                      : 1,
                opacity: screen === 'lock' ? 0 : screen === 'drawer' ? 0.35 : 1,
              }}
              transition={LAUNCHER_SPRING}
              aria-hidden={screen !== 'home' && screen !== 'folder'}
              className={`relative z-10 flex flex-1 flex-col justify-between px-4 pt-3 pb-3 will-change-transform ${
                screen === 'home' ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
                {/* Smartspace / At-a-Glance centered directly over bright skylight strip */}
                <div className="flex flex-col items-center pt-1 pb-2 text-center">
                  <p
                    className={`text-[19px] font-semibold tracking-tight text-[#F4F7F8] ${
                      showTextShadow ? 'frost-label-shadow' : ''
                    }`}
                  >
                    {clock.shortDate}
                  </p>
                  <div
                    className={`mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#F4F7F8]/95 ${
                      showTextShadow ? 'frost-label-shadow' : ''
                    }`}
                  >
                    <CloudSnow size={13} className="text-[#76C7C0]" />
                    <span>-2°C · Zapolyarny Court</span>
                  </div>
                </div>

                {/* Swipeable Multi-Page Workspace */}
                <div className="relative my-auto min-h-[256px] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {workspacePage === 0 ? (
                      <motion.div
                        key="workspace-page-0"
                        initial={{ x: -240, opacity: 0.4 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -240, opacity: 0.4 }}
                        transition={LAUNCHER_SPRING}
                        className="grid grid-cols-4 gap-x-2 gap-y-5 px-1 will-change-transform"
                      >
                        {HOME_APPS.map((rawApp) => {
                          const app = decorateApp(rawApp);
                          return (
                            <CrystalIcon
                              key={app.id}
                              app={app}
                              themedMonochrome={themedMonochrome}
                              glassOpacity={glassOpacity}
                              showSpecularRim={showSpecularRim}
                              badgeMode={badgeMode}
                              showTextShadow={showTextShadow}
                              isSelected={popupApp?.id === app.id}
                              onClick={() => launchApp(app)}
                              onLongPress={() => openAppShortcuts(app)}
                            />
                          );
                        })}

                        {/* Interactive Frosted Glass Folder Tile (PreviewBackground.java) */}
                        <button
                          type="button"
                          onClick={() => {
                            setPopupApp(null);
                            onScreenChange('folder');
                          }}
                          className="group flex min-h-[44px] min-w-[44px] flex-col items-center gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B892FF]"
                        >
                          <div className="relative">
                            <div
                              className={`grid h-[54px] w-[54px] grid-cols-2 place-items-center gap-1 overflow-hidden rounded-[18px] bg-[#12131A]/70 p-1.5 backdrop-blur-md transition-transform duration-150 group-hover:scale-[1.05] group-active:scale-[0.92] ${
                                showElectroGlow ? 'folder-electro-rim' : 'border border-white/15'
                              }`}
                              style={{
                                boxShadow: '0 6px 16px rgba(8, 10, 16, 0.38)',
                              }}
                            >
                              {folderAppsDecorated.slice(0, 4).map((folderApp) => (
                                <CrystalIcon
                                  key={folderApp.id}
                                  app={folderApp}
                                  size="mini"
                                  themedMonochrome={themedMonochrome}
                                  glassOpacity={glassOpacity}
                                  showSpecularRim={false}
                                  badgeMode="hidden"
                                  showLabel={false}
                                />
                              ))}
                            </div>
                            {badgeMode !== 'hidden' && folderUnreadCount > 0 && (
                              <span
                                aria-label={`${folderUnreadCount} unread folder notifications`}
                                className={`pointer-events-none absolute z-20 flex items-center justify-center rounded-full bg-[#C83E4D] font-semibold text-[#F4F7F8] tabular-nums shadow-[0_2px_6px_rgba(8,10,16,0.6)] ring-1 ring-[#F4F7F8]/55 ${
                                  badgeMode === 'dot'
                                    ? 'h-3 w-3 -top-0.5 -right-0.5'
                                    : 'min-w-[18px] h-[18px] px-1 text-[10px] -top-1 -right-1'
                                }`}
                              >
                                {badgeMode === 'count' ? folderUnreadCount : ''}
                              </span>
                            )}
                          </div>
                          <span
                            className={`max-w-[68px] truncate text-[11px] font-medium text-[#F4F7F8] ${
                              showTextShadow ? 'frost-label-shadow' : ''
                            }`}
                          >
                            {folderName}
                          </span>
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="workspace-page-1"
                        initial={{ x: 240, opacity: 0.4 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 240, opacity: 0.4 }}
                        transition={LAUNCHER_SPRING}
                        className="space-y-4 px-1 will-change-transform"
                      >
                        {/* Frosted Electro-Frost Now Playing Widget */}
                        <div
                          className={`rounded-[22px] bg-[#12131A]/72 p-4 backdrop-blur-md ${
                            showElectroGlow ? 'folder-electro-rim' : 'border border-white/15'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[11px] font-medium text-[#76C7C0]">Now Playing</p>
                              <p className="mt-0.5 truncate text-sm font-semibold text-[#F4F7F8]">
                                {currentTrack.title}
                              </p>
                              <p className="truncate text-[11px] text-[#F4F7F8]/65">
                                {currentTrack.artist}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setIsPlaying((p) => !p)}
                                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7B42F6] text-[#F4F7F8] transition-transform active:scale-90"
                              >
                                {isPlaying ? <Pause size={16} /> : <Play size={16} className="translate-x-[1px]" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => setTrackIndex((i) => (i + 1) % PLAYLIST.length)}
                                aria-label="Next track"
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1A222B]/80 text-[#F4F7F8]/85 hover:text-[#F4F7F8]"
                              >
                                <SkipForward size={15} />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Secondary Workspace Row */}
                        <div className="grid grid-cols-4 gap-x-2 gap-y-4 pt-1">
                          {HOME_PAGE_2_APPS.map((rawApp) => {
                            const app = decorateApp(rawApp);
                            return (
                              <CrystalIcon
                                key={app.id}
                                app={app}
                                themedMonochrome={themedMonochrome}
                                glassOpacity={glassOpacity}
                                showSpecularRim={showSpecularRim}
                                badgeMode={badgeMode}
                                showTextShadow={showTextShadow}
                                isSelected={popupApp?.id === app.id}
                                onClick={() => launchApp(app)}
                                onLongPress={() => openAppShortcuts(app)}
                              />
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive Page Indicator Dots */}
                <div className="flex items-center justify-center gap-2 py-2">
                  {[0, 1].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setWorkspacePage(idx as 0 | 1)}
                      aria-label={`Workspace page ${idx + 1}`}
                      className="flex h-5 items-center px-1"
                    >
                      <span
                        className={`block h-1.5 rounded-full transition-all duration-200 ${
                          workspacePage === idx ? 'w-4 bg-[#76C7C0]' : 'w-1.5 bg-[#F4F7F8]/45'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Dock / Hotseat Area */}
                <div className="space-y-3.5 pb-1">
                  {/* 4 Glassy Dock Icons */}
                  <div className="grid grid-cols-4 gap-2 rounded-[24px] border border-[#45A29E]/20 bg-[#12131A]/70 px-2 py-2.5 backdrop-blur-md">
                    {DOCK_APPS.map((rawApp) => {
                      const app = decorateApp(rawApp);
                      return (
                        <CrystalIcon
                          key={app.id}
                          app={app}
                          themedMonochrome={themedMonochrome}
                          glassOpacity={glassOpacity}
                          showSpecularRim={showSpecularRim}
                          badgeMode={badgeMode}
                          showLabel={false}
                          isSelected={popupApp?.id === app.id}
                          onClick={() => launchApp(app)}
                          onLongPress={() => openAppShortcuts(app)}
                        />
                      );
                    })}
                  </div>

                  {/* LawnQsbUi.kt Frosted Search Pill with Electro-Violet Glow Rim */}
                  <button
                    type="button"
                    onClick={() => {
                      setPopupApp(null);
                      onScreenChange('drawer');
                    }}
                    aria-label="Open App Drawer Search"
                    className={`relative flex h-[48px] w-full items-center justify-between overflow-hidden rounded-full bg-[#12131A]/70 px-4 backdrop-blur-md transition-transform active:scale-[0.985] ${
                      showElectroGlow ? 'qsb-electro-rim' : 'border border-white/15'
                    }`}
                    style={{
                      boxShadow: showElectroGlow
                        ? '0 4px 18px rgba(123, 66, 246, 0.25)'
                        : '0 4px 14px rgba(8, 10, 16, 0.35)',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(244,247,248,0.14) 0%, rgba(69,162,158,0.05) 35%, rgba(18,19,26,0) 68%, rgba(123,66,246,0.12) 100%)',
                      }}
                    />
                    <div className="relative z-10 flex items-center gap-2.5">
                      <Search size={18} className="text-[#B892FF]" />
                      <span className="text-xs font-medium text-[#F4F7F8]/75">
                        Search apps &amp; web
                      </span>
                    </div>
                    <div className="relative z-10 flex items-center gap-3">
                      <Mic size={17} className="text-[#76C7C0]" />
                      <ScanSearch size={17} className="text-[#F4F7F8]/90" />
                    </div>
                  </button>

                  {/* Gesture Navigation Handle */}
                  <button
                    type="button"
                    onClick={() => onScreenChange('drawer')}
                    aria-label="Swipe up to App Drawer"
                    className="mx-auto flex h-5 w-28 items-center justify-center"
                  >
                    <span className="h-1 w-24 rounded-full bg-[#F4F7F8]/70" />
                  </button>
                </div>
              </motion.div>

            {/* ================= LOCK SCREEN (Animated Overlay) ================= */}
            <AnimatePresence>
              {screen === 'lock' && (
                <motion.div
                  key="lock-screen"
                  initial={{ opacity: 0, y: -28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -90 }}
                  transition={LAUNCHER_SPRING}
                  className="absolute inset-x-0 top-9 bottom-0 z-20 flex flex-col justify-between px-5 pt-9 pb-7 will-change-transform"
                >
                  <div className="flex flex-col items-center text-center">
                    <p className="text-xs font-medium tracking-wide text-[#F4F7F8]/90 frost-label-shadow">
                      {clock.longDate}
                    </p>
                    <div className="mt-1 text-[68px] font-semibold leading-none tracking-tight text-[#F4F7F8] tabular-nums drop-shadow-[0_6px_18px_rgba(123,66,246,0.45)]">
                      {clock.time}
                    </div>
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#F4F7F8]/90 frost-label-shadow">
                      <CloudSnow size={14} className="text-[#76C7C0]" />
                      <span>-2°C · Light Snow</span>
                    </div>
                  </div>

                  {/* Frosted Storm-Obsidian Lock Notifications */}
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => onScreenChange('home')}
                      className={`w-full rounded-[20px] bg-[#12131A]/72 p-3.5 text-left backdrop-blur-md transition-transform active:scale-[0.98] ${
                        showElectroGlow ? 'folder-electro-rim' : 'border border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#76C7C0]">Discord · 2m ago</span>
                        <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C83E4D] px-1 text-[10px] font-semibold text-[#F4F7F8] tabular-nums">
                          12
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#F4F7F8]">Zapolyarny Court</p>
                      <p className="mt-0.5 truncate text-[11px] text-[#F4F7F8]/75">
                        Build lawnNoQuickstepDebug finished cleanly.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onScreenChange('home')}
                      className="w-full rounded-[20px] border border-[#45A29E]/35 bg-[#12131A]/70 p-3.5 text-left backdrop-blur-md transition-transform active:scale-[0.98]"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#B892FF]">Messages · 8m ago</span>
                        <span className="inline-flex h-2 w-2 rounded-full bg-[#C83E4D]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#F4F7F8]">OriginOS Sync</p>
                      <p className="mt-0.5 truncate text-[11px] text-[#F4F7F8]/75">
                        Swipe up or tap fingerprint to unlock
                      </p>
                    </button>
                  </div>

                  {/* Fingerprint Unlock Trigger */}
                  <div className="flex flex-col items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onScreenChange('home')}
                      aria-label="Unlock to Home Screen"
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-[#12131A]/70 text-[#B892FF] backdrop-blur-md transition-transform hover:scale-105 active:scale-95 folder-electro-rim"
                    >
                      <Fingerprint size={28} strokeWidth={1.7} />
                    </button>
                    <span className="text-[11px] font-medium text-[#F4F7F8]/85 frost-label-shadow">
                      Swipe up or tap to unlock
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ================= EXPANDED FOLDER OVERLAY (round_rect_folder.xml) ================= */}
            <AnimatePresence>
              {screen === 'folder' && (
                <motion.div
                  key="folder-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-0 z-30 flex items-center justify-center bg-[#0C0D13]/48 px-5 backdrop-blur-sm"
                  onClick={() => onScreenChange('home')}
                >
                  <motion.div
                    initial={{ scale: 0.84, opacity: 0, y: 14 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.86, opacity: 0, y: 12 }}
                    transition={LAUNCHER_SPRING}
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full rounded-[28px] bg-[#12131A]/78 p-5 shadow-[0_24px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl will-change-transform ${
                      showElectroGlow ? 'folder-electro-rim' : 'border border-white/15'
                    }`}
                  >
                    <div className="mb-5 flex items-center justify-between gap-2">
                      {editingFolderName ? (
                        <input
                          type="text"
                          value={folderName}
                          autoFocus
                          maxLength={18}
                          onChange={(e) => setFolderName(e.target.value)}
                          onBlur={() => {
                            if (!folderName.trim()) setFolderName('Court Tools');
                            setEditingFolderName(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (!folderName.trim()) setFolderName('Court Tools');
                              setEditingFolderName(false);
                            }
                          }}
                          className="w-44 rounded-lg border border-[#76C7C0]/45 bg-[#1A222B]/80 px-2 py-1 text-base font-semibold tracking-tight text-[#F4F7F8] focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingFolderName(true)}
                          title="Click to rename folder"
                          className="text-left text-base font-semibold tracking-tight text-[#F4F7F8] hover:text-[#76C7C0]"
                        >
                          {folderName}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onScreenChange('home')}
                        aria-label="Close folder"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#F4F7F8]/75 hover:bg-white/10"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-x-3 gap-y-5">
                      {folderAppsDecorated.map((app) => (
                        <CrystalIcon
                          key={app.id}
                          app={app}
                          themedMonochrome={themedMonochrome}
                          glassOpacity={glassOpacity}
                          showSpecularRim={showSpecularRim}
                          badgeMode={badgeMode}
                          showTextShadow={showTextShadow}
                          onClick={() => launchApp(app)}
                          onLongPress={() => openAppShortcuts(app)}
                        />
                      ))}
                    </div>
                    <p className="mt-5 text-center text-[11px] text-[#F4F7F8]/50">
                      Tap folder title to rename · Long-press icon for shortcuts
                    </p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ================= APP DRAWER (Spring Slide-Up Sheet) ================= */}
            <AnimatePresence>
              {screen === 'drawer' && (
                <motion.div
                  key="app-drawer"
                  initial={{ y: '100%', opacity: 0.6 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0.5 }}
                  transition={LAUNCHER_SPRING}
                  className="absolute inset-x-0 top-9 bottom-0 z-30 flex flex-col rounded-t-[28px] bg-[#12131A]/78 px-4 pt-2 pb-3 backdrop-blur-xl will-change-transform"
                >
                  {/* Pull-down grabber */}
                  <button
                    type="button"
                    onClick={() => onScreenChange('home')}
                    aria-label="Close App Drawer"
                    className="mx-auto mb-2 flex h-4 w-16 items-center justify-center"
                  >
                    <span className="h-1 w-10 rounded-full bg-[#F4F7F8]/35" />
                  </button>

                  {/* Top Search Box (bg_all_apps_searchbox.xml) */}
                  <div
                    className={`flex h-11 items-center gap-2.5 rounded-full bg-[#12131A]/80 px-3.5 ${
                      showElectroGlow ? 'qsb-electro-rim' : 'border border-white/15'
                    }`}
                  >
                    <Search size={16} className="shrink-0 text-[#B892FF]" />
                    <input
                      type="text"
                      value={drawerQuery}
                      onChange={(e) => setDrawerQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filteredDrawerApps.length > 0) {
                          launchApp(filteredDrawerApps[0]);
                        }
                      }}
                      placeholder="Search apps..."
                      aria-label="Search installed apps"
                      className="w-full bg-transparent text-xs font-medium text-[#F4F7F8] placeholder:text-[#F4F7F8]/50 focus:outline-none"
                    />
                    {drawerQuery && (
                      <button
                        type="button"
                        onClick={() => setDrawerQuery('')}
                        aria-label="Clear search query"
                        className="text-[#F4F7F8]/70 hover:text-[#F4F7F8]"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Personal / Work Tabs (Animated active tab indicator) */}
                  <div className="relative mt-3 grid grid-cols-2 gap-1.5 rounded-full bg-[#1A222B]/75 p-1">
                    {(['personal', 'work'] as const).map((tab) => {
                      const active = drawerTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setDrawerTab(tab)}
                          className={`relative z-10 h-8 rounded-full text-xs font-semibold capitalize transition-colors ${
                            active ? 'text-[#0A1E1E]' : 'text-[#F4F7F8]/75 hover:text-[#F4F7F8]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="drawer-tab-pill"
                              transition={LAUNCHER_SPRING}
                              className="absolute inset-0 -z-10 rounded-full bg-[#45A29E]"
                            />
                          )}
                          {tab}
                        </button>
                      );
                    })}
                  </div>

                  {/* Scrollable Glassy App Grid */}
                  <div
                    ref={drawerScrollRef}
                    className="hide-scrollbar mt-4 flex-1 overflow-y-auto pb-4"
                  >
                    {filteredDrawerApps.length === 0 ? (
                      <div className="flex h-40 flex-col items-center justify-center text-center text-xs text-[#F4F7F8]/65">
                        <p>No apps match &ldquo;{drawerQuery}&rdquo;</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                        {filteredDrawerApps.map((app) => (
                          <CrystalIcon
                            key={app.id}
                            app={app}
                            themedMonochrome={themedMonochrome}
                            glassOpacity={glassOpacity}
                            showSpecularRim={showSpecularRim}
                            badgeMode={badgeMode}
                            showTextShadow={showTextShadow}
                            onClick={() => launchApp(app)}
                            onLongPress={() => openAppShortcuts(app)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Return Home Handle */}
                  <button
                    type="button"
                    onClick={() => onScreenChange('home')}
                    aria-label="Return to Home Screen"
                    className="mx-auto mt-1 flex h-6 w-28 items-center justify-center"
                  >
                    <span className="h-1 w-24 rounded-full bg-[#76C7C0]/80" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ================= DEEP SHORTCUT CONTEXT POPUP (popup_background.xml) ================= */}
            <AnimatePresence>
              {popupApp && (
                <motion.div
                  key="shortcut-popup"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="absolute inset-0 z-40 flex items-center justify-center bg-[#0C0D13]/42 px-6 backdrop-blur-[3px]"
                  onClick={() => setPopupApp(null)}
                >
                  <motion.div
                    initial={{ scale: 0.88, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 8 }}
                    transition={LAUNCHER_SPRING}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-[244px] overflow-hidden rounded-[22px] border border-[#45A29E]/45 bg-[#12131A]/92 p-2 text-[#F4F7F8] shadow-[0_20px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl will-change-transform"
                  >
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="text-xs font-semibold text-[#76C7C0]">{popupApp.name}</span>
                      <button
                        type="button"
                        onClick={() => setPopupApp(null)}
                        aria-label="Close app menu"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-[#F4F7F8]/70 hover:bg-white/10 hover:text-[#F4F7F8]"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className="divide-y divide-[#7B42F6]/20">
                      {popupApp.shortcuts.map((shortcut) => (
                        <button
                          key={shortcut}
                          type="button"
                          onClick={() => launchApp(popupApp, shortcut)}
                          className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-medium text-[#F4F7F8] transition-colors hover:bg-[#7B42F6]/20"
                        >
                          <span>{shortcut}</span>
                          <ChevronRight size={13} className="text-[#F4F7F8]/50" />
                        </button>
                      ))}
                      {popupApp.badgeCount && popupApp.badgeCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => handleClearBadge(popupApp.id)}
                          className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-medium text-[#EA7885] transition-colors hover:bg-[#C83E4D]/20"
                        >
                          <span>Dismiss {popupApp.badgeCount} alerts</span>
                          <span className="h-2 w-2 rounded-full bg-[#C83E4D]" />
                        </button>
                      ) : null}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ================= SMOOTH APP LAUNCH SURFACE ================= */}
            <AnimatePresence>
              {launchedApp && (
                <motion.div
                  key={`launched-${launchedApp.app.id}`}
                  initial={{ scale: 0.78, opacity: 0, borderRadius: 36 }}
                  animate={{ scale: 1, opacity: 1, borderRadius: 0 }}
                  exit={{ scale: 0.82, opacity: 0, y: 40 }}
                  transition={LAUNCHER_SPRING}
                  className="absolute inset-0 z-30 flex flex-col justify-between bg-[#12131A]/95 px-5 pt-12 pb-4 backdrop-blur-xl will-change-transform"
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setLaunchedApp(null)}
                      aria-label="Return to Home Screen"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[#F4F7F8] hover:bg-white/10"
                    >
                      <ArrowLeft size={19} />
                    </button>
                    <span className="text-xs font-medium text-[#76C7C0]">
                      {launchedApp.shortcut ?? 'Launched App'}
                    </span>
                    <div className="w-10" />
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <CrystalIcon
                      app={launchedApp.app}
                      size="loupe"
                      themedMonochrome={themedMonochrome}
                      glassOpacity={glassOpacity}
                      showSpecularRim={showSpecularRim}
                      badgeMode={badgeMode}
                      showLabel={false}
                    />
                    <h3 className="mt-5 text-xl font-semibold tracking-tight text-[#F4F7F8]">
                      {launchedApp.app.name}
                    </h3>
                    <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-[#F4F7F8]/65">
                      {launchedApp.shortcut
                        ? `Opened directly into “${launchedApp.shortcut}”.`
                        : 'Smooth Launcher3 spring launch transition active.'}
                    </p>

                    <div className="mt-6 flex w-full max-w-[240px] flex-col gap-2">
                      {launchedApp.app.shortcuts.map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() =>
                            setLaunchedApp({ app: launchedApp.app, shortcut: sc })
                          }
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                            launchedApp.shortcut === sc
                              ? 'border-[#7B42F6]/65 bg-[#7B42F6]/20 text-[#F4F7F8]'
                              : 'border-white/[0.08] bg-[#171C25] text-[#F4F7F8]/80 hover:border-[#45A29E]/45'
                          }`}
                        >
                          <span>{sc}</span>
                          <ChevronRight size={13} className="text-[#76C7C0]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[11px] text-[#F4F7F8]/50">
                      Swipe up or tap bar to return home
                    </span>
                    <button
                      type="button"
                      onClick={() => setLaunchedApp(null)}
                      aria-label="Return to Home Screen"
                      className="flex h-6 w-28 items-center justify-center"
                    >
                      <span className="h-1 w-24 rounded-full bg-[#F4F7F8]/80" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ================= LAWNCHAIR COMPOSE SETTINGS (Theme.kt) ================= */}
            <AnimatePresence>
              {screen === 'settings' && (
                <motion.div
                  key="settings-screen"
                  initial={{ x: '100%', opacity: 0.85 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: '100%', opacity: 0.85 }}
                  transition={LAUNCHER_SPRING}
                  className="absolute inset-0 z-30 flex flex-col bg-[#12131A] px-4 pt-10 pb-4 text-[#F4F7F8] will-change-transform"
                >
                  <div className="flex items-center gap-2 pb-3">
                    <button
                      type="button"
                      onClick={() => onScreenChange('home')}
                      aria-label="Back to Home Screen"
                      className="flex h-10 w-10 items-center justify-center rounded-full text-[#F4F7F8] hover:bg-white/10"
                    >
                      <ArrowLeft size={19} />
                    </button>
                    <h2 className="text-base font-semibold tracking-tight">Lawnchair Settings</h2>
                  </div>

                  <div className="hide-scrollbar flex-1 space-y-3 overflow-y-auto pb-2">
                    <p className="px-1 text-xs font-medium text-[#76C7C0]">
                      Danica Electro-Frost Theme
                    </p>

                    <div className="divide-y divide-[#7B42F6]/20 overflow-hidden rounded-[22px] border border-[#7B42F6]/30 bg-[#171C25]">
                      <SettingsToggleRow
                        title="Themed Monochrome Icons"
                        subtitle="Porcelain #F4F7F8 glyphs inside glass tiles"
                        checked={themedMonochrome}
                        onChange={onToggleThemedMonochrome}
                      />
                      <SettingsToggleRow
                        title="Crystal Specular Rim"
                        subtitle="1dp icy-white to teal & violet bevel"
                        checked={showSpecularRim}
                        onChange={onToggleSpecularRim}
                      />
                      <SettingsToggleRow
                        title="Electro-Violet Surface Glow"
                        subtitle="Folder outlines & QSB luminous rim"
                        checked={showElectroGlow}
                        onChange={onToggleElectroGlow}
                      />
                      <SettingsToggleRow
                        title="Porcelain Label Drop Shadow"
                        subtitle="Contrast over bright center wallpaper"
                        checked={showTextShadow}
                        onChange={onToggleTextShadow}
                      />
                    </div>

                    <p className="px-1 pt-2 text-xs font-medium text-[#76C7C0]">
                      Notification Badges
                    </p>
                    <div className="grid grid-cols-3 gap-1.5 rounded-[18px] border border-[#45A29E]/25 bg-[#171C25] p-1.5">
                      {(
                        [
                          { id: 'count', label: 'Counts' },
                          { id: 'dot', label: 'Dots' },
                          { id: 'hidden', label: 'Off' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onBadgeModeChange(opt.id)}
                          className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                            badgeMode === opt.id
                              ? 'bg-[#C83E4D] text-[#F4F7F8]'
                              : 'text-[#F4F7F8]/70 hover:text-[#F4F7F8]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-[22px] border border-[#45A29E]/25 bg-[#171C25] p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F4F7F8]">Icon Shape</span>
                        <span className="font-mono text-[#76C7C0]">Squircle · 18dp</span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F4F7F8]">Surface Palette</span>
                        <span className="font-mono text-[#B892FF]">#12131A / 70%</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onScreenChange('home')}
                    className="mt-2 h-11 w-full rounded-full bg-[#45A29E] text-xs font-semibold text-[#081C1D] transition-colors hover:bg-[#76C7C0]"
                  >
                    Apply &amp; Return to Home
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};

function SettingsToggleRow({
  title,
  subtitle,
  checked,
  onChange,
}: {
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#F4F7F8]">{title}</p>
        <p className="mt-0.5 text-[11px] text-[#F4F7F8]/65">{subtitle}</p>
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#7B42F6]' : 'bg-[#26303B]'
        }`}
      >
        <span
          className={`inline-block h-[18px] w-[18px] transform rounded-full bg-[#F4F7F8] shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </span>
    </button>
  );
}
