import request from 'supertest';
import { app } from '../../app';

describe('POST /api/users/signout', () => {
  it('clears the cookie after signing out', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signout')
      .send({})
      .expect(200);

    const cookies = response.get('Set-Cookie');
    expect(cookies).toBeDefined();
    expect(cookies![0]).toMatch(/session=;/);
  });

  it('returns a 200 status on successful signout', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    await request(app).post('/api/users/signout').send({}).expect(200);
  });

  it('returns empty object as response body', async () => {
    const response = await request(app)
      .post('/api/users/signout')
      .send({})
      .expect(200);

    expect(response.body).toEqual({});
  });

  it('works even when user is not signed in', async () => {
    const response = await request(app)
      .post('/api/users/signout')
      .send({})
      .expect(200);

    expect(response.body).toEqual({});
  });

  it('clears session for authenticated user', async () => {
    // First sign up a user
    const signupResponse = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const cookies = signupResponse.get('Set-Cookie');
    expect(cookies).toBeDefined();

    // Verify user is authenticated
    await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookies!)
      .send()
      .expect(200);

    // Sign out
    const signoutResponse = await request(app)
      .post('/api/users/signout')
      .set('Cookie', cookies!)
      .send({})
      .expect(200);

    // Verify session is cleared
    const clearedCookies = signoutResponse.get('Set-Cookie');
    expect(clearedCookies).toBeDefined();
    expect(clearedCookies![0]).toMatch(/session=;/);
  });

  it('user is no longer authenticated after signout', async () => {
    // Sign up and get cookies
    const signupResponse = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'test@test.com',
        password: 'password',
      })
      .expect(201);

    const cookies = signupResponse.get('Set-Cookie');

    // Verify user is authenticated before signout
    const beforeSignout = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', cookies!)
      .send()
      .expect(200);

    expect(beforeSignout.body.currentUser).not.toBeNull();
    expect(beforeSignout.body.currentUser.email).toEqual('test@test.com');

    // Sign out
    const signoutResponse = await request(app)
      .post('/api/users/signout')
      .set('Cookie', cookies!)
      .send({})
      .expect(200);

    const clearedCookies = signoutResponse.get('Set-Cookie');

    // Verify user is no longer authenticated using the cleared cookies
    const afterSignout = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', clearedCookies!)
      .send()
      .expect(200);

    expect(afterSignout.body.currentUser).toBeNull();
  });

  it('works with multiple concurrent sessions', async () => {
    // Create first user session
    const user1Response = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'user1@test.com',
        password: 'password',
      })
      .expect(201);

    const user1Cookies = user1Response.get('Set-Cookie');

    // Create second user session
    const user2Response = await request(app)
      .post('/api/users/signup')
      .send({
        email: 'user2@test.com',
        password: 'password',
      })
      .expect(201);

    const user2Cookies = user2Response.get('Set-Cookie');

    // Sign out first user
    const signoutResponse = await request(app)
      .post('/api/users/signout')
      .set('Cookie', user1Cookies!)
      .send({})
      .expect(200);

    const clearedUser1Cookies = signoutResponse.get('Set-Cookie');

    // Verify first user is signed out using the cleared cookies
    const user1Check = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', clearedUser1Cookies!)
      .send()
      .expect(200);

    expect(user1Check.body.currentUser).toBeNull();

    // Verify second user is still authenticated
    const user2Check = await request(app)
      .get('/api/users/currentuser')
      .set('Cookie', user2Cookies!)
      .send()
      .expect(200);

    expect(user2Check.body.currentUser).not.toBeNull();
    expect(user2Check.body.currentUser.email).toEqual('user2@test.com');
  });

  it('accepts empty request body', async () => {
    await request(app).post('/api/users/signout').send().expect(200);
  });

  it('ignores request body content', async () => {
    await request(app)
      .post('/api/users/signout')
      .send({
        someRandomData: 'this should be ignored',
        email: 'ignored@test.com',
      })
      .expect(200);
  });
});
