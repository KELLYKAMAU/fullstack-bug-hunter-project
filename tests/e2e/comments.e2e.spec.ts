import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8081';

test.describe('Comments E2E Tests', () => {
  let adminToken: string;
  let testerToken: string;
  let projectId: number;
  let bugId: number;
  let createdCommentId: number;

  test.beforeAll(async ({ request }) => {
    // Create admin user
    const adminEmail = `admin_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Admin',
        last_name: 'User',
        email: adminEmail,
        password: 'AdminPass123!',
        role_user: 'admin',
      },
    });

    const adminLogin = await request.post(`${BASE_URL}/login`, {
      data: { email: adminEmail, password: 'AdminPass123!' },
    });
    const adminData = await adminLogin.json();
    adminToken = adminData.token;

    // Create tester user
    const testerEmail = `tester_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Tester',
        last_name: 'User',
        email: testerEmail,
        password: 'TesterPass123!',
        role_user: 'tester',
      },
    });

    const testerLogin = await request.post(`${BASE_URL}/login`, {
      data: { email: testerEmail, password: 'TesterPass123!' },
    });
    const testerData = await testerLogin.json();
    testerToken = testerData.token;

    // Create a project
    const projectResponse = await request.post(`${BASE_URL}/projects`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        title: 'Comment Test Project',
        description: 'Project for comment testing',
        status: 'active',
      },
    });
    const project = await projectResponse.json();
    projectId = project.projectid;

    // Create a bug - need reported_by
    const bugResponse = await request.post(`${BASE_URL}/createbug`, {
      headers: { Authorization: `Bearer ${testerToken}` },
      data: {
        project_id: projectId,
        reported_by: testerData.user.userid,
        title: 'Comment Test Bug',
        description: 'Bug for comment testing',
        severity: 'medium',
        status: 'open',
      },
    });
    const bugResult = await bugResponse.json();
    // If bug returned with bugid, use it, otherwise get from list
    if (bugResult.bugid) {
      bugId = bugResult.bugid;
    } else {
      const listResponse = await request.get(`${BASE_URL}/allbugs`);
      const bugs = await listResponse.json();
      bugId = bugs[bugs.length - 1].bugid;
    }
  });

  test('should create a comment on a bug', async ({ request }) => {
    // Get userid - create a new user for this test
    const newTesterEmail = `tester_comment_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Tester',
        last_name: 'User',
        email: newTesterEmail,
        password: 'TesterPass123!',
        role_user: 'tester',
      },
    });
    const testerLogin = await request.post(`${BASE_URL}/login`, {
      data: { email: newTesterEmail, password: 'TesterPass123!' },
    });
    const testerData = await testerLogin.json();
    const userid = testerData.user.userid;
    const newTesterToken = testerData.token;

    const response = await request.post(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${newTesterToken}` },
      data: {
        bugid: bugId,
        userid: userid,
        content: 'This is a test comment for E2E testing',
      },
    });

    expect(response.status()).toBe(201);
    const result = await response.json();
    expect(result).toHaveProperty('message');
  });

  test('should list all comments', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(response.status()).toBe(200);
    const comments = await response.json();
    expect(Array.isArray(comments)).toBe(true);
  });

  test('should get comments by bug ID', async ({ request }) => {
    // Get tester userid from login
    const testerEmail = `tester_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Tester',
        last_name: 'User',
        email: testerEmail,
        password: 'TesterPass123!',
        role_user: 'tester',
      },
    });
    const loginRes = await request.post(`${BASE_URL}/login`, {
      data: { email: testerEmail, password: 'TesterPass123!' },
    });
    const userData = await loginRes.json();
    
    // Create a comment first
    await request.post(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${userData.token}` },
      data: {
        bugid: bugId,
        userid: userData.user.userid,
        content: 'Another test comment',
      },
    });

    // Get comments for the bug
    const response = await request.get(`${BASE_URL}/comments/${bugId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    expect(response.status()).toBe(200);
    const comments = await response.json();
    expect(Array.isArray(comments)).toBe(true);
    expect(comments.length).toBeGreaterThan(0);
  });

  test('should update a comment', async ({ request }) => {
    // Get tester userid
    const testerEmail = `tester_update_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Tester',
        last_name: 'User',
        email: testerEmail,
        password: 'TesterPass123!',
        role_user: 'tester',
      },
    });
    const loginRes = await request.post(`${BASE_URL}/login`, {
      data: { email: testerEmail, password: 'TesterPass123!' },
    });
    const userData = await loginRes.json();
    
    // Create a comment first
    const createResponse = await request.post(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${userData.token}` },
      data: {
        bugid: bugId,
        userid: userData.user.userid,
        content: 'Comment to update',
      },
    });
    // Get comment id from list since response might not have it
    const listRes = await request.get(`${BASE_URL}/comments/${bugId}`);
    const comments = await listRes.json();
    const commentId = comments[comments.length - 1].commentid;

    // Update the comment
    const response = await request.put(`${BASE_URL}/comments/${commentId}`, {
      headers: { Authorization: `Bearer ${userData.token}` },
      data: {
        bugid: bugId,
        userid: userData.user.userid,
        content: 'Updated comment text',
      },
    });

    expect(response.status()).toBe(200);
    const updatedComment = await response.json();
    expect(updatedComment.content).toBe('Updated comment text');
  });

  test('should delete a comment', async ({ request }) => {
    // Create a comment to delete
    const createResponse = await request.post(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${testerToken}` },
      data: {
        bugid: bugId,
        userid: 1,
        content: 'Comment to be deleted',
      },
    });

    // Get comment id from list
    const listResponse = await request.get(`${BASE_URL}/comments/${bugId}`, {
      headers: { Authorization: `Bearer ${testerToken}` },
    });
    const comments = await listResponse.json();
    const commentToDelete = comments[comments.length - 1];

    // Delete the comment
    const deleteResponse = await request.delete(`${BASE_URL}/comments/${commentToDelete.commentid}`, {
      headers: { Authorization: `Bearer ${testerToken}` },
    });

    expect(deleteResponse.status()).toBe(200);

    // Verify comment is deleted (try to get it)
    const getResponse = await request.get(`${BASE_URL}/comments/${bugId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const remainingComments = await getResponse.json();
    const deletedComment = remainingComments.find((c: any) => c.commentid === commentToDelete.commentid);
    expect(deletedComment).toBeUndefined();
  });

  test('should reject empty comment text', async ({ request }) => {
    // Get tester userid
    const testerEmail = `tester_empty_${Date.now()}@example.com`;
    await request.post(`${BASE_URL}/users`, {
      data: {
        first_name: 'Tester',
        last_name: 'User',
        email: testerEmail,
        password: 'TesterPass123!',
        role_user: 'tester',
      },
    });
    const loginRes = await request.post(`${BASE_URL}/login`, {
      data: { email: testerEmail, password: 'TesterPass123!' },
    });
    const userData = await loginRes.json();
    
    const response = await request.post(`${BASE_URL}/comments`, {
      headers: { Authorization: `Bearer ${userData.token}` },
      data: {
        bugid: bugId,
        userid: userData.user.userid,
        content: '',
      },
    });

    // Should reject empty comment
    expect([400, 422]).toContain(response.status());
  });
});



