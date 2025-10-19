/**
 * @fileoverview TypeScript type definitions for Jarvis AI Assistant
 * 
 * @description
 * Central type definitions and interfaces for the Jarvis AI Assistant project.
 * Defines all data structures, configuration types, and error classes used
 * throughout the audio pipeline and AI processing components.
 * 
 * @dependencies
 * - External: None (pure TypeScript definitions)
 * - Internal: Used by all modules throughout the application
 */

/**
 * Configuration parameters for audio processing operations.
 */
export interface AudioConfig {
  sampleRate: number;
  channels: number;
  bitDepth: number;
  encoding: 'pcm' | 'wav' | 'mp3';
}

// Audio recording types
export interface RecordingOptions {
  duration?: number; // in seconds, undefined for continuous recording
  outputPath?: string;
  format?: 'wav' | 'pcm';
  sampleRate?: number;
  channels?: number;
}

export interface AudioRecording {
  id: string;
  filePath: string;
  duration: number;
  timestamp: Date;
  format: string;
}

// Audio playback types
export interface PlaybackOptions {
  volume?: number; // 0.0 to 1.0
  speed?: number; // 0.5 to 2.0
  loop?: boolean;
}

export interface AudioPlayback {
  id: string;
  filePath: string;
  isPlaying: boolean;
  startTime: Date;
  duration?: number;
}

// Audio processing types
export interface AudioProcessingOptions {
  noiseReduction?: boolean;
  normalize?: boolean;
  trimSilence?: boolean;
  compression?: boolean;
}

// Service response types
export interface STTResult {
  text: string;
  confidence: number;
  duration: number;
  language: string;
}

export interface TTSResult {
  audioPath: string;
  duration: number;
  text: string;
  voice?: string;
}

export interface NLPResult {
  intent: string;
  entities: Record<string, any>;
  confidence: number;
  response: string;
}

// Command types
export interface Command {
  id: string;
  intent: string;
  entities: Record<string, any>;
  timestamp: Date;
  userText: string;
}

// Configuration types
export interface JarvisConfig {
  audio: AudioConfig;
  openai: {
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  wakeWord: {
    word: string;
    confidence: number;
  };
  tts: {
    voice: string;
    speed: number;
  };
}

// Error types
export class AudioError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AudioError';
  }
}

export class STTError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'STTError';
  }
}

export class TTSError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'TTSError';
  }
}

export class NLPError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'NLPError';
  }
}
