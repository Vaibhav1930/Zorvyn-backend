import bcrypt from 'bcryptjs';
import { PrismaClient, Role, RecordType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.createMany({
    data: [
      {
        name: 'Analyst User',
        email: 'analyst@example.com',
        passwordHash,
        role: Role.ANALYST,
      },
      {
        name: 'Viewer User',
        email: 'viewer@example.com',
        passwordHash,
        role: Role.VIEWER,
      },
    ],
  });

  const seedRecords = [
    { amount: '5000.00', type: RecordType.INCOME, category: 'Salary', recordDate: new Date('2026-01-05'), notes: 'January salary' },
    { amount: '700.00', type: RecordType.EXPENSE, category: 'Rent', recordDate: new Date('2026-01-06'), notes: 'Monthly rent' },
    { amount: '250.50', type: RecordType.EXPENSE, category: 'Food', recordDate: new Date('2026-01-08'), notes: 'Groceries' },
    { amount: '1200.00', type: RecordType.INCOME, category: 'Freelance', recordDate: new Date('2026-02-01'), notes: 'Consulting invoice' },
    { amount: '180.00', type: RecordType.EXPENSE, category: 'Transport', recordDate: new Date('2026-02-04'), notes: 'Travel pass' },
    { amount: '450.00', type: RecordType.EXPENSE, category: 'Utilities', recordDate: new Date('2026-02-10'), notes: 'Electricity and water' },
  ];

  for (const record of seedRecords) {
    await prisma.financialRecord.create({
      data: {
        ...record,
        createdById: admin.id,
        updatedById: admin.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
