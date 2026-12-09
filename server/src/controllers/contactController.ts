import { NextFunction, Request, Response } from 'express';
import { ContactStatus } from '../db/repository.js';
import { ContactService } from '../services/contactService.js';
import { hashIp } from '../utils/crypto.js';

export function createContactController(contactService: ContactService) {
  return {
    submit: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const created = await contactService.submitContact({
          ...req.body,
          ipHash: hashIp(req.ip),
        });
        res.status(201).json({
          success: true,
          contact: {
            id: created.id,
            referenceCode: created.referenceCode,
            status: created.status,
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
          status?: 'all' | ContactStatus;
          search?: string;
          limit?: number;
          offset?: number;
        };
        const result = await contactService.listContacts({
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

    updateStatus: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const { status, adminNotes } = req.body as {
          status: ContactStatus;
          adminNotes?: string | null;
        };
        const updated = await contactService.updateStatus(req.params.id, status, adminNotes, {
          id: req.admin!.id,
          email: req.admin!.email,
          ipHash: hashIp(req.ip),
        });
        res.status(200).json({ success: true, contact: updated });
      } catch (err) {
        next(err);
      }
    },
  };
}
