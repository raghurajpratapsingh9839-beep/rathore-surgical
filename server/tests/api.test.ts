import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { AppConfig } from '../src/config/env.js';
import { InMemoryTestRepository } from './helpers/inMemoryTestRepo.js';

function createTestConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    port: 4000,
    nodeEnv: 'test',
    corsOrigins: ['http://localhost:5173'],
    serveFrontend: false,
    supabaseUrl: 'https://test-project.supabase.co',
    supabaseServiceRoleKey: 'test-service-role-key',
    supabaseStorageBucket: 'product-images',
    jwtSecret: 'test-super-secret-jwt-key-minimum-32-chars!!',
    jwtExpiresIn: '2h',
    cookieName: 'rs_admin_token',
    adminSeed: {
      email: 'admin@rathoresurgical.local',
      fullName: 'Kalpnath Singh',
      password: 'TestAdmin@2026!',
    },
    isSupabaseConfigured: true,
    ...overrides,
  };
}

describe('RATHORE SURGICAL Backend REST API', () => {
  let repo: InMemoryTestRepository;
  let app: ReturnType<typeof createApp>['app'];

  beforeEach(() => {
    repo = new InMemoryTestRepository();
    app = createApp({ config: createTestConfig(), repository: repo }).app;
  });

  describe('Health & Unconfigured Database Behavior', () => {
    it('reports unconfigured Supabase honestly and blocks DB-backed writes with 503', async () => {
      const unconfiguredApp = createApp({
        config: createTestConfig({
          supabaseUrl: null,
          supabaseServiceRoleKey: null,
          isSupabaseConfigured: false,
        }),
        repository: null,
      }).app;

      const healthRes = await request(unconfiguredApp).get('/api/health');
      expect(healthRes.status).toBe(200);
      expect(healthRes.body.database.configured).toBe(false);
      expect(healthRes.body.database.connected).toBe(false);

      const productsRes = await request(unconfiguredApp).get('/api/products');
      expect(productsRes.status).toBe(503);
      expect(productsRes.body.error.code).toBe('DATABASE_NOT_CONFIGURED');
    });

    it('returns ok health when repository responds', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.database.connected).toBe(true);
    });
  });

  describe('Authentication & Admin Route Protection', () => {
    it('rejects unauthenticated access to protected admin APIs', async () => {
      const endpoints = [
        '/api/auth/me',
        '/api/admin/dashboard',
        '/api/admin/enquiries',
        '/api/admin/products',
        '/api/admin/contacts',
        '/api/admin/activity',
      ];
      for (const path of endpoints) {
        const res = await request(app).get(path);
        expect(res.status).toBe(401);
        expect(res.body.error.code).toBe('UNAUTHORIZED');
      }
    });

    it('rejects tampered JWT tokens cleanly', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_TOKEN');
    });

    it('handles invalid login attempts and logs ADMIN_LOGIN_FAILED', async () => {
      const wrongPass = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@rathoresurgical.local', password: 'WrongPassword99' });
      expect(wrongPass.status).toBe(401);
      expect(wrongPass.body.error.code).toBe('INVALID_CREDENTIALS');

      const disabledUser = await request(app)
        .post('/api/auth/login')
        .send({ email: 'disabled@rathoresurgical.local', password: 'TestAdmin@2026!' });
      expect(disabledUser.status).toBe(403);
      expect(disabledUser.body.error.code).toBe('ACCOUNT_DISABLED');

      const badShape = await request(app)
        .post('/api/auth/login')
        .send({ email: 'not-an-email', password: '123' });
      expect(badShape.status).toBe(400);
      expect(badShape.body.error.code).toBe('VALIDATION_ERROR');

      expect(repo.activityLogs.some((l) => l.action === 'ADMIN_LOGIN_FAILED')).toBe(true);
    });

    it('logs in admin via HttpOnly cookie, checks /auth/me, and logs out', async () => {
      const agent = request.agent(app);

      const loginRes = await agent
        .post('/api/auth/login')
        .send({ email: 'admin@rathoresurgical.local', password: 'TestAdmin@2026!' });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
      expect(loginRes.body.admin.email).toBe('admin@rathoresurgical.local');
      expect(loginRes.headers['set-cookie']).toBeDefined();

      const meRes = await agent.get('/api/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.admin.role).toBe('super_admin');

      const logoutRes = await agent.post('/api/auth/logout');
      expect(logoutRes.status).toBe(200);

      const afterLogout = await agent.get('/api/auth/me');
      expect(afterLogout.status).toBe(401);
    });

    it('enforces login rate limiting in non-test mode', async () => {
      const limitedApp = createApp({
        config: createTestConfig({ nodeEnv: 'production' }),
        repository: repo,
      }).app;

      let lastStatus = 200;
      for (let i = 0; i < 13; i++) {
        const res = await request(limitedApp)
          .post('/api/auth/login')
          .send({ email: 'admin@rathoresurgical.local', password: 'WrongPassword99' });
        lastStatus = res.status;
      }
      expect(lastStatus).toBe(429);
    });
  });

  describe('Product CRUD & Image Upload', () => {
    it('supports full admin product create, read, update, image upload, and delete', async () => {
      const agent = request.agent(app);
      await agent
        .post('/api/auth/login')
        .send({ email: 'admin@rathoresurgical.local', password: 'TestAdmin@2026!' });

      const catRes = await request(app).get('/api/categories');
      expect(catRes.status).toBe(200);
      const categoryId = catRes.body.categories[0].id as string;

      // Create product
      const createRes = await agent.post('/api/admin/products').send({
        code: 'RS-11',
        name: 'TEST LAPAROSCOPIC CLIP APPLICATOR',
        categoryId,
        productType: 'primary',
        size: '10 mm',
        length: '360 mm',
        cataloguePage: '06',
        diameterTags: ['10 mm'],
        imageUrl: '/assets/catalogue/rs01_kal_storz_graspar.png',
        aspect: 'landscape',
        observedMarkings: ['RATHORE SURGICAL'],
        visualOverview: 'Test laparoscopic instrument entry.',
        isActive: true,
        sortOrder: 11,
      });
      expect(createRes.status).toBe(201);
      const newId = createRes.body.product.id as string;

      // Duplicate code check
      const dupRes = await agent.post('/api/admin/products').send({
        code: 'RS-11',
        name: 'DUPLICATE CODE ITEM',
        categoryId,
        productType: 'primary',
        size: '5 mm',
        length: '360 mm',
        cataloguePage: '06',
        imageUrl: '/assets/catalogue/rs01_kal_storz_graspar.png',
        visualOverview: 'Duplicate test.',
      });
      expect(dupRes.status).toBe(409);

      // Update product
      const patchRes = await agent.patch(`/api/admin/products/${newId}`).send({
        size: '5 mm',
        isActive: false,
      });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.product.size).toBe('5 mm');

      // Hidden product should not appear in public list
      const publicList = await request(app).get('/api/products?type=primary');
      expect(publicList.body.products.some((p: { id: string }) => p.id === newId)).toBe(false);

      // Image upload checks
      const badUpload = await agent
        .post('/api/admin/products/upload-image')
        .attach('image', Buffer.from('not-an-image'), {
          filename: 'notes.txt',
          contentType: 'text/plain',
        });
      expect(badUpload.status).toBe(400);
      expect(badUpload.body.error.code).toBe('INVALID_IMAGE_TYPE');

      const goodUpload = await agent
        .post('/api/admin/products/upload-image')
        .attach('image', Buffer.from([0x89, 0x50, 0x4e, 0x47]), {
          filename: 'instrument.png',
          contentType: 'image/png',
        });
      expect(goodUpload.status).toBe(201);
      expect(goodUpload.body.imageUrl).toContain('instrument.png');

      // Delete product
      const delRes = await agent.delete(`/api/admin/products/${newId}`);
      expect(delRes.status).toBe(200);

      const afterDel = await request(app).get(`/api/products/${newId}`);
      expect(afterDel.status).toBe(404);
    });
  });

  describe('Customer Enquiries & Contact Messages Workflow', () => {
    it('submits multi-item enquiry, blocks duplicates & spam, and lets admin filter and update status', async () => {
      // Invalid submission
      const invalidRes = await request(app).post('/api/enquiries').send({
        customerName: 'A',
        phone: '12',
        items: [],
      });
      expect(invalidRes.status).toBe(400);

      // Honeypot spam check
      const spamRes = await request(app).post('/api/enquiries').send({
        customerName: 'Bot User',
        phone: '9876543210',
        website: 'https://spam-link.example',
        items: [
          {
            productCode: 'RS-01',
            productName: 'KAL STORZ GRASPAR',
            specification: 'Size: 5 mm, Length: 360 mm',
            quantity: 2,
          },
        ],
      });
      expect(spamRes.status).toBe(400);
      expect(spamRes.body.error.code).toBe('SPAM_REJECTED');

      // Valid submission
      const payload = {
        customerName: 'Dr. Ramesh Kulkarni',
        phone: '9820112233',
        email: 'dr.kulkarni@example.org',
        organization: 'Apex Laparoscopy Clinic',
        city: 'Pune',
        message: 'Need pricing for theatre setup.',
        source: 'website_form',
        items: [
          {
            productCode: 'RS-01',
            productName: 'KAL STORZ GRASPAR',
            specification: 'Size: 5 mm, Length: 360 mm',
            quantity: 3,
          },
          {
            productCode: 'RS-08',
            productName: 'TRUMPET SUCTION',
            specification: 'Size: 5 mm, Length: 360 mm',
            quantity: 2,
          },
        ],
      };

      const createRes = await request(app).post('/api/enquiries').send(payload);
      expect(createRes.status).toBe(201);
      expect(createRes.body.enquiry.referenceCode).toMatch(/^ENQ-/);
      expect(createRes.body.enquiry.totalItems).toBe(2);
      expect(createRes.body.enquiry.totalQuantity).toBe(5);
      const enquiryId = createRes.body.enquiry.id as string;

      // Duplicate submission protection
      const dupRes = await request(app).post('/api/enquiries').send(payload);
      expect(dupRes.status).toBe(409);
      expect(dupRes.body.error.code).toBe('DUPLICATE_ENQUIRY');

      // Admin login, retrieve, filter & update status
      const agent = request.agent(app);
      await agent
        .post('/api/auth/login')
        .send({ email: 'admin@rathoresurgical.local', password: 'TestAdmin@2026!' });

      const listRes = await agent.get('/api/admin/enquiries?status=new&search=Kulkarni');
      expect(listRes.status).toBe(200);
      expect(listRes.body.total).toBe(1);
      expect(listRes.body.enquiries[0].items.length).toBe(2);

      const updateRes = await agent.patch(`/api/admin/enquiries/${enquiryId}/status`).send({
        status: 'quoted',
        adminNotes: 'Sent proforma quotation on WhatsApp.',
      });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.enquiry.status).toBe('quoted');

      const dashRes = await agent.get('/api/admin/dashboard');
      expect(dashRes.status).toBe(200);
      expect(dashRes.body.overview.totalEnquiries).toBe(1);
      expect(dashRes.body.overview.resolvedEnquiries).toBe(1);
    });

    it('handles contact message submission and admin status updates', async () => {
      const contactRes = await request(app).post('/api/contact').send({
        name: 'Meera Shah',
        phone: '9819001122',
        organization: 'Metro Surgical Supplies',
        subject: 'Distributor Enquiry',
        message: 'Interested in stocking your 3 mm instruments range in Gujarat.',
      });
      expect(contactRes.status).toBe(201);
      expect(contactRes.body.contact.referenceCode).toMatch(/^MSG-/);
      const contactId = contactRes.body.contact.id as string;

      const agent = request.agent(app);
      await agent
        .post('/api/auth/login')
        .send({ email: 'admin@rathoresurgical.local', password: 'TestAdmin@2026!' });

      const listRes = await agent.get('/api/admin/contacts?status=new');
      expect(listRes.status).toBe(200);
      expect(listRes.body.total).toBe(1);

      const patchRes = await agent.patch(`/api/admin/contacts/${contactId}/status`).send({
        status: 'replied',
        adminNotes: 'Called distributor back.',
      });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.contact.status).toBe('replied');
    });
  });

  describe('Database Failure Resilience & Security Headers/CORS', () => {
    it('returns safe JSON errors when database fails without crashing and enforces security headers', async () => {
      repo.simulateDbError = true;
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('DB_ERROR');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
    });

    it('rejects disallowed CORS origins cleanly', async () => {
      const res = await request(app)
        .get('/api/health')
        .set('Origin', 'https://evil-untrusted-origin.example');
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('CORS_FORBIDDEN');
    });
  });
});
