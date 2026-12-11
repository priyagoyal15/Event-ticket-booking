import dotenv from 'dotenv';
import path from 'path';
import { execSync } from 'child_process';
import { prisma } from '../src/config/prisma';

// Load .env.test BEFORE Prisma connects
dotenv.config({ path: path.resolve(__dirname, '../.env.test'), override: true });

export function setupTestDB() {
  execSync('npx prisma db push --skip-generate', {
    env: { ...process.env },
    stdio: 'ignore',
  });
}

export async function clearDatabase() {
  // Delete in child-to-parent order to respect foreign keys
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}