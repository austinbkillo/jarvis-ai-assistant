/**
 * @fileoverview Unit tests for STTService class
 * 
 * @description
 * Comprehensive test suite for the STTService class, covering OpenAI Whisper API
 * integration, audio file validation, and transcription functionality for the
 * Jarvis AI Assistant speech-to-text pipeline.
 * 
 * @dependencies
 * - External: @jest/globals (testing framework)
 * - Internal: STTService, STTError, test fixtures
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { STTService } from '../../src/services/STTService';
import { STTError } from '../../src/types';
import { cleanupTestFiles } from '../fixtures/audioFixtures';

// Mock OpenAI
const mockTranscription = {
  text: 'Hello, this is a test transcription',
  language: 'en'
};

const mockCreateFn = jest.fn();
const mockOpenAI = {
  audio: {
    transcriptions: {
      create: mockCreateFn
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
  readdirSync: jest.fn(),
  unlinkSync: jest.fn(),
  rmdirSync: jest.fn()
}));

describe('STTService', () => {
  let sttService: STTService;
  const mockFs = require('fs');

  beforeEach(() => {
    jest.clearAllMocks();
    sttService = new STTService();
    
    // Set up default mock behaviors
    mockFs.existsSync.mockReturnValue(true);
    mockFs.statSync.mockReturnValue({
      size: 1024,
      mtime: new Date()
    });
    mockFs.createReadStream.mockReturnValue({});
    mockFs.readdirSync.mockReturnValue([]);
    mockFs.unlinkSync.mockImplementation(() => {});
    mockFs.rmdirSync.mockImplementation(() => {});
    
    // Set up OpenAI mock to return successful transcription
    (mockCreateFn as any).mockResolvedValue(mockTranscription);
  });

  afterEach(() => {
    cleanupTestFiles();
  });

  describe('constructor', () => {
    it('should initialize without errors', () => {
      expect(() => new STTService()).not.toThrow();
    });

    it('should have initial processing state', () => {
      expect(sttService.isCurrentlyProcessing()).toBe(false);
    });
  });

  describe('transcribeAudio', () => {
    it('should transcribe audio file successfully', async () => {
      const audioFilePath = 'test.wav';
      
      const result = await sttService.transcribeAudio(audioFilePath);
      
      expect(result).toBeDefined();
      expect(result.text).toBe('Hello, this is a test transcription');
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.duration).toBeGreaterThanOrEqual(0);
      expect(result.language).toBe('unknown');
    });

    it('should transcribe with specific language', async () => {
      const audioFilePath = 'test.wav';
      const language = 'es';
      
      await sttService.transcribeAudio(audioFilePath, language);
      
      expect(mockCreateFn as any).toHaveBeenCalledWith(
        expect.objectContaining({
          language: 'es'
        })
      );
    });

    it('should throw error for non-existent file', async () => {
      mockFs.existsSync.mockReturnValue(false);
      
      await expect(sttService.transcribeAudio('nonexistent.wav'))
        .rejects.toThrow(STTError);
      await expect(sttService.transcribeAudio('nonexistent.wav'))
        .rejects.toThrow('Audio file not found');
    });

    it('should throw error for empty file', async () => {
      mockFs.statSync.mockReturnValue({ size: 0 });
      
      await expect(sttService.transcribeAudio('empty.wav'))
        .rejects.toThrow(STTError);
      await expect(sttService.transcribeAudio('empty.wav'))
        .rejects.toThrow('Audio file is empty');
    });

    it('should throw error if already processing', async () => {
      // Start first transcription
      const promise1 = sttService.transcribeAudio('test1.wav');
      
      // Try second transcription while first is processing
      await expect(sttService.transcribeAudio('test2.wav'))
        .rejects.toThrow(STTError);
      await expect(sttService.transcribeAudio('test2.wav'))
        .rejects.toThrow('already processing');
      
      // Wait for first to complete
      await promise1;
    });

    it('should handle OpenAI API errors', async () => {
      (mockCreateFn as any).mockRejectedValueOnce(
        new Error('API rate limit exceeded')
      );
      
      await expect(sttService.transcribeAudio('test.wav'))
        .rejects.toThrow(STTError);
      await expect(sttService.transcribeAudio('test.wav'))
        .rejects.toThrow('Transcription failed');
    });
  });

  describe('transcribeWithAutoLanguage', () => {
    it('should transcribe without language parameter', async () => {
      const audioFilePath = 'test.wav';
      
      const result = await sttService.transcribeWithAutoLanguage(audioFilePath);
      
      expect(result).toBeDefined();
      expect(result.text).toBe('Hello, this is a test transcription');
      expect(mockCreateFn as any).toHaveBeenCalledWith(
        expect.not.objectContaining({
          language: expect.anything()
        })
      );
    });
  });

  describe('transcribeWithLanguage', () => {
    it('should transcribe with specified language', async () => {
      const audioFilePath = 'test.wav';
      const language = 'fr';
      
      const result = await sttService.transcribeWithLanguage(audioFilePath, language);
      
      expect(result).toBeDefined();
      expect(mockCreateFn as any).toHaveBeenCalledWith(
        expect.objectContaining({
          language: 'fr'
        })
      );
    });
  });

  describe('isCurrentlyProcessing', () => {
    it('should return false when not processing', () => {
      expect(sttService.isCurrentlyProcessing()).toBe(false);
    });

    it('should return true when processing', async () => {
      // Create a promise that doesn't resolve immediately
      const transcriptionPromise = sttService.transcribeAudio('test.wav');
      
      // Check processing state while transcription is in progress
      expect(sttService.isCurrentlyProcessing()).toBe(true);
      
      // Wait for transcription to complete
      await transcriptionPromise;
      
      // Check that processing is complete
      expect(sttService.isCurrentlyProcessing()).toBe(false);
    });
  });

  describe('validateAudioFile', () => {
    it('should validate valid audio file', async () => {
      const audioFilePath = 'test.wav';
      
      const isValid = await sttService.validateAudioFile(audioFilePath);
      
      expect(isValid).toBe(true);
    });

    it('should reject non-existent file', async () => {
      mockFs.existsSync.mockReturnValue(false);
      
      const isValid = await sttService.validateAudioFile('nonexistent.wav');
      
      expect(isValid).toBe(false);
    });

    it('should reject empty file', async () => {
      mockFs.statSync.mockReturnValue({ size: 0 });
      
      const isValid = await sttService.validateAudioFile('empty.wav');
      
      expect(isValid).toBe(false);
    });

    it('should reject file that is too large', async () => {
      mockFs.statSync.mockReturnValue({ 
        size: 30 * 1024 * 1024 // 30MB, exceeds 25MB limit
      });
      
      const isValid = await sttService.validateAudioFile('large.wav');
      
      expect(isValid).toBe(false);
    });

    it('should reject unsupported file format', async () => {
      const isValid = await sttService.validateAudioFile('test.txt');
      
      expect(isValid).toBe(false);
    });

    it('should accept supported file formats', async () => {
      const supportedFormats = ['.mp3', '.mp4', '.mpeg', '.mpga', '.m4a', '.wav', '.webm'];
      
      for (const format of supportedFormats) {
        const audioFilePath = `test${format}`;
        const isValid = await sttService.validateAudioFile(audioFilePath);
        expect(isValid).toBe(true);
      }
    });
  });

  describe('getSupportedFormats', () => {
    it('should return array of supported formats', () => {
      const formats = sttService.getSupportedFormats();
      
      expect(Array.isArray(formats)).toBe(true);
      expect(formats).toContain('.mp3');
      expect(formats).toContain('.wav');
      expect(formats).toContain('.m4a');
    });
  });

  describe('getMaxFileSize', () => {
    it('should return maximum file size in bytes', () => {
      const maxSize = sttService.getMaxFileSize();
      
      expect(typeof maxSize).toBe('number');
      expect(maxSize).toBe(25 * 1024 * 1024); // 25MB
    });
  });

  describe('calculateConfidence', () => {
    it('should calculate confidence for valid text', () => {
      // Access private method through type assertion for testing
      const service = sttService as any;
      
      const confidence1 = service.calculateConfidence('Hello world');
      const confidence2 = service.calculateConfidence('Hello world!');
      const confidence3 = service.calculateConfidence('');
      
      expect(confidence1).toBeGreaterThan(0);
      expect(confidence2).toBeGreaterThan(confidence1); // Punctuation boost
      expect(confidence3).toBe(0); // Empty text
    });
  });
});
