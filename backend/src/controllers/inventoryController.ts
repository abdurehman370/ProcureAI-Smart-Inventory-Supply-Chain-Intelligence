import { Request, Response } from 'express';
import prisma from '../config/db';

export const getInventoryLevels = async (req: Request, res: Response) => {
  try {
    const levels = await prisma.inventoryLevel.findMany({
      include: { product: true, warehouse: true },
    });
    res.json(levels);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory levels' });
  }
};

export const adjustStock = async (req: Request, res: Response) => {
  try {
    const { productId, warehouseId, quantity, type, reason } = req.body;
    
    // Create stock movement
    await prisma.stockMovement.create({
      data: { productId, warehouseId, quantity, type, reason },
    });

    // Update or create inventory level
    const existing = await prisma.inventoryLevel.findUnique({
      where: { productId_warehouseId: { productId, warehouseId } }
    });

    let newQty = quantity;
    if (existing) {
      if (type === 'IN') newQty = existing.quantity + quantity;
      if (type === 'OUT') newQty = existing.quantity - quantity;
      if (type === 'ADJUST') newQty = quantity;
      
      const updated = await prisma.inventoryLevel.update({
        where: { id: existing.id },
        data: { quantity: newQty }
      });
      res.json(updated);
    } else {
      const created = await prisma.inventoryLevel.create({
        data: { productId, warehouseId, quantity: newQty }
      });
      res.json(created);
    }
  } catch (error) {
    res.status(400).json({ error: 'Failed to adjust stock' });
  }
};
