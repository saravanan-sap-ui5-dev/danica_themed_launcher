import React, { useId, useRef } from 'react';
import {
  Calendar,
  Camera,
  Clock,
  CloudSnow,
  Compass,
  FileText,
  FolderOpen,
  Headphones,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Play,
  Settings,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { BadgeMode, LauncherAppItem } from '../data/launcherApps';

interface CrystalIconProps {
  app: LauncherAppItem;
  size?: 'mini' | 'normal' | 'loupe';
  themedMonochrome: boolean;
  glassOpacity: number;
  showSpecularRim: boolean;
  badgeMode: BadgeMode;
  showLabel?: boolean;
  showTextShadow?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  isSelected?: boolean;
}

export function AppGlyph({
  app,
  themedMonochrome,
  iconSize,
}: {
  app: LauncherAppItem;
  themedMonochrome: boolean;
  iconSize: number;
}) {
  const uniqueGradId = useId();
  const strokeColor = themedMonochrome ? '#F4F7F8' : app.accentColor;
  const fillTint = themedMonochrome ? 'rgba(244, 247, 248, 0.14)' : `${app.accentColor}2A`;

  if (app.glyph === 'genshin') {
    return (
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_2px_2.5px_rgba(8,10,16,0.55)]"
      >
        <path
          d="M14 2.2L17.2 10.8L25.8 14L17.2 17.2L14 25.8L10.8 17.2L2.2 14L10.8 10.8L14 2.2Z"
          fill={themedMonochrome ? '#F4F7F8' : `url(#${uniqueGradId})`}
          stroke="#F4F7F8"
          strokeOpacity={0.72}
          strokeWidth="0.9"
        />
        <circle cx="14" cy="14" r="2.4" fill="#12131A" fillOpacity={0.55} />
        <defs>
          <linearGradient id={uniqueGradId} x1="3" y1="3" x2="25" y2="25" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F4F7F8" />
            <stop offset="0.48" stopColor="#76C7C0" />
            <stop offset="1" stopColor="#B892FF" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  const commonProps = {
    size: iconSize,
    strokeWidth: 1.9,
    color: strokeColor,
    fill: fillTint,
    className: 'drop-shadow-[0_2px_2.5px_rgba(8,10,16,0.55)]',
  };

  switch (app.glyph) {
    case 'discord':
      return <Headphones {...commonProps} />;
    case 'music':
      return <Music2 {...commonProps} />;
    case 'youtube':
      return <Play {...commonProps} />;
    case 'gallery':
      return <ImageIcon {...commonProps} />;
    case 'notes':
      return <FileText {...commonProps} />;
    case 'mail':
      return <Mail {...commonProps} />;
    case 'settings':
      return <Settings {...commonProps} />;
    case 'phone':
      return <Phone {...commonProps} />;
    case 'browser':
      return <Compass {...commonProps} />;
    case 'messages':
      return <MessageCircle {...commonProps} />;
    case 'camera':
      return <Camera {...commonProps} />;
    case 'calendar':
      return <Calendar {...commonProps} />;
    case 'clock':
      return <Clock {...commonProps} />;
    case 'weather':
      return <CloudSnow {...commonProps} />;
    case 'files':
      return <FolderOpen {...commonProps} />;
    case 'maps':
      return <MapPin {...commonProps} />;
    case 'terminal':
      return <Terminal {...commonProps} />;
    default:
      return <Sparkles {...commonProps} />;
  }
}

export const CrystalIcon: React.FC<CrystalIconProps> = ({
  app,
  size = 'normal',
  themedMonochrome,
  glassOpacity,
  showSpecularRim,
  badgeMode,
  showLabel = true,
  showTextShadow = true,
  onClick,
  onLongPress,
  isSelected = false,
}) => {
  const pressTimerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const didLongPressRef = useRef(false);
  const didDragRef = useRef(false);

  const clearTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button === 2) return;
    didLongPressRef.current = false;
    didDragRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };

    if (onLongPress) {
      clearTimer();
      pressTimerRef.current = window.setTimeout(() => {
        didLongPressRef.current = true;
        onLongPress();
      }, 420);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 8 || dy > 8) {
      didDragRef.current = true;
      clearTimer();
    }
  };

  const handlePointerEnd = () => {
    clearTimer();
    startPosRef.current = null;
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (didLongPressRef.current || didDragRef.current) {
      e.preventDefault();
      didLongPressRef.current = false;
      didDragRef.current = false;
      return;
    }
    onClick?.();
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onLongPress) return;
    e.preventDefault();
    clearTimer();
    onLongPress();
  };

  const dimensions =
    size === 'mini'
      ? { box: 'w-5 h-5 rounded-[6px]', glyph: 11, badge: 'hidden' }
      : size === 'loupe'
        ? { box: 'w-28 h-28 rounded-[34px]', glyph: 50, badge: 'w-7 h-7 text-xs -top-1.5 -right-1.5' }
        : {
            box: 'w-[54px] h-[54px] rounded-[18px]',
            glyph: 24,
            badge: 'min-w-[18px] h-[18px] px-1 text-[10px] -top-1 -right-1',
          };

  const hasBadge = badgeMode !== 'hidden' && typeof app.badgeCount === 'number' && app.badgeCount > 0;

  const tileElement = (
    <div className="relative inline-flex items-center justify-center">
      <div
        className={`${dimensions.box} ${showSpecularRim ? 'crystal-tile-rim' : ''} relative flex items-center justify-center overflow-hidden backdrop-blur-[8px] transition-transform duration-150 ease-out will-change-transform ${
          onClick || onLongPress ? 'group-hover:scale-[1.05] group-active:scale-[0.92]' : ''
        } ${isSelected ? 'ring-2 ring-[#B892FF]/85 scale-[1.05]' : ''}`}
        style={{
          backgroundColor: `rgba(26, 34, 43, ${glassOpacity})`,
          boxShadow:
            size === 'mini'
              ? 'none'
              : '0 6px 14px rgba(8, 10, 16, 0.34), inset 0 1px 0 rgba(244, 247, 248, 0.22)',
        }}
      >
        {/* Diagonal inner specular crystal sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(244, 247, 248, 0.22) 0%, rgba(69, 162, 158, 0.10) 30%, rgba(26, 34, 43, 0) 64%, rgba(123, 66, 246, 0.15) 100%)',
          }}
        />
        {/* Soft top-left crystal frost glint */}
        {size !== 'mini' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 22% 16%, rgba(244, 247, 248, 0.18) 0%, rgba(244, 247, 248, 0) 58%)',
            }}
          />
        )}
        {/* Elevated app foreground glyph */}
        <div className="relative z-10 -translate-y-[0.5px]">
          <AppGlyph app={app} themedMonochrome={themedMonochrome} iconSize={dimensions.glyph} />
        </div>
      </div>

      {/* Crimson Trim (#C83E4D) Notification Badge (DotRenderer.java) */}
      {size !== 'mini' && hasBadge && (
        <span
          aria-label={`${app.badgeCount} unread notifications`}
          className={`pointer-events-none absolute z-20 flex items-center justify-center rounded-full bg-[#C83E4D] font-semibold text-[#F4F7F8] tabular-nums shadow-[0_2px_6px_rgba(8,10,16,0.6)] ring-1 ring-[#F4F7F8]/55 ${
            badgeMode === 'dot'
              ? size === 'loupe'
                ? 'h-4 w-4 -top-0.5 -right-0.5'
                : 'h-3 w-3 -top-0.5 -right-0.5'
              : dimensions.badge
          }`}
        >
          {badgeMode === 'count' ? app.badgeCount : ''}
        </span>
      )}
    </div>
  );

  if (!onClick && !onLongPress) {
    return (
      <div className="flex flex-col items-center gap-1.5">
        {tileElement}
        {showLabel && size === 'normal' && (
          <span
            className={`max-w-[68px] truncate text-[11px] font-medium tracking-[0.01em] text-[#F4F7F8] ${
              showTextShadow ? 'frost-label-shadow' : ''
            }`}
          >
            {app.name}
          </span>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      className="group flex min-h-[44px] min-w-[44px] flex-col items-center gap-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B892FF]"
    >
      {tileElement}
      {showLabel && size === 'normal' && (
        <span
          className={`max-w-[68px] truncate text-[11px] font-medium tracking-[0.01em] text-[#F4F7F8] ${
            showTextShadow ? 'frost-label-shadow' : ''
          }`}
        >
          {app.name}
        </span>
      )}
    </button>
  );
};
