const request = require('supertest');
const app = require('../app');

describe('Nirapod API', () => {
  test('health route says ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('register needs name, email and password', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.status).toBe(400);
  });

  test('login needs email and password', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
  });

  test('me route blocks requests without a token', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Login required');
  });

  test('contacts route blocks requests without a token', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.status).toBe(401);
  });

  test('sos start blocks requests without a token', async () => {
    const res = await request(app).post('/api/sos/start');
    expect(res.status).toBe(401);
  });
  
    test('sos active blocks requests without a token', async () => {
    const res = await request(app).get('/api/sos/active');
    expect(res.status).toBe(401);
  });

    test('sos location blocks requests without a token', async () => {
    const res = await request(app).post('/api/sos/1/location').send({ latitude: 1, longitude: 2 });
    expect(res.status).toBe(401);
  });

  test('profile get blocks requests without a token', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(401);
  });

  test('profile update blocks requests without a token', async () => {
    const res = await request(app).put('/api/profile').send({ name: 'A', email: 'a@b.com' });
    expect(res.status).toBe(401);
  });

  test('password change blocks requests without a token', async () => {
    const res = await request(app)
      .put('/api/profile/password')
      .send({ currentPassword: 'old', newPassword: 'newpass' });
    expect(res.status).toBe(401);
  });

  test('pin change blocks requests without a token', async () => {
    const res = await request(app)
      .put('/api/profile/pin')
      .send({ currentPin: '1234', newPin: '5678' });
    expect(res.status).toBe(401);
  });


  test('telegram webhook rejects requests without the secret', async () => {
    const res = await request(app)
      .post('/api/telegram/webhook')
      .send({ message: { text: '/start abcdefgh', chat: { id: 1 } } });
    expect(res.status).toBe(401);
  });

  test('contact invite blocks requests without a token', async () => {
    const res = await request(app).post('/api/contacts/1/invite');
    expect(res.status).toBe(401);
  });
});