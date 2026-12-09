import { NextFunction, Request, Response } from 'express';
import { EnquiryStatus } from '../db/repository.js';
import { EnquiryService } from '../services/enquiryService.js';
import { hashIp } from '../utils/crypto.js';

export function createEnquiryController(enquiryService: EnquiryService) {
  return {
    submit: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const created = await enquiryService.submitEnquiry({
          ...req.body,
          ipHash: hashIp(req.ip),
        });
        res.status(201).json({
          success: true,
          enquiry: {
            id: created.id,
            referenceCode: created.referenceCode,
            status: created.status,
            totalItems: created.totalItems,
            totalQuantity: created.totalQuantity,
            createdAt: created.createdAt,
          },
        });
      } catch (err) {
        next(err);
      }
    },

    list: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { status, search, limit, offset } = req.query as unknown as {
          status?: 'all' | EnquiryStatus;
          search?: string;
          limit?: number;
          offset?: number;
        };
        const result = await enquiryService.listEnquiries({
          status: status ?? 'all',
          search: search ?? '',
          limit: limit ?? 50,
          offset: offset ?? 0,
        });
        res.status(200).json({ success: true, ...result });
      } catch (err) {
        next(err);
      }
    },

    getById: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const enquiry = await enquiryService.getEnquiryById(req.params.id);
        res.status(200).json({ success: true, enquiry });
      } catch (err) {
        next(err);
      }
    },

    updateStatus: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { status, adminNotes } = req.body as {
          status: EnquiryStatus;
          adminNotes?: string | null;
        };
        const updated = await enquiryService.updateStatus(req.params.id, status, adminNotes, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(200).json({ success: true, enquiry: updated });
      } catch (err) {
        next(err);
      }
    },
  };
}
