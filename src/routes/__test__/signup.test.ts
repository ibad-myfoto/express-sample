import request from 'supertest';
import { app } from '../../app';

describe('POST /api/users/signup', () => {
  it('returns a 201 on successful signup', async () => {
    return request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);
  });

  it('returns a 400 with an invalid email', async () => {
    return request(app)
      .post('/api/users/signup')
      .send({
        email: 'invalid-email',
        password: 'password',
      })
      .expect(400);
  });

  it('returns a 400 with an invalid password', async () => {
    return request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'p',
      })
      .expect(400);
  });

  it('returns a 400 with missing email and password', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
      })
      .expect(400);

    await request(app)
      .post('/api/users/signup')
      .send({
        password: 'password',
      })
      .expect(400);
  });

  it('disallows duplicate emails', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(400);
  });

  it('sets a cookie after successful signup', async () => {
    const response = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const cookies = response.get('Set-Cookie');
    expect(cookies).toBeDefined();
    expect(cookies![0]).toMatch(/session=/);
  });

  it('returns user data without password on successful signup', async () => {
    const response = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    expect(response.body.email).toEqual('test@test.com');
    expect(response.body.id).toBeDefined();
    expect(response.body.password).toBeUndefined();
  });

  it('returns a 400 with password less than 4 characters', async () => {
    return request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: '123',
      })
      .expect(400);
  });

  it('returns a 400 with password more than 20 characters', async () => {
    return request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: '123456789012345678901',
      })
      .expect(400);
  });

  it('returns a 400 with empty request body', async () => {
    return request(app).post('/api/users/signup').send({}).expect(400);
  });
});
