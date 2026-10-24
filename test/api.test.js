import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import Vehicle from '../app/models/vehicle';

const app = createApp();

it('welcomes', async () => {
  expect((await request(app).get('/api')).body.message).toBe('Welcome to our API!');
});

let mongo;
try {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  mongo = await MongoMemoryServer.create();
} catch (err) {
  if (process.env.CI) throw err;
  console.warn(`Skipping database tests: ${err.message}`);
}

describe.skipIf(!mongo)('vehicles', () => {
  beforeAll(() => mongoose.connect(mongo.getUri()));
  beforeEach(() => Vehicle.deleteMany({}));
  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });

  const create = (v) => request(app).post('/api/vehicles').send(v);

  it('creates and lists vehicles', async () => {
    const res = await create({ make: 'Toyota', model: 'Corolla', color: 'Red' });
    expect(res.status).toBe(201);
    expect(res.body.vehicle.color).toBe('red');
    expect((await request(app).get('/api/vehicles')).body).toHaveLength(1);
  });

  it('validates input instead of crashing', async () => {
    const res = await create({ color: 'blue' });
    expect(res.status).toBe(400);
  });

  it('gets, updates and deletes by id', async () => {
    const { vehicle } = (await create({ make: 'Ford', model: 'Focus', color: 'blue' })).body;
    expect((await request(app).get(`/api/vehicle/${vehicle._id}`)).body.model).toBe('Focus');
    expect((await request(app).put(`/api/vehicle/${vehicle._id}`).send({ color: 'green' })).body.color).toBe('green');
    expect((await request(app).delete(`/api/vehicle/${vehicle._id}`)).status).toBe(204);
    expect((await request(app).get(`/api/vehicle/${vehicle._id}`)).status).toBe(404);
  });

  it('returns 404 for unknown and malformed ids', async () => {
    expect((await request(app).get(`/api/vehicle/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).get('/api/vehicle/not-an-id')).status).toBe(404);
  });

  it('filters by color and make, case-insensitively and literally', async () => {
    await create({ make: 'Toyota', model: 'Corolla', color: 'red' });
    await create({ make: 'Honda', model: 'Civic', color: 'blue' });
    expect((await request(app).get('/api/vehicle/color/RED')).body.map((v) => v.model)).toEqual(['Corolla']);
    expect((await request(app).get('/api/vehicle/make/honda')).body.map((v) => v.model)).toEqual(['Civic']);
    expect((await request(app).get('/api/vehicle/make/.*')).body).toEqual([]);
  });
});
