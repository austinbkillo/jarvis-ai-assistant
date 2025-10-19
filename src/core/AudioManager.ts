/**
 * @fileoverview Audio recording and playback management for Jarvis AI Assistant
 * 
 * @description
 * Core audio infrastructure that handles all audio input/output operations for the Jarvis AI Assistant.
 * This class provides the foundation for voice interaction by managing microphone recording,
 * speaker playback, and audio file lifecycle operations.
 * 
 * @dependencies
 * - External: fs (file system operations)
 * - Internal: AudioUtils, AudioError, logger
 */

import * as fs from 'fs';
import { 
  RecordingOptions, 
  AudioRecording, 
  PlaybackOptions, 
  AudioPlayback,
  AudioError 
} from '../types';
import { logger } from '../utils/logger';
import { AudioUtils } from '../utils/audioUtils';

/**
 * Manages audio recording and playback operations for the Jarvis AI Assistant.
 * Provides the core audio infrastructure for voice interaction.
 */
export class AudioManager {
  private isRecording: boolean = false;
  private isPlaying: boolean = false;
  private currentRecording: AudioRecording | null = null;
  private currentPlayback: AudioPlayback | null = null;

  constructor() {
    AudioUtils.ensureDirectories();
  }

  /**
   * Start recording audio from microphone
   */
  async startRecording(options: RecordingOptions = {}): Promise<AudioRecording> {
    if (this.isRecording) {
      throw new AudioError('Recording is already in progress');
    }

    try {
      const filename = AudioUtils.generateFilename('recording', options.format || 'wav');
      const filePath = AudioUtils.getAudioPath(filename, 'input');
      
      logger.info(`Starting audio recording to: ${filePath}`);
      
      // For now, we'll create a placeholder recording
      // TODO: Implement actual microphone recording using node-record-lpcm16
      const recording: AudioRecording = {
        id: this.generateId(),
        filePath,
        duration: 0,
        timestamp: new Date(),
        format: options.format || 'wav'
      };

      this.isRecording = true;
      this.currentRecording = recording;

      // Create a placeholder file for now
      fs.writeFileSync(filePath, Buffer.alloc(0));

      logger.info(`Recording started with ID: ${recording.id}`);
      return recording;

    } catch (error) {
      logger.error('Failed to start recording:', error);
      throw new AudioError(`Failed to start recording: ${error}`);
    }
  }

  /**
   * Stop the current recording
   */
  async stopRecording(): Promise<AudioRecording | null> {
    if (!this.isRecording || !this.currentRecording) {
      logger.warn('No recording in progress to stop');
      return null;
    }

    try {
      const recording = this.currentRecording;
      const duration = Date.now() - recording.timestamp.getTime();
      
      // TODO: Implement actual recording stop logic
      recording.duration = duration / 1000; // Convert to seconds
      
      logger.info(`Recording stopped. Duration: ${recording.duration}s`);
      
      this.isRecording = false;
      this.currentRecording = null;
      
      return recording;
    } catch (error) {
      logger.error('Failed to stop recording:', error);
      throw new AudioError(`Failed to stop recording: ${error}`);
    }
  }

  /**
   * Play audio file
   */
  async playAudio(filePath: string, _options: PlaybackOptions = {}): Promise<AudioPlayback> {
    if (this.isPlaying) {
      throw new AudioError('Audio is already playing');
    }

    try {
      if (!AudioUtils.validateAudioFile(filePath)) {
        throw new AudioError(`Invalid audio file: ${filePath}`);
      }

      const playback: AudioPlayback = {
        id: this.generateId(),
        filePath,
        isPlaying: true,
        startTime: new Date()
      };

      this.isPlaying = true;
      this.currentPlayback = playback;

      logger.info(`Starting audio playback: ${filePath}`);
      
      // TODO: Implement actual audio playback using speaker library
      // For now, just simulate playback
      setTimeout(() => {
        this.stopPlayback();
      }, 1000);

      return playback;
    } catch (error) {
      logger.error('Failed to play audio:', error);
      throw new AudioError(`Failed to play audio: ${error}`);
    }
  }

  /**
   * Stop current audio playback
   */
  async stopPlayback(): Promise<void> {
    if (!this.isPlaying || !this.currentPlayback) {
      logger.warn('No audio playing to stop');
      return;
    }

    try {
      const playback = this.currentPlayback;
      playback.isPlaying = false;
      
      logger.info(`Audio playback stopped: ${playback.filePath}`);
      
      this.isPlaying = false;
      this.currentPlayback = null;
    } catch (error) {
      logger.error('Failed to stop playback:', error);
      throw new AudioError(`Failed to stop playback: ${error}`);
    }
  }

  /**
   * Get current recording status
   */
  getRecordingStatus(): { isRecording: boolean; recording: AudioRecording | null } {
    return {
      isRecording: this.isRecording,
      recording: this.currentRecording
    };
  }

  /**
   * Get current playback status
   */
  getPlaybackStatus(): { isPlaying: boolean; playback: AudioPlayback | null } {
    return {
      isPlaying: this.isPlaying,
      playback: this.currentPlayback
    };
  }

  /**
   * Record audio for a specific duration
   */
  async recordForDuration(durationSeconds: number, options: RecordingOptions = {}): Promise<AudioRecording> {
    await this.startRecording(options);
    
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          const stoppedRecording = await this.stopRecording();
          if (stoppedRecording) {
            resolve(stoppedRecording);
          } else {
            reject(new AudioError('Failed to stop recording'));
          }
        } catch (error) {
          reject(error);
        }
      }, durationSeconds * 1000);
    });
  }

  /**
   * Record audio specifically for STT processing
   * Optimized for speech recognition with appropriate duration and format
   */
  async recordForSTT(durationSeconds: number = 5): Promise<AudioRecording> {
    const sttOptions: RecordingOptions = {
      duration: durationSeconds,
      format: 'wav',
      sampleRate: 16000, // Optimal for Whisper
      channels: 1 // Mono audio
    };

    return this.recordForDuration(durationSeconds, sttOptions);
  }

  /**
   * Clean up old audio files
   */
  cleanup(): void {
    try {
      AudioUtils.cleanupOldFiles('input', 24);
      AudioUtils.cleanupOldFiles('output', 24);
      AudioUtils.cleanupOldFiles('temp', 1);
      logger.info('Audio cleanup completed');
    } catch (error) {
      logger.error('Failed to cleanup audio files:', error);
    }
  }

  /**
   * Generate unique ID for recordings/playbacks
   */
  private generateId(): string {
    return `audio_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }
}
