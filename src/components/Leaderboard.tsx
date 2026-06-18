/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Search, Trash2, Calendar, Award, Zap, Crosshair } from 'lucide-react';
import { HighScore, Difficulty } from '../types';
import { audioEngine } from './AudioEngine';

interface LeaderboardProps {
  scores: HighScore[];
  onClearLeaderboard: () => void;
  onBackToMenu: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  scores,
  onClearLeaderboard,
  onBackToMenu,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'score' | 'streak' | 'accuracy'>('score');

  // Filter and sort scores based on criteria
  const filteredScores = useMemo(() => {
    let result = [...scores];

    // Filter by difficulty
    if (selectedDifficulty !== 'ALL') {
      result = result.filter((s) => s.difficulty === selectedDifficulty);
    }

    // Filter by search name
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      result = result.filter((s) => s.playerName.toLowerCase().includes(query));
    }

    // Sort accordingly
    result.sort((a, b) => {
      if (sortBy === 'score') {
        if (b.score !== a.score) return b.score - a.score;
        return b.accuracy - a.accuracy; // Tie breaker
      } else if (sortBy === 'streak') {
        return b.maxStreak - a.maxStreak;
      } else {
        return b.accuracy - a.accuracy;
      }
    });

    return result;
  }, [scores, searchTerm, selectedDifficulty, sortBy]);

  const handleClearClick = () => {
    if (window.confirm('Are you absolute sure you want to clear the entire highscore board? This action is irreversible.')) {
      audioEngine.playError();
      onClearLeaderboard();
    }
  };

  const difficultyColors = (diff: Difficulty) => {
    switch (diff) {
      case 'EASY':
        return 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/40 dark:text-cyan-400 border-cyan-100 dark:border-cyan-950/55';
      case 'MEDIUM':
        return 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-100 dark:border-amber-950/55';
      case 'HARD':
        return 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border-rose-100 dark:border-rose-950/55';
    }
  };

  return (
    <div 
      className="w-full max-w-5xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100 flex flex-col gap-4 font-sans"
      id="leaderboard-screen"
    >
      {/* Header Card (designed as a modern Bento Header) */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">Scholar High Scores</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1.5 leading-none">Hall of Fame Records</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {scores.length > 0 && (
            <button
              onClick={handleClearClick}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-650 hover:bg-rose-500/10 dark:text-rose-455 dark:hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
              title="Reset scores history"
              id="clear-scores-btn"
            >
              <Trash2 size={14} />
              Reset All
            </button>
          )}
          <button
            onClick={() => {
              audioEngine.playClick();
              onBackToMenu();
            }}
            className="px-4.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-805 text-slate-700 dark:text-slate-300 hover:bg-slate-205 dark:hover:bg-slate-700 transition cursor-pointer"
            id="back-to-menu-btn"
          >
            ← Return Home
          </button>
        </div>
      </header>

      {/* Grid: Filters Box & Main Leaderboard Table */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Left Column: Side Controls Box */}
        <div className="lg:col-span-1 space-y-4 bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm">
          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">
              Difficulty Tier
            </label>
            <div className="flex flex-row flex-wrap lg:flex-col gap-2" role="radiogroup" aria-label="Filter difficulty">
              {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedDifficulty(diff);
                  }}
                  className={`flex-1 lg:flex-none px-3 py-2 text-left rounded-xl text-xs font-bold border transition cursor-pointer ${
                    selectedDifficulty === diff
                      ? 'bg-indigo-650 dark:bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-505 dark:text-slate-400 border-slate-200 dark:border-slate-805 hover:border-slate-350 dark:hover:border-slate-700'
                  }`}
                  role="radio"
                  aria-checked={selectedDifficulty === diff}
                >
                  {diff === 'ALL' ? '🌍 All Tiers' : diff}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200/50 dark:border-slate-805/50 my-1"></div>

          <div>
            <label className="block text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3">
              Metric Sort
            </label>
            <div className="flex flex-row flex-wrap lg:flex-col gap-2" role="radiogroup" aria-label="Sort metric">
              {[
                { id: 'score', label: '🏆 High Score', icon: Award },
                { id: 'streak', label: '⚡ Max Streak', icon: Zap },
                { id: 'accuracy', label: '🎯 Accuracy', icon: Crosshair },
              ].map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      audioEngine.playClick();
                      setSortBy(item.id as 'score' | 'streak' | 'accuracy');
                    }}
                    className={`flex-1 lg:flex-none inline-flex items-center gap-2 px-3 py-2 text-left rounded-xl text-xs font-bold border transition cursor-pointer ${
                      sortBy === item.id
                        ? 'bg-indigo-650 dark:bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-505 dark:text-slate-400 border-slate-200 dark:border-slate-805 hover:border-slate-355 dark:hover:border-slate-700'
                    }`}
                    role="radio"
                    aria-checked={sortBy === item.id}
                  >
                    <IconComp size={13} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Leaderboard List */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Filter scholar names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm py-3.5 pl-10 pr-4 bg-white/80 dark:bg-slate-955 border-2 border-slate-200 dark:border-slate-800 focus:border-indigo-550 dark:focus:border-indigo-500 rounded-xl outline-none dark:text-white font-semibold transition"
              id="leaderboard-search"
            />
          </div>

          {/* Scores Table */}
          <div className="bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <AnimatePresence mode="popLayout">
              {filteredScores.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-12 text-center"
                >
                  <p className="text-sm font-bold text-slate-400 dark:text-slate-500">
                    No matching records discovered.
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-600 mt-1.5 font-medium">
                    Try altering filters or jump into gameplay to lock your first high score!
                  </p>
                </motion.div>
              ) : (
                <div className="divide-y divide-slate-200/50 dark:divide-slate-805">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-2 px-6 py-4 text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-505 font-black bg-slate-500/[0.02] dark:bg-slate-950/20">
                    <span className="col-span-2 text-center font-bold">Rank</span>
                    <span className="col-span-4 pl-1">Scholar</span>
                    <span className="col-span-2 text-center">Tier</span>
                    <span className="col-span-2 text-center">Streak</span>
                    <span className="col-span-2 text-right">Score</span>
                  </div>

                  <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-200/40 dark:divide-slate-805/50">
                    {filteredScores.map((score, idx) => {
                      const rank = idx + 1;
                      const isTop3 = rank <= 3;
                      const badgeBg = 
                        rank === 1 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-500/20' :
                        rank === 2 ? 'bg-slate-105 text-slate-700 dark:bg-slate-800/40 dark:text-slate-350 border border-slate-500/20' :
                        rank === 3 ? 'bg-yellow-50 text-amber-850 dark:bg-orange-950/40 dark:text-orange-400 border border-orange-500/25' :
                        'bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400 border border-slate-200 dark:border-slate-800';
                      
                      const rowBorder = isTop3 
                        ? 'border-l-4 border-l-amber-500 bg-amber-500/[0.01]' 
                        : 'border-l-4 border-l-transparent hover:bg-slate-55/65 dark:hover:bg-slate-950/20';

                      return (
                        <motion.div
                          key={score.id}
                          layout
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className={`grid grid-cols-12 items-center gap-2 px-6 py-4.5 transition-colors ${rowBorder}`}
                        >
                          {/* Rank Circle */}
                          <div className="col-span-2 flex justify-center">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black font-mono shadow-sm ${badgeBg}`}>
                              {rank}
                            </span>
                          </div>

                          {/* Profile details */}
                          <div className="col-span-4 pl-1 min-w-0">
                            <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5">
                              {score.playerName}
                              {isTop3 && <span className="text-xs">👑</span>}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-450 dark:text-slate-500 font-bold mt-0.5">
                              <Calendar size={10} />
                              {new Date(score.date).toLocaleDateString(undefined, { 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </span>
                          </div>

                          {/* Difficulty Tag */}
                          <div className="col-span-2 text-center">
                            <span className={`inline-block text-[10px] px-2 py-0.5 rounded-lg font-bold border ${difficultyColors(score.difficulty)}`}>
                              {score.difficulty}
                            </span>
                          </div>

                          {/* Max Streak & accuracy description combo */}
                          <div className="col-span-2 text-center">
                            <span className="text-xs font-mono font-bold text-rose-500 dark:text-rose-400 block">
                              🔥 {score.maxStreak}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold tracking-tight block">
                              🎯 {Math.round(score.accuracy)}%
                            </span>
                          </div>

                          {/* Final Score */}
                          <div className="col-span-2 text-right">
                            <span className="text-sm font-black font-mono text-amber-600 dark:text-amber-400 block">
                              {score.score} pts
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
};
