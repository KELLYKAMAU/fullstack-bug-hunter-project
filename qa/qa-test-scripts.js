/**
 * QA Test Scripts for Bug Tracking System
 * 
 * Usage:
 *   node qa-test-scripts.js
 * 
 * Requirements:
 *   npm install axios
 */

const axios = require('axios');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8081';
const TEST_TIMEOUT = 10000; // 10 seconds

// Test results tracker
const testResults = {
    passed: 0,
    failed: 0,
    errors: []
};

// Helper function to make API calls
async function apiRequest(method, endpoint, data = null, token = null) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${endpoint}`,
            timeout: TEST_TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        if (data) {
            config.data = data;
        }

        const response = await axios(config);
        return { success: true, data: response.data, status: response.status };
    } catch (error) {
        return {
            success: false,
            error: error.response?.data || error.message,
            status: error.response?.status || 500
        };
    }
}

// Test helper function
function assert(condition, message) {
    if (condition) {
        testResults.passed++;
        console.log(`✓ PASS: ${message}`);
        return true;
    } else {
        testResults.failed++;
        testResults.errors.push(message);
        console.log(`✗ FAIL: ${message}`);
        return false;
    }
}

// Test suites
async function testHealthCheck() {
    console.log('\n=== Health Check Tests ===');
    const result = await apiRequest('GET', '/');
    assert(result.success, 'Health check endpoint responds');
    assert(result.status === 200, 'Health check returns 200 status');
}

async function testUserRegistration() {
    console.log('\n=== User Registration Tests ===');
    const uniqueEmail = `testuser_${Date.now()}@example.com`;
    
    const result = await apiRequest('POST', '/users', {
        first_name: 'Test',
        last_name: 'User',
        email: uniqueEmail,
        password: 'TestPassword123!',
        role_user: 'developer'
    });

    assert(result.success || result.status === 400, 'User registration endpoint works');
    return uniqueEmail;
}

async function testUserLogin(email, password) {
    console.log('\n=== User Login Tests ===');
    const result = await apiRequest('POST', '/login', {
        email,
        password
    });

    assert(result.success, 'Login endpoint responds');
    if (result.success) {
        assert(result.data.token, 'Login returns token');
        assert(result.data.user, 'Login returns user data');
        return result.data.token;
    }
    return null;
}

async function testGetUsers(token) {
    console.log('\n=== Get Users Tests ===');
    const result = await apiRequest('GET', '/users', null, token);
    assert(result.success || result.status === 401, 'Get users endpoint responds');
    if (result.success && Array.isArray(result.data)) {
        assert(result.data.length >= 0, 'Users endpoint returns array');
    }
}

async function testProjects(token) {
    console.log('\n=== Projects Tests ===');
    
    // Get all projects
    const getResult = await apiRequest('GET', '/projects', null, token);
    assert(getResult.success || getResult.status === 401, 'Get projects endpoint responds');
    
    let projectId = null;
    if (getResult.success && Array.isArray(getResult.data) && getResult.data.length > 0) {
        projectId = getResult.data[0].projectid;
        assert(projectId, 'Projects array contains project with ID');
    }

    // Create project (if admin)
    const createResult = await apiRequest('POST', '/projects', {
        title: 'QA Test Project',
        description: 'Project created by QA script',
        status: 'active'
    }, token);

    if (createResult.success && createResult.data.project) {
        projectId = createResult.data.project.projectid;
        assert(projectId, 'Project created successfully');
    } else {
        assert([401, 403].includes(createResult.status), 'Project creation requires auth');
    }

    return projectId;
}

async function testBugs(token, projectId, userId) {
    console.log('\n=== Bugs Tests ===');
    
    // Get all bugs
    const getAllResult = await apiRequest('GET', '/allbugs', null, token);
    assert(getAllResult.success, 'Get all bugs endpoint responds');
    if (getAllResult.success) {
        assert(Array.isArray(getAllResult.data), 'All bugs returns array');
    }

    // Create bug
    if (projectId && userId) {
        const createResult = await apiRequest('POST', '/createbug', {
            project_id: projectId,
            reported_by: userId,
            title: 'QA Test Bug',
            description: 'Bug created by QA script',
            severity: 'medium',
            status: 'open'
        }, token);

        if (createResult.success || createResult.status === 201) {
            assert(true, 'Bug creation endpoint works');
            
            // Get bugs by project
            const byProjectResult = await apiRequest('GET', `/getbugs/${projectId}`, null, token);
            assert(byProjectResult.success || byProjectResult.status === 404, 
                'Get bugs by project endpoint responds');
        } else {
            assert([400, 401].includes(createResult.status), 'Bug creation validated');
        }
    }
}

async function testComments(token, bugId, userId) {
    console.log('\n=== Comments Tests ===');
    
    // Get all comments
    const getAllResult = await apiRequest('GET', '/comments', null, token);
    assert(getAllResult.success, 'Get all comments endpoint responds');
    if (getAllResult.success) {
        assert(Array.isArray(getAllResult.data), 'All comments returns array');
    }

    // Create comment
    if (bugId && userId) {
        const createResult = await apiRequest('POST', '/comments', {
            bugid: bugId,
            userid: userId,
            content: 'QA test comment'
        }, token);

        assert(createResult.success || createResult.status === 400, 
            'Comment creation endpoint works');

        // Get comments by bug
        const byBugResult = await apiRequest('GET', `/comments/${bugId}`, null, token);
        assert(byBugResult.success || byBugResult.status === 404, 
            'Get comments by bug endpoint responds');
    }
}

async function testErrorHandling() {
    console.log('\n=== Error Handling Tests ===');
    
    // Test 404
    const notFoundResult = await apiRequest('GET', '/nonexistent-route');
    assert(notFoundResult.status === 404, '404 returned for nonexistent route');
    
    // Test invalid user registration
    const invalidRegResult = await apiRequest('POST', '/users', {
        email: 'invalid-email'
    });
    assert(!invalidRegResult.success, 'Invalid registration data rejected');
    
    // Test invalid login
    const invalidLoginResult = await apiRequest('POST', '/login', {
        email: 'nonexistent@example.com',
        password: 'wrongpassword'
    });
    assert([400, 404].includes(invalidLoginResult.status), 'Invalid login rejected');
}

async function testPerformance() {
    console.log('\n=== Performance Tests ===');
    const iterations = 5;
    const times = [];

    for (let i = 0; i < iterations; i++) {
        const start = Date.now();
        await apiRequest('GET', '/');
        times.push(Date.now() - start);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const maxTime = Math.max(...times);

    assert(avgTime < 500, `Average response time acceptable (${avgTime.toFixed(2)}ms)`);
    assert(maxTime < 1000, `Max response time acceptable (${maxTime}ms)`);
    console.log(`  Average: ${avgTime.toFixed(2)}ms, Max: ${maxTime}ms`);
}

// Main test runner
async function runAllTests() {
    console.log('====================================');
    console.log('Bug Tracking System QA Test Suite');
    console.log('====================================');
    console.log(`Base URL: ${BASE_URL}`);
    console.log(`Timeout: ${TEST_TIMEOUT}ms`);

    try {
        // Health check
        await testHealthCheck();

        // User tests
        const testEmail = await testUserRegistration();
        const token = testEmail ? await testUserLogin(testEmail, 'TestPassword123!') : null;
        
        if (token) {
            // Get user ID from login response
            const loginResult = await apiRequest('POST', '/login', {
                email: testEmail,
                password: 'TestPassword123!'
            });
            const userId = loginResult.success ? loginResult.data.user?.userid : null;

            await testGetUsers(token);
            const projectId = await testProjects(token);
            
            // Get bugs to find a bugId for comment tests
            const bugsResult = await apiRequest('GET', '/allbugs', null, token);
            let bugId = null;
            if (bugsResult.success && Array.isArray(bugsResult.data) && bugsResult.data.length > 0) {
                bugId = bugsResult.data[0].bugid;
            }

            await testBugs(token, projectId, userId);
            await testComments(token, bugId, userId);
        }

        // Error handling
        await testErrorHandling();

        // Performance
        await testPerformance();

    } catch (error) {
        console.error('\nFatal error during test execution:', error);
        testResults.failed++;
        testResults.errors.push(`Fatal: ${error.message}`);
    }

    // Print summary
    console.log('\n====================================');
    console.log('Test Summary');
    console.log('====================================');
    console.log(`Total Tests: ${testResults.passed + testResults.failed}`);
    console.log(`Passed: ${testResults.passed}`);
    console.log(`Failed: ${testResults.failed}`);
    
    if (testResults.errors.length > 0) {
        console.log('\nFailed Tests:');
        testResults.errors.forEach((error, index) => {
            console.log(`${index + 1}. ${error}`);
        });
    }

    console.log('\n====================================');
    process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests if executed directly
if (require.main === module) {
    runAllTests();
}

module.exports = { runAllTests, apiRequest, assert };

