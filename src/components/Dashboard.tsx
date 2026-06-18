/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Compass, Trophy, BookOpen, Volume2, VolumeX, Sun, Moon, Sparkles, Shield, User, Zap
} from 'lucide-react';
import { Difficulty } from '../types';
import { audioEngine } from './AudioEngine';

interface DashboardProps {
  playerName: string;
  onChangeName: (name: string) => void;
  onStartGame: (difficulty: Difficulty) => void;
  onOpenLeaderboard: () => void;
  onOpenLibrary: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  currentUser?: any;
  isAdmin?: boolean;
  onOpenAuthModal?: () => void;
  onOpenAdminPanel?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  playerName,
  onChangeName,
  onStartGame,
  onOpenLeaderboard,
  onOpenLibrary,
  isDarkMode,
  onToggleTheme,
  currentUser,
  isAdmin,
  onOpenAuthModal,
  onOpenAdminPanel,
}) => {
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>('EASY');
  const [soundOn, setSoundOn] = useState(audioEngine.isSoundEnabled());
  const [nameError, setNameError] = useState('');

  const toggleSound = () => {
    const newVal = !soundOn;
    setSoundOn(newVal);
    audioEngine.setSoundEnabled(newVal);
    if (newVal) audioEngine.playClick();
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    
    // Sanitize input to allow alphanumeric key text characters only
    const sanitized = rawVal.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 15);
    onChangeName(sanitized);

    if (sanitized.trim().length === 0) {
      setNameError('Scholar name cannot be blank.');
    } else {
      setNameError('');
    }
  };

  const handleStartGameClick = () => {
    if (playerName.trim().length === 0) {
      audioEngine.playError();
      setNameError('Please set a scholar name before launching the challenge.');
      return;
    }
    audioEngine.playSuccess();
    onStartGame(selectedDiff);
  };

  const diffModes = [
    {
      id: 'EASY' as Difficulty,
      title: '🟢 Easy Explorer',
      timer: '45 seconds',
      clues: 'Easiest hints first',
      options: 'Multiple Choice (4 entries)',
      multiplier: '1.0x score multiplier',
      description: 'Ideal starting point to memorize India\'s capitals and core sights.',
      shadow: 'hover:shadow-emerald-500/10 hover:border-emerald-500/30 dark:hover:border-emerald-500/40',
      activeColor: 'ring-2 ring-emerald-500 border-emerald-500 dark:border-emerald-400 bg-emerald-500/[0.03]'
    },
    {
      id: 'MEDIUM' as Difficulty,
      title: '🟡 Medium Scholar',
      timer: '30 seconds',
      clues: 'Medium & cultural hints',
      options: 'Multiple Choice (2 entries)',
      multiplier: '2.0x score multiplier',
      description: 'Geographic and festival clues are harder. Blurs capital clues!',
      shadow: 'hover:shadow-amber-500/10 hover:border-amber-500/30 dark:hover:border-amber-500/40',
      activeColor: 'ring-2 ring-amber-500 border-amber-500 dark:border-amber-400 bg-amber-500/[0.03]'
    },
    {
      id: 'HARD' as Difficulty,
      title: '🔴 Grand Historian',
      timer: '20 seconds',
      clues: 'Ancient & niche notes first',
      options: 'Keyboard text-typing guess',
      multiplier: '3.5x score multiplier',
      description: 'Zero options. Type-to-guess with dynamic auto-suggestions inside.',
      shadow: 'hover:shadow-rose-500/10 hover:border-rose-500/30 dark:hover:border-rose-500/40',
      activeColor: 'ring-2 ring-rose-500 border-rose-500 dark:border-rose-400 bg-rose-500/[0.03]'
    }
  ];

  return (
    <div 
      className="max-w-5xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100 flex flex-col gap-4 font-sans"
      id="dashboard-root"
    >
      {/* Settings Top Floating Bar embedded in modern Bento Header */}
      <header className="flex items-center justify-between bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white">
            <Compass className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">Which State Am I?</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1.5 leading-none">India Geographic Challenge</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              audioEngine.playClick();
              if (onOpenAuthModal) onOpenAuthModal();
            }}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-805 transition cursor-pointer select-none ${
              currentUser 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/20 max-w-[120px] sm:max-w-[200px]' 
                : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-slate-705 text-indigo-650 dark:text-indigo-400'
            }`}
            id="auth-status-header-btn"
          >
            <User size={13} className={currentUser ? "text-emerald-500 animate-pulse" : "text-indigo-500"} />
            <span className="hidden sm:inline truncate">
              {currentUser ? currentUser.email : 'Scholar Guest'}
            </span>
            {!currentUser && <span className="inline sm:hidden">Login</span>}
          </button>
          
          <button
            onClick={toggleSound}
            className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-805 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-705 transition cursor-pointer animate-none"
            aria-label={soundOn ? 'Disable Sound Signals' : 'Enable Sound Signals'}
            id="toggle-sound-btn"
          >
            {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          
          <button
            onClick={() => {
              audioEngine.playClick();
              onToggleTheme();
            }}
            className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-805 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-705 transition cursor-pointer animate-none"
            aria-label={isDarkMode ? 'Toggle Light Layout' : 'Toggle Dark Layout'}
            id="toggle-theme-btn"
          >
            {isDarkMode ? <Sun size={18} className="text-amber-500" /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Bento Main Grid Content */}
      <main className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Play Setup Column (Bento Card spanning 8 columns) */}
        <section className="col-span-12 md:col-span-8 bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col justify-between gap-6 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <User size={14} className="text-indigo-505" />
              Scholar Quest Profile
            </h3>
            
            {/* Name Setup Form Box */}
            <div className="space-y-2 mb-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter scholar pseudonym (e.g. GangaRanger)"
                  value={playerName}
                  onChange={handleNameChange}
                  maxLength={15}
                  className={`w-full text-base font-semibold py-3.5 px-4 bg-slate-50 dark:bg-slate-950 border-2 ${
                    nameError 
                      ? 'border-rose-500 focus:border-rose-600' 
                      : 'border-slate-200 dark:border-slate-800 focus:border-indigo-550 dark:focus:border-indigo-500'
                  } rounded-xl focus:outline-none transition-all dark:text-white`}
                  id="scholar-name-input"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400">
                  {playerName.length}/15
                </span>
              </div>
              {nameError && (
                <p className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                  ⚠️ {nameError}
                </p>
              )}
            </div>

            {/* Difficulty Cards */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Zap size={14} className="text-amber-500" />
                Select Quiz Tier
              </label>

              <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Select difficulty level">
                {diffModes.map((mode) => {
                  const isActive = selectedDiff === mode.id;
                  return (
                    <div
                      key={mode.id}
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedDiff(mode.id);
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                        isActive 
                          ? 'border-indigo-500/55 dark:border-indigo-400/60 bg-indigo-50/20 dark:bg-indigo-950/15 shadow-sm' 
                          : 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-250/60 dark:border-slate-805 hover:border-slate-350 dark:hover:border-slate-700'
                      }`}
                      role="radio"
                      aria-checked={isActive}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedDiff(mode.id);
                        }
                      }}
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          {mode.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal font-medium">
                          {mode.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 items-center lg:flex-col lg:items-end text-[10px] font-mono font-bold">
                        <span className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-amber-600 dark:text-amber-400">
                          ⏱️ {mode.timer}
                        </span>
                        <span className="bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-slate-500 dark:text-slate-300">
                          💡 {mode.clues}
                        </span>
                        <span className="bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-indigo-600 dark:text-indigo-400">
                          ✖️ {mode.multiplier}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Launch Action (styled as bento highlight primary trigger button) */}
          <button
            onClick={handleStartGameClick}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold py-4 px-6 rounded-xl shadow-lg shadow-indigo-600/20 transition-all text-base transform hover:-translate-y-0.5 cursor-pointer text-center flex items-center justify-center gap-2 mt-4"
            id="start-challenge-btn"
          >
            Launch Quest Challenge 🚀
          </button>
        </section>

        {/* Side Actions Column (Bento Cards spanning 4 columns) */}
        <div className="col-span-12 md:col-span-4 flex flex-col gap-4">
          {/* Secondary Encyclopedia Link Card */}
          <div 
            onClick={() => {
              audioEngine.playClick();
              onOpenLibrary();
            }}
            className="flex-1 bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-emerald-500/50 group cursor-pointer transition shadow-sm bg-gradient-to-br from-emerald-550/[0.03] to-transparent"
            id="open-library-card"
          >
            <div className="space-y-4">
              <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl w-fit group-hover:scale-105 transition-transform border border-emerald-500/20">
                <BookOpen size={22} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                  States Encyclopedia
                  <span className="text-xs group-hover:translate-x-1 transition-transform">↗</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-2">
                  Study capitals, languages, regional zones, and obscure facts about all 28 states of India. Excellent prep mode!
                </p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 mt-6 text-[10px] font-mono uppercase font-bold text-emerald-650 dark:text-emerald-400">
              📖 REVISION SECTOR
            </div>
          </div>

          {/* Secondary Leaderboard Link Card */}
          <div 
            onClick={() => {
              audioEngine.playClick();
              onOpenLeaderboard();
            }}
            className="flex-1 bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-indigo-500/50 group cursor-pointer transition shadow-sm bg-gradient-to-br from-indigo-550/[0.03] to-transparent"
            id="open-leaderboard-card"
          >
            <div className="space-y-4">
              <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl w-fit group-hover:scale-105 transition-transform border border-indigo-500/20">
                <Trophy size={22} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                  HighScore Records
                  <span className="text-xs group-hover:translate-x-1 transition-transform">↗</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-2">
                  View local peak scores, win streaks, and records from other geographical scholars.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 mt-6 text-[10px] font-mono uppercase font-bold text-indigo-650 dark:text-indigo-400">
              🏆 RANKINGS SECTOR
            </div>
          </div>

          {/* Secure Administrative Trigger Sector */}
          {isAdmin && (
            <div 
              onClick={() => {
                audioEngine.playClick();
                if (onOpenAdminPanel) onOpenAdminPanel();
              }}
              className="flex-1 bg-white/10 dark:bg-slate-900/40 border-2 border-dashed border-rose-500/30 hover:border-rose-500/80 rounded-3xl p-6 flex flex-col justify-between group cursor-pointer transition shadow-md bg-gradient-to-br from-rose-500/[0.04] to-transparent"
              id="open-admin-portal-card"
            >
              <div className="space-y-4">
                <div className="p-3 bg-rose-500/10 text-rose-550 dark:text-rose-455 rounded-2xl w-fit group-hover:scale-105 transition-transform border border-rose-500/20">
                  <Shield size={22} className="text-rose-500" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-rose-500 dark:group-hover:text-rose-400 transition-colors flex items-center gap-1.5 text-left">
                    Admin Portal (Active)
                    <span className="text-xs group-hover:translate-x-1 transition-transform">↗</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-2 text-left">
                    Authorized Access: add, rewrite, or purge states, capitals, maps indexes, and associated progressive clues.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-rose-500/20 mt-6 text-[10px] font-mono uppercase font-bold text-rose-600 dark:text-rose-400 text-left">
                🔒 SECURITY PRIVILEGE ENABLED
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Beautiful Bento Horizontal Fact Card */}
      <footer className="grid grid-cols-1 md:grid-cols-12 bg-indigo-950/15 border border-indigo-500/15 rounded-2xl p-5 md:p-6 items-center justify-between gap-4 shadow-sm mt-2">
        <div className="col-span-12 md:col-span-8 flex items-center gap-4">
          <div className="h-14 w-14 bg-white/50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center text-indigo-550 shrink-0">
            <Sparkles size={20} className="text-indigo-500 animate-pulse" />
          </div>
          <div className="space-y-1 text-left">
            <span className="text-[10px] font-bold text-indigo-655 dark:text-indigo-400 uppercase tracking-widest leading-none">REGIONAL TRIVIA FACT</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              India consists of exactly 28 states and 8 union territories, spanning six regional climates. Every state houses unique local scripts, state symbols, and ancient borders.
            </p>
          </div>
        </div>
        <div className="col-span-12 md:col-span-4 flex justify-end gap-3 font-mono text-[9px] text-slate-400">
          <span className="flex items-center gap-1.5"><div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div> CLIENT CACHE ACTIVE</span>
          <span className="flex items-center gap-1.5"><div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div> AUDIO ENGINE LOADED</span>
        </div>
      </footer>
    </div>
  );
};
