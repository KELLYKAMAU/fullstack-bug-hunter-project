import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as userService from '../../src/services/user.service';
import * as commentService from '../../src/services/comments.service';
import { BugsService } from '../../src/services/bugs.services';
import * as userRepositories from '../../src/Repositories/users.repository';
import * as commentRepository from '../../src/Repositories/comments.repository';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Mock all repositories
vi.mock('../../src/Repositories/users.repository');
vi.mock('../../src/Repositories/comments.repository');
vi.mock('../../src/Repositories/bugs.repository', () => {
  return {
    BugsRepository: vi.fn().mockImplementation(() => ({
      create: vi.fn(),
      getAllBugs: vi.fn(),
      findById: vi.fn(),
      findAllByProject: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    })),
  };
});
vi.mock('bcrypt');
vi.mock('jsonwebtoken');

describe('Comprehensive Service Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('User Service - Edge Cases', () => {
    it('handles empty user list', async () => {
      (userRepositories.getUsers as any).mockResolvedValueOnce([]);
      const result = await userService.listUsers();
      expect(result).toEqual([]);
    });

    it('validates email format indirectly through repository', async () => {
      const newUser = {
        first_name: 'Test',
        last_name: 'User',
        email: 'test@example.com',
        password_hash: 'password123',
        role_user: 'developer',
      };
      (userRepositories.emailExists as any).mockResolvedValueOnce(false);
      (bcrypt.hash as any).mockResolvedValueOnce('hashed');
      (userRepositories.createUser as any).mockResolvedValueOnce({ message: 'Created' });
      
      const result = await userService.createUser(newUser as any);
      expect(result).toBeDefined();
    });

    it('handles password update without changing other fields', async () => {
      const existingUser = {
        userid: 1,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        password_hash: 'oldhash',
        role_user: 'developer',
      };
      const update = { password_hash: 'newpassword' } as any;
      
      (userRepositories.getUserById as any).mockResolvedValueOnce(existingUser);
      (bcrypt.hash as any).mockResolvedValueOnce('newhashed');
      (userRepositories.updateUser as any).mockResolvedValueOnce({ message: 'Updated' });
      
      const result = await userService.updateUser(1, update);
      expect(bcrypt.hash).toHaveBeenCalledWith('newpassword', 10);
      expect(result).toBeDefined();
    });

    it('handles login with correct credentials and generates token', async () => {
      const user = {
        userid: 1,
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        password_hash: 'hashedpw',
        role_user: 'developer',
      };
      const envBackup = process.env.JWT_SECRET;
      process.env.JWT_SECRET = 'test-secret';
      
      (userRepositories.getUserByEmail as any).mockResolvedValueOnce(user);
      (bcrypt.compare as any).mockResolvedValueOnce(true);
      (jwt.sign as any).mockReturnValueOnce('test-token');
      (userRepositories.loginUser as any).mockResolvedValueOnce(undefined);
      
      const result = await userService.loginUser('john@example.com', 'password');
      
      expect(result).toMatchObject({
        message: 'Login successfull',
        token: 'test-token',
        user: expect.objectContaining({
          userid: 1,
          email: 'john@example.com',
        }),
      });
      
      process.env.JWT_SECRET = envBackup;
    });
  });

  describe('Comments Service - Comprehensive Tests', () => {
    const baseComment = {
      commentid: 1,
      bugid: 1,
      userid: 1,
      content: 'Test comment',
      timestamp: new Date(),
    };

    it('retrieves all comments successfully', async () => {
      (commentRepository.getAllComments as any).mockResolvedValueOnce([baseComment]);
      const result = await commentService.getAllComments();
      expect(result).toEqual([baseComment]);
    });

    it('retrieves comments by bug ID', async () => {
      (commentRepository.getCommentsByBugId as any).mockResolvedValueOnce([baseComment]);
      const result = await commentService.getCommentsByBugId(1);
      expect(result).toEqual([baseComment]);
    });

    it('retrieves single comment by ID', async () => {
      (commentRepository.getCommentById as any).mockResolvedValueOnce(baseComment);
      const result = await commentService.getCommentById(1);
      expect(result).toMatchObject({
        message: 'Comment retrieved successfully',
        comment: baseComment,
      });
    });

    it('creates comment with all required fields', async () => {
      const newComment = {
        bugid: 1,
        userid: 1,
        content: 'New comment',
      };
      (commentRepository.createComment as any).mockResolvedValueOnce(undefined);
      
      await expect(commentService.createComment(newComment as any)).resolves.not.toThrow();
      expect(commentRepository.createComment).toHaveBeenCalledWith(newComment);
    });

    it('throws error when creating comment with missing fields', async () => {
      await expect(
        commentService.createComment({ bugid: 1 } as any)
      ).rejects.toThrow('Missing required fields');
      
      await expect(
        commentService.createComment({ userid: 1 } as any)
      ).rejects.toThrow('Missing required fields');
      
      await expect(
        commentService.createComment({ content: 'text' } as any)
      ).rejects.toThrow('Missing required fields');
    });

    it('updates comment successfully', async () => {
      const update = { content: 'Updated content' } as any;
      (commentRepository.getCommentById as any).mockResolvedValueOnce(baseComment);
      (commentRepository.updateComment as any).mockResolvedValueOnce({ message: 'Updated' });
      
      const result = await commentService.updateComment(1, update);
      expect(result).toMatchObject({ message: 'Updated' });
    });

    it('deletes comment successfully', async () => {
      (commentRepository.deleteComment as any).mockResolvedValueOnce(undefined);
      await expect(commentService.deleteComment(1)).resolves.not.toThrow();
      expect(commentRepository.deleteComment).toHaveBeenCalledWith(1);
    });
  });

  describe('Bugs Service - Comprehensive Tests', () => {
    let service: BugsService;
    let mockRepo: any;

    beforeEach(() => {
      service = new BugsService();
      mockRepo = (service as any).repo;
    });

    it('creates bug with all required fields and defaults', async () => {
      const bug = {
        project_id: 1,
        reported_by: 1,
        title: 'New Bug',
        description: 'Bug description',
        severity: 'high' as const,
        status: 'open' as const,
      };
      
      mockRepo.create.mockResolvedValueOnce([{ bugid: 1, ...bug }]);
      
      const result = await service.createBug(bug);
      expect(mockRepo.create).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('validates title length on creation', async () => {
      await expect(
        service.createBug({
          project_id: 1,
          reported_by: 1,
          title: 'ab', // too short
        } as any)
      ).rejects.toThrow('Title is required and must be at least 3 characters');
    });

    it('sets default status and severity when not provided', async () => {
      const bug = {
        project_id: 1,
        reported_by: 1,
        title: 'Valid Bug Title',
      };
      
      mockRepo.create.mockResolvedValueOnce([{ bugid: 1 }]);
      await service.createBug(bug as any);
      
      const callArg = mockRepo.create.mock.calls[0][0];
      expect(callArg.status).toBe('open');
      expect(callArg.severity).toBe('low');
      expect(callArg.created_at).toBeInstanceOf(Date);
      expect(callArg.updated_at).toBeInstanceOf(Date);
    });

    it('validates project ID exists', async () => {
      await expect(
        service.createBug({
          title: 'Valid Title',
          project_id: undefined,
        } as any)
      ).rejects.toThrow('Project ID is required');
    });

    it('validates bug ID for getBug', async () => {
      await expect(service.getBug(0)).rejects.toThrow('Invalid bug ID');
      await expect(service.getBug(-1)).rejects.toThrow('Invalid bug ID');
    });

    it('validates project ID for listByProject', async () => {
      await expect(service.listByProject(0)).rejects.toThrow('Invalid project ID');
      await expect(service.listByProject(-1)).rejects.toThrow('Invalid project ID');
    });

    it('validates status values on update', async () => {
      await expect(
        service.updateBug(1, { status: 'invalid_status' as any })
      ).rejects.toThrow('Invalid status value');
    });

    it('allows valid status values on update', async () => {
      mockRepo.update.mockResolvedValueOnce(undefined);
      
      const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
      for (const status of validStatuses) {
        await service.updateBug(1, { status: status as any });
      }
      
      expect(mockRepo.update).toHaveBeenCalledTimes(validStatuses.length);
    });
  });
});

