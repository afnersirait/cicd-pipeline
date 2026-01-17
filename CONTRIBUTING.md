# Contributing to Enterprise CI/CD Pipeline

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

## Code of Conduct

Please be respectful and constructive in all interactions.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in Issues
2. Create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details
   - Screenshots if applicable

### Suggesting Enhancements

1. Check if the enhancement has been suggested
2. Create an issue describing:
   - Use case
   - Proposed solution
   - Alternative solutions considered
   - Impact on existing functionality

### Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Write/update tests
5. Update documentation
6. Commit with clear messages
7. Push to your fork
8. Open a Pull Request

## Development Setup

```bash
# Clone repository
git clone https://github.com/yourusername/cicd-pipeline.git
cd cicd-pipeline

# Install dependencies
cd app
npm install

# Run tests
npm test

# Run locally
npm run dev
```

## Coding Standards

### General

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Keep functions small and focused

### TypeScript/JavaScript

- Use TypeScript for type safety
- Follow ESLint rules
- Use Prettier for formatting
- Write JSDoc comments

### YAML

- Use 2 spaces for indentation
- Keep lines under 120 characters
- Use comments to explain complex configurations

### Shell Scripts

- Use `#!/bin/bash` shebang
- Set `set -e` for error handling
- Add comments for complex commands
- Make scripts executable

## Testing

### Unit Tests

```bash
cd app
npm test
```

### Integration Tests

```bash
cd tests/integration
npm test
```

### E2E Tests

```bash
cd tests/e2e
npm test
```

## Documentation

- Update README.md for user-facing changes
- Update ARCHITECTURE.md for design changes
- Update DEPLOYMENT.md for deployment changes
- Add inline comments for complex code

## Commit Messages

Format: `<type>(<scope>): <subject>`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

Examples:
```
feat(jenkins): add parallel test execution
fix(argocd): resolve sync timeout issue
docs(readme): update installation instructions
```

## Review Process

1. Automated checks must pass
2. Code review by maintainers
3. Documentation review
4. Testing verification
5. Approval and merge

