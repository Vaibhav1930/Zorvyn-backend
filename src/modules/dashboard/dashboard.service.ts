import { Prisma, RecordType } from '@prisma/client';
import { prisma } from '../../config/db';

const buildDateWhere = (startDate?: string, endDate?: string): Prisma.FinancialRecordWhereInput => ({
  isDeleted: false,
  ...((startDate || endDate)
    ? {
        recordDate: {
          ...(startDate ? { gte: new Date(startDate) } : {}),
          ...(endDate ? { lte: new Date(endDate) } : {}),
        },
      }
    : {}),
});

export const dashboardService = {
  async getSummary(startDate?: string, endDate?: string) {
    const where = buildDateWhere(startDate, endDate);

    const [incomeAgg, expenseAgg] = await Promise.all([
      prisma.financialRecord.aggregate({
        where: { ...where, type: RecordType.INCOME },
        _sum: { amount: true },
      }),
      prisma.financialRecord.aggregate({
        where: { ...where, type: RecordType.EXPENSE },
        _sum: { amount: true },
      }),
    ]);

    const totalIncome = Number(incomeAgg._sum.amount ?? 0);
    const totalExpenses = Number(expenseAgg._sum.amount ?? 0);

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
    };
  },

  async getCategoryBreakdown(startDate?: string, endDate?: string) {
    const where = buildDateWhere(startDate, endDate);
    const grouped = await prisma.financialRecord.groupBy({
      by: ['category', 'type'],
      where,
      _sum: { amount: true },
      orderBy: { category: 'asc' },
    });

    return grouped.map((item) => ({
      category: item.category,
      type: item.type,
      total: Number(item._sum.amount ?? 0),
    }));
  },

  async getRecentActivity(limit = 5) {
    const items = await prisma.financialRecord.findMany({
      where: { isDeleted: false },
      orderBy: { recordDate: 'desc' },
      take: limit,
      select: {
        id: true,
        amount: true,
        type: true,
        category: true,
        recordDate: true,
        notes: true,
        createdAt: true,
      },
    });

    return items;
  },

  async getMonthlyTrends(startDate?: string, endDate?: string) {
    const where = buildDateWhere(startDate, endDate);
    const items = await prisma.financialRecord.findMany({
      where,
      orderBy: { recordDate: 'asc' },
      select: {
        amount: true,
        type: true,
        recordDate: true,
      },
    });

    const monthlyMap = new Map<string, { income: number; expense: number }>();

    for (const item of items) {
      const period = item.recordDate.toISOString().slice(0, 7);
      const existing = monthlyMap.get(period) || { income: 0, expense: 0 };
      const amount = Number(item.amount);

      if (item.type === RecordType.INCOME) {
        existing.income += amount;
      } else {
        existing.expense += amount;
      }

      monthlyMap.set(period, existing);
    }

    return Array.from(monthlyMap.entries()).map(([period, values]) => ({
      period,
      income: values.income,
      expense: values.expense,
      net: values.income - values.expense,
    }));
  },
};
