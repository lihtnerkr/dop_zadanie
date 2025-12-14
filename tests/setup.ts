// tests/setup.ts
import prisma from '../src/utils/database';

global.beforeAll(async () => {
  await prisma.$executeRaw`PRAGMA foreign_keys = OFF`;
  
  await prisma.$executeRaw`DELETE FROM Favorite`;
  await prisma.$executeRaw`DELETE FROM View`;
  await prisma.$executeRaw`DELETE FROM News`;
  await prisma.$executeRaw`DELETE FROM User`;
  
  await prisma.$executeRaw`PRAGMA foreign_keys = ON`;
});

global.afterAll(async () => {
  await prisma.$disconnect();
});