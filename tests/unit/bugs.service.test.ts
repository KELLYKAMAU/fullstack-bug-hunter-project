import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { BugsService } from '../../src/services/bugs.services';
import { BugsRepository } from '../../src/Repositories/bugs.repository';
import type { Bug } from '../../src/Types/bugs.types';

// Mock the repository class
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

describe('BugsService', () => {
  let service: BugsService;
  let mockRepo: {
    create: ReturnType<typeof vi.fn>;
    getAllBugs: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    findAllByProject: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Create a new service instance which will use the mocked repository
    service = new BugsService();
    // Get the mock instance from the service's private repo
    mockRepo = (service as any).repo as any;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const makeBug = (overrides: Partial<Bug> = {}): Bug => ({
    project_id: 1,
    reported_by: 1,
    title: 'Valid title',
    severity: 'low',
    status: 'open',
    ...overrides,
  });

  describe('createBug', () => {
    it('throws when title is missing or too short', async () => {
      await expect(service.createBug(makeBug({ title: '' } as any))).rejects.toThrow(
        'Title is required and must be at least 3 characters',
      );
      await expect(service.createBug(makeBug({ title: 'ab' }))).rejects.toThrow(
        'Title is required and must be at least 3 characters',
      );
    });

    it('throws when project_id is missing', async () => {
      await expect(service.createBug(makeBug({ project_id: undefined as any }))).rejects.toThrow(
        'Project ID is required',
      );
    });

    it('sets defaults and calls repository.create', async () => {
      mockRepo.create.mockResolvedValueOnce([{ bugid: 1 }] as any);

      const payload = makeBug({ status: undefined as any, severity: undefined as any });
      const result = await service.createBug(payload);

      expect(mockRepo.create).toHaveBeenCalledTimes(1);
      const arg = mockRepo.create.mock.calls[0][0] as Bug;
      expect(arg.status).toBe('open');
      expect(arg.severity).toBe('low');
      expect(arg.created_at).toBeInstanceOf(Date);
      expect(arg.updated_at).toBeInstanceOf(Date);
      expect(result).toEqual([{ bugid: 1 }]);
    });
  });

  describe('getAllBugs', () => {
    it('returns bugs from repository', async () => {
      const sample: Bug[] = [makeBug({ bugid: 1 })];
      mockRepo.getAllBugs.mockResolvedValueOnce(sample);

      const result = await service.getAllBugs();
      expect(result).toEqual(sample);
    });
  });

  describe('getBug', () => {
    it('throws for invalid id', async () => {
      await expect(service.getBug(0 as any)).rejects.toThrow('Invalid bug ID');
    });

    it('throws when bug is not found', async () => {
      mockRepo.findById.mockResolvedValueOnce(null);
      await expect(service.getBug(1)).rejects.toThrow('Bug with ID 1 not found');
    });

    it('returns bug when found', async () => {
      const bug = makeBug({ bugid: 1 });
      mockRepo.findById.mockResolvedValueOnce(bug);
      const result = await service.getBug(1);
      expect(result).toEqual(bug);
    });
  });

  describe('listByProject', () => {
    it('throws for invalid project id', async () => {
      await expect(service.listByProject(0 as any)).rejects.toThrow('Invalid project ID');
    });

    it('throws when no bugs for project', async () => {
      mockRepo.findAllByProject.mockResolvedValueOnce([]);
      await expect(service.listByProject(1)).rejects.toThrow('No bugs found for project ID 1');
    });

    it('returns bugs when found', async () => {
      const bugs = [makeBug({ bugid: 1 })];
      mockRepo.findAllByProject.mockResolvedValueOnce(bugs);
      const result = await service.listByProject(1);
      expect(result).toEqual(bugs);
    });
  });

  describe('updateBug', () => {
    it('throws for invalid id', async () => {
      await expect(service.updateBug(0 as any, {})).rejects.toThrow('Invalid bug ID');
    });

    it('throws for invalid status', async () => {
      await expect(
        service.updateBug(1, { status: 'not_a_status' as any }),
      ).rejects.toThrow('Invalid status value');
    });

    it('calls repository.update for valid data', async () => {
      mockRepo.update.mockResolvedValueOnce(undefined);

      await service.updateBug(1, { status: 'resolved' });

      expect(mockRepo.update).toHaveBeenCalledWith(1, { status: 'resolved' });
    });
  });

  describe('deleteBug', () => {
    it('throws for invalid id', async () => {
      await expect(service.deleteBug(0 as any)).rejects.toThrow('Invalid bug ID');
    });

    it('throws when bug does not exist', async () => {
      mockRepo.findById.mockResolvedValueOnce(null);
      await expect(service.deleteBug(1)).rejects.toThrow(
        'Cannot delete — Bug with ID 1 does not exist',
      );
    });

    it('calls delete when bug exists', async () => {
      mockRepo.findById.mockResolvedValueOnce(makeBug({ bugid: 1 }));
      mockRepo.delete.mockResolvedValueOnce(undefined);

      await service.deleteBug(1);
      expect(mockRepo.delete).toHaveBeenCalledWith(1);
    });
  });
});


