# Jarvis AI Assistant - Testing Guide

## 🧪 Testing Philosophy

This project follows **Test-Driven Development (TDD)** principles and industry best practices for testing TypeScript/Node.js applications. Our testing strategy ensures:

- **Reliability**: Catch bugs early in development
- **Maintainability**: Tests serve as living documentation
- **Confidence**: Safe refactoring and feature additions
- **Quality**: High code coverage and comprehensive test scenarios

## 📁 Test Structure

```
tests/
├── unit/                    # Unit tests for individual components
│   ├── audioUtils.test.ts   # Audio utility functions
│   ├── audioManager.test.ts # Audio recording/playback
│   └── ...                  # Other unit tests
├── integration/             # Integration tests for component interactions
│   ├── audioPipeline.test.ts # End-to-end audio workflows
│   └── ...                  # Other integration tests
├── e2e/                     # End-to-end tests (future)
├── fixtures/                # Test data and sample files
│   └── audioFixtures.ts     # Audio test data
├── mocks/                   # Mock implementations
│   └── audioMocks.ts        # Audio system mocks
└── setup.ts                 # Global test configuration
```

## 🎯 Testing Levels

### 1. Unit Tests
- **Purpose**: Test individual functions and classes in isolation
- **Scope**: Single component or utility function
- **Tools**: Jest, custom matchers
- **Examples**: `AudioUtils.generateFilename()`, `AudioManager.startRecording()`

### 2. Integration Tests
- **Purpose**: Test how multiple components work together
- **Scope**: Component interactions and workflows
- **Tools**: Jest with real dependencies
- **Examples**: Complete audio recording → playback workflow

### 3. End-to-End Tests (Future)
- **Purpose**: Test complete user scenarios
- **Scope**: Full application workflows
- **Tools**: Jest with real audio hardware (when available)
- **Examples**: "Hey Jarvis, what's the weather?" → complete voice interaction

## 🛠️ Running Tests

### Basic Commands
```bash
# Run all tests
npm test

# Run tests in watch mode (reruns on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Run tests for CI/CD
npm run test:ci
```

### Test Output
- **Coverage Report**: Shows percentage of code covered by tests
- **Test Results**: Pass/fail status for each test
- **Performance Metrics**: Test execution times
- **Error Details**: Detailed error messages for failed tests

## 📊 Coverage Goals

Our target coverage thresholds:
- **Statements**: 80%
- **Branches**: 80%
- **Functions**: 80%
- **Lines**: 80%

Current coverage can be viewed by running `npm run test:coverage`.

## 🎨 Testing Best Practices

### 1. Test Structure (AAA Pattern)
```typescript
describe('ComponentName', () => {
  it('should do something specific', () => {
    // Arrange - Set up test data and mocks
    const input = 'test data';
    const expected = 'expected result';
    
    // Act - Execute the code being tested
    const result = component.method(input);
    
    // Assert - Verify the results
    expect(result).toBe(expected);
  });
});
```

### 2. Descriptive Test Names
```typescript
// ✅ Good - Specific and descriptive
it('should generate unique filename with timestamp and random suffix')

// ❌ Bad - Vague and unclear
it('should work')
```

### 3. One Assertion Per Test
```typescript
// ✅ Good - Single responsibility
it('should return correct file path for input directory', () => {
  const result = AudioUtils.getAudioPath('test.wav', 'input');
  expect(result).toBe('audio/input/test.wav');
});

// ❌ Bad - Multiple assertions
it('should handle file paths correctly', () => {
  expect(AudioUtils.getAudioPath('test.wav', 'input')).toBe('audio/input/test.wav');
  expect(AudioUtils.getAudioPath('test.wav', 'output')).toBe('audio/output/test.wav');
  expect(AudioUtils.getAudioPath('test.wav')).toBe('audio/temp/test.wav');
});
```

### 4. Mock External Dependencies
```typescript
// ✅ Good - Mock file system operations
jest.mock('fs', () => ({
  existsSync: jest.fn(),
  writeFileSync: jest.fn(),
}));

// ❌ Bad - Using real file system in tests
const fs = require('fs'); // Real file operations
```

### 5. Test Edge Cases
```typescript
describe('AudioUtils.validateAudioFile', () => {
  it('should return false for non-existent file', () => {
    // Test file doesn't exist
  });
  
  it('should return false for empty file', () => {
    // Test empty file
  });
  
  it('should return false for invalid extension', () => {
    // Test wrong file type
  });
});
```

## 🔧 Custom Matchers

We've created custom Jest matchers for audio-specific testing:

```typescript
// Test if file is valid audio file
expect(filePath).toBeValidAudioFile();

// Test if object is valid recording
expect(recording).toBeValidRecording();
```

## 📝 Writing New Tests

### 1. Unit Test Template
```typescript
import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';

describe('ComponentName', () => {
  let component: ComponentName;

  beforeEach(() => {
    // Setup for each test
    component = new ComponentName();
  });

  afterEach(() => {
    // Cleanup after each test
  });

  describe('methodName', () => {
    it('should handle normal case', () => {
      // Test implementation
    });

    it('should handle error case', () => {
      // Test error handling
    });
  });
});
```

### 2. Integration Test Template
```typescript
describe('Component Integration', () => {
  it('should handle complete workflow', async () => {
    // Step 1: Setup
    // Step 2: Execute workflow
    // Step 3: Verify results
  });
});
```

## 🚨 Common Testing Pitfalls

### 1. Testing Implementation Details
```typescript
// ❌ Bad - Testing internal implementation
expect(component.privateMethod).toHaveBeenCalled();

// ✅ Good - Testing public behavior
expect(result).toBe(expected);
```

### 2. Over-mocking
```typescript
// ❌ Bad - Mocking everything
jest.mock('./dependency1');
jest.mock('./dependency2');
jest.mock('./dependency3');

// ✅ Good - Mock only external dependencies
jest.mock('fs'); // External dependency
// Use real instances for internal components
```

### 3. Flaky Tests
```typescript
// ❌ Bad - Time-dependent without proper handling
setTimeout(() => {
  expect(result).toBeDefined();
}, 100);

// ✅ Good - Proper async/await or mock timers
await new Promise(resolve => setTimeout(resolve, 100));
expect(result).toBeDefined();
```

## 🔍 Debugging Tests

### 1. Verbose Output
```bash
npm test -- --verbose
```

### 2. Run Specific Test
```bash
npm test -- --testNamePattern="should generate filename"
```

### 3. Debug Mode
```bash
npm test -- --detectOpenHandles --forceExit
```

## 📈 Continuous Integration

Tests run automatically on:
- **Pull Requests**: Full test suite with coverage
- **Main Branch**: Full test suite with coverage
- **Local Development**: Watch mode for immediate feedback

## 🎯 Future Testing Enhancements

1. **Performance Testing**: Benchmark audio processing operations
2. **Load Testing**: Test with multiple concurrent audio operations
3. **Hardware Testing**: Real audio device integration tests
4. **Visual Testing**: Audio waveform visualization tests
5. **Accessibility Testing**: Voice interaction accessibility

## 📚 Learning Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [TypeScript Testing Guide](https://jestjs.io/docs/getting-started#using-typescript)

---

## 🎉 Getting Started

1. **Run the test suite**: `npm test`
2. **Check coverage**: `npm run test:coverage`
3. **Write your first test**: Follow the templates above
4. **Watch tests run**: `npm run test:watch`

Happy testing! 🧪✨
