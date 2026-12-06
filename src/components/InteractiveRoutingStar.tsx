import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  ROUTING_MODES,
  type RoutingModeId,
  computeStarKinematics,
  getRoutingMode,
  normalizePointer,
} from '../lib/starEngine';
import type { SiteCopy } from '../lib/i18n';

interface InteractiveRoutingStarProps {
  activeMode: RoutingModeId;
  onSelectMode: (mode: RoutingModeId) => void;
  onCycleMode: () => void;
  copy: SiteCopy['star'];
}

export function InteractiveRoutingStar({
  activeMode,
  onSelectMode,
  onCycleMode,
  copy,
}: InteractiveRoutingStarProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const stageRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const mode = getRoutingMode(activeMode);

  // Spring-driven kinematics powered by motion.dev (motion/react)
  const rawTx = useMotionValue(0);
  const rawTy = useMotionValue(0);
  const rawRotate = useMotionValue(0);
  const rawEmberX = useMotionValue(0);
  const rawEmberY = useMotionValue(0);
  const rawPetalX = useMotionValue(0);
  const rawPetalY = useMotionValue(0);

  const springConfig = { stiffness: 170, damping: 20, mass: 0.7 };
  const pathSpringConfig = { stiffness: 210, damping: 22, mass: 0.6 };

  const tx = useSpring(rawTx, springConfig);
  const ty = useSpring(rawTy, springConfig);
  const rotate = useSpring(rawRotate, springConfig);
  const emberX = useSpring(rawEmberX, pathSpringConfig);
  const emberY = useSpring(rawEmberY, pathSpringConfig);
  const petalX = useSpring(rawPetalX, pathSpringConfig);
  const petalY = useSpring(rawPetalY, pathSpringConfig);

  const pointerRef = useRef({ x: 0, y: 0 });

  const syncKinematics = useCallback(
    (
      pointer: { x: number; y: number },
      modeId: RoutingModeId,
      hovered: boolean
    ) => {
      const k = computeStarKinematics(
        pointer,
        modeId,
        hovered,
        prefersReducedMotion
      );
      rawTx.set(k.translateX);
      rawTy.set(k.translateY);
      rawRotate.set(k.rotate);
      rawEmberX.set(k.emberDx);
      rawEmberY.set(k.emberDy);
      rawPetalX.set(k.petalDx);
      rawPetalY.set(k.petalDy);
    },
    [
      prefersReducedMotion,
      rawEmberX,
      rawEmberY,
      rawPetalX,
      rawPetalY,
      rawRotate,
      rawTx,
      rawTy,
    ]
  );

  useEffect(() => {
    syncKinematics(pointerRef.current, activeMode, isHovered);
  }, [activeMode, isHovered, syncKinematics]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const normalized = normalizePointer(event.clientX, event.clientY, rect);
    pointerRef.current = normalized;
    stageRef.current.style.setProperty('--mx', `${((normalized.x + 1) / 2) * 100}%`);
    stageRef.current.style.setProperty('--my', `${((normalized.y + 1) / 2) * 100}%`);
    syncKinematics(normalized, activeMode, true);
  };

  const handlePointerEnter = () => {
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerRef.current = { x: 0, y: 0 };
    syncKinematics({ x: 0, y: 0 }, activeMode, false);
  };

  const handleStarActivate = () => {
    setPulseCount((prev) => prev + 1);
    onCycleMode();
  };

  const handleModeButtonClick = (modeId: RoutingModeId) => {
    setPulseCount((prev) => prev + 1);
    onSelectMode(modeId);
  };

  return (
    <div className="flex flex-col items-center lg:items-end justify-between w-full">
      {/* Interactive Star Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        data-testid="routing-star-stage"
        data-active-mode={activeMode}
        className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[380px] xl:max-w-[430px] aspect-square flex items-center justify-center select-none"
      >
        {/* Minimalist Celestial / Routing Compass Guides */}
        <svg
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Outer hairline ring */}
          <circle
            cx="200"
            cy="200"
            r="174"
            stroke="#F5F1EA"
            strokeOpacity="0.1"
            strokeWidth="1"
          />
          {/* Inner dashed orbital guide */}
          <motion.circle
            cx="200"
            cy="200"
            r="128"
            stroke="#F5F1EA"
            strokeOpacity="0.14"
            strokeWidth="1"
            strokeDasharray="3 7"
            animate={
              prefersReducedMotion
                ? undefined
                : { rotate: activeMode === 'latency' ? 30 : activeMode === 'failover' ? -30 : 0 }
            }
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ originX: '200px', originY: '200px' }}
          />
          {/* Diagonal routing axis matching the star's central channel */}
          <line
            x1="82"
            y1="82"
            x2="318"
            y2="318"
            stroke={mode.primaryPathColor}
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          {/* Cardinal precision ticks */}
          <line x1="200" y1="16" x2="200" y2="30" stroke="#F5F1EA" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="200" y1="370" x2="200" y2="384" stroke="#F5F1EA" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="16" y1="200" x2="30" y2="200" stroke="#F5F1EA" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="370" y1="200" x2="384" y2="200" stroke="#F5F1EA" strokeOpacity="0.28" strokeWidth="1" />

          {/* Orbiting satellites: one per route, the active route's glows brighter */}
          <g className="star-orbit">
            <circle cx="200" cy="26" r="4.5" fill="#FF925C" opacity={activeMode === 'default' ? 1 : 0.45} />
            <circle cx="200" cy="374" r="3" fill="#F5F1EA" opacity={activeMode === 'latency' ? 0.95 : 0.3} />
          </g>
          <g className="star-orbit star-orbit-reverse">
            <circle cx="72" cy="322" r="3.5" fill="#F2B6CD" opacity={activeMode === 'failover' ? 1 : 0.45} />
          </g>
        </svg>

        {/* Soft glow that follows the cursor (position set via CSS variables, no re-render) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full pointer-events-none transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            background: `radial-gradient(circle at var(--mx, 50%) var(--my, 50%), ${mode.primaryPathColor}2e 0%, transparent 46%)`,
          }}
        />

        {/* Click burst: tiny stars fly out along eight directions */}
        {!prefersReducedMotion && pulseCount > 0 && (
          <div key={`burst-${pulseCount}`} aria-hidden="true" className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 8 }, (_, i) => {
              const angle = (i / 8) * Math.PI * 2 + pulseCount;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 -ml-1 -mt-1 w-2 h-2 rounded-full"
                  style={{ backgroundColor: i % 2 ? mode.secondaryPathColor : mode.primaryPathColor }}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 0.95 }}
                  animate={{
                    x: Math.cos(angle) * 150,
                    y: Math.sin(angle) * 150,
                    scale: 0.2,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                />
              );
            })}
          </div>
        )}

        {/* Expanding Routing Ripple on Click / Mode Switch */}
        <AnimatePresence mode="popLayout">
          {!prefersReducedMotion && pulseCount > 0 && (
            <motion.div
              key={pulseCount}
              initial={{ scale: 0.42, opacity: 0.55 }}
              animate={{ scale: 1.04, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-8 rounded-full border pointer-events-none"
              style={{ borderColor: mode.primaryPathColor }}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        {/* Accessible Interactive Star Button */}
        <motion.button
          type="button"
          onClick={handleStarActivate}
          aria-label={copy.buttonAria(copy.routes[activeMode].label)}
          style={{ x: tx, y: ty, rotate }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
          className="group relative z-10 w-[200px] h-[200px] sm:w-[245px] sm:h-[245px] lg:w-[260px] lg:h-[260px] xl:w-[295px] xl:h-[295px] rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] focus-visible:ring-offset-4 focus-visible:ring-offset-[#21182C]"
        >
          <svg
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="star-float w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {/* Subtle luminous core trace visible when hovering or switching routes */}
            <motion.line
              x1="34"
              y1="34"
              x2="86"
              y2="86"
              stroke={mode.primaryPathColor}
              strokeWidth="1.2"
              strokeLinecap="round"
              initial={false}
              animate={{
                pathLength: isHovered ? 1 : 0.45,
                opacity: isHovered ? 0.7 : 0.25,
              }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Upper-Right Path (Ember #FF925C) */}
            <motion.g
              style={{ x: emberX, y: emberY, originX: '60px', originY: '60px' }}
              animate={{
                scale: mode.emberScale,
                opacity: activeMode === 'latency' ? 0.9 : 1,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            >
              <path
                d="M61 11C63.5 42 78 56.5 109 59L55.5 55.5Z"
                fill="#FF925C"
              />
            </motion.g>

            {/* Lower-Left Path (Petal #F2B6CD) */}
            <motion.g
              style={{ x: petalX, y: petalY, originX: '60px', originY: '60px' }}
              animate={{
                scale: mode.petalScale,
                opacity: activeMode === 'default' ? 0.94 : 1,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            >
              <path
                d="M59 109C56.5 78 42 63.5 11 61L64.5 64.5Z"
                fill="#F2B6CD"
              />
            </motion.g>

            {/* Compositor-only Signal Packet Traveling Along the Diagonal Channel on Mode Change / Interaction */}
            {!prefersReducedMotion && (
              <motion.g
                key={`packet-${activeMode}-${pulseCount}`}
                initial={{ x: -24, y: -24, opacity: 0, scale: 0.6 }}
                animate={{
                  x: [-24, 0, 24],
                  y: [-24, 0, 24],
                  opacity: [0, 1, 0],
                  scale: [0.6, 1.1, 0.6],
                }}
                transition={{
                  duration: 0.95,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <circle cx="60" cy="60" r="2.6" fill="#F5F1EA" />
              </motion.g>
            )}
          </svg>
        </motion.button>
      </div>

      {/* Unified Routing Module: Caption + Segmented Tabs + Clear Endpoint Readout */}
      <div className="w-full max-w-[440px] lg:max-w-[390px] xl:max-w-[430px] mt-1 sm:mt-2">
        {/* Clean Unboxed Star Caption */}
        <div className="flex items-center justify-center sm:justify-start text-[10px] sm:text-[11px] font-mono-brand text-[#F5F1EA]/55 px-0.5 pb-3">
          <span>{copy.captionLeft}</span>
        </div>

        {/* Segmented Model Routing Selector */}
        <div className="pt-3.5 border-t border-[#F5F1EA]/12">
          <div
            role="tablist"
            aria-label={copy.tablistAria}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F1EA]/[0.04] border border-[#F5F1EA]/10"
          >
            {ROUTING_MODES.map((item) => {
              const isActive = item.id === activeMode;
              const routeText = copy.routes[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleModeButtonClick(item.id)}
                  className={`relative min-w-0 min-h-[48px] px-2 sm:px-3 py-2 text-center sm:text-left rounded-[8px] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF925C] ${
                    isActive
                      ? 'bg-[#2C213A] text-[#F5F1EA] shadow-[inset_0_1px_0_rgba(245,241,234,0.1)]'
                      : 'text-[#F5F1EA]/60 hover:text-[#F5F1EA]/90 hover:bg-[#F5F1EA]/[0.04]'
                  }`}
                >
                  <span className="block text-[12px] font-medium tracking-tight whitespace-nowrap truncate">
                    {routeText.shortLabel}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] text-[#F5F1EA]/55 truncate mt-0.5">
                    {routeText.strategy}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="active-route-indicator"
                      className="absolute inset-x-3 bottom-0 h-[2px] rounded-full"
                      style={{ backgroundColor: item.primaryPathColor }}
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Route Detail Readout — unobstructed API URL on all widths */}
          <div className="mt-3.5 px-1 min-h-[64px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode.id}-${copy.routes[mode.id].shortLabel}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 font-mono-brand">
                  <span className="text-[11px] sm:text-xs text-[#FF925C] break-all sm:truncate">
                    {mode.endpointPath}
                  </span>
                  <span className="text-[#F2B6CD] shrink-0 uppercase text-[10px] tracking-[0.14em]">
                    {copy.routes[mode.id].roleLabel}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#F5F1EA]/70">
                  {copy.routes[mode.id].summary}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
