/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, getDocs, doc, setDoc, query, orderBy, limit 
} from 'firebase/firestore';
import { db } from './firebase';
import { HighScore } from '../types';

const SCORES_COLLECTION = 'scores';

/**
 * Fetch top high scores from Firestore, sorted by score descending.
 */
export async function getTopScores(): Promise<HighScore[]> {
  try {
    const scoresCol = collection(db, SCORES_COLLECTION);
    const q = query(scoresCol, orderBy('score', 'desc'), limit(100));
    const snapshot = await getDocs(q);

    const scoresList: HighScore[] = [];
    snapshot.forEach((docSnap) => {
      scoresList.push(docSnap.data() as HighScore);
    });

    return scoresList;
  } catch (error) {
    console.error('Failed to query high scores, returning empty table:', error);
    return [];
  }
}

/**
 * Save high score Entry to Firestore
 */
export async function saveScoreToFirestore(scoreEntry: HighScore): Promise<void> {
  try {
    const scoreRef = doc(db, SCORES_COLLECTION, scoreEntry.id);
    await setDoc(scoreRef, scoreEntry);
  } catch (err) {
    console.error('Failed to design score write to Firestore', err);
  }
}
