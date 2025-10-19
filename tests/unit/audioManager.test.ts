/**
 * @fileoverview Unit tests for AudioManager class
 * 
 * @description
 * Comprehensive test suite for the AudioManager class, covering audio recording,
 * playback, and state management functionality used by the Jarvis AI Assistant.
 * Tests validate the core audio infrastructure and error handling.
 * 
 * @dependencies
 * - External: @jest/globals (testing framework)
 * - Internal: AudioManager, AudioError, test fixtures
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { AudioManager } from '../../src/core/AudioManager';
import { AudioError } from '../../src/types';
import { cleanupTestFiles } from '../fixtures/audioFixtures';

// Mock the fs module
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  writeFileSync: jest.fn(),
  readdirSync: jest.fn(),
  statSync: jest.fn(),
  mkdirSync: jest.fn(),
  unlinkSync: jest.fn(),
  rmdirSync: jest.fn(),
}));

describe('AudioManager', () => {
  let audioManager: AudioManager;
  const mockFs = require('fs');

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Set up default mock behaviors
    mockFs.existsSync.mockReturnValue(true);
    mockFs.writeFileSync.mockImplementation(() => {});
    mockFs.readdirSync.mockReturnValue([]);
    mockFs.statSync.mockReturnValue({
      size: 1024,
      mtime: new Date()
    });
    
    // Create audio manager instance
    audioManager = new AudioManager();
  });

  afterEach(() => {
    cleanupTestFiles();
  });

  describe('constructor', () => {
    it('should initialize without errors', () => {
      expect(() => new AudioManager()).not.toThrow();
    });

    it('should have initial state', () => {
      const status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();
    });
  });

  describe('startRecording', () => {
    it('should start recording successfully', async () => {
      const recording = await audioManager.startRecording();
      
      expect(recording).toBeDefined();
      expect(recording.id).toMatch(/^audio_\d+_[a-z0-9]{6}$/);
      expect(recording.filePath).toContain('audio/input');
      expect(recording.filePath).toMatch(/\.wav$/);
      expect(recording.timestamp).toBeInstanceOf(Date);
      expect(recording.format).toBe('wav');
    });

    it('should start recording with custom options', async () => {
      const options = {
        duration: 5,
        format: 'wav' as const,
        sampleRate: 44100
      };
      
      const recording = await audioManager.startRecording(options);
      
      expect(recording).toBeDefined();
      expect(recording.format).toBe('wav');
    });

    it('should update recording status when recording starts', async () => {
      await audioManager.startRecording();
      
      const status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(true);
      expect(status.recording).toBeDefined();
    });

    it('should throw error if already recording', async () => {
      await audioManager.startRecording();
      
      await expect(audioManager.startRecording()).rejects.toThrow(AudioError);
      await expect(audioManager.startRecording()).rejects.toThrow('Recording is already in progress');
    });
  });

  describe('stopRecording', () => {
    it('should stop recording successfully', async () => {
      await audioManager.startRecording();
      
      const stoppedRecording = await audioManager.stopRecording();
      
      expect(stoppedRecording).toBeDefined();
      expect(stoppedRecording?.id).toBeDefined();
      expect(stoppedRecording?.duration).toBeGreaterThanOrEqual(0);
    });

    it('should update recording status when recording stops', async () => {
      await audioManager.startRecording();
      await audioManager.stopRecording();
      
      const status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();
    });

    it('should return null if no recording in progress', async () => {
      const result = await audioManager.stopRecording();
      
      expect(result).toBeNull();
    });
  });

  describe('playAudio', () => {
    beforeEach(() => {
      // Mock file validation to return true
      mockFs.existsSync.mockReturnValue(true);
      mockFs.statSync.mockReturnValue({ size: 1024 });
    });

    it('should start playback successfully', async () => {
      const filePath = 'audio/output/test.wav';
      
      const playback = await audioManager.playAudio(filePath);
      
      expect(playback).toBeDefined();
      expect(playback.id).toMatch(/^audio_\d+_[a-z0-9]{6}$/);
      expect(playback.filePath).toBe(filePath);
      expect(playback.isPlaying).toBe(true);
      expect(playback.startTime).toBeInstanceOf(Date);
    });

    it('should start playback with options', async () => {
      const filePath = 'audio/output/test.wav';
      const options = {
        volume: 0.8,
        speed: 1.2,
        loop: true
      };
      
      const playback = await audioManager.playAudio(filePath, options);
      
      expect(playback).toBeDefined();
      expect(playback.isPlaying).toBe(true);
    });

    it('should update playback status when playback starts', async () => {
      const filePath = 'audio/output/test.wav';
      await audioManager.playAudio(filePath);
      
      const status = audioManager.getPlaybackStatus();
      expect(status.isPlaying).toBe(true);
      expect(status.playback).toBeDefined();
    });

    it('should throw error if already playing', async () => {
      const filePath = 'audio/output/test.wav';
      await audioManager.playAudio(filePath);
      
      await expect(audioManager.playAudio(filePath)).rejects.toThrow(AudioError);
      await expect(audioManager.playAudio(filePath)).rejects.toThrow('Audio is already playing');
    });

    it('should throw error for invalid file', async () => {
      mockFs.existsSync.mockReturnValue(false);
      
      await expect(audioManager.playAudio('nonexistent.wav')).rejects.toThrow(AudioError);
      await expect(audioManager.playAudio('nonexistent.wav')).rejects.toThrow('Invalid audio file');
    });
  });

  describe('stopPlayback', () => {
    it('should stop playback successfully', async () => {
      const filePath = 'audio/output/test.wav';
      await audioManager.playAudio(filePath);
      
      await audioManager.stopPlayback();
      
      const status = audioManager.getPlaybackStatus();
      expect(status.isPlaying).toBe(false);
      expect(status.playback).toBeNull();
    });

    it('should not throw error if no playback in progress', async () => {
      await expect(audioManager.stopPlayback()).resolves.not.toThrow();
    });
  });

  describe('recordForDuration', () => {
    it('should record for specified duration', async () => {
      const duration = 1; // 1 second
      
      const recording = await audioManager.recordForDuration(duration);
      
      expect(recording).toBeDefined();
      expect(recording.duration).toBeGreaterThanOrEqual(0);
    }, 2000); // Increase timeout for this test

    it('should throw error if recording fails to stop', async () => {
      // Mock stopRecording to return null
      jest.spyOn(audioManager, 'stopRecording').mockResolvedValue(null);
      
      await expect(audioManager.recordForDuration(1)).rejects.toThrow(AudioError);
    }, 2000);
  });

  describe('cleanup', () => {
    it('should run cleanup without errors', () => {
      expect(() => audioManager.cleanup()).not.toThrow();
    });
  });

  describe('getRecordingStatus', () => {
    it('should return correct initial status', () => {
      const status = audioManager.getRecordingStatus();
      
      expect(status).toHaveProperty('isRecording');
      expect(status).toHaveProperty('recording');
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();
    });

    it('should return correct status during recording', async () => {
      await audioManager.startRecording();
      
      const status = audioManager.getRecordingStatus();
      
      expect(status.isRecording).toBe(true);
      expect(status.recording).toBeDefined();
    });
  });

  describe('getPlaybackStatus', () => {
    it('should return correct initial status', () => {
      const status = audioManager.getPlaybackStatus();
      
      expect(status).toHaveProperty('isPlaying');
      expect(status).toHaveProperty('playback');
      expect(status.isPlaying).toBe(false);
      expect(status.playback).toBeNull();
    });

    it('should return correct status during playback', async () => {
      const filePath = 'audio/output/test.wav';
      await audioManager.playAudio(filePath);
      
      const status = audioManager.getPlaybackStatus();
      
      expect(status.isPlaying).toBe(true);
      expect(status.playback).toBeDefined();
    });
  });
});
