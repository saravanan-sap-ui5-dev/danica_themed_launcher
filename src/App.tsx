import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { CrystalIcon } from './components/CrystalIcon';
import { PhonePreview } from './components/PhonePreview';
import {
  BadgeMode,
  ELECTRO_FROST_SWATCHES,
  HOME_APPS,
  HOME_WALLPAPER_URL,
  PreviewScreen,
} from './data/launcherApps';

const SCREEN_TABS: { id: PreviewScreen; label: string }[] = [
  { id: 'home', label: 'Home Screen' },
  { id: 'lock', label: 'Lock Screen' },
  { id: 'folder', label: 'Open Folder' },
  { id: 'drawer', label: 'App Drawer' },
  { id: 'settings', label: 'Settings' },
];

const LOUPE_APP_IDS = ['genshin', 'discord', 'music', 'mail'];

export default function App() {
  const [screen, setScreen] = useState<PreviewScreen>('home');
  const [themedMonochrome, setThemedMonochrome] = useState(false);
  const [glassOpacity, setGlassOpacity] = useState(0.3);
  const [showSpecularRim, setShowSpecularRim] = useState(true);
  const [showElectroGlow, setShowElectroGlow] = useState(true);
  const [showTextShadow, setShowTextShadow] = useState(true);
  const [badgeMode, setBadgeMode] = useState<BadgeMode>('count');
  const [loupeAppId, setLoupeAppId] = useState('genshin');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const loupeApp = HOME_APPS.find((app) => app.id === loupeAppId) ?? HOME_APPS[0];

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Clipboard fallback ignored if blocked by iframe permissions
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1400);
  };

  const handleResetDefaults = () => {
    setScreen('home');
    setThemedMonochrome(false);
    setGlassOpacity(0.3);
    setShowSpecularRim(true);
    setShowElectroGlow(true);
    setShowTextShadow(true);
    setBadgeMode('count');
  };

  const opacityPercent = Math.round(glassOpacity * 100);
  const opacityAlphaHex = Math.round(glassOpacity * 255)
    .toString(16)
    .toUpperCase()
    .padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#0C0D13] text-[#F4F7F8]">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0C0D13]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-base font-semibold tracking-tight text-[#F4F7F8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76C7C0]"
          >
            Danica Electro-Frost
          </button>

          <nav aria-label="Launcher views" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {SCREEN_TABS.filter((t) => t.id !== 'folder').map((tab) => {
              const active = screen === tab.id || (tab.id === 'home' && screen === 'folder');
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreen(tab.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#76C7C0] ${
                    active ? 'text-[#F4F7F8]' : 'text-[#F4F7F8]/60 hover:text-[#F4F7F8]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute right-0 -bottom-[17px] left-0 h-[2px] bg-[#76C7C0]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setThemedMonochrome((prev) => !prev)}
              className="rounded-lg bg-[#7B42F6] px-4 py-2 text-xs font-semibold text-[#F4F7F8] whitespace-nowrap shrink-0 transition-colors hover:bg-[#6A34E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B892FF]"
            >
              {themedMonochrome ? 'Show Color Glyphs' : 'Preview Themed Icons'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Preview Studio */}
      <main className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Column: Focal Live Device Preview */}
          <section aria-label="Interactive Lawnchair 16 preview" className="lg:col-span-5 lg:sticky lg:top-24">
            <PhonePreview
              screen={screen}
              onScreenChange={setScreen}
              themedMonochrome={themedMonochrome}
              onToggleThemedMonochrome={() => setThemedMonochrome((prev) => !prev)}
              glassOpacity={glassOpacity}
              showSpecularRim={showSpecularRim}
              onToggleSpecularRim={() => setShowSpecularRim((prev) => !prev)}
              badgeMode={badgeMode}
              onBadgeModeChange={setBadgeMode}
              showTextShadow={showTextShadow}
              onToggleTextShadow={() => setShowTextShadow((prev) => !prev)}
              showElectroGlow={showElectroGlow}
              onToggleElectroGlow={() => setShowElectroGlow((prev) => !prev)}
            />
            <p className="mt-4 text-center text-xs text-[#F4F7F8]/55">
              Tap to launch · Hold or right-click for shortcuts · Swipe up for Drawer · Swipe left/right for pages
            </p>
          </section>

          {/* Right Column: Interactive Theme Inspector & Crystal Icon Loupe */}
          <section className="space-y-10 lg:col-span-7">
            {/* Editorial Title & Unboxed Metadata */}
            <div>
              <p className="text-xs font-medium text-[#76C7C0]">
                Lawnchair 16 · lawnNoQuickstepDebug · Vivo OriginOS
              </p>
              <h1 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-[#F4F7F8] text-balance sm:text-4xl">
                Electro-Frost &amp; Crystal Glass Edition
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F4F7F8]/72">
                Live interactive simulation of your 24 reskinned Lawnchair files—bridging the
                Electro-Violet burst lock screen with the Glacial-Teal cathedral home screen through
                translucent Storm-Obsidian surfaces and beveled crystal app icons.
              </p>
            </div>

            {/* Interactive View Switcher & Real-Time Surface Controls */}
            <div className="space-y-6 border-t border-white/[0.08] pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-base font-semibold text-[#F4F7F8]">Interactive Surface Controls</h2>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F7F8]/65 transition-colors hover:text-[#F4F7F8]"
                >
                  <RotateCcw size={13} />
                  <span>Reset Defaults</span>
                </button>
              </div>

              {/* Screen Selector Segmented Bar */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#12131A] p-1.5">
                {SCREEN_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScreen(tab.id)}
                    className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                      screen === tab.id
                        ? 'bg-[#45A29E] text-[#081C1D] font-semibold'
                        : 'text-[#F4F7F8]/70 hover:bg-white/[0.04] hover:text-[#F4F7F8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Opacity Slider & Surface Toggles */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#12131A] p-5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="glass-opacity-slider" className="text-xs font-semibold text-[#F4F7F8]">
                      Crystal Glass Tile Fill
                    </label>
                    <span className="font-mono text-xs text-[#76C7C0] tabular-nums">
                      #{opacityAlphaHex}1A222B · {opacityPercent}%
                    </span>
                  </div>
                  <input
                    id="glass-opacity-slider"
                    type="range"
                    min={15}
                    max={65}
                    value={opacityPercent}
                    onChange={(e) => setGlassOpacity(Number(e.target.value) / 100)}
                    className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#1E2631] accent-[#7B42F6]"
                  />
                  <p className="mt-2.5 text-xs text-[#F4F7F8]/60">
                    Spec default is 30% (#4D1A222B) so the glacial wallpaper subtly refracts behind every icon.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#12131A] p-5">
                  <span className="text-xs font-semibold text-[#F4F7F8]">Notification Badge Style</span>
                  <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-xl bg-[#1A222B]/80 p-1">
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
                        onClick={() => setBadgeMode(opt.id)}
                        className={`min-h-[36px] rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                          badgeMode === opt.id
                            ? 'bg-[#C83E4D] text-[#F4F7F8] font-semibold'
                            : 'text-[#F4F7F8]/65 hover:text-[#F4F7F8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs text-[#F4F7F8]/60">
                    Crimson Trim (#C83E4D) with icy-white micro-rim from DotRenderer.
                  </p>
                </div>
              </div>

              {/* Clean Toggle Row */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ControlSwitch
                  label="1dp Beveled Specular Rim"
                  detail="#80F4F7F8 → #6645A29E → #4D7B42F6"
                  checked={showSpecularRim}
                  onToggle={() => setShowSpecularRim((prev) => !prev)}
                />
                <ControlSwitch
                  label="Electro-Violet Surface Glow"
                  detail="QSB search pill & folder outlines"
                  checked={showElectroGlow}
                  onToggle={() => setShowElectroGlow((prev) => !prev)}
                />
                <ControlSwitch
                  label="Monochrome Porcelain Icons"
                  detail="ThemedIconDrawable #F4F7F8 tint"
                  checked={themedMonochrome}
                  onToggle={() => setThemedMonochrome((prev) => !prev)}
                />
                <ControlSwitch
                  label="Porcelain Label Drop Shadow"
                  detail="Legibility over bright center strip"
                  checked={showTextShadow}
                  onToggle={() => setShowTextShadow((prev) => !prev)}
                />
              </div>
            </div>

            {/* 2.5x Crystal Glass App Icon Loupe */}
            <div className="space-y-5 border-t border-white/[0.08] pt-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F7F8]">Glassy App Icon Anatomy</h2>
                  <p className="mt-1 text-xs text-[#F4F7F8]/60">
                    2.5× magnified live render over the glacial-teal cathedral skylight
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {LOUPE_APP_IDS.map((id) => {
                    const candidate = HOME_APPS.find((a) => a.id === id);
                    if (!candidate) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setLoupeAppId(id)}
                        className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          loupeAppId === id
                            ? 'bg-[#1F2A35] text-[#76C7C0] ring-1 ring-[#45A29E]/50'
                            : 'text-[#F4F7F8]/60 hover:bg-white/[0.04] hover:text-[#F4F7F8]'
                        }`}
                      >
                        {candidate.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 items-stretch gap-6 rounded-2xl border border-white/[0.08] bg-[#12131A] p-5 sm:grid-cols-12">
                {/* Magnified Specimen Stage */}
                <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden rounded-xl sm:col-span-5">
                  <img
                    src={HOME_WALLPAPER_URL}
                    alt="Cropped glacial-teal wallpaper backdrop behind magnified icon"
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-110"
                  />
                  <div className="relative z-10">
                    <CrystalIcon
                      app={loupeApp}
                      size="loupe"
                      themedMonochrome={themedMonochrome}
                      glassOpacity={glassOpacity}
                      showSpecularRim={showSpecularRim}
                      badgeMode={badgeMode}
                      showLabel={false}
                    />
                  </div>
                </div>

                {/* Layer Breakdown */}
                <div className="flex flex-col justify-center divide-y divide-white/[0.07] sm:col-span-7">
                  <div className="py-2.5 first:pt-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F4F7F8]">01. Crystal Glass Base</span>
                      <span className="font-mono text-[#76C7C0]">#{opacityAlphaHex}1A222B</span>
                    </div>
                    <p className="mt-1 text-xs text-[#F4F7F8]/65">
                      Semi-transparent dark crystal squircle (18dp corner radius) letting wallpaper light pass through.
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F4F7F8]">02. Inner Specular Sheen</span>
                      <span className="font-mono text-[#B892FF]">135° Frost Glint</span>
                    </div>
                    <p className="mt-1 text-xs text-[#F4F7F8]/65">
                      Diagonal icy-white highlight fading through glacial teal into subtle bottom-right electro-violet bounce.
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F4F7F8]">03. Elevated App Glyph</span>
                      <span className="font-mono text-[#F4F7F8]/80">94% Scale · +1.25dp</span>
                    </div>
                    <p className="mt-1 text-xs text-[#F4F7F8]/65">
                      Hardware-canvas-safe silhouette shadow behind the foreground icon keeps glyphs crisp and floating.
                    </p>
                  </div>
                  <div className="py-2.5 last:pb-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F4F7F8]">04. Beveled Refraction Rim</span>
                      <span className="font-mono text-[#76C7C0]">1dp Gradient Stroke</span>
                    </div>
                    <p className="mt-1 text-xs text-[#F4F7F8]/65">
                      Top-left icy-white (#80F4F7F8) → glacial teal (#6645A29E) → electro-violet (#4D7B42F6).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Palette Swatches (Click to Copy) */}
            <div className="space-y-4 border-t border-white/[0.08] pt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#F4F7F8]">Electro-Frost Color Tokens</h2>
                <span className="text-xs text-[#F4F7F8]/55">Click any swatch to copy hex</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {ELECTRO_FROST_SWATCHES.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => handleCopyHex(swatch.hex)}
                      className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-3 text-left transition-colors hover:border-[#45A29E]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#76C7C0]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-10 w-10 shrink-0 rounded-lg border border-white/15"
                        style={{ backgroundColor: swatch.previewBg }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-xs font-semibold text-[#F4F7F8]">
                            {swatch.name}
                          </span>
                          {isCopied ? (
                            <Check size={13} className="shrink-0 text-[#76C7C0]" />
                          ) : (
                            <Copy
                              size={12}
                              className="shrink-0 text-[#F4F7F8]/35 transition-colors group-hover:text-[#F4F7F8]/80"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-[#76C7C0]">{swatch.hex}</p>
                        <p className="truncate text-[11px] text-[#F4F7F8]/55">{swatch.role}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function ControlSwitch({
  label,
  detail,
  checked,
  onToggle,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] px-4 py-3 text-left transition-colors hover:border-[#7B42F6]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B892FF]"
    >
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-[#F4F7F8]">{label}</p>
        <p className="mt-0.5 truncate text-[11px] text-[#F4F7F8]/55">{detail}</p>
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
