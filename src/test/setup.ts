import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../app';

declare global {
  var signin: (email?: string) => Promise<string[]>;
}

let mongo: any;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_KEY = 'test-jwt-key';

  mongo = await MongoMemoryServer.create();
  const mongoUri = mongo.getUri();

  await mongoose.connect(mongoUri);
});

beforeEach(async () => {
  if (mongoose.connection.db) {
    const collections = await mongoose.connection.db.collections();
    for (let collection of collections) {
      await collection.deleteMany({});
    }
  }
});

afterAll(async () => {
  if (mongo) {
    await mongo.stop();
  }
  await mongoose.connection.close();
});

global.signin = async (email: string = 'test@test.com') => {
  const response = await request(app)
    .post('/api/users/signup')
    .send({
      email,
      password: 'password',
    })
    .expect(201);

  const cookie = response.get('Set-Cookie');
  return cookie || [];
};
