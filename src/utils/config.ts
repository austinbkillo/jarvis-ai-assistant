/**
 * @fileoverview Configuration management for Jarvis AI Assistant
 * 
 * @description
 * Centralized configuration system that loads and validates environment variables
 * for the Jarvis AI Assistant. Provides typed configuration objects and validation
 * functions to ensure proper system initialization and runtime behavior.
 * 
 * @dependencies
 * - External: dotenv (environment variable loading)
 * - Internal: JarvisConfig (type definitions)
 */

import * as dotenv from 'dotenv';
import { JarvisConfig } from '../types';

// Load environment variables
dotenv.config();

export const config: JarvisConfig = {
  audio: {
    sampleRate: parseInt(process.env.AUDIO_SAMPLE_RATE || '16000'),
    channels: parseInt(process.env.AUDIO_CHANNELS || '1'),
    bitDepth: parseInt(process.env.AUDIO_BIT_DEPTH || '16'),
    encoding: 'wav'
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.NLP_MODEL || 'gpt-4',
    maxTokens: parseInt(process.env.MAX_TOKENS || '150'),
    temperature: parseFloat(process.env.TEMPERATURE || '0.7')
  },
  wakeWord: {
    word: process.env.WAKE_WORD || 'jarvis',
    confidence: parseFloat(process.env.WAKE_WORD_CONFIDENCE || '0.8')
  },
  tts: {
    voice: process.env.TTS_VOICE || 'en-US-Standard-A',
    speed: parseFloat(process.env.TTS_SPEED || '1.0')
  }
};

// Validate required configuration
export function validateConfig(): void {
  if (!config.openai.apiKey) {
    throw new Error('OPENAI_API_KEY is required. Please set it in your .env file.');
  }
  
  if (config.audio.sampleRate < 8000 || config.audio.sampleRate > 48000) {
    throw new Error('AUDIO_SAMPLE_RATE must be between 8000 and 48000 Hz');
  }
  
  if (config.audio.channels < 1 || config.audio.channels > 2) {
    throw new Error('AUDIO_CHANNELS must be 1 (mono) or 2 (stereo)');
  }
  
  if (config.audio.bitDepth !== 16 && config.audio.bitDepth !== 24 && config.audio.bitDepth !== 32) {
    throw new Error('AUDIO_BIT_DEPTH must be 16, 24, or 32 bits');
  }
}

// Get audio file paths
export const audioPaths = {
  input: 'audio/input',
  output: 'audio/output',
  temp: 'audio/temp'
};

// Ensure audio directories exist
export function ensureAudioDirectories(): void {
  const fs = require('fs');
  
  Object.values(audioPaths).forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}
