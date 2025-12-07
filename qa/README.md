# QA Test Scripts

Automated QA test scripts for the Bug Tracking System API.

## Setup

```bash
npm install axios
```

Or if using the project's package.json:
```bash
pnpm install
```

## Usage

### Run All Tests

```bash
node qa-test-scripts.js
```

### Set Custom Base URL

```bash
API_BASE_URL=http://localhost:8081 node qa-test-scripts.js
```

### Run Specific Test (in Node.js REPL)

```javascript
const { runAllTests, apiRequest } = require('./qa-test-scripts');

// Run all tests
await runAllTests();

// Run individual API call
const result = await apiRequest('GET', '/users');
console.log(result);
```

## Test Coverage

### Health Check Tests
- Server responds
- Returns 200 status

### User Tests
- Registration endpoint
- Login functionality
- Token generation
- User data retrieval

### Projects Tests
- List projects
- Create project (with auth)
- Get project by ID

### Bugs Tests
- List all bugs
- Create bug
- Get bugs by project
- Get bug by ID

### Comments Tests
- List all comments
- Create comment
- Get comments by bug

### Error Handling Tests
- 404 handling
- Invalid data validation
- Authentication errors

### Performance Tests
- Response time measurements
- Average and max time tracking

## Test Results

The script outputs:
- ✓ Passed tests
- ✗ Failed tests
- Summary statistics
- List of failures

## Exit Codes

- `0`: All tests passed
- `1`: One or more tests failed

## Integration with CI/CD

```yaml
# Example GitHub Actions
- name: Run QA Tests
  run: |
    npm install
    node qa/qa-test-scripts.js
  env:
    API_BASE_URL: http://localhost:8081
```

## Customization

Edit `qa-test-scripts.js` to:
- Add new test cases
- Modify test assertions
- Change timeout values
- Add custom validations

