# Contributing to Bus Ticket Reservation Website

First off, thank you for considering contributing to this project! 🎉

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)

## Code of Conduct

This project adheres to the Contributor Covenant Code of Conduct. By participating, you are expected to uphold this code.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear and descriptive title**
- **Exact steps to reproduce the problem**
- **Expected behavior vs actual behavior**
- **Screenshots** if applicable
- **Environment details:**
  - OS (Windows/Mac/Linux)
  - Node.js version
  - Browser and version
  - npm/yarn version

**Bug Report Template:**
\\\
**Description:**
A clear description of what the bug is.

**Steps to Reproduce:**
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior:**
What you expected to happen.

**Actual behavior:**
What actually happened.

**Screenshots:**
If applicable, add screenshots.

**Environment:**
- OS: [e.g., Windows 11]
- Node.js: [e.g., 20.10.0]
- Browser: [e.g., Chrome 120]
\\\

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **List examples** of how the feature would work
- **Mention similar features** in other applications if applicable

### Your First Code Contribution

Unsure where to begin? Look for issues labeled:
- \good first issue\ - Easy issues for beginners
- \help wanted\ - Issues that need assistance

## Development Setup

### 1. Fork and Clone

\\\ash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR_USERNAME/bus-ticket-reservation.git
cd bus-ticket-reservation

# Add upstream remote
git remote add upstream https://github.com/Harish-M-R/bus-ticket-reservation.git
\\\

### 2. Install Dependencies

\\\ash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ..
npm install
\\\

### 3. Set Up Environment

\\\ash
# Copy environment templates
cp backend/.env.example backend/.env
cp .env.example .env.local

# Edit .env files with your configuration
\\\

### 4. Start Development Servers

\\\ash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
\\\

## Coding Standards

### General Guidelines

- Write clean, readable, and maintainable code
- Follow existing code style and patterns
- Add comments for complex logic
- Keep functions small and focused (single responsibility)
- Use meaningful variable and function names
- Avoid code duplication (DRY principle)

### TypeScript Guidelines

\\\	ypescript
// ✅ Good - Explicit types
interface User {
  name: string;
  email: string;
  age: number;
}

function getUser(id: string): Promise<User> {
  // Implementation
}

// ❌ Bad - Using 'any'
function getUser(id: any): any {
  // Implementation
}
\\\

### React Component Guidelines

\\\	ypescript
// ✅ Good - Functional component with proper typing
interface Props {
  title: string;
  onClose: () => void;
}

export function Modal({ title, onClose }: Props) {
  return (
    <div>
      <h2>{title}</h2>
      <button onClick={onClose}>Close</button>
    </div>
  );
}

// ❌ Bad - No types, unclear props
export function Modal(props) {
  return <div>{props.title}</div>;
}
\\\

### API Route Guidelines

\\\javascript
// ✅ Good - Proper error handling
router.post('/bookings', protect, async (req, res) => {
  try {
    const booking = await Booking.create(req.body);
    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ❌ Bad - No error handling
router.post('/bookings', async (req, res) => {
  const booking = await Booking.create(req.body);
  res.json(booking);
});
\\\

### File Naming Conventions

- **Components:** PascalCase (e.g., \BusSearch.tsx\)
- **Utilities:** camelCase (e.g., \ormatDate.ts\)
- **Hooks:** camelCase with 'use' prefix (e.g., \useAuth.ts\)
- **Constants:** UPPER_SNAKE_CASE (e.g., \API_ENDPOINTS.ts\)

## Commit Guidelines

We follow the Conventional Commits specification for clear commit history.

### Commit Message Format

\\\
<type>(<scope>): <subject>

<body>

<footer>
\\\

### Types

- **feat:** New feature
- **fix:** Bug fix
- **docs:** Documentation changes
- **style:** Code style changes (formatting, missing semicolons, etc.)
- **refactor:** Code refactoring
- **test:** Adding or updating tests
- **chore:** Build process or auxiliary tool changes

### Examples

\\\ash
# Feature
git commit -m "feat(wallet): Add transaction history filter"

# Bug fix
git commit -m "fix(booking): Resolve double-booking issue on concurrent requests"

# Documentation
git commit -m "docs(readme): Update installation instructions"

# Style
git commit -m "style(frontend): Format components with Prettier"

# Refactor
git commit -m "refactor(api): Simplify booking validation logic"

# Test
git commit -m "test(wallet): Add unit tests for refund calculation"

# Chore
git commit -m "chore(deps): Update dependencies to latest versions"
\\\

### Commit Best Practices

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues/PRs in footer (e.g., "Closes #123")
- Keep commits atomic (one logical change per commit)

## Pull Request Process

### Before Submitting

1. **Update your fork** with latest upstream changes:
   \\\ash
   git fetch upstream
   git rebase upstream/main
   \\\

2. **Run tests** and ensure they pass:
   \\\ash
   npm test
   \\\

3. **Check linting**:
   \\\ash
   npm run lint
   \\\

4. **Update documentation** if needed

### Creating Pull Request

1. **Push to your fork**:
   \\\ash
   git push origin feature/your-feature-name
   \\\

2. **Create PR** on GitHub with clear title and description

3. **Fill out PR template** with all required information:
   - Description of changes
   - Related issue number
   - Type of change (feature/bugfix/docs)
   - Testing done
   - Screenshots (if UI changes)

### PR Guidelines

- **One feature per PR** - Keep PRs focused and manageable
- **Write clear description** - Explain what and why, not just how
- **Reference issues** - Link to related issues (e.g., "Closes #123")
- **Add tests** - Include tests for new features
- **Update docs** - Update README or other docs if needed
- **Respond to feedback** - Address review comments promptly

### PR Review Process

1. Maintainer reviews code
2. Automated tests run (CI/CD)
3. Requested changes addressed
4. Final approval and merge

## Testing

### Running Tests

\\\ash
# Backend tests
cd backend
npm test

# Frontend tests
npm test

# Test coverage
npm run test:coverage

# E2E tests
npm run test:e2e
\\\

### Writing Tests

\\\javascript
// Example unit test
describe('Booking Service', () => {
  it('should create booking with valid data', async () => {
    const bookingData = { /* test data */ };
    const result = await createBooking(bookingData);
    expect(result.success).toBe(true);
  });

  it('should reject booking with invalid date', async () => {
    const bookingData = { date: 'invalid' };
    await expect(createBooking(bookingData)).rejects.toThrow();
  });
});
\\\

## Code Review Checklist

Before submitting your PR, ensure:

- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] No console.log or debug code left
- [ ] Proper error handling implemented
- [ ] Edge cases considered
- [ ] Performance implications considered
- [ ] Security implications considered
- [ ] Commits are clear and follow guidelines

## Getting Help

- 💬 Join discussions on GitHub
- 📧 Email: harishmr2004@gmail.com
- 🐛 Create an issue for bugs
- 💡 Create an issue for feature requests

## Recognition

Contributors will be recognized in:
- README.md Contributors section
- GitHub contributors page
- Release notes (for significant contributions)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🎉 Your efforts help make this project better for everyone.