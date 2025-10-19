# Documentation Standards

## 📝 Documentation Requirements

**CRITICAL**: Every file created must include comprehensive in-file documentation at the top. This is mandatory for maintaining code quality and project understanding.

### Required File Header Format

Every file must start with a brief JSDoc-style header containing:

1. **File Purpose**: One-line description of what the file does
2. **Architecture Context**: How it fits into the Jarvis AI Assistant architecture (2-3 sentences max)
3. **Key Dependencies**: Only the most important external/internal dependencies

### Example Header Template

```typescript
/**
 * @fileoverview [Brief one-line description of file purpose]
 * 
 * @description
 * [2-3 sentences explaining what this file does and how it fits into the Jarvis architecture.
 * Focus on the main purpose and its role in the STT → NLP → TTS pipeline.]
 * 
 * @dependencies
 * - External: [key external dependencies only]
 * - Internal: [key internal modules only]
 */
```

## 🏗️ Architecture Context

When documenting files, always reference how they fit into the Jarvis architecture:

### Core Components
- **Audio Pipeline**: STT → NLP → TTS processing chain
- **Wake Word Detection**: Continuous listening for activation
- **Command Processing**: Intent recognition and action execution
- **Home Automation**: Smart device integration and control

### File Categories
- **Core Modules** (`src/core/`): Main application logic and orchestration
- **Services** (`src/services/`): External API integrations (OpenAI, audio processing)
- **Utils** (`src/utils/`): Helper functions and configuration management
- **Types** (`src/types/`): TypeScript type definitions and interfaces
- **Tests** (`tests/`): Unit, integration, and E2E test suites

## 📋 Documentation Requirements

### 1. Function Documentation
Public functions should have brief JSDoc comments:

```typescript
/**
 * Starts audio recording from the microphone
 * 
 * @param options - Recording configuration options
 * @returns Promise<AudioRecording> - Recording object with metadata
 * @throws {AudioError} When recording cannot be started
 */
async startRecording(options: RecordingOptions = {}): Promise<AudioRecording>
```

### 2. Class Documentation
Classes should have brief descriptions:

```typescript
/**
 * Manages audio recording and playback operations for the Jarvis AI Assistant.
 * Provides the core audio infrastructure for voice interaction.
 */
export class AudioManager {
```

### 3. Interface Documentation
Interfaces should have brief purpose descriptions:

```typescript
/**
 * Configuration options for audio recording operations.
 */
interface RecordingOptions {
```

## 🎯 Project-Specific Documentation

### Audio Pipeline Context
When documenting audio-related files, always mention:
- How it fits into the STT → NLP → TTS pipeline
- Audio format requirements (16kHz, mono, WAV)
- Real-time processing considerations
- Hardware compatibility requirements

### AI/ML Context
For AI service files, document:
- OpenAI API integration details
- Model configurations and parameters
- Rate limiting and error handling
- Privacy and security considerations

### Home Automation Context
For automation files, document:
- Smart device integration patterns
- Command routing and execution
- Security and access control
- Device state management

## 🧪 Test Documentation

Test files must document:
- What component/feature is being tested
- Test scenarios and edge cases covered
- Mock strategies and test data
- Integration points being validated

## 📊 Documentation Quality Standards

### Content Requirements
- **Clarity**: Use clear, concise language
- **Completeness**: Cover all public APIs and important private methods
- **Context**: Always explain how the code fits into Jarvis
- **Examples**: Provide practical usage examples
- **Accuracy**: Keep documentation in sync with code changes

### Formatting Standards
- Use proper JSDoc syntax and tags
- Include type information for all parameters and returns
- Provide error conditions and exception handling
- Use consistent formatting and structure
- Include cross-references to related files/modules

## 🚨 Enforcement

**This documentation standard is mandatory**. Files without proper documentation will be rejected during code review. The documentation serves as:

1. **Living Documentation**: Always up-to-date with code
2. **Onboarding Tool**: Helps new developers understand the project
3. **Architecture Guide**: Shows how components fit together
4. **API Reference**: Documents all public interfaces
5. **Quality Assurance**: Ensures thoughtful code design
