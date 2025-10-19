/**
 * @fileoverview Global test setup and configuration for Jarvis AI Assistant
 * 
 * @description
 * Global test configuration that sets up the testing environment, mocks console output,
 * and defines custom Jest matchers for audio-related testing. Provides consistent
 * test environment setup across all test suites in the Jarvis project.
 * 
 * @dependencies
 * - External: @jest/globals (Jest testing framework)
 * - Internal: None
 */

import { jest } from '@jest/globals';

// Global test setup
beforeAll(() => {
  // Set up test environment
  process.env.NODE_ENV = 'test';
  
  // Mock console methods in tests to reduce noise
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'info').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  // Clean up after all tests
  jest.restoreAllMocks();
});

// Global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidAudioFile(): R;
      toBeValidRecording(): R;
    }
  }
}

// Custom matchers for audio testing
expect.extend({
  toBeValidAudioFile(received: string) {
    const fs = require('fs');
    const path = require('path');
    
    const pass = fs.existsSync(received) && path.extname(received).match(/\.(wav|mp3|pcm)$/i);
    
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid audio file`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid audio file`,
        pass: false,
      };
    }
  },
  
  toBeValidRecording(received: any) {
    const pass = received && 
      typeof received.id === 'string' &&
      typeof received.filePath === 'string' &&
      received.timestamp instanceof Date &&
      typeof received.duration === 'number';
    
    if (pass) {
      return {
        message: () => `expected ${JSON.stringify(received)} not to be a valid recording`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${JSON.stringify(received)} to be a valid recording`,
        pass: false,
      };
    }
  },
});
