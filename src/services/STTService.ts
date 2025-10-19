#!/usr/bin/env node

/**
 * @fileoverview Speech-to-Text service using OpenAI Whisper API
 * 
 * @description
 * Service that converts audio recordings to text using OpenAI's Whisper API.
 * Handles audio file processing, API communication, and transcription result
 * formatting for the Jarvis AI Assistant voice interaction pipeline.
 * 
 * @dependencies
 * - External: openai (OpenAI API client), fs (file system)
 * - Internal: config, logger, STTResult, STTError
 */

import OpenAI from 'openai';
import * as fs from 'fs';
import { config } from '../utils/config';
import { logger } from '../utils/logger';
import { STTResult, STTError } from '../types';

/**
 * Speech-to-Text service using OpenAI Whisper API for audio transcription.
 */
export class STTService {
  private openai: OpenAI;
  private isProcessing: boolean = false;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openai.apiKey
    });
  }

  /**
   * Transcribes audio file to text using OpenAI Whisper API
   * 
   * @param audioFilePath - Path to the audio file to transcribe
   * @param language - Optional language code (e.g., 'en', 'es', 'fr')
   * @returns Promise<STTResult> - Transcription result with text and metadata
   * @throws {STTError} When transcription fails
   */
  async transcribeAudio(audioFilePath: string, language?: string): Promise<STTResult> {
    if (this.isProcessing) {
      throw new STTError('STT service is already processing another request');
    }

    try {
      this.isProcessing = true;
      logger.info(`Starting transcription for: ${audioFilePath}`);

      // Validate audio file exists
      if (!fs.existsSync(audioFilePath)) {
        throw new STTError(`Audio file not found: ${audioFilePath}`);
      }

      // Get file stats for metadata
      const stats = fs.statSync(audioFilePath);
      if (stats.size === 0) {
        throw new STTError(`Audio file is empty: ${audioFilePath}`);
      }

      // Create file stream for OpenAI API
      const audioFile = fs.createReadStream(audioFilePath);

      // Prepare transcription request
      const transcriptionRequest: any = {
        model: 'whisper-1',
        file: audioFile,
        response_format: 'verbose_json'
      };

      // Add language if specified
      if (language) {
        transcriptionRequest.language = language;
      }

      logger.debug('Sending transcription request to OpenAI Whisper API');

      // Call OpenAI Whisper API
      const response = await this.openai.audio.transcriptions.create(transcriptionRequest);

      // Calculate processing duration (approximate)
      const processingDuration = Date.now() - stats.mtime.getTime();

      // Format the result
      const result: STTResult = {
        text: response.text,
        confidence: this.calculateConfidence(response.text),
        duration: processingDuration / 1000, // Convert to seconds
        language: language || 'unknown'
      };

      logger.info(`Transcription completed. Text: "${result.text}"`);
      logger.debug(`Confidence: ${result.confidence}, Duration: ${result.duration}s`);

      return result;

    } catch (error) {
      logger.error('STT transcription failed:', error);
      
      if (error instanceof Error) {
        throw new STTError(`Transcription failed: ${error.message}`);
      } else {
        throw new STTError('Unknown transcription error occurred');
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Transcribes audio file with automatic language detection
   * 
   * @param audioFilePath - Path to the audio file to transcribe
   * @returns Promise<STTResult> - Transcription result with detected language
   */
  async transcribeWithAutoLanguage(audioFilePath: string): Promise<STTResult> {
    return this.transcribeAudio(audioFilePath);
  }

  /**
   * Transcribes audio file with specific language hint
   * 
   * @param audioFilePath - Path to the audio file to transcribe
   * @param language - Language code for better accuracy
   * @returns Promise<STTResult> - Transcription result with specified language
   */
  async transcribeWithLanguage(audioFilePath: string, language: string): Promise<STTResult> {
    return this.transcribeAudio(audioFilePath, language);
  }

  /**
   * Checks if the STT service is currently processing a request
   * 
   * @returns boolean - True if processing, false otherwise
   */
  isCurrentlyProcessing(): boolean {
    return this.isProcessing;
  }

  /**
   * Calculates confidence score based on transcription text quality
   * This is a simplified confidence calculation - real implementation would
   * use Whisper's internal confidence scores when available
   * 
   * @param text - Transcribed text
   * @returns number - Confidence score between 0 and 1
   */
  private calculateConfidence(text: string): number {
    if (!text || text.trim().length === 0) {
      return 0;
    }

    // Simple confidence calculation based on text characteristics
    const words = text.trim().split(/\s+/);
    const wordCount = words.length;
    const hasPunctuation = /[.!?]/.test(text);
    const hasCapitalization = /[A-Z]/.test(text);
    
    // Base confidence on word count and text structure
    let confidence = Math.min(wordCount * 0.1, 0.8); // Max 0.8 for word count
    
    // Boost confidence for well-structured text
    if (hasPunctuation) confidence += 0.1;
    if (hasCapitalization) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Validates audio file format and size for Whisper API
   * 
   * @param audioFilePath - Path to audio file to validate
   * @returns Promise<boolean> - True if valid, false otherwise
   */
  async validateAudioFile(audioFilePath: string): Promise<boolean> {
    try {
      if (!fs.existsSync(audioFilePath)) {
        logger.error(`Audio file not found: ${audioFilePath}`);
        return false;
      }

      const stats = fs.statSync(audioFilePath);
      
      // Check file size (Whisper has a 25MB limit)
      const maxSizeBytes = 25 * 1024 * 1024; // 25MB
      if (stats.size > maxSizeBytes) {
        logger.error(`Audio file too large: ${stats.size} bytes (max: ${maxSizeBytes})`);
        return false;
      }

      if (stats.size === 0) {
        logger.error(`Audio file is empty: ${audioFilePath}`);
        return false;
      }

      // Check file extension (Whisper supports: mp3, mp4, mpeg, mpga, m4a, wav, webm)
      const supportedExtensions = ['.mp3', '.mp4', '.mpeg', '.mpga', '.m4a', '.wav', '.webm'];
      const fileExtension = audioFilePath.toLowerCase().substring(audioFilePath.lastIndexOf('.'));
      
      if (!supportedExtensions.includes(fileExtension)) {
        logger.error(`Unsupported audio format: ${fileExtension}`);
        return false;
      }

      logger.debug(`Audio file validation passed: ${audioFilePath}`);
      return true;

    } catch (error) {
      logger.error(`Error validating audio file ${audioFilePath}:`, error);
      return false;
    }
  }

  /**
   * Gets supported audio formats for Whisper API
   * 
   * @returns string[] - Array of supported file extensions
   */
  getSupportedFormats(): string[] {
    return ['.mp3', '.mp4', '.mpeg', '.mpga', '.m4a', '.wav', '.webm'];
  }

  /**
   * Gets maximum file size supported by Whisper API
   * 
   * @returns number - Maximum file size in bytes
   */
  getMaxFileSize(): number {
    return 25 * 1024 * 1024; // 25MB
  }
}
