import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import prisma from '../config/db';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const alertQueue = new Queue('alerts', { connection });

// Worker to process inventory checks
export const inventoryWorker = new Worker(
  'alerts',
  async (job: Job) => {
    if (job.name === 'checkLowStock') {
      const products = await prisma.product.findMany({
        include: { inventoryLevels: true },
      });

      for (const product of products) {
        const totalStock = product.inventoryLevels.reduce((sum, lvl) => sum + lvl.quantity, 0);
        if (totalStock <= product.reorderThreshold) {
          // Create an alert in DB
          await prisma.alert.create({
            data: {
              type: 'LOW_STOCK',
              severity: 'WARNING',
              message: `Low stock for ${product.name} (${product.sku}). Total: ${totalStock}`,
              referenceId: product.id,
            },
          });
        }
      }
    }
  },
  { connection }
);

console.log('BullMQ Workers initialized.');
