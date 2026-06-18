/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { audioEngine } from '../components/AudioEngine';

describe('AudioEngine Configuration Unit tests', () => {
  beforeEach(() => {
    // Reset defaults before each testing block
    audioEngine.setSoundEnabled(true);
  });

  test('should initialize sound configuration as active by default', () => {
    expect(audioEngine.isSoundEnabled()).toBe(true);
  });

  test('should reflect change state when calling setSoundEnabled', () => {
    audioEngine.setSoundEnabled(false);
    expect(audioEngine.isSoundEnabled()).toBe(false);

    audioEngine.setSoundEnabled(true);
    expect(audioEngine.isSoundEnabled()).toBe(true);
  });

  test('should execute triggering play parameters with safety fallbacks on dummy elements', () => {
    // Ensuring no runtime exceptions are raised when triggers occur under browserless environments
    expect(() => audioEngine.playClick()).not.toThrow();
    expect(() => audioEngine.playSuccess()).not.toThrow();
    expect(() => audioEngine.playError()).not.toThrow();
    expect(() => audioEngine.playTick()).not.toThrow();
    expect(() => audioEngine.playTriumph()).not.toThrow();
  });
});
