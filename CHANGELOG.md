# Changelog

All notable changes to this project will be documented in this file.

## [0.4.0] - 2024-06-24

### Added
- Complete rewrite with modular architecture
- Multiple AI provider support (Gemini, Ollama, fallback)
- Robust error handling with retry mechanisms
- Timeout protection for all API calls
- Intelligent diff analysis for better commit messages
- Conventional commit generation with smart scoping
- Full-featured CLI with commander.js
- Interactive mode for selecting commit suggestions
- Auto-commit functionality with staging support
- Commit amend support
- Comprehensive test suite with Jest
- ESLint and Prettier for code quality
- GitHub Actions CI/CD pipeline
- Improved documentation and examples

### Changed
- Complete refactor of the codebase into modular components
- Enhanced fallback mechanism with better file analysis
- Improved CLI interface with more options
- Better error reporting and logging
- Updated dependencies to latest versions

### Fixed
- Fixed hanging requests with timeout implementation
- Fixed Gemini 503 errors with retry logic
- Fixed Ollama hanging issues with timeout protection
- Fixed handling of empty repositories
- Fixed handling of first commit repositories
- Fixed edge cases in file analysis
- Improved fallback generation accuracy

## [0.3.1] - 2024-05-15

### Added
- Initial release with Gemini and Ollama integration
- Basic CLI interface
- Simple rule-based fallback
- Basic git diff analysis

## [0.3.0] - 2024-04-20

### Added
- Initial project setup
- Basic package structure
- Initial README