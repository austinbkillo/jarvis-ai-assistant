/**
 * @fileoverview Audio utility functions for file management and processing
 * 
 * @description
 * Utility functions that handle audio file operations, validation, and processing
 * for the Jarvis AI Assistant. Provides file management capabilities for the audio
 * pipeline including file creation, validation, cleanup, and format conversion.
 * 
 * @dependencies
 * - External: fs (file system), path (file path operations)
 * - Internal: AudioProcessingOptions, logger
 */

import * as fs from 'fs';
import * as path from 'path';
import { AudioProcessingOptions } from '../types';
import { logger } from './logger';

/**
 * Static utility class providing audio file management and processing functions
 * for the Jarvis AI Assistant.
 */
export class AudioUtils {
  /**
   * Generate a unique filename for audio files
   */
  static generateFilename(prefix: string = 'audio', extension: string = 'wav'): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${timestamp}_${random}.${extension}`;
  }

  /**
   * Get the full path for an audio file
   */
  static getAudioPath(filename: string, directory: 'input' | 'output' | 'temp' = 'temp'): string {
    const basePath = directory === 'input' ? 'audio/input' : 
                    directory === 'output' ? 'audio/output' : 'audio/temp';
    return path.join(basePath, filename);
  }

  /**
   * Clean up old audio files
   */
  static cleanupOldFiles(directory: 'input' | 'output' | 'temp', maxAgeHours: number = 24): void {
    const dirPath = directory === 'input' ? 'audio/input' : 
                   directory === 'output' ? 'audio/output' : 'audio/temp';
    
    if (!fs.existsSync(dirPath)) {
      return;
    }

    const files = fs.readdirSync(dirPath);
    const now = Date.now();
    const maxAge = maxAgeHours * 60 * 60 * 1000; // Convert to milliseconds

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);
      
      if (now - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        logger.debug(`Cleaned up old audio file: ${file}`);
      }
    });
  }

  /**
   * Validate audio file exists and is readable
   */
  static validateAudioFile(filePath: string): boolean {
    try {
      if (!fs.existsSync(filePath)) {
        logger.error(`Audio file does not exist: ${filePath}`);
        return false;
      }

      const stats = fs.statSync(filePath);
      if (stats.size === 0) {
        logger.error(`Audio file is empty: ${filePath}`);
        return false;
      }

      return true;
    } catch (error) {
      logger.error(`Error validating audio file ${filePath}:`, error);
      return false;
    }
  }

  /**
   * Get audio file information
   */
  static getAudioFileInfo(filePath: string): { size: number; duration?: number; format: string } | null {
    try {
      if (!this.validateAudioFile(filePath)) {
        return null;
      }

      const stats = fs.statSync(filePath);
      const ext = path.extname(filePath).toLowerCase();
      
      return {
        size: stats.size,
        format: ext.substring(1), // Remove the dot
        // Duration would require audio analysis - implement later if needed
      };
    } catch (error) {
      logger.error(`Error getting audio file info for ${filePath}:`, error);
      return null;
    }
  }

  /**
   * Convert audio format if needed
   */
  static async convertAudioFormat(
    inputPath: string, 
    outputPath: string, 
    _targetFormat: 'wav' | 'mp3' | 'pcm'
  ): Promise<boolean> {
    try {
      // For now, just copy the file if formats match
      // TODO: Implement actual audio format conversion using ffmpeg or similar
      const inputExt = path.extname(inputPath).toLowerCase();
      const outputExt = path.extname(outputPath).toLowerCase();
      
      if (inputExt === outputExt) {
        fs.copyFileSync(inputPath, outputPath);
        logger.debug(`Copied audio file from ${inputPath} to ${outputPath}`);
        return true;
      }
      
      logger.warn(`Audio format conversion not yet implemented: ${inputExt} -> ${outputExt}`);
      return false;
    } catch (error) {
      logger.error(`Error converting audio format:`, error);
      return false;
    }
  }

  /**
   * Apply audio processing options
   */
  static async processAudio(
    inputPath: string,
    outputPath: string,
    options: AudioProcessingOptions
  ): Promise<boolean> {
    try {
      // For now, just copy the file
      // TODO: Implement actual audio processing (noise reduction, normalization, etc.)
      fs.copyFileSync(inputPath, outputPath);
      
      if (options.noiseReduction) {
        logger.debug('Noise reduction requested (not yet implemented)');
      }
      
      if (options.normalize) {
        logger.debug('Audio normalization requested (not yet implemented)');
      }
      
      if (options.trimSilence) {
        logger.debug('Silence trimming requested (not yet implemented)');
      }
      
      if (options.compression) {
        logger.debug('Audio compression requested (not yet implemented)');
      }
      
      logger.debug(`Audio processing completed: ${inputPath} -> ${outputPath}`);
      return true;
    } catch (error) {
      logger.error(`Error processing audio:`, error);
      return false;
    }
  }

  /**
   * Ensure audio directories exist
   */
  static ensureDirectories(): void {
    const directories = ['audio/input', 'audio/output', 'audio/temp'];
    
    directories.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        logger.debug(`Created audio directory: ${dir}`);
      }
    });
  }
}
