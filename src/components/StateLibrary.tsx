/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, BookOpen, Compass, MapPin, Sparkles, 
  ChevronRight, Calendar, ArrowUpRight, HelpCircle, Eye
} from 'lucide-react';
import { IndianState, RegionalZone } from '../types';
import { INDIAN_STATES_DATA } from '../data/statesData';
import { audioEngine } from './AudioEngine';

interface StateLibraryProps {
  onBackToMenu: () => void;
  statesList?: IndianState[];
}

export const StateLibrary: React.FC<StateLibraryProps> = ({ onBackToMenu, statesList }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<RegionalZone | 'ALL'>('ALL');
  const [expandedStateId, setExpandedStateId] = useState<string | null>(null);
  const states = statesList && statesList.length > 0 ? statesList : INDIAN_STATES_DATA;

  // Filter state library data using useMemo
  const filteredStates = useMemo(() => {
    return states.filter((state) => {
      const matchSearch =
        state.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        state.capital.toLowerCase().includes(searchQuery.toLowerCase()) ||
        state.languages.some((l) => l.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchZone = selectedZone === 'ALL' || state.zone === selectedZone;

      return matchSearch && matchZone;
    });
  }, [searchQuery, selectedZone]);

  const handleCardClick = (id: string) => {
    audioEngine.playClick();
    if (expandedStateId === id) {
      setExpandedStateId(null);
    } else {
      setExpandedStateId(id);
    }
  };

  const zoneColors = (zone: RegionalZone) => {
    switch (zone) {
      case 'North': return 'bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border-cyan-100 dark:border-cyan-950/20';
      case 'South': return 'bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 border-teal-100 dark:border-teal-950/20';
      case 'East': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-950/20';
      case 'West': return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-950/20';
      case 'Northeast': return 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-950/20';
      case 'Central': return 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-950/20';
    }
  };

  return (
    <div 
      className="w-full max-w-5xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100 flex flex-col gap-4 font-sans"
      id="state-library-screen"
    >
      {/* Header designed as a modern Bento Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 text-white">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">States of India Encyclopedia</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1.5 leading-none">Complete Reference Study Section</p>
          </div>
        </div>
        <button
          onClick={() => {
            audioEngine.playClick();
            onBackToMenu();
          }}
          className="px-4.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-805 text-slate-700 dark:text-slate-300 hover:bg-slate-205 dark:hover:bg-slate-700 transition cursor-pointer"
          id="library-back-btn"
        >
          ← Return Home
        </button>
      </header>

      {/* SEARCH AND FILTERS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="relative md:col-span-12 lg:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search names, capitals, or languages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-sm py-3.5 pl-10 pr-4 bg-white/80 dark:bg-slate-955 border-2 border-slate-200 dark:border-slate-800 focus:border-emerald-555 dark:focus:border-emerald-500 rounded-xl outline-none dark:text-white font-semibold transition"
            id="library-search-input"
          />
        </div>

        <div className="md:col-span-12 lg:col-span-7 flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin" role="radiogroup" aria-label="Filter by regional zone">
          <button
            onClick={() => {
              audioEngine.playClick();
              setSelectedZone('ALL');
            }}
            className={`px-3 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
              selectedZone === 'ALL'
                ? 'bg-emerald-650 dark:bg-emerald-600 text-white border-emerald-600'
                : 'bg-white/80 dark:bg-slate-955 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-805 hover:border-slate-350'
            }`}
            role="radio"
            aria-checked={selectedZone === 'ALL'}
          >
            🌍 All Zones
          </button>
          {(['North', 'South', 'West', 'East', 'Central', 'Northeast'] as RegionalZone[]).map((zone) => (
            <button
              key={zone}
              onClick={() => {
                audioEngine.playClick();
                setSelectedZone(zone);
              }}
              className={`px-3 py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                selectedZone === zone
                  ? 'bg-emerald-650 dark:bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white/80 dark:bg-slate-955 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-805 hover:border-slate-350'
              }`}
              role="radio"
              aria-checked={selectedZone === zone}
            >
              {zone}
            </button>
          ))}
        </div>
      </div>

      {/* DYNAMIC RESULTS COUNT */}
      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-wider block">
        📚 CATALOGUED INDICES: {filteredStates.length} / {INDIAN_STATES_DATA.length} STATES FOUND
      </span>

      {/* STATE GRID */}
      <div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        id="state-library-grid"
      >
        <AnimatePresence mode="popLayout">
          {filteredStates.map((state) => {
            const isExpanded = expandedStateId === state.id;
            return (
              <motion.div
                key={state.id}
                layoutId={`card-${state.id}`}
                layout="position"
                onClick={() => handleCardClick(state.id)}
                className={`bg-white/80 dark:bg-slate-900/40 border transition-all rounded-3xl cursor-pointer select-none relative overflow-hidden group ${
                  isExpanded 
                    ? 'ring-2 ring-emerald-500/50 border-emerald-500/40 md:col-span-2 lg:col-span-3 shadow-md' 
                    : 'border-slate-250 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/35 shadow-sm'
                }`}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(state.id);
                  }
                }}
                role="button"
                aria-expanded={isExpanded}
              >
                {/* Visual Accent Bar */}
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-400" />

                {/* Card Outer Details */}
                <div className="p-5 md:p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className={`inline-block text-[9px] px-2 py-0.5 rounded-lg font-bold uppercase tracking-widest border mb-2 shadow-sm ${zoneColors(state.zone)}`}>
                        {state.zone} Zone
                      </span>
                      <h2 className="text-lg font-extrabold dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                        {state.name}
                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                          {state.id}
                        </span>
                      </h2>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50 text-slate-400">
                      <ChevronRight size={16} className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-90 text-emerald-500' : ''}`} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span className="flex items-center gap-1 font-semibold">
                      <MapPin size={12} className="text-emerald-500" />
                      Capital: <b className="font-extrabold text-slate-750 dark:text-slate-200">{state.capital}</b>
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      🗣️ {state.languages.slice(0, 2).join(', ')}
                    </span>
                  </div>

                  {!isExpanded && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3 font-semibold flex items-center gap-1 bg-slate-50/50 dark:bg-slate-950/30 p-2.5 rounded-xl border border-slate-200 dark:border-slate-805 leading-none">
                      <Eye size={12} className="text-emerald-500 shrink-0" />
                      <span>Click card to explore details.</span>
                    </p>
                  )}

                  {/* Expanded detail wrapper */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-805"
                      >
                        {/* 3 Column info dashboard */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-slate-700 dark:text-slate-300">
                          
                          {/* Column 1: Clues list */}
                          <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-805 space-y-4">
                            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-805 pb-3">
                              <HelpCircle size={14} className="text-emerald-500" />
                              <span>Dynamic Clue Deck</span>
                            </h3>

                            <div className="space-y-3.5">
                              <div>
                                <p className="text-[9px] font-mono font-bold text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-150 w-fit mb-2">Easy Clues</p>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                  {state.clues.easy.map((clue, index) => (
                                    <li key={`easy-clue-${index}`}>{clue}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="border-t border-slate-100 dark:border-slate-900/50 my-2"></div>

                              <div>
                                <p className="text-[9px] font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded border border-amber-150 w-fit mb-2">Medium Clues</p>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                  {state.clues.medium.map((clue, index) => (
                                    <li key={`med-clue-${index}`}>{clue}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="border-t border-slate-100 dark:border-slate-900/50 my-2"></div>

                              <div>
                                <p className="text-[9px] font-mono font-bold text-rose-650 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded border border-rose-150 w-fit mb-2">Hard Clues</p>
                                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                                  {state.clues.hard.map((clue, index) => (
                                    <li key={`hard-clue-${index}`}>{clue}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Column 2: Landmarks & Highlights */}
                          <div className="bg-slate-50 dark:bg-slate-950/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-805 space-y-4">
                            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-805 pb-3">
                              <Compass size={14} className="text-teal-500" />
                              <span>Geographics & Culture</span>
                            </h3>

                            <div className="space-y-4 text-xs font-semibold leading-relaxed">
                              <div>
                                <span className="block text-[9px] font-mono uppercase text-slate-400 dark:text-slate-500 font-bold mb-1">Chief Geographic Feature</span>
                                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-805">{state.chiefGeographicFeature}</p>
                              </div>
                              
                              <div>
                                <span className="block text-[9px] font-mono uppercase text-slate-400 dark:text-slate-500 font-bold mb-1">Statewide Festival</span>
                                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-805">🎉 {state.majorFestival}</p>
                              </div>

                              <div>
                                <span className="block text-[9px] font-mono uppercase text-slate-400 dark:text-slate-505 font-bold mb-1">Official Written Languages</span>
                                <p className="text-sm font-extrabold text-slate-850 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-805">🗣️ {state.languages.join(', ')}</p>
                              </div>
                            </div>
                          </div>

                          {/* Column 3: Fun fact & Spots */}
                          <div className="bg-slate-50 dark:bg-slate-955/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-805 flex flex-col justify-between gap-4">
                            <div className="space-y-4">
                              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-205 dark:border-slate-805 pb-3">
                                <Sparkles size={14} className="text-indigo-500" />
                                <span>Trivia Insights</span>
                              </h3>

                              <blockquote className="text-xs italic font-bold leading-relaxed text-slate-650 dark:text-slate-300 bg-indigo-50/30 dark:bg-indigo-950/15 p-4 rounded-xl border-l-4 border-indigo-500">
                                "{state.funFact}"
                              </blockquote>
                            </div>

                            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
                              <span className="block text-[9px] font-mono uppercase text-slate-400 dark:text-slate-505 font-bold mb-2.5">Signature Landscapes</span>
                              <div className="flex flex-wrap gap-1.5">
                                {state.touristSpots.map((spot, i) => (
                                  <span 
                                    key={i} 
                                    className="inline-block text-[10px] font-bold bg-white dark:bg-slate-900 dark:text-slate-300 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg shadow-sm"
                                  >
                                    📍 {spot}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

    </div>
  );
};
