import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { Prisma, Role, UserStatus } from '@prisma/client';
import { prisma } from '../../config/db';
import { AppError } from '../../utils/errors';

type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  role: Role;
  status?: UserStatus;
};

type UpdateUserInput = Partial<{
  name: string;
  password: string;
  role: Role;
  status: UserStatus;
}>;

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export const userService = {
  async createUser(payload: CreateUserInput) {
    const existingUser = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existingUser) {
      throw new AppError('Email already in use', StatusCodes.CONFLICT);
    }

    const passwordHash = await bcrypt.hash(payload.password, 10);
    return prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email,
        passwordHash,
        role: payload.role,
        status: payload.status ?? UserStatus.ACTIVE,
      },
      select: userSelect,
    });
  },

  async listUsers() {
    return prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });
  },

  async getUserById(id: string) {
    const user = await prisma.user.findUnique({ where: { id }, select: userSelect });
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }
    return user;
  },

  async updateUser(id: string, payload: UpdateUserInput) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    const data: Prisma.UserUpdateInput = {};
    if (payload.name) data.name = payload.name;
    if (payload.role) data.role = payload.role;
    if (payload.status) data.status = payload.status;
    if (payload.password) {
      data.passwordHash = await bcrypt.hash(payload.password, 10);
    }

    return prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
  },
};
