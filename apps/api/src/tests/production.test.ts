import { createWorkOrder } from '../controllers/productionController';
import { prisma } from '../utils/prisma';
import { Response } from 'express';

// Mock Prisma
jest.mock('../utils/prisma', () => ({
  prisma: {
    bom: { findUnique: jest.fn() },
    workOrder: { create: jest.fn() },
    inventoryLedger: { aggregate: jest.fn() },
    materialReservation: { create: jest.fn() },
    $transaction: jest.fn((callback) => callback(prisma)),
  },
}));

describe('Production Controller - Over-Allocation Prevention', () => {
  let mockReq: any;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    // Yahan humne real UUIDs use kiye hain
    mockReq = { 
      body: { 
        itemId: 'c9898e85-1941-4d3f-b319-b52946add12f', 
        bomId: 'a1b2c3d4-e5f6-4a5b-8c9d-0123456789ab', 
        quantityPlanned: 10, 
        plantId: '550e8400-e29b-41d4-a716-446655440001' 
      },
      user: { userId: 'user-1' }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  it('should throw an error if stock is insufficient', async () => {
    (prisma.bom.findUnique as jest.Mock).mockResolvedValue({
      id: 'a1b2c3d4-e5f6-4a5b-8c9d-0123456789ab',
      lines: [{ componentItemId: 'c9898e85-1941-4d3f-b319-b52946add12f', quantity: 2 }]
    });

    (prisma.workOrder.create as jest.Mock).mockResolvedValue({ id: 'wo-1' });

    // Mock stock 10, but we need 20
    (prisma.inventoryLedger.aggregate as jest.Mock).mockResolvedValue({ _sum: { quantity: 10 } });

    await createWorkOrder(mockReq, mockRes as any);

    // Expect the 'Insufficient stock' error
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('Insufficient stock') })
    );
  });
});