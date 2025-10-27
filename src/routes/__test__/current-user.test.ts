import request from 'supertest';
import { app } from '../../app';

describe('GET /api/users/currentuser', () => {
  it('responds with details about the current user', async () => {
    const cookie = await global.signin();

    const response = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookie)
      .send()
      .expect(200);

    expect(response.body.currentUser.email).toEqual('test@test.com');
  });

  it('responds with null if not authenticated', async () => {
    const response = await request(app)
      .get('/api/users/currentuser')
      .send()
      .expect(200);

    expect(response.body.currentUser).toEqual(null);
  });

  it('responds with null when cookie is invalid', async () => {
    const response = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', 'session=invalid-jwt-token')
      .send()
      .expect(200);

    expect(response.body.currentUser).toEqual(null);
  });

  it('responds with null when session cookie is malformed', async () => {
    const response = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', 'session=malformed.jwt.token')
      .send()
      .expect(200);

    expect(response.body.currentUser).toEqual(null);
  });

  it('responds with null when no cookie is provided', async () => {
    const response = await request(app)
      .get('/api/users/currentuser')
      .send()
      .expect(200);

    expect(response.body.currentUser).toEqual(null);
  });

  it('responds with user details when valid cookie is provided', async () => {
    const email = 'test@test.com';
    const cookie = await global.signin(email);

    const response = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookie)
      .send()
      .expect(200);

    expect(response.body.currentUser).toBeDefined();
    expect(response.body.currentUser.email).toEqual(email);
    expect(response.body.currentUser.id).toBeDefined();
  });

  it('responds with correct user when multiple users exist', async () => {
    // Create first user
    const cookie1 = await global.signin('user1@test.com');

    // Create second user
    const cookie2 = await global.signin('user2@test.com');

    // Test first user's session
    const response1 = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookie1)
      .send()
      .expect(200);

    expect(response1.body.currentUser.email).toEqual('user1@test.com');

    // Test second user's session
    const response2 = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookie2)
      .send()
      .expect(200);

    expect(response2.body.currentUser.email).toEqual('user2@test.com');
  });

  it('responds with 200 status even when not authenticated', async () => {
    await request(app).get('/api/users/currentuser').send().expect(200);
  });

  it('returns consistent response structure for authenticated and unauthenticated requests', async () => {
    // Unauthenticated request
    const unauthResponse = await request(app)
      .get('/api/users/currentuser')
      .send()
      .expect(200);

    expect(unauthResponse.body).toHaveProperty('currentUser');
    expect(unauthResponse.body.currentUser).toEqual(null);

    // Authenticated request
    const cookie = await global.signin();
    const authResponse = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookie)
      .send()
      .expect(200);

    expect(authResponse.body).toHaveProperty('currentUser');
    expect(authResponse.body.currentUser).not.toEqual(null);
  });
});
