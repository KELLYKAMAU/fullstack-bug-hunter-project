// Comprehensive performance tests for all API endpoints
process.env.NODE_ENV = 'test';

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index';
import { BugsService } from '../../src/services/bugs.services';
import * as userService from '../../src/services/user.service';
import * as commentService from '../../src/services/comments.service';
import * as projectService from '../../src/services/project.service';

// Performance thresholds (in milliseconds)
const FAST_THRESHOLD = 120; // Fast operations should complete quickly
const NORMAL_THRESHOLD = 300; // Normal operations
const SLOW_THRESHOLD = 500; // Slower but acceptable operations
const MAX_THRESHOLD = 1000; // Maximum acceptable for any operation

describe('Comprehensive Performance Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Health Check Performance', () => {
    it('GET / responds within fast threshold', async () => {
      const start = Date.now();
      const res = await request(app).get('/');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(FAST_THRESHOLD);
    });
  });

  describe('User Endpoints Performance', () => {
    it('GET /users responds quickly with mocked service', async () => {
      vi.spyOn(userService, 'listUsers').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/users');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('POST /users creates user within acceptable time', async () => {
      vi.spyOn(userService, 'createUser').mockResolvedValueOnce({
        message: 'Created',
      } as any);

      const start = Date.now();
      const res = await request(app).post('/users').send({
        first_name: 'Test',
        last_name: 'User',
        email: 'test@example.com',
        password: 'password123',
      });
      const duration = Date.now() - start;

      expect([201, 400, 500]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('POST /login responds quickly', async () => {
      vi.spyOn(userService, 'loginUser').mockResolvedValueOnce({
        message: 'Login successfull',
        token: 'token',
        user: { userid: 1, FN: 'Test', LN: 'User', email: 'test@example.com', role: 'user' },
      });

      const start = Date.now();
      const res = await request(app).post('/login').send({
        email: 'test@example.com',
        password: 'password123',
      });
      const duration = Date.now() - start;

      expect([200, 400, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });
  });

  describe('Bugs Endpoints Performance', () => {
    it('GET /allbugs responds within acceptable time', async () => {
      vi.spyOn(BugsService.prototype, 'getAllBugs').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/allbugs');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('POST /createbug creates bug quickly', async () => {
      vi.spyOn(BugsService.prototype, 'createBug').mockResolvedValueOnce([
        { bugid: 1 },
      ] as any);

      const start = Date.now();
      const res = await request(app).post('/createbug').send({
        project_id: 1,
        reported_by: 1,
        title: 'Test Bug',
        severity: 'low',
        status: 'open',
      });
      const duration = Date.now() - start;

      expect([201, 400]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('GET /bugs/:id retrieves bug quickly', async () => {
      vi.spyOn(BugsService.prototype, 'getBug').mockResolvedValueOnce({
        bugid: 1,
        title: 'Test',
      } as any);

      const start = Date.now();
      const res = await request(app).get('/bugs/1');
      const duration = Date.now() - start;

      expect([200, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('GET /getbugs/:project_id responds quickly', async () => {
      vi.spyOn(BugsService.prototype, 'listByProject').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/getbugs/1');
      const duration = Date.now() - start;

      expect([200, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('PUT /bugs/:id updates bug within acceptable time', async () => {
      vi.spyOn(BugsService.prototype, 'updateBug').mockResolvedValueOnce(undefined);

      const start = Date.now();
      const res = await request(app).put('/bugs/1').send({ status: 'resolved' });
      const duration = Date.now() - start;

      expect([200, 400, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('DELETE /bugs/:id deletes bug quickly', async () => {
      vi.spyOn(BugsService.prototype, 'getBug').mockResolvedValueOnce({} as any);
      vi.spyOn(BugsService.prototype, 'deleteBug').mockResolvedValueOnce(undefined);

      const start = Date.now();
      const res = await request(app).delete('/bugs/1');
      const duration = Date.now() - start;

      expect([200, 400, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });
  });

  describe('Comments Endpoints Performance', () => {
    it('GET /comments returns quickly', async () => {
      vi.spyOn(commentService, 'getAllComments').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/comments');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('GET /comments/:bugid responds quickly', async () => {
      vi.spyOn(commentService, 'getCommentsByBugId').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/comments/1');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('POST /comments creates comment quickly', async () => {
      vi.spyOn(commentService, 'createComment').mockResolvedValueOnce(undefined);

      const start = Date.now();
      const res = await request(app).post('/comments').send({
        bugid: 1,
        userid: 1,
        content: 'Test comment',
      });
      const duration = Date.now() - start;

      expect([201, 400]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('PUT /comments/:id updates comment quickly', async () => {
      vi.spyOn(commentService, 'getCommentById').mockResolvedValueOnce({
        message: 'Found',
        comment: { commentid: 1 },
      } as any);
      vi.spyOn(commentService, 'updateComment').mockResolvedValueOnce({
        message: 'Updated',
      });

      const start = Date.now();
      const res = await request(app).put('/comments/1').send({
        content: 'Updated',
      });
      const duration = Date.now() - start;

      expect([200, 400, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });
  });

  describe('Projects Endpoints Performance', () => {
    it('GET /projects returns quickly', async () => {
      vi.spyOn(projectService, 'listProjects').mockResolvedValueOnce([]);

      const start = Date.now();
      const res = await request(app).get('/projects');
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });

    it('GET /projects/:id retrieves project quickly', async () => {
      vi.spyOn(projectService, 'getProject').mockResolvedValueOnce({
        projectid: 1,
      } as any);

      const start = Date.now();
      const res = await request(app).get('/projects/1');
      const duration = Date.now() - start;

      expect([200, 401, 404]).toContain(res.status);
      expect(duration).toBeLessThan(NORMAL_THRESHOLD);
    });
  });

  describe('Concurrent Request Performance', () => {
    it('handles multiple concurrent GET requests efficiently', async () => {
      vi.spyOn(BugsService.prototype, 'getAllBugs').mockResolvedValue([]);
      vi.spyOn(projectService, 'listProjects').mockResolvedValue([]);
      vi.spyOn(commentService, 'getAllComments').mockResolvedValue([]);

      const start = Date.now();
      const promises = [
        request(app).get('/allbugs'),
        request(app).get('/projects'),
        request(app).get('/comments'),
      ];

      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      results.forEach((res) => {
        expect(res.status).toBe(200);
      });
      // All three requests should complete within reasonable time
      expect(duration).toBeLessThan(MAX_THRESHOLD);
    });

    it('handles mixed request types concurrently', async () => {
      vi.spyOn(BugsService.prototype, 'getAllBugs').mockResolvedValue([]);
      vi.spyOn(userService, 'listUsers').mockResolvedValue([]);

      const start = Date.now();
      const promises = [
        request(app).get('/allbugs'),
        request(app).get('/users'),
        request(app).get('/'),
      ];

      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      results.forEach((res) => {
        expect([200, 401]).toContain(res.status);
      });
      expect(duration).toBeLessThan(MAX_THRESHOLD);
    });
  });

  describe('Response Time Consistency', () => {
    it('maintains consistent response times across multiple calls', async () => {
      vi.spyOn(BugsService.prototype, 'getAllBugs').mockResolvedValue([]);

      const durations: number[] = [];
      const iterations = 5;

      for (let i = 0; i < iterations; i++) {
        const start = Date.now();
        await request(app).get('/allbugs');
        durations.push(Date.now() - start);
      }

      const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
      const maxDuration = Math.max(...durations);

      // Average should be reasonable
      expect(avgDuration).toBeLessThan(NORMAL_THRESHOLD);
      // No single request should be too slow
      expect(maxDuration).toBeLessThan(MAX_THRESHOLD);
    });
  });
});

