/**
 * @fileoverview Integration tests for STT pipeline workflows
 * 
 * @description
 * Integration test suite that validates end-to-end STT workflows for the Jarvis AI Assistant.
 * Tests the complete speech-to-text pipeline from audio recording to transcription,
 * including error handling and service integration scenarios.
 * 
 * @dependencies
 * - External: @jest/globals (testing framework)
 * - Internal: STTService, AudioManager, test fixtures
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { STTService } from '../../src/services/STTService';
import { AudioManager } from '../../src/core/AudioManager';
import { STTError } from '../../src/types';
import { createTestWavFile, cleanupTestFiles, ensureTestAudioDir } from '../fixtures/audioFixtures';

// Mock OpenAI
const mockTranscription = {
  text: 'Hello Jarvis, what is the weather today',
  language: 'en'
};

const mockOpenAI = {
  audio: {
    transcriptions: {
      create: jest.fn().mockResolvedValue(mockTranscription)
    }
  }
};

jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => mockOpenAI)
  };
});

// Mock fs
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  createReadStream: jest.fn(),
  statSync: jest.fn(),
  writeFileSync: jest.fn(),
  readdirSync: jest.fn(),
  copyFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  mkdirSync: jest.fn(),
  rmdirSync: jest.fn(),
  rmSync: jest.fn(),
}));

describe('STT Pipeline Integration Tests', () => {
  let sttService: STTService;
  let audioManager: AudioManager;
  const mockFs = require('fs');

  beforeEach(() => {
    ensureTestAudioDir();
    sttService = new STTService();
    audioManager = new AudioManager();
    
    // Set up default mock behaviors
    mockFs.existsSync.mockReturnValue(true);
    mockFs.statSync.mockReturnValue({
      size: 1024,
      mtime: new Date()
    });
    mockFs.writeFileSync.mockImplementation(() => {});
    mockFs.mkdirSync.mockImplementation(() => {});
    mockFs.createReadStream.mockReturnValue({});
  });

  afterEach(() => {
    cleanupTestFiles();
  });

  describe('Complete STT Workflow', () => {
    it('should handle full audio recording to transcription workflow', async () => {
      // Step 1: Start audio recording
      const recording = await audioManager.startRecording({
        duration: 3,
        format: 'wav'
      });

      expect(recording).toBeDefined();
      expect(recording.filePath).toContain('audio/input');

      // Step 2: Simulate recording completion
      await new Promise(resolve => setTimeout(resolve, 100));
      const stoppedRecording = await audioManager.stopRecording();
      expect(stoppedRecording).toBeDefined();

      // Step 3: Validate audio file for STT
      const isValid = await sttService.validateAudioFile(recording.filePath);
      expect(isValid).toBe(true);

      // Step 4: Transcribe audio to text
      const transcription = await sttService.transcribeAudio(recording.filePath);
      
      expect(transcription).toBeDefined();
      expect(transcription.text).toBe('Hello Jarvis, what is the weather today');
      expect(transcription.confidence).toBeGreaterThan(0);
      expect(transcription.language).toBe('en');
      expect(transcription.duration).toBeGreaterThanOrEqual(0);
    });

    it('should handle transcription with language specification', async () => {
      // Create a test audio file
      const testFile = createTestWavFile('spanish_test.wav');
      
      // Transcribe with Spanish language hint
      const transcription = await sttService.transcribeAudio(testFile, 'es');
      
      expect(transcription).toBeDefined();
      expect(transcription.language).toBe('es');
      expect(mockOpenAI.audio.transcriptions.create).toHaveBeenCalledWith(
        expect.objectContaining({
          language: 'es'
        })
      );
    });

    it('should handle automatic language detection', async () => {
      // Create a test audio file
      const testFile = createTestWavFile('auto_lang_test.wav');
      
      // Transcribe without language specification
      const transcription = await sttService.transcribeWithAutoLanguage(testFile);
      
      expect(transcription).toBeDefined();
      expect(transcription.language).toBe('en');
      expect(mockOpenAI.audio.transcriptions.create).toHaveBeenCalledWith(
        expect.not.objectContaining({
          language: expect.anything()
        })
      );
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle invalid audio files gracefully', async () => {
      // Test with non-existent file
      await expect(sttService.transcribeAudio('nonexistent.wav'))
        .rejects.toThrow(STTError);

      // Test with empty file
      mockFs.statSync.mockReturnValueOnce({ size: 0 });
      await expect(sttService.transcribeAudio('empty.wav'))
        .rejects.toThrow(STTError);
    });

    it('should handle API errors gracefully', async () => {
      // Mock API error
      mockOpenAI.audio.transcriptions.create.mockRejectedValueOnce(
        new Error('API rate limit exceeded')
      );

      const testFile = createTestWavFile('api_error_test.wav');
      
      await expect(sttService.transcribeAudio(testFile))
        .rejects.toThrow(STTError);
    });

    it('should handle concurrent transcription requests', async () => {
      const testFile1 = createTestWavFile('concurrent_test1.wav');
      const testFile2 = createTestWavFile('concurrent_test2.wav');

      // Start first transcription
      const promise1 = sttService.transcribeAudio(testFile1);
      
      // Second transcription should fail due to concurrent processing
      await expect(sttService.transcribeAudio(testFile2))
        .rejects.toThrow(STTError);
      
      // Wait for first transcription to complete
      const result1 = await promise1;
      expect(result1).toBeDefined();
    });
  });

  describe('Audio File Validation Integration', () => {
    it('should validate different audio formats', async () => {
      const supportedFormats = ['.mp3', '.wav', '.m4a', '.webm'];
      
      for (const format of supportedFormats) {
        const testFile = `test${format}`;
        const isValid = await sttService.validateAudioFile(testFile);
        expect(isValid).toBe(true);
      }
    });

    it('should reject unsupported formats', async () => {
      const unsupportedFormats = ['.txt', '.pdf', '.jpg', '.avi'];
      
      for (const format of unsupportedFormats) {
        const testFile = `test${format}`;
        const isValid = await sttService.validateAudioFile(testFile);
        expect(isValid).toBe(false);
      }
    });

    it('should handle file size limits', async () => {
      // Test file within size limit
      mockFs.statSync.mockReturnValueOnce({ size: 10 * 1024 * 1024 }); // 10MB
      const isValidSmall = await sttService.validateAudioFile('small.wav');
      expect(isValidSmall).toBe(true);

      // Test file exceeding size limit
      mockFs.statSync.mockReturnValueOnce({ size: 30 * 1024 * 1024 }); // 30MB
      const isValidLarge = await sttService.validateAudioFile('large.wav');
      expect(isValidLarge).toBe(false);
    });
  });

  describe('Service Integration', () => {
    it('should integrate with AudioManager recording workflow', async () => {
      // Record audio using AudioManager
      const recording = await audioManager.startRecording();
      await new Promise(resolve => setTimeout(resolve, 50));
      const stoppedRecording = await audioManager.stopRecording();

      // Validate the recorded file can be processed by STT
      const isValid = await sttService.validateAudioFile(recording.filePath);
      expect(isValid).toBe(true);

      // Transcribe the recorded audio
      const transcription = await sttService.transcribeAudio(recording.filePath);
      expect(transcription).toBeDefined();
      expect(transcription.text).toBeDefined();
    });

    it('should handle multiple sequential transcriptions', async () => {
      const testFiles = [
        createTestWavFile('test1.wav'),
        createTestWavFile('test2.wav'),
        createTestWavFile('test3.wav')
      ];

      const transcriptions = [];
      
      for (const file of testFiles) {
        const transcription = await sttService.transcribeAudio(file);
        transcriptions.push(transcription);
      }

      expect(transcriptions).toHaveLength(3);
      transcriptions.forEach(transcription => {
        expect(transcription).toBeDefined();
        expect(transcription.text).toBe('Hello Jarvis, what is the weather today');
      });
    });
  });

  describe('Performance and Resource Management', () => {
    it('should handle processing state correctly', async () => {
      const testFile = createTestWavFile('processing_test.wav');
      
      // Initially not processing
      expect(sttService.isCurrentlyProcessing()).toBe(false);
      
      // Start transcription
      const transcriptionPromise = sttService.transcribeAudio(testFile);
      
      // Should be processing now
      expect(sttService.isCurrentlyProcessing()).toBe(true);
      
      // Wait for completion
      await transcriptionPromise;
      
      // Should not be processing anymore
      expect(sttService.isCurrentlyProcessing()).toBe(false);
    });

    it('should provide service information', () => {
      const supportedFormats = sttService.getSupportedFormats();
      const maxFileSize = sttService.getMaxFileSize();

      expect(Array.isArray(supportedFormats)).toBe(true);
      expect(supportedFormats.length).toBeGreaterThan(0);
      
      expect(typeof maxFileSize).toBe('number');
      expect(maxFileSize).toBeGreaterThan(0);
    });
  });
});
