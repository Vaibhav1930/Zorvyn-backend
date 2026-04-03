import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../src/app';
import { prisma } from '../src/config/db';
import { Role } from '@prisma/client';

let adminToken = '';
let viewerToken = '';
let createdRecordId = '';

beforeAll(async () => {
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);
  await prisma.user.createMany({
    data: [
      {
        name: 'Admin User',
        email: 'admin@test.com',
        passwordHash,
        role: Role.ADMIN,
      },
      {
        name: 'Viewer User',
        email: 'viewer@test.com',
        passwordHash,
        role: Role.VIEWER,
      },
    ],
  });

  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'admin@test.com',
    password: 'password123',
  });
  adminToken = adminLogin.body.data.accessToken;

  const viewerLogin = await request(app).post('/api/auth/login').send({
    email: 'viewer@test.com',
    password: 'password123',
  });
  viewerToken = viewerLogin.body.data.accessToken;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Finance backend', () => {
  it('should reject login with invalid credentials', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'wrong-password',
    });

    expect(response.status).toBe(401);
  });

  it('should allow admin to create a financial record', async () => {
    const response = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        amount: 1000,
        type: 'INCOME',
        category: 'Salary',
        recordDate: '2026-03-01T00:00:00.000Z',
        notes: 'Monthly salary',
      });

    expect(response.status).toBe(201);
    expect(response.body.data.category).toBe('Salary');
    createdRecordId = response.body.data.id;
  });

  it('should block viewer from creating a record', async () => {
    const response = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        amount: 50,
        type: 'EXPENSE',
        category: 'Food',
        recordDate: '2026-03-02T00:00:00.000Z',
      });

    expect(response.status).toBe(403);
  });

  it('should list records for viewer', async () => {
    const response = await request(app)
      .get('/api/records')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data.items)).toBe(true);
    expect(response.body.data.items.length).toBeGreaterThan(0);
  });

  it('should return dashboard summary', async () => {
    const response = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${viewerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveProperty('totalIncome');
    expect(response.body.data).toHaveProperty('totalExpenses');
    expect(response.body.data).toHaveProperty('netBalance');
  });

  it('should soft delete a record', async () => {
    const response = await request(app)
      .delete(`/api/records/${createdRecordId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.isDeleted).toBe(true);
  });
});
