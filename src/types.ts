/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type RegionalZone = 'North' | 'South' | 'East' | 'West' | 'Northeast' | 'Central';

export interface IndianState {
  id: string; // e.g. "MH" for Maharashtra, "TN" for Tamil Nadu
  name: string;
  capital: string;
  zone: RegionalZone;
  languages: string[];
  clues: {
    easy: string[];   // Highly recognizable clues (e.g., capitals, prominent world wonders)
    medium: string[]; // Cultural, geographic, economic traits
    hard: string[];   // Historical, niche biodiversity, or ancient names
  };
  funFact: string;
  majorFestival: string;
  chiefGeographicFeature: string;
  touristSpots: string[];
}

export interface GameStats {
  score: number;
  streak: number;
  maxStreak: number;
  correctAnswers: number;
  wrongAnswers: number;
  hintsUsedInRound: number;
}

export interface HighScore {
  id: string;
  playerName: string;
  score: number;
  accuracy: number;
  difficulty: Difficulty;
  date: string;
  maxStreak: number;
}
