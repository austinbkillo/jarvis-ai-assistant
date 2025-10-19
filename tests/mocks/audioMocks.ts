/**
 * @fileoverview Mock implementations for audio-related modules
 * 
 * @description
 * Mock implementations that simulate audio hardware and external dependencies
 * for the Jarvis AI Assistant testing. Provides controlled test environments
 * without requiring actual audio devices or external API calls.
 * 
 * @dependencies
 * - External: @jest/globals (Jest mocking framework)
 * - Internal: None
 */

import { jest } from '@jest/globals';

// Mock fs module for file operations
export const mockFs = {
  existsSync: jest.fn(),
  readdirSync: jest.fn(),
  writeFileSync: jest.fn(),
  copyFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  mkdirSync: jest.fn(),
  statSync: jest.fn(),
  rmdirSync: jest.fn(),
};

// Mock path module
export const mockPath = {
  join: jest.fn((...args: string[]) => args.join('/')),
  extname: jest.fn((filename: string) => {
    const ext = filename.split('.').pop();
    return ext ? `.${ext}` : '';
  }),
  dirname: jest.fn((path: string) => path.split('/').slice(0, -1).join('/')),
  basename: jest.fn((path: string) => path.split('/').pop() || ''),
};

// Mock audio recording functionality
export const mockAudioRecording = {
  start: jest.fn(),
  stop: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  isRecording: jest.fn(() => false),
};

// Mock audio playback functionality
export const mockAudioPlayback = {
  play: jest.fn(),
  pause: jest.fn(),
  stop: jest.fn(),
  setVolume: jest.fn(),
  isPlaying: jest.fn(() => false),
};

// Mock OpenAI API responses
export const mockOpenAIResponses = {
  whisper: {
    transcribe: jest.fn().mockResolvedValue({
      text: 'Hello, this is a test transcription',
      confidence: 0.95,
      duration: 2.5
    })
  },
  tts: {
    generate: jest.fn().mockResolvedValue({
      audioPath: 'audio/output/generated_speech.wav',
      duration: 2.5,
      text: 'Hello, this is a test response'
    })
  },
  chat: {
    create: jest.fn().mockResolvedValue({
      choices: [{
        message: {
          content: 'Hello! How can I help you today?'
        }
      }]
    })
  }
};

// Reset all mocks
export function resetAllMocks(): void {
  jest.clearAllMocks();
  
  // Reset fs mocks to default behaviors
  mockFs.existsSync.mockReturnValue(false);
  mockFs.readdirSync.mockReturnValue([]);
  mockFs.writeFileSync.mockImplementation(() => {});
  mockFs.copyFileSync.mockImplementation(() => {});
  mockFs.unlinkSync.mockImplementation(() => {});
  mockFs.mkdirSync.mockImplementation(() => {});
  mockFs.statSync.mockReturnValue({
    size: 1024,
    mtime: new Date()
  });
  mockFs.rmdirSync.mockImplementation(() => {});
  
  // Reset path mocks
  mockPath.join.mockImplementation((...args: string[]) => args.join('/'));
  mockPath.extname.mockImplementation((filename: string) => {
    const ext = filename.split('.').pop();
    return ext ? `.${ext}` : '';
  });
  
  // Reset audio mocks
  mockAudioRecording.isRecording.mockReturnValue(false);
  mockAudioPlayback.isPlaying.mockReturnValue(false);
}
