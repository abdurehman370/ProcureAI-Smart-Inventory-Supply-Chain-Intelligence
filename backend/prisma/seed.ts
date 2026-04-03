/// <reference types="node" />
import 'dotenv/config';
import { PrismaClient, MovementType, POStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import process from 'node:process';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear optional old data
  // Be careful as deleteMany can block if foreign keys aren't cascaded properly.
  // Instead of full wipe, we rely on upserts or just insert.
  
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Users
  console.log('Seeding users...');
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'inventory@example.com' },
    update: {},
    create: {
      email: 'inventory@example.com',
      passwordHash,
      firstName: 'John',
      lastName: 'Manager',
      role: 'INVENTORY_MANAGER',
    },
  });

  const procurement = await prisma.user.upsert({
    where: { email: 'procurement@example.com' },
    update: {},
    create: {
      email: 'procurement@example.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Procurement',
      role: 'PROCUREMENT_OFFICER',
    },
  });

  // 2. Suppliers
  console.log('Seeding suppliers...');
  const supplierA = await prisma.supplier.upsert({
    where: { code: 'SUP-001' },
    update: {},
    create: {
      name: 'Global Electronics Ltd',
      code: 'SUP-001',
      contactPerson: 'David Supplier',
      email: 'david@globalelec.com',
      phone: '+1234567890',
      leadTimeDays: 14,
    },
  });

  const supplierB = await prisma.supplier.upsert({
    where: { code: 'SUP-002' },
    update: {},
    create: {
      name: 'Rapid Parts Inc',
      code: 'SUP-002',
      contactPerson: 'Emma Vendor',
      email: 'emma@rapidparts.com',
      phone: '+0987654321',
      leadTimeDays: 5,
    },
  });

  // 3. Supplier Users
  await prisma.user.upsert({
    where: { email: 'vendor@globalelec.com' },
    update: {},
    create: {
      email: 'vendor@globalelec.com',
      passwordHash,
      firstName: 'David',
      lastName: 'Supplier',
      role: 'SUPPLIER',
      supplierId: supplierA.id,
    },
  });

  // 4. Categories & Products
  console.log('Seeding categories and products...');
  const catElectronics = await prisma.category.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { name: 'Electronics' }
  });

  const prod1 = await prisma.product.upsert({
    where: { sku: 'ELEC-1001' },
    update: {},
    create: {
      name: 'Industrial Microcontroller',
      sku: 'ELEC-1001',
      unitOfMeasure: 'pcs',
      categoryId: catElectronics.id,
      preferredSupplierId: supplierA.id,
      reorderThreshold: 50,
    }
  });

  const prod2 = await prisma.product.upsert({
    where: { sku: 'ELEC-1002' },
    update: {},
    create: {
      name: 'Temperature Sensor',
      sku: 'ELEC-1002',
      unitOfMeasure: 'pcs',
      categoryId: catElectronics.id,
      preferredSupplierId: supplierB.id,
      reorderThreshold: 100,
    }
  });

  // 5. Warehouses
  console.log('Seeding warehouses...');
  const mainWh = await prisma.warehouse.upsert({
    where: { code: 'WH-MAIN' },
    update: {},
    create: { name: 'Central Distribution', code: 'WH-MAIN', location: 'New York' }
  });

  const secondaryWh = await prisma.warehouse.upsert({
    where: { code: 'WH-SEC' },
    update: {},
    create: { name: 'West Coast Hub', code: 'WH-SEC', location: 'California' }
  });

  // 6. Init Inventory & Movements
  console.log('Seeding inventory...');
  // Since upsert based on multiple keys requires unique constraint on [productId, warehouseId]
  // which we added in schema.
  await prisma.inventoryLevel.upsert({
    where: {
      productId_warehouseId: { productId: prod1.id, warehouseId: mainWh.id }
    },
    update: { quantity: 150 },
    create: { productId: prod1.id, warehouseId: mainWh.id, quantity: 150 }
  });

  await prisma.stockMovement.create({
    data: {
      productId: prod1.id,
      warehouseId: mainWh.id,
      quantity: 150,
      type: MovementType.IN,
      reason: 'Initial Stock',
    }
  });

  // 7. Dummy PO
  console.log('Seeding POs...');
  const po = await prisma.purchaseOrder.upsert({
    where: { poNumber: 'PO-2026-001' },
    update: {},
    create: {
      poNumber: 'PO-2026-001',
      supplierId: supplierA.id,
      createdByUserId: procurement.id,
      warehouseId: mainWh.id,
      status: POStatus.APPROVED,
      subtotal: 1000,
      total: 1000,
      items: {
        create: [
          {
            productId: prod1.id,
            quantity: 100,
            unitPrice: 10.0,
            lineTotal: 1000.0,
          }
        ]
      }
    }
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
