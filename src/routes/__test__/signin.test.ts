import request from 'supertest';
import { app } from '../../app';

describe('POST /api/users/signin', () => {
  it('fails when an email that does not exist is supplied', async () => {
    await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(400);
  });

  it('fails when an incorrect password is supplied', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'wrongpassword',
      })
      .expect(400);
  });

  it('responds with a cookie when given valid credentials', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(200);

    const cookies = response.get('Set-Cookie');
    expect(cookies).toBeDefined();
    expect(cookies![0]).toMatch(/session=/);
  });

  it('returns a 400 with an invalid email', async () => {
    return request(app)
      .post('/api/users/signin')
      .send({
        email: 'invalid-email',
        password: 'password',
      })
      .expect(400);
  });

  it('returns a 400 with missing email', async () => {
    return request(app)
      .post('/api/users/signin')
      .send({
        password: 'password',
      })
      .expect(400);
  });

  it('returns a 400 with missing password', async () => {
    return request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
      })
      .expect(400);
  });

  it('returns a 400 with empty password', async () => {
    return request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: '',
      })
      .expect(400);
  });

  it('returns a 400 with empty request body', async () => {
    return request(app).post('/api/users/signin').send({}).expect(400);
  });

  it('returns user data without password on successful signin', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(200);

    expect(response.body.email).toEqual('test@test.com');
    expect(response.body.id).toBeDefined();
    expect(response.body.password).toBeUndefined();
  });

  it('returns 200 status on successful signin', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(200);
  });

  it('fails with same error message for non-existent user and wrong password', async () => {
    // Create a user first
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    // Test non-existent user
    const response1 = await request(app)
      .post('/api/users/signin')
      .send({
        email: 'nonexistent@test.com',
        password: 'password',
      })
      .expect(400);

    // Test wrong password
    const response2 = await request(app)
      .post('/api/users/signin')
      .send({
        email: 'test@test.com',
        password: 'wrongpassword',
      })
      .expect(400);

    // Both should return the same generic error message for security
    expect(response1.body.errors[0].message).toEqual('Invalid credentials');
    expect(response2.body.errors[0].message).toEqual('Invalid credentials');
  });
});
