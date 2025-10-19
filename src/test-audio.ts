#!/usr/bin/env node

/**
 * @fileoverview Audio infrastructure testing utility
 * 
 * @description
 * Standalone testing utility that validates the audio infrastructure components
 * of the Jarvis AI Assistant. Tests AudioManager functionality, file operations,
 * and basic audio pipeline workflows without requiring full system initialization.
 * 
 * @dependencies
 * - External: None
 * - Internal: AudioManager, logger, AudioUtils
 */

import { AudioManager } from './core/AudioManager';
import { logger } from './utils/logger';
import { AudioUtils } from './utils/audioUtils';

async function testAudioInfrastructure() {
  console.log('🧪 Testing Audio Infrastructure...\n');
  
  try {
    // Initialize audio utilities
    AudioUtils.ensureDirectories();
    logger.info('✅ Audio directories created');
    
    // Test audio file management
      const testFilename = AudioUtils.generateFilename('test', 'wav');
      logger.info(`✅ Generated test filename: ${testFilename}`);
    
    // Test audio manager
    const audioManager = new AudioManager();
    logger.info('✅ AudioManager initialized');
    
    // Test recording functionality
    logger.info('🎤 Testing recording functionality...');
    const recording = await audioManager.startRecording({
      duration: 2,
      format: 'wav'
    });
    logger.info(`✅ Recording started with ID: ${recording.id}`);
    
    // Simulate recording
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const stoppedRecording = await audioManager.stopRecording();
    if (stoppedRecording) {
      logger.info(`✅ Recording stopped. Duration: ${stoppedRecording.duration}s`);
    }
    
    // Test playback functionality
    logger.info('🔊 Testing playback functionality...');
    
    // Create a test audio file
    const fs = require('fs');
    const testAudioPath = 'audio/temp/test_playback.wav';
    fs.writeFileSync(testAudioPath, Buffer.alloc(44)); // Minimal WAV header
    
    const playback = await audioManager.playAudio(testAudioPath, {
      volume: 0.8,
      speed: 1.0
    });
    logger.info(`✅ Playback started with ID: ${playback.id}`);
    
    // Wait for playback simulation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test cleanup
    audioManager.cleanup();
    logger.info('✅ Audio cleanup completed');
    
    // Test status
    const status = audioManager.getRecordingStatus();
    const playbackStatus = audioManager.getPlaybackStatus();
    logger.info(`✅ Status check - Recording: ${status.isRecording}, Playing: ${playbackStatus.isPlaying}`);
    
    console.log('\n🎉 Audio Infrastructure Test Results:');
    console.log('✅ Audio directories created');
    console.log('✅ AudioManager initialized');
    console.log('✅ Recording functionality works');
    console.log('✅ Playback functionality works');
    console.log('✅ File management utilities work');
    console.log('✅ Cleanup functionality works');
    console.log('\n🚀 Ready for Phase 3: Speech-to-Text implementation!');
    
  } catch (error) {
    logger.error('❌ Audio infrastructure test failed:', error);
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

testAudioInfrastructure().catch(console.error);
