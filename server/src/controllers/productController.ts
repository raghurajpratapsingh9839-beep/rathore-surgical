import { NextFunction, Request, Response } from 'express';
import { ProductType } from '../db/repository.js';
import { AppError } from '../middleware/errorHandler.js';
import { ProductService } from '../services/productService.js';
import { hashIp } from '../utils/crypto.js';

export function createProductController(productService: ProductService) {
  return {
    listCategories: async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const categories = await productService.listCategories();
        res.status(200).json({ success: true, categories });
      } catch (err) {
        next(err);
      }
    },

    listPublicProducts: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { type, search } = req.query as unknown as {
          type?: 'all' | ProductType;
          search?: string;
        };
        const products = await productService.listProducts({
          type: type ?? 'all',
          includeInactive: false,
          search: search ?? '',
        });
        res.status(200).json({ success: true, products });
      } catch (err) {
        next(err);
      }
    },

    listAdminProducts: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { type, includeInactive, search } = req.query as unknown as {
          type?: 'all' | ProductType;
          includeInactive?: boolean;
          search?: string;
        };
        const products = await productService.listProducts({
          type: type ?? 'all',
          includeInactive: includeInactive ?? true,
          search: search ?? '',
        });
        res.status(200).json({ success: true, products });
      } catch (err) {
        next(err);
      }
    },

    getById: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const product = await productService.getProductById(req.params.id);
        res.status(200).json({ success: true, product });
      } catch (err) {
        next(err);
      }
    },

    create: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const product = await productService.createProduct(req.body, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(201).json({ success: true, product });
      } catch (err) {
        next(err);
      }
    },

    update: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const product = await productService.updateProduct(req.params.id, req.body, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(200).json({ success: true, product });
      } catch (err) {
        next(err);
      }
    },

    remove: async (req: Request, res: Response, next: NextFunction) => {
      try {
        await productService.deleteProduct(req.params.id, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(200).json({ success: true, message: 'Product deleted.' });
      } catch (err) {
        next(err);
      }
    },

    uploadImage: async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (!req.file) {
          throw new AppError(400, 'MISSING_FILE', 'Please select an image file to upload.');
        }
        const imageUrl = await productService.uploadImage(req.file, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(201).json({ success: true, imageUrl });
      } catch (err) {
        next(err);
      }
    },
  };
}
