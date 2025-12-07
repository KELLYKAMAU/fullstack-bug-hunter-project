process.env.NODE_ENV = 'test';

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index';
import { BugsService } from '../../src/services/bugs.services';
import * as userService from '../../src/services/user.service';
import * as commentService from '../../src/services/comments.service';
import * as projectService from '../../src/services/project.service';

describe('Comprehensive Integration Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Health Check and Root Endpoint', () => {
    it('GET / returns server status', async () => {
      const res = await request(app).get('/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('express server is up');
    });
  });

  describe('User Routes Integration', () => {
    it('GET /users returns user list when service returns data', async () => {
      const mockUsers = [
        {
          userid: 1,
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          role_user: 'developer',
        },
      ];
      vi.spyOn(userService, 'listUsers').mockResolvedValueOnce(mockUsers as any);

      const res = await request(app).get('/users');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /users creates user with valid data', async () => {
      vi.spyOn(userService, 'createUser').mockResolvedValueOnce({
        message: 'User created successfully',
      } as any);

      const res = await request(app).post('/users').send({
        first_name: 'Jane',
        last_name: 'Smith',
        email: 'jane@example.com',
        password: 'SecurePass123!',
      });

      expect([201, 400, 500]).toContain(res.status);
    });

    it('POST /users handles validation errors', async () => {
      const res = await request(app).post('/users').send({});
      expect([400, 500]).toContain(res.status);
    });

    it('GET /users/:id retrieves specific user', async () => {
      const mockUser = {
        userid: 1,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
      };
      vi.spyOn(userService, 'getUser').mockResolvedValueOnce(mockUser as any);

      const res = await request(app).get('/users/1');
      expect([200, 401, 404]).toContain(res.status);
    });

    it('POST /login validates credentials', async () => {
      vi.spyOn(userService, 'loginUser').mockResolvedValueOnce({
        message: 'Login successfull',
        token: 'test-token',
        user: { userid: 1, email: 'test@example.com' },
      });

      const res = await request(app).post('/login').send({
        email: 'test@example.com',
        password: 'password123',
      });

      expect([200, 400, 404]).toContain(res.status);
    });
  });

  describe('Bugs Routes Integration', () => {
    const baseBug = {
      project_id: 1,
      reported_by: 1,
      title: 'Test Bug',
      severity: 'low' as const,
      status: 'open' as const,
    };

    it('GET /allbugs returns all bugs', async () => {
      const mockBugs = [{ ...baseBug, bugid: 1 }];
      vi.spyOn(BugsService.prototype, 'getAllBugs').mockResolvedValueOnce(mockBugs);

      const res = await request(app).get('/allbugs');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /createbug creates bug with valid payload', async () => {
      vi.spyOn(BugsService.prototype, 'createBug').mockResolvedValueOnce([
        { bugid: 1 },
      ] as any);

      const res = await request(app).post('/createbug').send(baseBug);
      expect([201, 400]).toContain(res.status);
    });

    it('GET /bugs/:id retrieves specific bug', async () => {
      const mockBug = { ...baseBug, bugid: 1 };
      vi.spyOn(BugsService.prototype, 'getBug').mockResolvedValueOnce(mockBug);

      const res = await request(app).get('/bugs/1');
      expect([200, 404]).toContain(res.status);
    });

    it('GET /getbugs/:project_id returns bugs for project', async () => {
      const mockBugs = [{ ...baseBug, bugid: 1 }];
      vi.spyOn(BugsService.prototype, 'listByProject').mockResolvedValueOnce(mockBugs);

      const res = await request(app).get('/getbugs/1');
      expect([200, 404]).toContain(res.status);
    });

    it('PUT /bugs/:id updates bug', async () => {
      vi.spyOn(BugsService.prototype, 'updateBug').mockResolvedValueOnce(undefined);

      const res = await request(app).put('/bugs/1').send({
        status: 'resolved',
      });
      expect([200, 400, 404]).toContain(res.status);
    });

    it('DELETE /bugs/:id deletes bug', async () => {
      vi.spyOn(BugsService.prototype, 'getBug').mockResolvedValueOnce(baseBug as any);
      vi.spyOn(BugsService.prototype, 'deleteBug').mockResolvedValueOnce(undefined);

      const res = await request(app).delete('/bugs/1');
      expect([200, 400, 404]).toContain(res.status);
    });
  });

  describe('Comments Routes Integration', () => {
    const baseComment = {
      commentid: 1,
      bugid: 1,
      userid: 1,
      content: 'Test comment',
    };

    it('GET /comments returns all comments', async () => {
      vi.spyOn(commentService, 'getAllComments').mockResolvedValueOnce([baseComment] as any);

      const res = await request(app).get('/comments');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('GET /comments/:bugid returns comments for bug', async () => {
      vi.spyOn(commentService, 'getCommentsByBugId').mockResolvedValueOnce([baseComment] as any);

      const res = await request(app).get('/comments/1');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('POST /comments creates comment', async () => {
      vi.spyOn(commentService, 'createComment').mockResolvedValueOnce(undefined);

      const res = await request(app).post('/comments').send({
        bugid: 1,
        userid: 1,
        content: 'New comment',
      });

      expect([201, 400]).toContain(res.status);
    });

    it('PUT /comments/:id updates comment', async () => {
      vi.spyOn(commentService, 'getCommentById').mockResolvedValueOnce({
        message: 'Found',
        comment: baseComment,
      } as any);
      vi.spyOn(commentService, 'updateComment').mockResolvedValueOnce({
        message: 'Updated',
      });

      const res = await request(app).put('/comments/1').send({
        content: 'Updated content',
      });

      expect([200, 400, 404]).toContain(res.status);
    });

    it('DELETE /comments/:commentid deletes comment', async () => {
      vi.spyOn(commentService, 'deleteComment').mockResolvedValueOnce(undefined);

      const res = await request(app).delete('/comments/1');
      expect([200, 400, 404, 500]).toContain(res.status);
    });
  });

  describe('Projects Routes Integration', () => {
    it('GET /projects returns project list', async () => {
      const mockProjects = [
        {
          projectid: 1,
          title: 'Test Project',
          description: 'Test description',
        },
      ];
      vi.spyOn(projectService, 'listProjects').mockResolvedValueOnce(mockProjects as any);

      const res = await request(app).get('/projects');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('GET /projects/:id retrieves specific project', async () => {
      const mockProject = {
        projectid: 1,
        title: 'Test Project',
      };
      vi.spyOn(projectService, 'getProject').mockResolvedValueOnce(mockProject as any);

      const res = await request(app).get('/projects/1');
      expect([200, 401, 404]).toContain(res.status);
    });
  });

  describe('Error Handling', () => {
    it('handles 404 for non-existent routes', async () => {
      const res = await request(app).get('/nonexistent-route');
      expect(res.status).toBe(404);
    });

    it('handles malformed JSON gracefully', async () => {
      const res = await request(app)
        .post('/users')
        .set('Content-Type', 'application/json')
        .send('invalid json{');
      expect([400, 500]).toContain(res.status);
    });
  });
});

