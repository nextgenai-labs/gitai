# GitAI

AI-powered Git commit message generator with advanced features, robust error handling, and multiple AI provider support.

## Features

* **Smart AI Integration** - Google Gemini, Ollama, OpenAI, and Anthropic support
* **Robust Error Handling** - Automatic retries, timeouts, and graceful fallbacks
* **Intelligent Diff Analysis** - Understands code changes and generates contextual commit messages
* **Conventional Commits** - Generates properly formatted conventional commit messages
* **Flexible CLI** - Rich command-line interface with multiple options
* **Interactive Mode** - Interactive selection of commit suggestions
* **Auto-commit** - Automatically stage and commit changes
* **Cross-platform** - Works on Windows, macOS, and Linux
* **Production Ready** - Comprehensive test suite and CI/CD pipeline

## Installation

```bash
npm install -g @nextgenai-labs/gitai
```

## Usage

### Basic Usage

```bash
gitai
```

### With Options

```bash
# Show suggested commit message
gitai

# Automatically create commit
gitai --commit

# Copy message to clipboard
gitai --copy

# Output as JSON
gitai --json

# Use specific AI provider
gitai --provider gemini
gitai --provider ollama
gitai --provider auto

# Enable debug mode
gitai --debug

# Run in interactive mode
gitai --interactive

# Amend last commit
gitai --amend

# Only consider staged changes
gitai --staged
```

### Examples

```bash
# Basic usage
gitai
# Output: feat(auth): add email validation

# With automatic commit
gitai --commit
# Output: ✓ Commit created successfully

# Interactive mode
gitai --interactive
# Interactive selection of commit suggestions
```

## AI Providers

GitAI supports multiple AI providers in the following priority order:

1. **Google Gemini** (Primary) - Uses Gemini 2.5 Flash/Pro models
2. **Ollama** (Local) - Uses locally hosted models (qwen3:4b, llama3, etc.)
3. **OpenAI** (Secondary) - Uses GPT models (requires API key)
4. **Anthropic** (Tertiary) - Uses Claude models (requires API key)
5. **Rule-based Fallback** (Always available) - Intelligent rule-based generation

### Configuration

Set environment variables for API keys:

```bash
# Gemini
export GEMINI_API_KEY=your_gemini_api_key

# OpenAI
export OPENAI_API_KEY=your_openai_api_key

# Anthropic
export ANTHROPIC_API_KEY=your_anthropic_api_key
```

### Provider Configuration

Customize provider behavior with environment variables:

```bash
# Gemini settings
export GITAI_GEMINI_TIMEOUT=30000
export GITAI_GEMINI_RETRIES=3

# Ollama settings
export GITAI_OLLAMA_TIMEOUT=30000
export GITAI_OLLAMA_RETRIES=3

# Debug and logging
export GITAI_DEBUG=true
export GITAI_LOG_LEVEL=debug
```

## Features in Detail

### Intelligent Diff Analysis

GitAI analyzes your git diff to understand:
- What types of files were changed (source, docs, tests, config)
- The scope of changes (specific modules, components, etc.)
- Whether changes are features, fixes, refactors, etc.
- Generates appropriately scoped conventional commits

### Conventional Commit Generation

Generates commits in the format:
```
<type>([scope]): <description>
```

Types include:
- `feat`: New features
- `fix`: Bug fixes
- `docs`: Documentation changes
- `refactor`: Code refactoring
- `test`: Test-related changes
- `chore`: Maintenance tasks
- `ci`: CI/CD changes
- `perf`: Performance improvements

### Interactive Mode

Run `gitai --interactive` to:
1. See all detected changes
2. View multiple commit suggestions
3. Select your preferred option
4. Confirm before committing

### Error Handling & Reliability

- **Automatic Retries**: Failed API calls are retried with exponential backoff
- **Timeouts**: Prevents hanging requests with configurable timeouts
- **Graceful Fallbacks**: Falls back to rule-based generation when AI services fail
- **Error Reporting**: Detailed error messages with debug mode for troubleshooting

## Installation

```bash
# Install globally
npm install -g @nextgenai-labs/gitai

# Or use npx
npx @nextgenai-labs/gitai
```

## Development

### Setup

```bash
git clone https://github.com/nextgenai-labs/gitai.git
cd gitai
npm install
```

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Environment Variables for Development

Create a `.env` file:

```bash
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
GITAI_DEBUG=true
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## License

MIT © [NextGenAI Labs](https://github.com/nextgenai-labs)

## Release Notes

See [CHANGELOG.md](CHANGELOG.md) for detailed release notes.

## Acknowledgments

Built with:
- [Google Gemini API](https://ai.google.dev/)
- [Ollama](https://ollama.com/)
- [simple-git](https://github.com/steveukx/git-js)
- [Commander.js](https://github.com/tj/commander.js)