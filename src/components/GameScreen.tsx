/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, Zap, Clock, HelpCircle, CheckCircle, XCircle, 
  ArrowRight, Undo2, AwardIcon, Sparkles, ChevronRight, CornerDownLeft
} from 'lucide-react';
import { Difficulty, IndianState, GameStats, HighScore } from '../types';
import { INDIAN_STATES_DATA } from '../data/statesData';
import { IndianStatesMap } from './IndianStatesMap';
import { audioEngine } from './AudioEngine';

interface GameScreenProps {
  playerName: string;
  difficulty: Difficulty;
  onGameFinished: (finalScore: number, maxStreak: number, accuracy: number) => void;
  onQuitGame: () => void;
  statesList?: IndianState[];
}

export const GameScreen: React.FC<GameScreenProps> = ({
  playerName,
  difficulty,
  onGameFinished,
  onQuitGame,
  statesList,
}) => {
  const TOTAL_ROUNDS = 10;
  const states = statesList && statesList.length > 0 ? statesList : INDIAN_STATES_DATA;

  // Game Progress States
  const [currentRound, setCurrentRound] = useState(1);
  const [gameState, setGameState] = useState<GameStats>({
    score: 0,
    streak: 0,
    maxStreak: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    hintsUsedInRound: 0,
  });

  // Current Mystery State Info
  const [mysteryState, setMysteryState] = useState<IndianState>(states[0]);
  const [usedStateIds, setUsedStateIds] = useState<string[]>([]);
  
  // Timer States
  const maxTime = difficulty === 'EASY' ? 45 : difficulty === 'MEDIUM' ? 30 : 20;
  const [timeLeft, setTimeLeft] = useState(maxTime);
  const [timerActive, setTimerActive] = useState(true);

  // Clue Reveal Settings
  const [revealedClues, setRevealedClues] = useState<string[]>([]);
  const [clueIndexToReveal, setClueIndexToReveal] = useState(1);
  const [capitalNameRevealed, setCapitalNameRevealed] = useState(difficulty === 'EASY');

  // Input Guess Selection / Active selection
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);
  const [textGuess, setTextGuess] = useState('');
  const [showAutoComplete, setShowAutoComplete] = useState(false);
  const [roundEnded, setRoundEnded] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [isTimeOut, setIsTimeOut] = useState(false);

  // Multiple Choice Options
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState<string[]>([]);

  // DOM Refs for scroll tracking or dropdowns
  const autocompleteRef = useRef<HTMLDivElement>(null);

  // Initialize clues and state choices
  const setupNewRound = useCallback((roundNum: number, currentUsedIds: string[]) => {
    // Select a unique state that hasn't been played in this session yet
    const remainingStates = states.filter(s => !currentUsedIds.includes(s.id));
    
    let nextState: IndianState;
    if (remainingStates.length === 0) {
      // Fallback if somehow they ran through all states
      nextState = states[Math.floor(Math.random() * states.length)];
    } else {
      nextState = remainingStates[Math.floor(Math.random() * remainingStates.length)];
    }

    setMysteryState(nextState);
    setUsedStateIds([...currentUsedIds, nextState.id]);

    // Setup progressive clues depending on difficulty
    let initialClues: string[] = [];
    if (difficulty === 'EASY') {
      initialClues = [nextState.clues.easy[0]];
      setCapitalNameRevealed(true);
    } else if (difficulty === 'MEDIUM') {
      initialClues = [nextState.clues.medium[0]];
      setCapitalNameRevealed(false);
    } else {
      initialClues = [nextState.clues.hard[0]];
      setCapitalNameRevealed(false);
    }

    setRevealedClues(initialClues);
    setClueIndexToReveal(1);
    setSelectedGuess(null);
    setTextGuess('');
    setRoundEnded(false);
    setWasCorrect(false);
    setIsTimeOut(false);
    setTimeLeft(maxTime);
    setTimerActive(true);

    // Setup multiple choice options
    if (difficulty !== 'HARD') {
      const optionCount = difficulty === 'EASY' ? 4 : 2;
      const options = new Set<string>();
      options.add(nextState.name);

      while (options.size < optionCount) {
        const randomState = states[Math.floor(Math.random() * states.length)].name;
        options.add(randomState);
      }

      // Shuffle options array
      setMultipleChoiceOptions(Array.from(options).sort(() => Math.random() - 0.5));
    } else {
      setMultipleChoiceOptions([]);
    }
  }, [difficulty, maxTime, states]);

  // Initial trigger
  useEffect(() => {
    setupNewRound(1, []);
  }, []);

  // Timer Tick Trigger
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Timer expiry
            handleTimeout();
            return 0;
          }
          // Tick sound during final 5 seconds danger zone
          if (prev <= 6) {
            audioEngine.playTick();
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timeLeft]);

  // Handling click outside autocomplete box to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node)) {
        setShowAutoComplete(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle timeout condition
  const handleTimeout = () => {
    audioEngine.playError();
    setTimerActive(false);
    setIsTimeOut(true);
    setRoundEnded(true);
    setWasCorrect(false);

    setGameState(prev => {
      const updatedStreak = 0;
      return {
        ...prev,
        streak: updatedStreak,
        wrongAnswers: prev.wrongAnswers + 1
      };
    });
  };

  // Evaluate the player's guess
  const evaluateGuess = (guessName: string) => {
    if (roundEnded) return;

    setTimerActive(false);
    setRoundEnded(true);
    const isCorrect = guessName.trim().toLowerCase() === mysteryState.name.toLowerCase();

    if (isCorrect) {
      audioEngine.playSuccess();
      setWasCorrect(true);

      // Score Formula: Base difficulty multiplier * time remaining, modified by hints deducted
      // EASY multiplier: 10, MEDIUM: 22, HARD: 40 points
      const scoreWeight = difficulty === 'EASY' ? 10 : difficulty === 'MEDIUM' ? 22 : 40;
      const calculatedPoints = Math.max(10, (timeLeft * scoreWeight) - (gameState.hintsUsedInRound * 8));

      setGameState(prev => {
        const nextStreak = prev.streak + 1;
        const nextMaxStreak = Math.max(prev.maxStreak, nextStreak);
        return {
          ...prev,
          score: prev.score + calculatedPoints,
          streak: nextStreak,
          maxStreak: nextMaxStreak,
          correctAnswers: prev.correctAnswers + 1,
        };
      });
    } else {
      audioEngine.playError();
      setWasCorrect(false);

      setGameState(prev => ({
        ...prev,
        streak: 0,
        wrongAnswers: prev.wrongAnswers + 1
      }));
    }
  };

  const handleMultipleChoiceSelection = (guessName: string) => {
    setSelectedGuess(guessName);
    evaluateGuess(guessName);
  };

  const handleTextGuessSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textGuess.trim()) return;

    // Check if the typed guess matches any valid Indian state to bypass random spelling blocks
    const matchedState = states.find(
      s => s.name.toLowerCase() === textGuess.trim().toLowerCase()
    );

    if (!matchedState) {
      return; // Not a valid Indian State, ignore
    }

    evaluateGuess(matchedState.name);
  };

  // Autocomplete auto options list
  const filteredAutocompleteOptions = useMemo(() => {
    if (!textGuess.trim() || roundEnded) return [];
    return states.filter(
      s => s.name.toLowerCase().includes(textGuess.toLowerCase())
    ).slice(0, 5); // display top 5 suggestions
  }, [textGuess, roundEnded, states]);

  // Handle next round step
  const handleNextRound = () => {
    audioEngine.playClick();
    if (currentRound >= TOTAL_ROUNDS) {
      // Game over, calculate and return values
      const accuracy = (gameState.correctAnswers / TOTAL_ROUNDS) * 100;
      onGameFinished(gameState.score, gameState.maxStreak, accuracy);
    } else {
      const nextR = currentRound + 1;
      setCurrentRound(nextR);
      setupNewRound(nextR, usedStateIds);
    }
  };

  // Reveal next clue hint
  const handleRevealClue = () => {
    audioEngine.playClick();
    
    // Choose progressive clues based on difficulty
    const cluesPool = [
      ...mysteryState.clues.easy,
      ...mysteryState.clues.medium,
      ...mysteryState.clues.hard
    ];

    // Filter out already shown clues
    const unrevealed = cluesPool.filter(c => !revealedClues.includes(c));

    if (unrevealed.length > 0) {
      const nextClue = unrevealed[0];
      setRevealedClues(prev => [...prev, nextClue]);
      setGameState(prev => ({ ...prev, hintsUsedInRound: prev.hintsUsedInRound + 1 }));
    }
  };

  // Reveal Capital Hint
  const handleRevealCapital = () => {
    audioEngine.playClick();
    setCapitalNameRevealed(true);
    setGameState(prev => ({ ...prev, hintsUsedInRound: prev.hintsUsedInRound + 1 }));
  };

  // Remove 1 incorrect choice for multiple choice games
  const handleRemoveChoice = () => {
    if (difficulty === 'HARD' || multipleChoiceOptions.length <= 2) return;
    audioEngine.playClick();

    // Find custom incorrect choice that is still in the options list
    const incorrectChoices = multipleChoiceOptions.filter(
      name => name !== mysteryState.name
    );

    if (incorrectChoices.length > 0) {
      const choiceToDelete = incorrectChoices[Math.floor(Math.random() * incorrectChoices.length)];
      setMultipleChoiceOptions(prev => prev.filter(name => name !== choiceToDelete));
      setGameState(prev => ({ ...prev, hintsUsedInRound: prev.hintsUsedInRound + 15 })); // penalty
    }
  };

  // Keyboard navigation for multi choices
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (roundEnded || difficulty === 'HARD') return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key) - 1;
        if (multipleChoiceOptions[idx]) {
          handleMultipleChoiceSelection(multipleChoiceOptions[idx]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [multipleChoiceOptions, roundEnded, difficulty]);

  // Custom UI colors
  const timerColor = timeLeft <= 5 ? 'bg-rose-500 animate-pulse' : timeLeft <= 10 ? 'bg-amber-400' : 'bg-emerald-500';

  return (
    <div 
      className="w-full max-w-5xl mx-auto p-4 md:p-6 text-slate-800 dark:text-slate-100 flex flex-col gap-4 font-sans"
      id="gameplay-area"
    >
      
      {/* HUD Header Area (styled as an elegant Bento Tile) */}
      <div 
        className="flex flex-col md:flex-row md:items-center md:justify-between bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 gap-4 shadow-sm"
        id="gameplay-hud"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to quit the active challenge? All progress in this round will be lost.')) {
                audioEngine.playError();
                onQuitGame();
              }
            }}
            className="text-xs font-bold px-3 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-rose-500/10 dark:hover:bg-rose-500/10 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-550 dark:text-slate-400 hover:text-rose-500 cursor-pointer"
            id="quit-challenge-btn"
          >
            ← Quit Quest
          </button>
          <div>
            <span className="text-[9px] font-mono tracking-widest font-bold text-slate-400 block leading-none">PLAYER</span>
            <p className="text-sm font-extrabold dark:text-white truncate max-w-[130px] mt-1">{playerName}</p>
          </div>
        </div>

        {/* Level / Round indicators */}
        <div className="text-left md:text-center">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 font-bold block uppercase leading-none">GEOGRAPHY VOYAGER</span>
          <p className="text-base font-black dark:text-white mt-1">
            Round <span className="text-indigo-650 dark:text-indigo-400 font-mono font-extrabold">{currentRound}</span> of {TOTAL_ROUNDS}
          </p>
        </div>

        {/* Scoreboard and streak stats */}
        <div className="flex items-center gap-6 justify-between md:justify-end">
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 font-bold block uppercase leading-none">🏅 Score</span>
            <span className="text-lg font-mono font-black text-amber-600 dark:text-amber-400 mt-1 block leading-none">{gameState.score} pts</span>
          </div>

          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800"></div>

          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 font-bold block uppercase leading-none">🔥 Streak</span>
            <span className="text-lg font-mono font-black text-rose-500 mt-1 block leading-none">
              🚀 {gameState.streak}
            </span>
          </div>
        </div>
      </div>

      {/* Timer Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-200/40 dark:border-slate-800/80">
        <motion.div
          className={`h-full ${timerColor} transition-all duration-1000`}
          initial={{ width: '100%' }}
          animate={{ width: `${(timeLeft / maxTime) * 100}%` }}
        />
      </div>

      {/* Main Game Screen Board Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left column: SVG Map representation (col-span-4) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <IndianStatesMap 
            activeZone={mysteryState.zone} 
            mysteryStateName={mysteryState.name}
            showCorrectState={roundEnded}
          />

          {/* Hint buttons cell */}
          {!roundEnded && (
            <div className="bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-sm">
              <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                🎓 Scholars Helpcenter
              </span>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleRevealClue}
                  className="w-full text-xs font-bold py-2.5 bg-slate-50 hover:bg-indigo-50/50 dark:bg-slate-950 dark:hover:bg-indigo-950/20 rounded-xl text-slate-700 dark:text-slate-300 hover:text-indigo-650 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-805 transition cursor-pointer"
                >
                  💡 Reveal Next Clue (-8 score pts)
                </button>

                {!capitalNameRevealed && (
                  <button
                    onClick={handleRevealCapital}
                    className="w-full text-xs font-bold py-2.5 bg-slate-50 hover:bg-indigo-50/50 dark:bg-slate-950 dark:hover:bg-indigo-950/20 rounded-xl text-slate-700 dark:text-slate-300 hover:text-indigo-650 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-805 transition cursor-pointer"
                  >
                    🏛️ Show Capital Initial (-12 pts)
                  </button>
                )}

                {difficulty === 'EASY' && multipleChoiceOptions.length > 2 && (
                  <button
                    onClick={handleRemoveChoice}
                    className="w-full text-xs font-bold py-2.5 bg-slate-50 hover:bg-rose-50/30 dark:bg-slate-950 dark:hover:bg-rose-950/15 rounded-xl text-rose-650 dark:text-rose-400 border border-rose-100/50 dark:border-rose-950/40 transition cursor-pointer"
                  >
                    ❌ Remove 1 Fake Option (-15 pts)
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Clue sheets and options inputs (col-span-8) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* Progressive Clues Board */}
          <div className="bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-sm">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 block font-bold mb-1">
                Active Geography Scaffolding
              </span>
              <h2 className="text-xl md:text-2xl font-bold dark:text-white tracking-tight flex items-center gap-2">
                🔎 Mystery State Characteristics
              </h2>
            </div>

            {/* Revealed progressive clues bubble list */}
            <div className="space-y-3">
              {revealedClues.map((clue, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-slate-55/65 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-805 p-4 rounded-2xl flex items-start gap-3.5"
                >
                  <div className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-500 font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 border border-indigo-550/20">
                    {idx + 1}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                    {clue}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Capital State & languages details panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-805">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl">
                <span className="block text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-1">Official Capital</span>
                <p className="text-sm font-extrabold text-slate-850 dark:text-white">
                  {capitalNameRevealed ? (
                    <span className="text-indigo-650 dark:text-indigo-400">🏛️ {mysteryState.capital}</span>
                  ) : (
                    <span className="text-slate-450 italic blur-[4.5px] select-none">Secret Capital</span>
                  )}
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded-2xl">
                <span className="block text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400 mb-1">Primary Languages spoken</span>
                <p className="text-sm font-extrabold text-slate-850 dark:text-white">
                  🗣️ {mysteryState.languages.slice(0, 2).join(', ')}
                </p>
              </div>
            </div>
          </div>

          {/* Player Interactivity Panel (Depends on State Round status) */}
          <div 
            className="bg-white/80 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm flex-1 flex flex-col justify-center"
            id="user-input-module"
          >
            <AnimatePresence mode="wait">
              {!roundEnded ? (
                <motion.div
                  key="active-choice"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {difficulty === 'HARD' ? 'Type and lock your answer:' : 'Select your answer below:'}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {difficulty === 'HARD' 
                          ? 'Type any state name, select option below and submit.' 
                          : 'Press numerical keys 1-4 for quick responses.'}
                      </p>
                    </div>
                  </div>

                  {/* Guess Input elements for Easy/Medium */}
                  {difficulty !== 'HARD' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3" role="group" aria-label="Multiple choice answers">
                      {multipleChoiceOptions.map((name, index) => (
                        <button
                          key={name}
                          onClick={() => handleMultipleChoiceSelection(name)}
                          className="w-full text-left p-4 bg-slate-50 hover:bg-indigo-50/50 dark:bg-slate-950 dark:hover:bg-indigo-950/15 border border-slate-200 dark:border-slate-805 hover:border-indigo-500/50 dark:hover:border-indigo-500/45 font-bold rounded-xl text-sm text-slate-800 dark:text-slate-100 flex items-center justify-between group transition-all cursor-pointer"
                          id={`answer-choice-${index}`}
                        >
                          <span className="truncate max-w-[80%]">{name}</span>
                          <span className="text-[10px] font-mono font-bold text-slate-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 group-hover:text-indigo-500 group-hover:border-indigo-500/40">
                            Key {index + 1}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    /* Guess Input elements for Hard (Autocomplete text field) */
                    <div className="relative w-full" ref={autocompleteRef}>
                      <form onSubmit={handleTextGuessSubmit} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Type Indian State (e.g. Telangana)..."
                          value={textGuess}
                          onFocus={() => setShowAutoComplete(true)}
                          onChange={(e) => {
                            setTextGuess(e.target.value);
                            setShowAutoComplete(true);
                          }}
                          className="flex-1 py-3.5 px-4 bg-slate-50 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-indigo-550 dark:focus:border-indigo-500 dark:text-white font-semibold text-base"
                          id="text-guess-autocomplete-input"
                        />
                        <button
                          type="submit"
                          disabled={!textGuess.trim()}
                          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer disabled:opacity-50"
                        >
                          <span>Lock Guess</span>
                          <CornerDownLeft size={14} />
                        </button>
                      </form>

                      {/* Autocomplete Dropdown list */}
                      {showAutoComplete && filteredAutocompleteOptions.length > 0 && (
                        <ul 
                          className="absolute z-30 left-0 w-full mt-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto"
                          id="autocomplete-dropdown-list"
                        >
                          {filteredAutocompleteOptions.map((s) => (
                            <li
                              key={s.id}
                              onClick={() => {
                                setTextGuess(s.name);
                                setShowAutoComplete(false);
                              }}
                              className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-900 cursor-pointer flex items-center justify-between border-b border-slate-100 last:border-none"
                            >
                              <span>{s.name}</span>
                              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold">Capital: {s.capital}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </motion.div>
              ) : (
                /* Round Results Reveal Interstitial */
                <motion.div
                  key="results-reveal"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Status Badge */}
                    <div className="shrink-0">
                      {wasCorrect ? (
                        <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl border border-emerald-500/20 animate-pulse">
                          <CheckCircle size={36} />
                        </div>
                      ) : (
                        <div className="p-3 bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20">
                          <XCircle size={36} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] font-mono tracking-widest uppercase text-slate-400 font-bold block leading-none">
                        ROUND EVALUATION
                      </span>
                      <h3 className="text-lg font-black dark:text-white mt-1">
                        {wasCorrect ? (
                          <span className="text-emerald-555">Incredible Spotting, Scholar!</span>
                        ) : isTimeOut ? (
                          <span className="text-slate-450">Chronos Time Expired!</span>
                        ) : (
                          <span className="text-rose-555">Incorrect Deduction!</span>
                        )}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {wasCorrect ? 'This is indeed ' : 'The correct state was '}
                        <span className="text-amber-500 dark:text-amber-400 font-black text-sm">{mysteryState.name}</span>.
                      </p>
                    </div>
                  </div>

                  {/* Complete Fact Details Display for Educational review */}
                  <div className="bg-slate-55/65 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-805 p-5 rounded-2xl space-y-4">
                    <p className="text-xs italic font-semibold leading-relaxed bg-amber-500/[0.04] p-3.5 rounded-xl border-l-4 border-amber-500 text-slate-650 dark:text-slate-350">
                      "{mysteryState.funFact}"
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-normal">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">📍 Capital</span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">🏛️ {mysteryState.capital}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">🌺 Major Festival</span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">🎉 {mysteryState.majorFestival}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">🗺️ Chief Geography</span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">🌿 {mysteryState.chiefGeographicFeature}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block">🏞️ Tourist Highlights</span>
                        <p className="font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">👣 {mysteryState.touristSpots.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNextRound}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl shadow-lg shadow-indigo-650/20 transition flex items-center justify-center gap-2 cursor-pointer text-sm"
                    id="next-round-action"
                  >
                    <span>
                      {currentRound >= TOTAL_ROUNDS ? 'Conclude & Save High Score' : 'Next Round'}
                    </span>
                    <ArrowRight size={15} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
};
