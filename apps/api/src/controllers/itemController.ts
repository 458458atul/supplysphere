import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';

const itemSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(2),
  type: z.enum(['RAW_MATERIAL', 'FINISHED_GOOD', 'SEMI_FINISHED']),
  baseUnitId: z.string().uuid(), 
  reorderPoint: z.number().default(0),
});

export const createItem = async (req: Request, res: Response) => {
  try {
    console.log("Incoming Request Body:", req.body); // Debugging ke liye
    const data = itemSchema.parse(req.body);
    
    const existing = await prisma.item.findUnique({ where: { code: data.code } });
    if (existing) {
      return res.status(400).json({ error: 'Item with this code already exists' });
    }

    const item = await prisma.item.create({ data });
    res.status(201).json({ message: 'Item created successfully', item });
  } catch (error: any) {
    console.error("Item Creation Error:", error); // Terminal mein exact error dikhayega
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};

export const getItems = async (req: Request, res: Response) => {
  try {
    const items = await prisma.item.findMany({
      include: { baseUnit: true },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(items);
  } catch (error: any) {
    console.error("Get Items Error:", error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const stockUpdateSchema = z.object({
  itemId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  quantity: z.number(),
  movementType: z.enum(['RECEIPT', 'ISSUE', 'ADJUSTMENT', 'PRODUCTION_OUTPUT']),
  referenceType: z.string().optional(),
  referenceId: z.string().optional(),
});

export const updateStock = async (req: any, res: Response) => {
  try {
    const data = stockUpdateSchema.parse(req.body);
    const userId = req.user.userId;

    const ledgerEntry = await prisma.inventoryLedger.create({
      data: {
        itemId: data.itemId,
        warehouseId: data.warehouseId,
        quantity: data.quantity,
        movementType: data.movementType,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        createdById: userId,
      }
    });

    res.status(201).json({ message: 'Stock updated successfully', ledgerEntry });
  } catch (error: any) {
    console.error("Stock Update Error:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues });
    }
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
};
