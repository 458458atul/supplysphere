import { register, login } from '../controllers/authController';
import { prisma } from '../utils/prisma';
import { Request, Response } from 'express';

// Mock Prisma
jest.mock('../utils/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

describe('Auth Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockReq = { body: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('Register', () => {
    it('should return 400 if user already exists', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123', fullName: 'Test', role: 'ADMIN' };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({ id: '1' });

      await register(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'User already exists' });
    });
  });

  describe('Login', () => {
    it('should return 401 for invalid credentials', async () => {
      mockReq.body = { email: 'test@test.com', password: 'wrong' };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await login(mockReq as Request, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });
  });
});