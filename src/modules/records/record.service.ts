import { Prisma, RecordType } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import { prisma } from '../../config/db';
import { AppError } from '../../utils/errors';
import { getPagination } from '../../utils/pagination';

type CreateRecordInput = {
  amount: number;
  type: RecordType;
  category: string;
  recordDate: string;
  notes?: string;
};

type UpdateRecordInput = Partial<CreateRecordInput> & { notes?: string | null };

type ListRecordQuery = {
  type?: RecordType;
  category?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  sortBy?: 'amount' | 'recordDate' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
};

const recordSelect = {
  id: true,
  amount: true,
  type: true,
  category: true,
  recordDate: true,
  notes: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,
  createdById: true,
  updatedById: true,
} satisfies Prisma.FinancialRecordSelect;

export const recordService = {
  async createRecord(payload: CreateRecordInput, actorId: string) {
    return prisma.financialRecord.create({
      data: {
        amount: payload.amount,
        type: payload.type,
        category: payload.category,
        recordDate: new Date(payload.recordDate),
        notes: payload.notes,
        createdById: actorId,
        updatedById: actorId,
      },
      select: recordSelect,
    });
  },

  async listRecords(query: ListRecordQuery) {
    const { page, limit, skip } = getPagination(query.page, query.limit);
    const where: Prisma.FinancialRecordWhereInput = {
      isDeleted: false,
      ...(query.type ? { type: query.type } : {}),
      ...(query.category ? { category: { contains: query.category } } : {}),
      ...((query.startDate || query.endDate)
        ? {
            recordDate: {
              ...(query.startDate ? { gte: new Date(query.startDate) } : {}),
              ...(query.endDate ? { lte: new Date(query.endDate) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.financialRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'recordDate']: query.sortOrder || 'desc' },
        select: recordSelect,
      }),
      prisma.financialRecord.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getRecordById(id: string) {
    const record = await prisma.financialRecord.findFirst({
      where: { id, isDeleted: false },
      select: recordSelect,
    });

    if (!record) {
      throw new AppError('Record not found', StatusCodes.NOT_FOUND);
    }

    return record;
  },

  async updateRecord(id: string, payload: UpdateRecordInput, actorId: string) {
    await this.getRecordById(id);

    return prisma.financialRecord.update({
      where: { id },
      data: {
        ...(payload.amount !== undefined ? { amount: payload.amount } : {}),
        ...(payload.type ? { type: payload.type } : {}),
        ...(payload.category ? { category: payload.category } : {}),
        ...(payload.recordDate ? { recordDate: new Date(payload.recordDate) } : {}),
        ...(payload.notes !== undefined ? { notes: payload.notes } : {}),
        updatedById: actorId,
      },
      select: recordSelect,
    });
  },

  async deleteRecord(id: string, actorId: string) {
    await this.getRecordById(id);

    return prisma.financialRecord.update({
      where: { id },
      data: {
        isDeleted: true,
        updatedById: actorId,
      },
      select: recordSelect,
    });
  },
};
