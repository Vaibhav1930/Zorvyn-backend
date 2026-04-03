import { Role, UserStatus } from '@prisma/client';
import { z } from 'zod';

const roleEnum = z.nativeEnum(Role);
const statusEnum = z.nativeEnum(UserStatus);

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(6),
    role: roleEnum,
    status: statusEnum.optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    role: roleEnum.optional(),
    status: statusEnum.optional(),
    password: z.string().min(6).optional(),
  }).refine((data) => Object.keys(data).length > 0, 'At least one field is required'),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}),
});

export const userIdParamSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().uuid(),
  }),
  query: z.object({}),
});
