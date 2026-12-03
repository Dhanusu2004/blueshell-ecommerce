process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blueshell_test';

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;
let app;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongoServer.getUri('blueshell_test');
  await mongoose.connect(process.env.MONGO_URI);
  app = require('../server');
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Health', () => {
  it('GET /api/health returns success', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Auth', () => {
  it('registers a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'John Doe', email: 'john@example.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  it('registers with invalid payload', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'bad', password: 'x' });
    expect(res.status).toBe(400);
  });

  it('logs in an existing user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'john@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('rejects invalid login', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'john@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me requires auth', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Products', () => {
  let token;
  let productId;

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send({ name: 'Admin', email: 'admin@test.com', password: 'password123', role: 'admin' });
    const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'password123' });
    token = adminRes.body.token;
  }, 60000);

  it('lists products', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('creates a product as admin', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Product', description: 'A test product', price: 10, stock: 5, category: '507f1f77bcf86cd799439011', image: '/images/test.svg' });
    expect(res.status).toBe(201);
    productId = res.body.product._id;
  });

  it('updates a product as admin', async () => {
    const res = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 12 });
    expect(res.status).toBe(200);
    expect(res.body.product.price).toBe(12);
  });

  it('deletes a product as admin', async () => {
    const res = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
