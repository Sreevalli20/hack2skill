/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, getDocs, doc, setDoc, deleteDoc, writeBatch 
} from 'firebase/firestore';
import { db } from './firebase';
import { IndianState } from '../types';
import { INDIAN_STATES_DATA } from '../data/statesData';

const STATES_COLLECTION = 'states';

/**
 * Fetch all Indian states. Either retrieves from Firestore, or seeds with defaults if empty.
 */
export async function getStates(): Promise<IndianState[]> {
  try {
    const statesCol = collection(db, STATES_COLLECTION);
    const snapshot = await getDocs(statesCol);
    
    if (snapshot.empty) {
      // Seed Firestore with original catalog entries on first check
      console.log('Firestore states collection is empty. Seeding defaults...');
      await seedDefaultsInFirestore();
      return INDIAN_STATES_DATA;
    }

    const statesList: IndianState[] = [];
    snapshot.forEach((docSnap) => {
      statesList.push(docSnap.data() as IndianState);
    });

    // Sort alphabetically by name
    return statesList.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error('Failed to query states from Firestore, returning local defaults:', error);
    return INDIAN_STATES_DATA;
  }
}

/**
 * Seed original defaults in Firestore in chunks (batch writes)
 */
export async function seedDefaultsInFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const state of INDIAN_STATES_DATA) {
      const stateRef = doc(db, STATES_COLLECTION, state.id);
      batch.set(stateRef, state);
    }
    await batch.commit();
    console.log('Successfully seeded all 28 default states in Firestore!');
  } catch (err) {
    console.error('Failed to seed default states batch:', err);
  }
}

/**
 * Add or overwrite an Indian state document
 */
export async function saveStateToFirestore(state: IndianState): Promise<void> {
  const stateRef = doc(db, STATES_COLLECTION, state.id);
  await setDoc(stateRef, state);
}

/**
 * Remove an Indian state document from Firestore
 */
export async function deleteStateFromFirestore(stateId: string): Promise<void> {
  const stateRef = doc(db, STATES_COLLECTION, stateId);
  await deleteDoc(stateRef);
}

/**
 * Reset Firestore collection back to original default catalog
 */
export async function resetFirestoreToDefaults(): Promise<IndianState[]> {
  // First clear current collection
  const statesCol = collection(db, STATES_COLLECTION);
  const snapshot = await getDocs(statesCol);
  
  const deleteBatch = writeBatch(db);
  snapshot.forEach((docSnap) => {
    deleteBatch.delete(docSnap.ref);
  });
  await deleteBatch.commit();

  // Then seed defaults
  await seedDefaultsInFirestore();
  return INDIAN_STATES_DATA;
}
