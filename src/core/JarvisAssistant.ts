/**
 * @fileoverview Main orchestrator for the Jarvis AI Assistant
 * 
 * @description
 * Central coordinator that initializes and manages all components of the Jarvis AI Assistant.
 * Handles system startup, component initialization, and orchestrates the complete
 * voice interaction pipeline from audio input to response output.
 * 
 * @dependencies
 * - External: None
 * - Internal: AudioManager, config, logger
 */

import { AudioManager } from './AudioManager';
import { STTService } from '../services/STTService';
import { validateConfig, ensureAudioDirectories } from '../utils/config';
import { logger } from '../utils/logger';

/**
 * Main orchestrator class for the Jarvis AI Assistant system.
 */
export class JarvisAssistant {
  private audioManager: AudioManager;
  private sttService: STTService;
  private isInitialized: boolean = false;

  constructor() {
    this.audioManager = new AudioManager();
    this.sttService = new STTService();
  }

  /**
   * Initialize the Jarvis assistant
   */
  async initialize(): Promise<void> {
    try {
      logger.info('🤖 Initializing Jarvis AI Assistant...');
      
      // Validate configuration
      validateConfig();
      logger.info('✅ Configuration validated');
      
      // Ensure audio directories exist
      ensureAudioDirectories();
      logger.info('✅ Audio directories created');
      
      // Initialize audio manager
      await this.audioManager.cleanup();
      logger.info('✅ Audio manager initialized');
      
      this.isInitialized = true;
      logger.info('🎉 Jarvis initialization complete!');
      
    } catch (error) {
      logger.error('❌ Failed to initialize Jarvis:', error);
      throw error;
    }
  }

  /**
   * Start the Jarvis assistant
   */
  async start(): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Jarvis must be initialized before starting');
    }

    try {
      logger.info('🚀 Starting Jarvis AI Assistant...');
      
      // Test audio recording
      await this.testAudioRecording();
      
      // Test audio playback
      await this.testAudioPlayback();
      
      // Test STT service
      await this.testSTTService();
      
      logger.info('✅ Audio infrastructure tests passed');
      logger.info('✅ STT service tests passed');
      logger.info('🎯 Jarvis is ready for Phase 4: Natural Language Processing implementation');
      
    } catch (error) {
      logger.error('❌ Failed to start Jarvis:', error);
      throw error;
    }
  }

  /**
   * Test audio recording functionality
   */
  private async testAudioRecording(): Promise<void> {
    try {
      logger.info('🎤 Testing audio recording...');
      
      const recording = await this.audioManager.startRecording({
        duration: 2,
        format: 'wav'
      });
      
      logger.info(`Recording started with ID: ${recording.id}`);
      
      // Simulate recording for 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const stoppedRecording = await this.audioManager.stopRecording();
      
      if (stoppedRecording) {
        logger.info(`✅ Recording test completed. Duration: ${stoppedRecording.duration}s`);
      } else {
        throw new Error('Failed to stop recording');
      }
      
    } catch (error) {
      logger.error('❌ Audio recording test failed:', error);
      throw error;
    }
  }

  /**
   * Test audio playback functionality
   */
  private async testAudioPlayback(): Promise<void> {
    try {
      logger.info('🔊 Testing audio playback...');
      
      // Create a test audio file
      const testFilePath = 'audio/temp/test_audio.wav';
      const fs = require('fs');
      
      if (!fs.existsSync('audio/temp')) {
        fs.mkdirSync('audio/temp', { recursive: true });
      }
      
      // Create a minimal WAV file for testing
      fs.writeFileSync(testFilePath, Buffer.alloc(44)); // WAV header size
      
      const playback = await this.audioManager.playAudio(testFilePath, {
        volume: 0.8,
        speed: 1.0
      });
      
      logger.info(`Playback started with ID: ${playback.id}`);
      
      // Wait for playback to complete
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      logger.info('✅ Audio playback test completed');
      
    } catch (error) {
      logger.error('❌ Audio playback test failed:', error);
      throw error;
    }
  }

  /**
   * Test STT service functionality
   */
  private async testSTTService(): Promise<void> {
    try {
      logger.info('🎤 Testing STT service...');
      
      // Test supported formats
      const supportedFormats = this.sttService.getSupportedFormats();
      logger.info(`✅ STT supports formats: ${supportedFormats.join(', ')}`);
      
      // Test max file size
      const maxFileSize = this.sttService.getMaxFileSize();
      logger.info(`✅ STT max file size: ${maxFileSize / (1024 * 1024)}MB`);
      
      // Test processing status
      const isProcessing = this.sttService.isCurrentlyProcessing();
      logger.info(`✅ STT processing status: ${isProcessing ? 'processing' : 'idle'}`);
      
      logger.info('✅ STT service test completed');
      
    } catch (error) {
      logger.error('❌ STT service test failed:', error);
      throw error;
    }
  }

  /**
   * Record audio and transcribe it to text
   * 
   * @param durationSeconds - Duration to record in seconds
   * @param language - Optional language code for better accuracy
   * @returns Promise<string> - Transcribed text
   */
  async recordAndTranscribe(durationSeconds: number = 5, language?: string): Promise<string> {
    try {
      logger.info(`🎤 Recording audio for ${durationSeconds} seconds...`);
      
      // Record audio optimized for STT
      const recording = await this.audioManager.recordForSTT(durationSeconds);
      logger.info(`✅ Audio recorded: ${recording.filePath}`);
      
      // Validate audio file
      const isValid = await this.sttService.validateAudioFile(recording.filePath);
      if (!isValid) {
        throw new Error('Recorded audio file is not valid for transcription');
      }
      
      // Transcribe audio to text
      logger.info('🔄 Transcribing audio to text...');
      const transcription = language 
        ? await this.sttService.transcribeWithLanguage(recording.filePath, language)
        : await this.sttService.transcribeWithAutoLanguage(recording.filePath);
      
      logger.info(`✅ Transcription completed: "${transcription.text}"`);
      logger.info(`📊 Confidence: ${transcription.confidence}, Language: ${transcription.language}`);
      
      return transcription.text;
      
    } catch (error) {
      logger.error('❌ Record and transcribe failed:', error);
      throw error;
    }
  }

  /**
   * Get current status of the assistant
   */
  getStatus(): { initialized: boolean; audioStatus: any; sttStatus: any } {
    return {
      initialized: this.isInitialized,
      audioStatus: {
        recording: this.audioManager.getRecordingStatus(),
        playback: this.audioManager.getPlaybackStatus()
      },
      sttStatus: {
        processing: this.sttService.isCurrentlyProcessing(),
        supportedFormats: this.sttService.getSupportedFormats(),
        maxFileSize: this.sttService.getMaxFileSize()
      }
    };
  }
}
