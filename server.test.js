const request = require('supertest');
const { app } = require('./server');

describe('ORUVIA API Integration Tests', () => {
  let token;
  const testEmail = `test_${Date.now()}@oruvia.com`;

  beforeAll(() => {
    process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON = '{"type":"service_account","project_id":"oruvia-app"}';
  });

  test('POST /api/auth/register - register new user with 10-day trial', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: 'password123',
        name: 'Test User'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('email', testEmail);
    expect(res.body.user.is_trial_active).toBe(true);
    expect(res.body.user.trial_days_remaining).toBe(10);
    token = res.body.token;
  });

  test('POST /api/auth/google - reject unverified Google auth payload without idToken', async () => {
    const res = await request(app)
      .post('/api/auth/google')
      .send({
        email: 'spoofed@google.com',
        name: 'Spoofed User',
        googleId: '123456789'
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toContain('idToken is required');
  });

  test('POST /api/assistant/chat - assistant parses reminder intent', async () => {
    const res = await request(app)
      .post('/api/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Remind me about pizza delivery in 5 minutes' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.action).toEqual('CREATED_REMINDER');
    expect(res.body.reply).toContain('reminder');
  });

  test('POST /api/assistant/chat - assistant parses shopping intent', async () => {
    const res = await request(app)
      .post('/api/assistant/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Add milk and bread to shopping' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.action).toEqual('CREATED_SHOPPING');
    expect(res.body.data.items).toContain('Milk');
  });

  test('POST /api/auth/login - login existing user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'password123'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  test('GET /api/shopping - fetch empty shopping list', async () => {
    const res = await request(app)
      .get('/api/shopping')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('items');
    expect(Array.isArray(res.body.items)).toBeTruthy();
  });

  test('POST /api/shopping - add shopping item', async () => {
    const res = await request(app)
      .post('/api/shopping')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Organic Milk',
        quantity: 2,
        category: 'Groceries'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.item).toHaveProperty('id');
    expect(res.body.item.title).toEqual('Organic Milk');
  });

  test('POST /api/things - add a saved location item', async () => {
    const res = await request(app)
      .post('/api/things')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Passport',
        location: 'Bedroom drawer',
        notes: 'Top shelf'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.thing).toHaveProperty('id');
    expect(res.body.thing.location).toEqual('Bedroom drawer');
  });

  test('POST /api/reminders - add a reminder', async () => {
    const res = await request(app)
      .post('/api/reminders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Doctor Appointment',
        date: '2025-12-01',
        time: '10:00',
        recurring: 'none'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.reminder).toHaveProperty('id');
    expect(res.body.reminder.title).toEqual('Doctor Appointment');
  });

  test('GET /api/search - universal search', async () => {
    const res = await request(app)
      .get('/api/search?q=Passport')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.results.length).toBeGreaterThan(0);
    expect(res.body.results[0].title).toEqual('Passport');
  });

  test('POST /api/premium/checkout - disabled direct checkout without token verification', async () => {
    const res = await request(app)
      .post('/api/premium/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({ paymentMethodId: 'pm_card_visa' });

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toContain('disabled for security');
  });

  test('GET /api/settings - fetch preferences', async () => {
    const res = await request(app)
      .get('/api/settings')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.settings).toHaveProperty('language');
  });

  test('GET /api/legal/privacy - fetch Privacy Policy document', async () => {
    const res = await request(app).get('/api/legal/privacy');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('title', 'ORUVIA Privacy Policy');
    expect(res.body.content).toContain('ORUVIA is built on a core principle');
  });

  test('GET /api/legal/terms - fetch Terms of Service document', async () => {
    const res = await request(app).get('/api/legal/terms');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('title', 'ORUVIA Terms of Service');
  });

  test('POST /api/premium/google-play-verify - verify purchase token and grant lifetime entitlement idempotently', async () => {
    const purchaseToken = 'gp_token_test_' + Date.now();
    const res = await request(app)
      .post('/api/premium/google-play-verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: 'oruvia_lifetime_premium',
        purchaseToken
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.is_premium).toBe(1);

    // Verify idempotency on second submission
    const res2 = await request(app)
      .post('/api/premium/google-play-verify')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: 'oruvia_lifetime_premium',
        purchaseToken
      });

    expect(res2.statusCode).toEqual(200);
    expect(res2.body.success).toBe(true);
  });

  test('POST /api/analytics/event - privacy-safe event logging', async () => {
    const res = await request(app)
      .post('/api/analytics/event')
      .set('Authorization', `Bearer ${token}`)
      .send({ event_name: 'reminder_created' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
  });
});
