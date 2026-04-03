import { RecordType } from '@prisma/client';
import { z } from 'zod';

const recordTypeEnum = z.nativeEnum(RecordType);

const coercePositiveInt = z.coerce.number().int().positive();

export const createRecordSchema = z.object({
  body: z.object({
    amount: z.coerce.number().positive(),
    type: recordTypeEnum,
    category: z.string().min(2).max(100),
    recordDate: z.string().datetime(),
    notes: z.string().max(500).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateRecordSchema = z.object({
  body: z.object({
    amount: z.coerce.number().positive().optional(),
    type: recordTypeEnum.optional(),
    category: z.string().min(2).max(100).optional(),
    recordDate: z.string().datetime().optional(),
    notes: z.string().max(500).nullable().optional(),
  }).refine((data) => Object.keys(data).length > 0, 'At least one field is required'),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}),
});

export const recordIdParamSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}),
});

export const listRecordsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    type: recordTypeEnum.optional(),
    category: z.string().min(2).max(100).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    page: coercePositiveInt.optional(),
    limit: coercePositiveInt.optional(),
    sortBy: z.enum(['amount', 'recordDate', 'createdAt']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});
