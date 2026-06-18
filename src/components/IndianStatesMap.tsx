/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Compass } from 'lucide-react';
import { RegionalZone } from '../types';

interface IndianStatesMapProps {
  activeZone: RegionalZone;
  mysteryStateName?: string;
  showCorrectState?: boolean;
}

export const IndianStatesMap: React.FC<IndianStatesMapProps> = React.memo(({
  activeZone,
  mysteryStateName = 'Mystery State',
  showCorrectState = false,
}) => {
  // Define coordinates and path vectors for a beautifully stylized, responsive schematic map of Indian Zones:
  // Designed in an elegant structural box.
  const zonesInfo = [
    {
      id: 'North' as RegionalZone,
      color: 'fill-cyan-500/20 stroke-cyan-500 dark:fill-cyan-500/10 dark:stroke-cyan-400',
      activeColor: 'fill-cyan-500/60 stroke-cyan-400 dark:fill-cyan-400/30 dark:stroke-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]',
      label: 'Northern Zone',
      // SVG path representation of Northern region
      d: 'M 100 20 L 150 20 L 160 50 L 180 80 L 160 120 L 120 120 L 90 90 L 80 50 Z',
      dotX: 130,
      dotY: 60,
    },
    {
      id: 'Central' as RegionalZone,
      color: 'fill-indigo-500/20 stroke-indigo-500 dark:fill-indigo-500/10 dark:stroke-indigo-400',
      activeColor: 'fill-indigo-500/60 stroke-indigo-400 dark:fill-indigo-400/30 dark:stroke-indigo-300 drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]',
      label: 'Central Zone',
      d: 'M 120 120 L 160 120 L 190 140 L 180 180 L 115 180 L 105 150 Z',
      dotX: 145,
      dotY: 150,
    },
    {
      id: 'West' as RegionalZone,
      color: 'fill-amber-500/20 stroke-amber-500 dark:fill-amber-500/10 dark:stroke-amber-400',
      activeColor: 'fill-amber-500/60 stroke-amber-400 dark:fill-amber-400/30 dark:stroke-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]',
      label: 'Western Zone',
      d: 'M 80 120 L 120 120 L 105 150 L 115 180 L 75 190 L 40 180 L 40 140 L 60 140 Z',
      dotX: 80,
      dotY: 155,
    },
    {
      id: 'East' as RegionalZone,
      color: 'fill-emerald-500/20 stroke-emerald-500 dark:fill-emerald-500/10 dark:stroke-emerald-400',
      activeColor: 'fill-emerald-500/60 stroke-emerald-400 dark:fill-emerald-400/30 dark:stroke-emerald-300 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]',
      label: 'Eastern Zone',
      d: 'M 160 120 L 210 120 L 220 140 L 240 160 L 210 200 L 180 180 L 190 140 Z',
      dotX: 200,
      dotY: 150,
    },
    {
      id: 'Northeast' as RegionalZone,
      color: 'fill-rose-500/20 stroke-rose-500 dark:fill-rose-500/10 dark:stroke-rose-400',
      activeColor: 'fill-rose-500/60 stroke-rose-400 dark:fill-rose-400/30 dark:stroke-rose-300 drop-shadow-[0_0_8px_rgba(251,113,133,0.5)]',
      label: 'Northeast Zone',
      d: 'M 210 120 L 230 115 L 245 100 L 285 100 L 290 130 L 270 160 L 240 160 L 220 140 Z',
      dotX: 255,
      dotY: 125,
    },
    {
      id: 'South' as RegionalZone,
      color: 'fill-teal-500/20 stroke-teal-500 dark:fill-teal-500/10 dark:stroke-teal-400',
      activeColor: 'fill-teal-500/60 stroke-teal-400 dark:fill-teal-400/30 dark:stroke-teal-300 drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]',
      label: 'Southern Zone',
      d: 'M 115 180 L 180 185 L 170 230 L 150 280 L 140 280 L 110 230 L 75 190 Z',
      dotX: 135,
      dotY: 228,
    }
  ];

  return (
    <div 
      className="relative flex flex-col items-center bg-white/80 dark:bg-slate-900/40 border-2 border-slate-200 dark:border-slate-800 rounded-3xl p-4 w-full h-[320px] justify-center overflow-hidden shadow-sm"
      id="states-map-container"
    >
      <div className="absolute top-3 left-3 flex items-center gap-1.5 text-[9px] font-mono text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-805 px-2.5 py-1 rounded-lg font-bold">
        <Compass size={11} className="text-rose-500 animate-spin-slow" />
        <span>REGIONAL SECTOR</span>
      </div>

      {/* SVG Canvas Map */}
      <svg
        viewBox="20 10 280 280"
        className="w-full h-full max-w-[260px] max-h-[260px] drop-shadow-xl"
        role="img"
        aria-label={`Visual map of India. Highlighted zone is ${activeZone}`}
        id="indian-zones-svg"
      >
        <g id="map-paths">
          {zonesInfo.map((z) => {
            const isActive = z.id === activeZone;
            return (
              <motion.path
                key={z.id}
                d={z.d}
                className={`transition-all duration-500 stroke-[1.5] cursor-default ${isActive ? z.activeColor : z.color}`}
                initial={{ opacity: 0.7, scale: 0.98 }}
                animate={isActive ? {
                  opacity: 1,
                  scale: 1,
                } : {
                  opacity: 0.7,
                  scale: 0.98,
                }}
                transition={{ duration: 0.3 }}
              />
            );
          })}
        </g>

        {/* Pulsing Target Pin for mystery state */}
        {zonesInfo.map((z) => {
          if (z.id !== activeZone) return null;
          return (
            <g key={`pin-${z.id}`}>
              {/* Outer halo */}
              <circle
                cx={z.dotX}
                cy={z.dotY}
                r="12"
                className="fill-none stroke-rose-500/40 stroke-2"
              >
                <animate
                  attributeName="r"
                  values="4;15;4"
                  dur="2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="1;0;1"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
              {/* Core point */}
              <circle
                cx={z.dotX}
                cy={z.dotY}
                r="4.5"
                className="fill-rose-500 stroke-white stroke-1"
              />
            </g>
          );
        })}
      </svg>

      {/* Region Status Label */}
      <div 
        className="absolute bottom-3 text-center bg-white/90 dark:bg-slate-950/85 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-1.5 shadow-sm max-w-[90%]"
        id="map-status-overlay"
      >
        <p className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none mb-1">
          Mystery Location
        </p>
        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
          📍 {activeZone}ern India{' '}
          {showCorrectState && (
            <span className="text-rose-500 dark:text-rose-400 font-black">({mysteryStateName})</span>
          )}
        </p>
      </div>
    </div>
  );
});

IndianStatesMap.displayName = 'IndianStatesMap';
