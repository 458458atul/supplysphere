import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

// Schema to create a work order
const createWOSchema = z.object({
  itemId: z.string().uuid(),
  bomId: z.string().uuid(), // For simplicity, assuming BOM exists
  quantityPlanned: z.number().positive(),
  plantId: z.string().uuid(),
});

export const createWorkOrder = async (req: any, res: Response) => {
  try {
    const data = createWOSchema.parse(req.body);
    const userId = req.user.userId;

    // 1. Check BOM and required materials
    const bom = await prisma.bom.findUnique({
      where: { id: data.bomId },
      include: { lines: true }
    });

    if (!bom) {
      return res.status(404).json({ error: 'BOM not found' });
    }

    // 2. Generate WO Number
    const woNumber = `WO-${Date.now()}`;

    // 3. Use Prisma Transaction to ensure data integrity
    const result = await prisma.$transaction(async (tx: any) => {
      
      // Create Work Order
      const workOrder = await tx.workOrder.create({
        data: {
          woNumber,
          plantId: data.plantId,
          itemId: data.itemId,
          bomId: data.bomId,
          quantityPlanned: data.quantityPlanned,
          status: 'DRAFT',
          createdById: userId,
        }
      });

      // 4. Reserve Materials (Material Reservation)
      // We loop through BOM lines and check if we have enough stock
      for (const line of bom.lines) {
        const requiredQty = line.quantity * data.quantityPlanned;

        // Fetch current stock from inventory ledger (simplified calculation)
        const stockResult = await tx.inventoryLedger.aggregate({
          where: { itemId: line.componentItemId },
          _sum: { quantity: true }
        });

        const availableQty = stockResult._sum.quantity || 0;

        if (availableQty < requiredQty) {
          throw new Error(`Insufficient stock for item ID: ${line.componentItemId}. Required: ${requiredQty}, Available: ${availableQty}`);
        }

        // Create Reservation
        await tx.materialReservation.create({
          data: {
            workOrderId: workOrder.id,
            itemId: line.componentItemId,
            warehouseId: '550e8400-e29b-41d4-a716-446655440002', // Default warehouse
            quantityReserved: requiredQty,
            status: 'ACTIVE'
          }
        });
      }

      return workOrder;
    });

    res.status(201).json({ message: 'Work Order created and materials reserved successfully', workOrder: result });
  } catch (error: any) {
    console.error("Work Order Error:", error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const getWorkOrders = async (req: Request, res: Response) => {
  try {
    const wos = await prisma.workOrder.findMany({
      include: {
        item: true,
        reservations: true,
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(wos);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
