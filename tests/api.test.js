// tests/api.test.js
// API Tests – SecureApp Continuous Testing Demo
// Tests the /api/register and /api/login endpoints

const request = require('supertest');
const app = require('../server');

describe('POST /api/register', () => {
  test('should register a new user successfully', async () => {
    const res = await request(app).post('/api/register').send({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/successfully/i);
  });

  test('should reject short username', async () => {
    const res = await request(app).post('/api/register').send({
      username: 'ab',
      email: 'ab@example.com',
      password: 'password123'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/username/i);
  });

  test('should reject invalid email', async () => {
    const res = await request(app).post('/api/register').send({
      username: 'validuser',
      email: 'not-an-email',
      password: 'password123'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/email/i);
  });

  test('should reject short password', async () => {
    const res = await request(app).post('/api/register').send({
      username: 'validuser',
      email: 'valid@example.com',
      password: 'short'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/password/i);
  });

  test('should reject duplicate email', async () => {
    await request(app).post('/api/register').send({
      username: 'user1',
      email: 'duplicate@example.com',
      password: 'password123'
    });
    const res = await request(app).post('/api/register').send({
      username: 'user2',
      email: 'duplicate@example.com',
      password: 'password456'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });
});

describe('POST /api/login', () => {
  beforeAll(async () => {
    await request(app).post('/api/register').send({
      username: 'loginuser',
      email: 'login@example.com',
      password: 'mypassword99'
    });
  });

  test('should login with correct credentials', async () => {
    const res = await request(app).post('/api/login').send({
      email: 'login@example.com',
      password: 'mypassword99'
    });
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/welcome/i);
  });

  test('should reject wrong password', async () => {
    const res = await request(app).post('/api/login').send({
      email: 'login@example.com',
      password: 'wrongpassword'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/incorrect/i);
  });

  test('should reject unregistered email', async () => {
    const res = await request(app).post('/api/login').send({
      email: 'ghost@example.com',
      password: 'anypassword'
    });
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/no user found/i);
  });

  test('should reject missing fields', async () => {
    const res = await request(app).post('/api/login').send({});
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/required/i);
  });
});
