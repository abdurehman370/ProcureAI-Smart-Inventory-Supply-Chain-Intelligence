"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        // Clear optional old data
        // Be careful as deleteMany can block if foreign keys aren't cascaded properly.
        // Instead of full wipe, we rely on upserts or just insert.
        const passwordHash = yield bcryptjs_1.default.hash('password123', 10);
        // 1. Users
        console.log('Seeding users...');
        yield prisma.user.upsert({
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
        yield prisma.user.upsert({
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
        const procurement = yield prisma.user.upsert({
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
        const supplierA = yield prisma.supplier.upsert({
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
        const supplierB = yield prisma.supplier.upsert({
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
        yield prisma.user.upsert({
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
        const catElectronics = yield prisma.category.upsert({
            where: { name: 'Electronics' },
            update: {},
            create: { name: 'Electronics' }
        });
        const prod1 = yield prisma.product.upsert({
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
        const prod2 = yield prisma.product.upsert({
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
        const mainWh = yield prisma.warehouse.upsert({
            where: { code: 'WH-MAIN' },
            update: {},
            create: { name: 'Central Distribution', code: 'WH-MAIN', location: 'New York' }
        });
        const secondaryWh = yield prisma.warehouse.upsert({
            where: { code: 'WH-SEC' },
            update: {},
            create: { name: 'West Coast Hub', code: 'WH-SEC', location: 'California' }
        });
        // 6. Init Inventory & Movements
        console.log('Seeding inventory...');
        // Since upsert based on multiple keys requires unique constraint on [productId, warehouseId]
        // which we added in schema.
        yield prisma.inventoryLevel.upsert({
            where: {
                productId_warehouseId: { productId: prod1.id, warehouseId: mainWh.id }
            },
            update: { quantity: 150 },
            create: { productId: prod1.id, warehouseId: mainWh.id, quantity: 150 }
        });
        yield prisma.stockMovement.create({
            data: {
                productId: prod1.id,
                warehouseId: mainWh.id,
                quantity: 150,
                type: client_1.MovementType.IN,
                reason: 'Initial Stock',
            }
        });
        // 7. Dummy PO
        console.log('Seeding POs...');
        const po = yield prisma.purchaseOrder.upsert({
            where: { poNumber: 'PO-2026-001' },
            update: {},
            create: {
                poNumber: 'PO-2026-001',
                supplierId: supplierA.id,
                createdByUserId: procurement.id,
                warehouseId: mainWh.id,
                status: client_1.POStatus.APPROVED,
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
    });
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma.$disconnect();
}));
