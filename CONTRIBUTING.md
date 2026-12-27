# Contributing to GitAI

Thank you for considering contributing to GitAI! We welcome contributions from the community.

## How to Contribute

### Reporting Bugs

Before submitting a bug report, please check if it has already been reported by searching the [issue tracker](https://github.com/nextgenai-labs/gitai/issues).

When reporting a bug, please include:
- A clear and descriptive title
- Steps to reproduce the issue
- Expected behavior vs actual behavior
- Your operating system and Node.js version
- Any relevant error messages or logs
- Steps to reproduce the problem

### Suggesting Features

Feature requests are welcome! Please open an issue with:
- A clear title describing the feature
- Detailed description of what the feature should do
- Why this feature would be useful
- Any potential implementation considerations

### Submitting Changes

We welcome pull requests! Here's how to contribute:

1. Fork the repository
2. Create a new branch for your feature or fix
3. Make your changes
4. Add tests for any new functionality
5. Ensure all tests pass
6. Submit a pull request

## Development Setup

### Prerequisites

- Node.js >= 16.0.0
- npm or yarn
- Git

### Getting Started

```bash
# Clone the repository
git clone https://github.com/nextgenai-labs/gitai.git
cd gitai

# Install dependencies
npm install

# Create a .env file for API keys (optional for testing)
cp .env.example .env
# Edit .env with your API keys

# Run tests
npm test

# Run linting
npm run lint

# Run formatting
npm run format
```

## Development Guidelines

### Code Style

- Follow the existing code style in the repository
- Use 2-space indentation
- Use single quotes for strings
- End statements with semicolons
- Write clear, descriptive variable and function names
- Add comments for complex logic

### Testing

- Write unit tests for new functionality
- Test edge cases and error conditions
- Mock external dependencies (APIs, file system, etc.)
- Ensure tests pass before submitting PR
- Aim for high test coverage

### Documentation

- Update README.md if your changes affect usage
- Add JSDoc comments for new functions and classes
- Keep documentation up-to-date with code changes
- Provide clear examples for new features

### Commit Messages

Please follow conventional commit format:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `refactor`: Code refactoring
- `test`: Test-related changes
- `chore`: Maintenance tasks
- `perf`: Performance improvements
- `ci`: CI/CD changes

Example: `feat(auth): add JWT authentication`

## Code of Conduct

Please note that this project is released with a Contributor Code of Conduct. By participating in this project, you agree to abide by its terms.

## Getting Help

If you need help with your contribution, please:
- Ask questions in the issue tracker
- Look at existing code for examples
- Reach out to maintainers

Thank you for contributing to GitAI!