/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { getStates } from './lib/statesService';
import { getTopScores, saveScoreToFirestore } from './lib/scoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Dashboard } from './components/Dashboard';
import { GameScreen } from './components/GameScreen';
import { GameFinishedScreen } from './components/GameFinishedScreen';
import { Leaderboard } from './components/Leaderboard';
import { StateLibrary } from './components/StateLibrary';
import { AuthModal } from './components/AuthModal';
import { AdminPanel } from './components/AdminPanel';
import { Difficulty, HighScore, IndianState } from './types';
import { audioEngine } from './components/AudioEngine';

type ActiveView = 'MENU' | 'GAMEPLAY' | 'FINISHED' | 'LEADERBOARD' | 'LIBRARY' | 'ADMIN';

export default function App() {
  // Global States
  const [activeView, setActiveView] = useState<ActiveView>('MENU');
  const [playerName, setPlayerName] = useState<string>('Scholar Ranger');
  const [gameDifficulty, setGameDifficulty] = useState<Difficulty>('EASY');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Score states
  const [finalScore, setFinalScore] = useState<number>(0);
  const [finalMaxStreak, setFinalMaxStreak] = useState<number>(0);
  const [finalAccuracy, setFinalAccuracy] = useState<number>(0);

  // Leaderboard database
  const [leaderboardScores, setLeaderboardScores] = useState<HighScore[]>([]);

  // Authentication & Dynamic Firestore States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminOverride, setAdminOverride] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [statesList, setStatesList] = useState<IndianState[]>([]);

  // Determine if active user possesses Administrator status safely
  const isAdmin = adminOverride || (currentUser?.email ? (currentUser.email.toLowerCase().includes('admin') || currentUser.email === 'kameswarisreevalli2801@gmail.com') : false);

  // Initialize and load saved settings + setup database listeners
  useEffect(() => {
    // 1. Observe Authentication State Transitions
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    // 2. Fetch custom/edited states collection from Cloud Firestore
    const syncStatesCollection = async () => {
      try {
        const fetched = await getStates();
        if (fetched && fetched.length > 0) {
          setStatesList(fetched);
        }
      } catch (err) {
        console.warn('Unable to populate dynamic states from cloud, reverting to static file:', err);
      }
    };
    syncStatesCollection();

    // 3. Sync rankings dashboard list from Cloud Firestore
    const syncCloudScores = async () => {
      try {
        const cloudScores = await getTopScores();
        if (cloudScores && cloudScores.length > 0) {
          setLeaderboardScores(cloudScores);
        }
      } catch (err) {
        console.warn('Reverting to local highscores index:', err);
      }
    };
    syncCloudScores();

    // 4. Initial Local Storage checklist/setting restore
    try {
      const stored = localStorage.getItem('which_state_score_board');
      if (stored) {
        setLeaderboardScores(prev => {
          // If Firestore returned scores, prefer that, otherwise take localStorage
          return prev && prev.length > 0 ? prev : JSON.parse(stored);
        });
      }
    } catch (e) {
      console.warn('Failed to load local score rankings cache:', e);
    }

    try {
      const storedTheme = localStorage.getItem('which_state_theme');
      if (storedTheme) {
        const isDark = storedTheme === 'DARK';
        setIsDarkMode(isDark);
        applyTheme(isDark);
      } else {
        applyTheme(true);
      }
    } catch (e) {
      applyTheme(true);
    }

    return () => unsubscribe();
  }, []);

  const applyTheme = (isDark: boolean) => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  const handleToggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    applyTheme(nextDark);
    try {
      localStorage.setItem('which_state_theme', nextDark ? 'DARK' : 'LIGHT');
    } catch (e) {}
  };

  const handleStartGame = (diff: Difficulty) => {
    setGameDifficulty(diff);
    setActiveView('GAMEPLAY');
  };

  const handleGameFinished = (score: number, maxStreak: number, accuracy: number) => {
    setFinalScore(score);
    setFinalMaxStreak(maxStreak);
    setFinalAccuracy(accuracy);
    setActiveView('FINISHED');
  };

  const handleSaveScore = async (newScoreEntry: HighScore) => {
    const updated = [...leaderboardScores, newScoreEntry];
    setLeaderboardScores(updated);
    try {
      localStorage.setItem('which_state_score_board', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save score update to localStorage', e);
    }

    try {
      await saveScoreToFirestore(newScoreEntry);
    } catch (e) {
      console.warn('Could not post score to cloud Firestore, local ranked:', e);
    }
  };

  const handleClearScoreboard = () => {
    setLeaderboardScores([]);
    try {
      localStorage.removeItem('which_state_score_board');
    } catch (e) {}
  };

  return (
    <ErrorBoundary>
      <div 
        className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-350"
        id="application-super-wrapper"
      >
        <AnimatePresence mode="wait">
          {activeView === 'MENU' && (
            <motion.div
              key="view-menu"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <Dashboard
                playerName={playerName}
                onChangeName={setPlayerName}
                onStartGame={handleStartGame}
                onOpenLeaderboard={() => setActiveView('LEADERBOARD')}
                onOpenLibrary={() => setActiveView('LIBRARY')}
                isDarkMode={isDarkMode}
                onToggleTheme={handleToggleTheme}
                currentUser={currentUser}
                isAdmin={isAdmin}
                onOpenAuthModal={() => setShowAuthModal(true)}
                onOpenAdminPanel={() => setActiveView('ADMIN')}
              />
            </motion.div>
          )}

          {activeView === 'GAMEPLAY' && (
            <motion.div
              key="view-gameplay"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
            >
              <GameScreen
                playerName={playerName}
                difficulty={gameDifficulty}
                onGameFinished={handleGameFinished}
                onQuitGame={() => setActiveView('MENU')}
                statesList={statesList}
              />
            </motion.div>
          )}

          {activeView === 'FINISHED' && (
            <motion.div
              key="view-finished"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <GameFinishedScreen
                playerName={playerName}
                finalScore={finalScore}
                maxStreak={finalMaxStreak}
                accuracy={finalAccuracy}
                difficulty={gameDifficulty}
                onSaveScore={handleSaveScore}
                onRestart={() => setActiveView('MENU')}
              />
            </motion.div>
          )}

          {activeView === 'LEADERBOARD' && (
            <motion.div
              key="view-leaderboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <Leaderboard
                scores={leaderboardScores}
                onClearLeaderboard={handleClearScoreboard}
                onBackToMenu={() => setActiveView('MENU')}
              />
            </motion.div>
          )}

          {activeView === 'LIBRARY' && (
            <motion.div
              key="view-library"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <StateLibrary 
                onBackToMenu={() => setActiveView('MENU')} 
                statesList={statesList}
              />
            </motion.div>
          )}

          {activeView === 'ADMIN' && (
            <motion.div
              key="view-admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <AdminPanel 
                states={statesList}
                onRefreshStates={async () => {
                  const fetched = await getStates();
                  if (fetched && fetched.length > 0) {
                    setStatesList(fetched);
                  }
                }}
                onClose={() => setActiveView('MENU')}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Master Authentications Modal view */}
        {showAuthModal && (
          <AuthModal 
            onClose={() => setShowAuthModal(false)}
            currentUser={currentUser}
            isAdmin={isAdmin}
            onSetAdminOverride={setAdminOverride}
            adminOverride={adminOverride}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
