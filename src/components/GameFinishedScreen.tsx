/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, RefreshCw, Award, Zap, Crosshair, Sparkles, Save, Map, Share2, Twitter, Facebook } from 'lucide-react';
import { Difficulty, HighScore } from '../types';
import { audioEngine } from './AudioEngine';

interface GameFinishedScreenProps {
  playerName: string;
  finalScore: number;
  maxStreak: number;
  accuracy: number;
  difficulty: Difficulty;
  onSaveScore: (scoreEntry: HighScore) => void;
  onRestart: () => void;
}

export const GameFinishedScreen: React.FC<GameFinishedScreenProps> = ({
  playerName,
  finalScore,
  maxStreak,
  accuracy,
  difficulty,
  onSaveScore,
  onRestart,
}) => {
  const [hasSaved, setHasSaved] = useState(false);
  const [customName, setCustomName] = useState(playerName);

  // Auto triumph chime on load
  useEffect(() => {
    audioEngine.playTriumph();
  }, []);

  const handleSave = () => {
    if (!customName.trim()) return;
    audioEngine.playSuccess();
    
    const newEntry: HighScore = {
      id: Math.random().toString(36).substring(2, 9),
      playerName: customName.trim(),
      score: finalScore,
      accuracy: accuracy,
      difficulty: difficulty,
      date: new Date().toISOString(),
      maxStreak: maxStreak,
    };

    onSaveScore(newEntry);
    setHasSaved(true);
  };

  // Generate some high-quality SVG confetti particles positions dynamically for rendering
  const particles = Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    angle: Math.random() * 360,
    color: ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6'][i % 6],
    delay: Math.random() * 2,
    size: Math.random() * 10 + 6,
  }));

  const accuracyBadge = () => {
    if (accuracy >= 90) return { title: '🌍 Earth Monarch', desc: 'absolute master of every Indian coordinate!' };
    if (accuracy >= 70) return { title: '🗺️ Map Voyager', desc: 'excellent spatial deduction skills!' };
    if (accuracy >= 40) return { title: '🔭 Pioneer Guide', desc: 'commendable grasp of basic sights.' };
    return { title: '🎒 Wandering Scout', desc: 'needs some study guides inside library!' };
  };

  const badge = accuracyBadge();

  return (
    <div 
      className="w-full max-w-3xl mx-auto px-4 py-12 relative overflow-hidden"
      id="game-finished-screen"
    >
      
      {/* Decorative Vector Confetti */}
      {finalScore > 100 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-sm"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size / 2}px`,
                backgroundColor: p.color,
                opacity: 0.8,
              }}
              animate={{
                y: [0, 200, 400],
                x: [0, Math.sin(p.id) * 40, Math.sin(p.id) * 80],
                rotate: [p.angle, p.angle + 360, p.angle + 720],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                delay: p.delay,
                ease: 'linear',
              }}
            />
          ))}
        </div>
      )}

      {/* Main Finish Board */}
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 md:p-12 shadow-xl text-center space-y-8 relative z-10">
        
        {/* Achievement Icon */}
        <div className="flex flex-col items-center">
          <div className="p-4 bg-amber-500/10 text-amber-500 rounded-full mb-4 animate-bounce">
            <Trophy size={48} className="stroke-[2.5]" />
          </div>
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-450 rounded-full font-mono text-[10px] uppercase font-bold tracking-wider mb-2">
            <Sparkles size={11} />
            <span>Challenge Met</span>
          </div>

          <h2 className="text-3xl md:text-4xl font-black tracking-tight dark:text-white">
            Quest Complete!
          </h2>

          <div className="mt-2.5 max-w-md">
            <p className="text-sm font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
              📜 Title: {badge.title}
            </p>
            <p className="text-xs text-slate-450 dark:text-slate-400 italic mt-0.5">
              "{badge.desc}"
            </p>
          </div>
        </div>

        {/* Scoring Grid dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Box 1: Score */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100/50 dark:border-slate-900/50 text-center">
            <div className="flex justify-center text-amber-500 mb-1.5">
              <Award size={21} />
            </div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Total Score
            </span>
            <span className="text-2xl font-mono font-extrabold text-slate-800 dark:text-white block mt-1">
              {finalScore} pts
            </span>
            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
              Multiplier: {difficulty === 'EASY' ? '1.0x' : difficulty === 'MEDIUM' ? '2.0x' : '3.5x'}
            </span>
          </div>

          {/* Box 2: Accuracy */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100/50 dark:border-slate-900/50 text-center">
            <div className="flex justify-center text-teal-500 mb-1.5">
              <Crosshair size={21} />
            </div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Final Accuracy
            </span>
            <span className="text-2xl font-mono font-extrabold text-slate-800 dark:text-white block mt-1">
              {Math.round(accuracy)}%
            </span>
            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
              {Math.round(accuracy * 10 / 100)} / 10 Rounds right
            </span>
          </div>

          {/* Box 3: Streak Peak */}
          <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100/50 dark:border-slate-900/50 text-center">
            <div className="flex justify-center text-rose-500 mb-1.5">
              <Zap size={21} />
            </div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              Peak Streak
            </span>
            <span className="text-2xl font-mono font-extrabold text-slate-800 dark:text-white block mt-1">
              🚀 {maxStreak}
            </span>
            <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
              consecutive correct answers
            </span>
          </div>

        </div>

        {/* Save Board Record Panel */}
        <div className="bg-slate-50 dark:bg-slate-900/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/80 max-w-md mx-auto text-left space-y-4">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
            ⚔️ Save highscore to local rankings
          </span>

          <div className="flex gap-2">
            <input
              type="text"
              disabled={hasSaved}
              value={customName}
              onChange={(e) => setCustomName(e.target.value.slice(0, 15))}
              className="flex-1 text-sm py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none dark:text-white font-medium disabled:opacity-50"
              placeholder="Name"
            />
            <button
              onClick={handleSave}
              disabled={hasSaved || !customName.trim()}
              className="px-4.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shrink-0"
            >
              <Save size={14} />
              <span>{hasSaved ? 'Recorded!' : 'Save Rank'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Social Sharing Panel */}
        <div className="bg-slate-50 dark:bg-slate-900/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-900/80 max-w-md mx-auto text-left space-y-4">
          <div className="flex items-center gap-2 text-indigo-650 dark:text-indigo-400">
            <Share2 size={13} />
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
              📢 Share Scholar achievement
            </span>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            Let the world know your geographic tier! Share your <b>{finalScore} pts</b> and <b>streak of {maxStreak}</b> with other scholars.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                `I scored ${finalScore} pts with a peak streak of ${maxStreak} on 'Which State Am I?' India Geographic Challenge! 🚀 Think you can challenge my spatial deduction skills? Try it here:`
              )}&url=${encodeURIComponent(
                "https://ais-pre-qqwfqvvsz6t2dgtmzocg7y-164923210951.asia-southeast1.run.app"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => audioEngine.playSuccess()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white text-xs font-extrabold rounded-xl transition cursor-pointer shadow-sm text-center"
              id="twitter-share-btn"
            >
              <Twitter size={13} fill="currentColor" />
              <span>Share on X</span>
            </a>

            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                "https://ais-pre-qqwfqvvsz6t2dgtmzocg7y-164923210951.asia-southeast1.run.app"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => audioEngine.playSuccess()}
              className="inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs font-extrabold rounded-xl transition cursor-pointer shadow-sm text-center"
              id="facebook-share-btn"
            >
              <Facebook size={13} fill="currentColor" />
              <span>Facebook</span>
            </a>
          </div>
        </div>

        {/* Restart Action items */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
          <button
            onClick={() => {
              audioEngine.playClick();
              onRestart();
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-950 dark:bg-white dark:text-slate-950 text-white font-bold rounded-xl text-sm transition"
            id="restart-game-btn"
          >
            <RefreshCw size={15} />
            Play Again
          </button>
        </div>

      </div>
    </div>
  );
};
