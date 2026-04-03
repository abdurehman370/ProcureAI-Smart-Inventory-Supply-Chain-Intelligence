import 'dotenv/config';
import { PrismaClient } from '../generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

// In Prisma 7, the adapter handles the connection via the pg Pool.
// Datasources should not be passed here when an adapter is used.
const prisma = new PrismaClient({ adapter });

export default prisma;
