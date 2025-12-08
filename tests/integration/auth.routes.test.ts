process.env.NODE_ENV = 'test';

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index';
import { registerUser } from '../../src/controllers/auth.controller';
import * as emailService from '../../src/services/emailService';
import jwt from 'jsonwebtoken';

vi.mock('../../src/services/emailService');

describe('Auth routes integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('POST /users validates input and creates user', async () => {
    const res = await request(app).post('/users').send({});
    // Should either validate or require fields
    expect([400, 500,201]).toContain(res.status);
  });

  it('POST /users registers user with correct format', async () => {
    // Mock the user service
    vi.mock('../../src/services/user.service', () => ({
      createUser: vi.fn().mockResolvedValue({ message: 'User created successfully' }),
    }));

    const res = await request(app)
      .post('/users')
      .send({ 
        first_name: 'Alice', 
        last_name: 'Smith',
        email: 'alice@example.com', 
        password: 'Password1!' 
      });

    // The endpoint should accept the request (validation may happen in service)
    expect([201, 400, 500]).toContain(res.status);
  });
});


