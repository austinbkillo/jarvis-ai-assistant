#!/usr/bin/env node

/**
 * @fileoverview Main entry point for the Jarvis AI Assistant
 * 
 * @description
 * Application entry point that initializes and starts the Jarvis AI Assistant.
 * Handles graceful shutdown, error handling, and orchestrates the complete
 * system startup process for the voice interaction pipeline.
 * 
 * @dependencies
 * - External: None
 * - Internal: JarvisAssistant (main orchestrator)
 */

import { JarvisAssistant } from './core/JarvisAssistant';

async function main() {
  console.log('🤖 Starting Jarvis AI Assistant...');
  
  try {
    const jarvis = new JarvisAssistant();
    await jarvis.initialize();
    await jarvis.start();
  } catch (error) {
    console.error('❌ Failed to start Jarvis:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down Jarvis...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down Jarvis...');
  process.exit(0);
});

main().catch(console.error);
