/**
 * @fileoverview Integration tests for audio pipeline workflows
 * 
 * @description
 * Integration test suite that validates end-to-end audio workflows for the Jarvis AI Assistant.
 * Tests the complete audio pipeline from recording to playback, including concurrent operations
 * and error handling scenarios.
 * 
 * @dependencies
 * - External: @jest/globals (testing framework)
 * - Internal: AudioManager, AudioUtils, test fixtures
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { AudioManager } from '../../src/core/AudioManager';
import { AudioUtils } from '../../src/utils/audioUtils';
import { createTestWavFile, cleanupTestFiles, ensureTestAudioDir } from '../fixtures/audioFixtures';

// Mock fs module for integration tests
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  readdirSync: jest.fn(),
  writeFileSync: jest.fn(),
  copyFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  mkdirSync: jest.fn(),
  statSync: jest.fn(),
  rmdirSync: jest.fn(),
  rmSync: jest.fn(),
}));

describe('Audio Pipeline Integration Tests', () => {
  let audioManager: AudioManager;
  const mockFs = require('fs');

  beforeEach(() => {
    ensureTestAudioDir();
    audioManager = new AudioManager();
    
    // Set up default mock behaviors
    mockFs.existsSync.mockReturnValue(true);
    mockFs.statSync.mockReturnValue({ size: 1024 });
    mockFs.writeFileSync.mockImplementation(() => {});
    mockFs.mkdirSync.mockImplementation(() => {});
  });

  afterEach(() => {
    cleanupTestFiles();
  });

  describe('Complete Audio Workflow', () => {
    it('should handle full recording and playback workflow', async () => {
      // Step 1: Start recording
      const recording = await audioManager.startRecording({
        format: 'wav',
        duration: 2
      });

      expect(recording).toBeDefined();
      expect(recording.id).toBeDefined();
      expect(recording.filePath).toContain('audio/input');

      // Step 2: Verify recording is in progress
      let status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(true);
      expect(status.recording?.id).toBe(recording.id);

      // Step 3: Stop recording
      const stoppedRecording = await audioManager.stopRecording();
      expect(stoppedRecording).toBeDefined();
      expect(stoppedRecording?.id).toBe(recording.id);

      // Step 4: Verify recording has stopped
      status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();

      // Step 5: Play the recorded audio
      const playback = await audioManager.playAudio(recording.filePath, {
        volume: 0.8,
        speed: 1.0
      });

      expect(playback).toBeDefined();
      expect(playback.id).toBeDefined();
      expect(playback.filePath).toBe(recording.filePath);

      // Step 6: Verify playback is in progress
      let playbackStatus = audioManager.getPlaybackStatus();
      expect(playbackStatus.isPlaying).toBe(true);
      expect(playbackStatus.playback?.id).toBe(playback.id);

      // Step 7: Stop playback
      await audioManager.stopPlayback();

      // Step 8: Verify playback has stopped
      playbackStatus = audioManager.getPlaybackStatus();
      expect(playbackStatus.isPlaying).toBe(false);
      expect(playbackStatus.playback).toBeNull();
    });

    it('should handle multiple recording sessions', async () => {
      // First recording session
      const recording1 = await audioManager.startRecording();
      await new Promise(resolve => setTimeout(resolve, 100));
      const stopped1 = await audioManager.stopRecording();

      expect(stopped1).toBeDefined();
      expect(stopped1?.id).toBe(recording1.id);

      // Second recording session
      const recording2 = await audioManager.startRecording();
      await new Promise(resolve => setTimeout(resolve, 100));
      const stopped2 = await audioManager.stopRecording();

      expect(stopped2).toBeDefined();
      expect(stopped2?.id).toBe(recording2.id);
      expect(stopped2?.id).not.toBe(recording1.id);
    });

    it('should handle concurrent operations properly', async () => {
      // Start recording
      const recording = await audioManager.startRecording();
      
      // Try to start another recording (should fail)
      await expect(audioManager.startRecording()).rejects.toThrow();

      // Try to start playback (should fail)
      await expect(audioManager.playAudio('test.wav')).rejects.toThrow();

      // Stop recording
      await audioManager.stopRecording();

      // Now should be able to start playback
      const playback = await audioManager.playAudio(recording.filePath);
      expect(playback).toBeDefined();

      // Try to start recording while playing (should fail)
      await expect(audioManager.startRecording()).rejects.toThrow();

      // Stop playback
      await audioManager.stopPlayback();

      // Now should be able to start recording again
      const newRecording = await audioManager.startRecording();
      expect(newRecording).toBeDefined();
      await audioManager.stopRecording();
    });
  });

  describe('Audio File Management Integration', () => {
    it('should integrate with AudioUtils for file operations', () => {
      // Test filename generation
      const filename = AudioUtils.generateFilename('test', 'wav');
      expect(filename).toMatch(/^test_\d+_[a-z0-9]{6}\.wav$/);

      // Test path generation
      const filePath = AudioUtils.getAudioPath(filename, 'input');
      expect(filePath).toBe(`audio/input/${filename}`);

      // Test directory creation
      AudioUtils.ensureDirectories();
      expect(AudioUtils.validateAudioFile).toBeDefined();
    });

    it('should handle file cleanup operations', () => {
      // Create test files
      const testFile1 = createTestWavFile('test1.wav');
      const testFile2 = createTestWavFile('test2.wav');

      // Verify files exist
      expect(AudioUtils.validateAudioFile(testFile1)).toBe(true);
      expect(AudioUtils.validateAudioFile(testFile2)).toBe(true);

      // Run cleanup
      audioManager.cleanup();

      // Files should still exist (cleanup doesn't remove test files)
      expect(AudioUtils.validateAudioFile(testFile1)).toBe(true);
      expect(AudioUtils.validateAudioFile(testFile2)).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle file system errors gracefully', async () => {
      // Mock fs to throw error
      const mockFs = require('fs');
      const originalWriteFileSync = mockFs.writeFileSync;
      
      mockFs.writeFileSync = jest.fn(() => {
        throw new Error('File system error');
      });

      // Should handle the error gracefully
      await expect(audioManager.startRecording()).rejects.toThrow();

      // Restore original function
      mockFs.writeFileSync = originalWriteFileSync;
    });

    it('should handle invalid audio file operations', async () => {
      // Try to play non-existent file
      await expect(audioManager.playAudio('nonexistent.wav')).rejects.toThrow();

      // Try to play file with invalid extension
      await expect(audioManager.playAudio('test.txt')).rejects.toThrow();
    });
  });

  describe('Performance and Resource Management', () => {
    it('should handle rapid start/stop operations', async () => {
      const operations = [];
      
      // Perform multiple sequential operations to avoid concurrency issues
      for (let i = 0; i < 3; i++) {
        operations.push(
          (async () => {
            await audioManager.startRecording();
            await new Promise(resolve => setTimeout(resolve, 10));
            return audioManager.stopRecording();
          })()
        );
      }

      const results = await Promise.all(operations);
      
      // All operations should complete successfully
      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result?.id).toBeDefined();
      });
    });

    it('should maintain consistent state across operations', async () => {
      // Initial state
      let status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();

      // After starting recording
      await audioManager.startRecording();
      status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(true);
      expect(status.recording).toBeDefined();

      // After stopping recording
      await audioManager.stopRecording();
      status = audioManager.getRecordingStatus();
      expect(status.isRecording).toBe(false);
      expect(status.recording).toBeNull();
    });
  });
});
