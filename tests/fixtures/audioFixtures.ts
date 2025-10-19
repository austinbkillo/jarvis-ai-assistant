/**
 * @fileoverview Test fixtures and sample data for audio testing
 * 
 * @description
 * Test fixtures that provide sample audio data, helper functions, and test utilities
 * for the Jarvis AI Assistant audio pipeline testing. Contains mock audio files,
 * configuration samples, and cleanup utilities for consistent test environments.
 * 
 * @dependencies
 * - External: fs (file system), path (file paths)
 * - Internal: None
 */

import * as fs from 'fs';
import * as path from 'path';

export const TEST_AUDIO_DIR = path.join(__dirname, '../temp');

// Ensure test audio directory exists
export function ensureTestAudioDir(): void {
  if (!fs.existsSync(TEST_AUDIO_DIR)) {
    fs.mkdirSync(TEST_AUDIO_DIR, { recursive: true });
  }
}

// Create a minimal WAV file for testing
export function createTestWavFile(filename: string = 'test.wav'): string {
  ensureTestAudioDir();
  const filePath = path.join(TEST_AUDIO_DIR, filename);
  
  // Create a minimal WAV header (44 bytes)
  const wavHeader = Buffer.alloc(44);
  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36, 4); // File size - 8
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // Format chunk size
  wavHeader.writeUInt16LE(1, 20);  // Audio format (PCM)
  wavHeader.writeUInt16LE(1, 22);  // Number of channels
  wavHeader.writeUInt32LE(16000, 24); // Sample rate
  wavHeader.writeUInt32LE(32000, 28); // Byte rate
  wavHeader.writeUInt16LE(2, 32);  // Block align
  wavHeader.writeUInt16LE(16, 34); // Bits per sample
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(0, 40);  // Data size
  
  fs.writeFileSync(filePath, wavHeader);
  return filePath;
}

// Sample audio configuration for testing
export const TEST_AUDIO_CONFIG = {
  sampleRate: 16000,
  channels: 1,
  bitDepth: 16,
  encoding: 'wav' as const
};

// Sample recording data for testing
export const SAMPLE_RECORDING = {
  id: 'test_recording_123',
  filePath: 'audio/input/test.wav',
  duration: 2.5,
  timestamp: new Date('2024-01-01T00:00:00Z'),
  format: 'wav'
};

// Sample playback data for testing
export const SAMPLE_PLAYBACK = {
  id: 'test_playback_123',
  filePath: 'audio/output/test.wav',
  isPlaying: true,
  startTime: new Date('2024-01-01T00:00:00Z'),
  duration: 2.5
};

// Clean up test files
export function cleanupTestFiles(): void {
  if (fs.existsSync(TEST_AUDIO_DIR)) {
    const files = fs.readdirSync(TEST_AUDIO_DIR);
    files.forEach(file => {
      fs.unlinkSync(path.join(TEST_AUDIO_DIR, file));
    });
    fs.rmdirSync(TEST_AUDIO_DIR);
  }
}
