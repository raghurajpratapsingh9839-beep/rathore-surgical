import { Router } from 'express';
import multer from 'multer';
import { AppConfig } from '../config/env.js';
import { createAdminController } from '../controllers/adminController.js';
import { createAuthController } from '../controllers/authController.js';
import { createContactController } from '../controllers/contactController.js';
import { createEnquiryController } from '../controllers/enquiryController.js';
import { createHealthController } from '../controllers/healthController.js';
import { createProductController } from '../controllers/productController.js';
import { DatabaseRepository } from '../db/repository.js';
import { createAuthMiddleware } from '../middleware/auth.js';
import { createRateLimiters } from '../middleware/rateLimit.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { AuthService } from '../services/authService.js';
import { ContactService } from '../services/contactService.js';
import { EnquiryService } from '../services/enquiryService.js';
import { ProductService } from '../services/productService.js';
import {
  contactQuerySchema,
  createContactSchema,
  createEnquirySchema,
  createProductSchema,
  enquiryQuerySchema,
  loginSchema,
  productsQuerySchema,
  updateContactStatusSchema,
  updateEnquiryStatusSchema,
  updateProductSchema,
  uuidParamSchema,
} from '../validators/schemas.js';

export function buildApiRouter(config: AppConfig, repo: DatabaseRepository | null) {
  const router = Router();
  const limiters = createRateLimiters(config.nodeEnv === 'test');
  const requireAdmin = createAuthMiddleware(config, repo);

  const authService = new AuthService(repo, config);
  const productService = new ProductService(repo);
  const enquiryService = new EnquiryService(repo);
  const contactService = new ContactService(repo);

  const healthController = createHealthController(config, repo);
  const authController = createAuthController(authService, config);
  const productController = createProductController(productService);
  const enquiryController = createEnquiryController(enquiryService);
  const contactController = createContactController(contactService);
  const adminController = createAdminController(repo);

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  // Health
  router.get('/health', healthController);

  // Public Catalogue Read Endpoints
  router.get('/categories', productController.listCategories);
  router.get('/products', validateQuery(productsQuerySchema), productController.listPublicProducts);
  router.get('/products/:id', validateParams(uuidParamSchema), productController.getById);

  // Public Customer Submission Endpoints
  router.post(
    '/enquiries',
    limiters.submissionLimiter,
    validateBody(createEnquirySchema),
    enquiryController.submit,
  );
  router.post(
    '/contact',
    limiters.submissionLimiter,
    validateBody(createContactSchema),
    contactController.submit,
  );

  // Authentication Endpoints
  router.post('/auth/login', limiters.authLimiter, validateBody(loginSchema), authController.login);
  router.post('/auth/logout', authController.logout);
  router.get('/auth/me', requireAdmin, authController.me);

  // Protected Admin Routes
  const adminRouter = Router();
  adminRouter.use(requireAdmin);

  adminRouter.get('/dashboard', adminController.dashboard);
  adminRouter.get('/activity', adminController.activity);

  // Admin Products CRUD & Image Upload
  adminRouter.get('/products', validateQuery(productsQuerySchema), productController.listAdminProducts);
  adminRouter.post('/products', validateBody(createProductSchema), productController.create);
  adminRouter.patch(
    '/products/:id',
    validateParams(uuidParamSchema),
    validateBody(updateProductSchema),
    productController.update,
  );
  adminRouter.delete('/products/:id', validateParams(uuidParamSchema), productController.remove);
  adminRouter.post(
    '/products/upload-image',
    upload.single('image'),
    productController.uploadImage,
  );

  // Admin Enquiries Management
  adminRouter.get('/enquiries', validateQuery(enquiryQuerySchema), enquiryController.list);
  adminRouter.get('/enquiries/:id', validateParams(uuidParamSchema), enquiryController.getById);
  adminRouter.patch(
    '/enquiries/:id/status',
    validateParams(uuidParamSchema),
    validateBody(updateEnquiryStatusSchema),
    enquiryController.updateStatus,
  );

  // Admin Contact Messages Management
  adminRouter.get('/contacts', validateQuery(contactQuerySchema), contactController.list);
  adminRouter.patch(
    '/contacts/:id/status',
    validateParams(uuidParamSchema),
    validateBody(updateContactStatusSchema),
    contactController.updateStatus,
  );

  router.use('/admin', adminRouter);

  return router;
}
