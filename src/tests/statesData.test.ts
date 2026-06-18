/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { INDIAN_STATES_DATA } from '../data/statesData';

describe('Indian States Dataset Verification', () => {
  test('should contain exactly 28 states', () => {
    expect(INDIAN_STATES_DATA.length).toBe(28);
  });

  test('each state must have a unique ID and non-empty name', () => {
    const ids = new Set<string>();
    
    INDIAN_STATES_DATA.forEach((state) => {
      expect(state.id).toBeTruthy();
      expect(state.name).toBeTruthy();
      expect(state.capital).toBeTruthy();
      
      // Ensure no duplicate IDs
      expect(ids.has(state.id)).toBe(false);
      ids.add(state.id);
    });
  });

  test('each state should contain valid progressive clues', () => {
    INDIAN_STATES_DATA.forEach((state) => {
      expect(state.clues.easy.length).toBeGreaterThanOrEqual(1);
      expect(state.clues.medium.length).toBeGreaterThanOrEqual(1);
      expect(state.clues.hard.length).toBeGreaterThanOrEqual(1);

      // Verify clue formatting as non-empty strings
      state.clues.easy.forEach(clue => {
        expect(clue.trim().length).toBeGreaterThan(0);
      });
      state.clues.medium.forEach(clue => {
        expect(clue.trim().length).toBeGreaterThan(0);
      });
      state.clues.hard.forEach(clue => {
        expect(clue.trim().length).toBeGreaterThan(0);
      });
    });
  });

  test('each state should belong to a valid regional zone', () => {
    const validZones = ['North', 'South', 'East', 'West', 'Northeast', 'Central'];
    
    INDIAN_STATES_DATA.forEach((state) => {
      expect(validZones).toContain(state.zone);
    });
  });

  test('should verify specific state characteristics', () => {
    const goas = INDIAN_STATES_DATA.find(s => s.id === 'GA');
    expect(goas).toBeDefined();
    expect(goas?.capital).toBe('Panaji');
    expect(goas?.languages).toContain('Konkani');

    const keralas = INDIAN_STATES_DATA.find(s => s.id === 'KL');
    expect(keralas).toBeDefined();
    expect(keralas?.capital).toBe('Thiruvananthapuram');
  });
});
