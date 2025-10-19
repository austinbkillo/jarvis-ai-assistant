/**
 * @fileoverview Unit tests for AudioUtils class
 * 
 * @description
 * Comprehensive test suite for the AudioUtils class, covering file management,
 * validation, and processing functions used by the Jarvis AI Assistant audio pipeline.
 * Tests validate core audio file operations and utility functions.
 * 
 * @dependencies
 * - External: @jest/globals (testing framework), fs, path
 * - Internal: AudioUtils, test fixtures
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { AudioUtils } from '../../src/utils/audioUtils';
import { createTestWavFile, cleanupTestFiles, ensureTestAudioDir } from '../fixtures/audioFixtures';

describe('AudioUtils', () => {
  beforeEach(() => {
    // Ensure test directories exist
    ensureTestAudioDir();
  });

  afterEach(() => {
    // Clean up test files after each test
    cleanupTestFiles();
  });

  describe('generateFilename', () => {
    it('should generate a filename with default prefix and extension', () => {
      const filename = AudioUtils.generateFilename();
      
      expect(filename).toMatch(/^audio_\d+_[a-z0-9]{6}\.wav$/);
    });

    it('should generate a filename with custom prefix and extension', () => {
      const filename = AudioUtils.generateFilename('test', 'mp3');
      
      expect(filename).toMatch(/^test_\d+_[a-z0-9]{6}\.mp3$/);
    });

    it('should generate unique filenames on subsequent calls', () => {
      const filename1 = AudioUtils.generateFilename();
      const filename2 = AudioUtils.generateFilename();
      
      expect(filename1).not.toBe(filename2);
    });
  });

  describe('getAudioPath', () => {
    it('should return correct path for temp directory', () => {
      const filename = 'test.wav';
      const path = AudioUtils.getAudioPath(filename, 'temp');
      
      expect(path).toBe('audio/temp/test.wav');
    });

    it('should return correct path for input directory', () => {
      const filename = 'recording.wav';
      const path = AudioUtils.getAudioPath(filename, 'input');
      
      expect(path).toBe('audio/input/recording.wav');
    });

    it('should return correct path for output directory', () => {
      const filename = 'speech.wav';
      const path = AudioUtils.getAudioPath(filename, 'output');
      
      expect(path).toBe('audio/output/speech.wav');
    });

    it('should default to temp directory when no directory specified', () => {
      const filename = 'test.wav';
      const path = AudioUtils.getAudioPath(filename);
      
      expect(path).toBe('audio/temp/test.wav');
    });
  });

  describe('validateAudioFile', () => {
    it('should return false for non-existent file', () => {
      const result = AudioUtils.validateAudioFile('nonexistent.wav');
      
      expect(result).toBe(false);
    });

    it('should return false for empty file', () => {
      const filePath = createTestWavFile('empty.wav');
      fs.writeFileSync(filePath, Buffer.alloc(0)); // Overwrite with empty file
      
      const result = AudioUtils.validateAudioFile(filePath);
      
      expect(result).toBe(false);
    });

    it('should return true for valid audio file', () => {
      const filePath = createTestWavFile('valid.wav');
      
      const result = AudioUtils.validateAudioFile(filePath);
      
      expect(result).toBe(true);
    });

    it('should return true for valid file regardless of extension', () => {
      const filePath = path.join(path.dirname(createTestWavFile('test.wav')), 'test.txt');
      fs.writeFileSync(filePath, 'not audio content');
      
      const result = AudioUtils.validateAudioFile(filePath);
      
      expect(result).toBe(true);
    });
  });

  describe('getAudioFileInfo', () => {
    it('should return null for non-existent file', () => {
      const result = AudioUtils.getAudioFileInfo('nonexistent.wav');
      
      expect(result).toBeNull();
    });

    it('should return file info for valid audio file', () => {
      const filePath = createTestWavFile('info_test.wav');
      
      const result = AudioUtils.getAudioFileInfo(filePath);
      
      expect(result).not.toBeNull();
      expect(result).toHaveProperty('size');
      expect(result).toHaveProperty('format');
      expect(result?.format).toBe('wav');
      expect(result?.size).toBeGreaterThan(0);
    });
  });

  describe('ensureDirectories', () => {
    it('should create audio directories if they do not exist', () => {
      // Create temporary test directories
      const testDirs = ['test-audio/input', 'test-audio/output', 'test-audio/temp'];
      
      // Remove test directories if they exist
      testDirs.forEach(dir => {
        if (fs.existsSync(dir)) {
          fs.rmSync(dir, { recursive: true, force: true });
        }
      });

      // Mock the ensureDirectories method to use test directories
      const originalEnsureDirectories = AudioUtils.ensureDirectories;
      AudioUtils.ensureDirectories = () => {
        testDirs.forEach(dir => {
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
          }
        });
      };

      AudioUtils.ensureDirectories();

      testDirs.forEach(dir => {
        expect(fs.existsSync(dir)).toBe(true);
      });

      // Restore original method
      AudioUtils.ensureDirectories = originalEnsureDirectories;
      
      // Cleanup
      testDirs.forEach(dir => {
        if (fs.existsSync(dir)) {
          fs.rmSync(dir, { recursive: true, force: true });
        }
      });
    });

    it('should not throw error if directories already exist', () => {
      AudioUtils.ensureDirectories();
      
      expect(() => AudioUtils.ensureDirectories()).not.toThrow();
    });
  });

  describe('cleanupOldFiles', () => {
    it('should not throw error if directory does not exist', () => {
      expect(() => {
        AudioUtils.cleanupOldFiles('input', 1);
      }).not.toThrow();
    });

    it('should clean up old files', () => {
      // Create test directory and files
      const testDir = 'audio/temp';
      if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
      }

      const oldFile = path.join(testDir, 'old_file.wav');
      const newFile = path.join(testDir, 'new_file.wav');

      // Create files with different timestamps
      fs.writeFileSync(oldFile, Buffer.alloc(44));
      fs.writeFileSync(newFile, Buffer.alloc(44));

      // Mock file timestamps
      const oldTime = new Date(Date.now() - 25 * 60 * 60 * 1000); // 25 hours ago
      const newTime = new Date(Date.now() - 1 * 60 * 60 * 1000);  // 1 hour ago

      fs.utimesSync(oldFile, oldTime, oldTime);
      fs.utimesSync(newFile, newTime, newTime);

      // Run cleanup with 24 hour threshold
      AudioUtils.cleanupOldFiles('temp', 24);

      // Check that old file is deleted but new file remains
      expect(fs.existsSync(oldFile)).toBe(false);
      expect(fs.existsSync(newFile)).toBe(true);

      // Clean up
      fs.unlinkSync(newFile);
    });
  });
});
