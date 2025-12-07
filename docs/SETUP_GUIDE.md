# Bug Tracking System - Complete Setup Guide

## 📋 Contents
1. [Postman Collection](#postman-collection)
2. [ERD Documentation](#erd-documentation)
3. [QA Test Scripts](#qa-test-scripts)

---

## 📬 Postman Collection

### Location
`postman/Bug_Tracker_Collection.json`

### Features
- ✅ Complete API collection with all endpoints
- ✅ Automated tests for every request
- ✅ Automatic token management
- ✅ Variable management (IDs auto-saved)
- ✅ Organized folder structure

### Import Steps

1. **Open Postman**
2. Click **Import** button (top-left)
3. Select **File** tab
4. Choose `postman/Bug_Tracker_Collection.json`
5. Collection will appear as "Bug Tracker API"

### Collection Structure

```
Bug Tracker API/
├── Authentication/
│   ├── Register User
│   └── Login User (auto-saves token)
├── Users/
│   ├── Get All Users
│   ├── Get User By ID
│   └── Update User
├── Projects/
│   ├── Get All Projects
│   ├── Get Project By ID
│   ├── Create Project (admin only)
│   └── Update Project
├── Bugs/
│   ├── Get All Bugs
│   ├── Get Bugs By Project
│   ├── Get Bug By ID
│   ├── Create Bug
│   ├── Update Bug
│   └── Delete Bug
└── Comments/
    ├── Get All Comments
    ├── Get Comments By Bug ID
    ├── Create Comment
    ├── Update Comment
    └── Delete Comment
```

### Variables (Auto-managed)
- `baseUrl`: http://localhost:8081
- `authToken`: Auto-saved after login
- `userId`: Auto-saved from login
- `projectId`: Auto-saved from project responses
- `bugId`: Auto-saved from bug responses
- `commentId`: Auto-saved from comment responses

### Usage Flow
1. Run "Register User" to create account
2. Run "Login User" (token saved automatically)
3. Run any other endpoint - authentication handled automatically

---

## 🗂️ ERD Documentation

### Location
- `docs/ERD.md` - Mermaid diagram format
- `docs/ERD_Diagram.txt` - ASCII diagram format

### Database Schema

#### Entities
1. **Users** - System users (admin, developer, tester)
2. **Projects** - Software projects
3. **Bugs** - Bug reports
4. **Comments** - Comments on bugs
5. **UserProject** - User-project membership (junction table)

#### Relationships
- Users → Projects (1:N) - User creates projects
- Users → Bugs (1:N) - User reports bugs
- Users → Bugs (1:N) - User assigned to bugs
- Users → Comments (1:N) - User writes comments
- Projects → Bugs (1:N) - Project contains bugs
- Bugs → Comments (1:N) - Bug has comments
- Users ↔ Projects (N:M) - Users are project members

### View ERD
- Open `docs/ERD.md` in any Markdown viewer
- The Mermaid diagram can be rendered in:
  - GitHub
  - VS Code (with Mermaid extension)
  - Online Mermaid editor: https://mermaid.live

---

## 🧪 QA Test Scripts

### Location
`qa/qa-test-scripts.js`

### Setup

```bash
# Install axios (if not already installed)
pnpm install axios

# Or install globally
npm install -g axios
```

### Run Tests

```bash
# Using npm script
pnpm run test:qa

# Or directly
node qa/qa-test-scripts.js

# With custom URL
API_BASE_URL=http://localhost:8081 node qa/qa-test-scripts.js
```

### Test Coverage

✅ **Health Check**
- Server response validation

✅ **User Management**
- Registration
- Login and token generation
- User retrieval

✅ **Projects**
- List projects
- Create project
- Get project by ID

✅ **Bugs**
- List all bugs
- Create bug
- Get bugs by project
- Bug management

✅ **Comments**
- List comments
- Create comment
- Comments by bug

✅ **Error Handling**
- 404 errors
- Invalid data validation
- Authentication errors

✅ **Performance**
- Response time measurements
- Average and max time tracking

### Output Example

```
====================================
Bug Tracking System QA Test Suite
====================================
Base URL: http://localhost:8081

=== Health Check Tests ===
✓ PASS: Health check endpoint responds
✓ PASS: Health check returns 200 status

=== User Registration Tests ===
✓ PASS: User registration endpoint works

...

====================================
Test Summary
====================================
Total Tests: 25
Passed: 25
Failed: 0

====================================
```

### Integration with CI/CD

Add to your CI pipeline:

```yaml
# GitHub Actions example
- name: Run QA Tests
  run: |
    pnpm install
    pnpm run dev &
    sleep 5
    pnpm run test:qa
  env:
    API_BASE_URL: http://localhost:8081
```

---

## 🚀 Quick Start

### 1. Start Backend
```bash
pnpm run dev
```

### 2. Import Postman Collection
- Follow steps in `postman/IMPORT_INSTRUCTIONS.md`
- Or use `postman/README.md` for detailed guide

### 3. Run QA Tests
```bash
pnpm run test:qa
```

### 4. View ERD
- Open `docs/ERD.md` in your editor
- Or view `docs/ERD_Diagram.txt` for ASCII version

---

## 📝 Notes

- All Postman tests run automatically after each request
- Token is automatically managed - no manual setup needed
- QA scripts can be customized for your specific needs
- ERD diagram shows complete database structure and relationships

