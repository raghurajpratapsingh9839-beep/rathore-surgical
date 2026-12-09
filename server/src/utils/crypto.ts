import crypto from 'node:crypto';

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function hashIp(ip: string | undefined): string {
  return sha256(ip || 'unknown').slice(0, 24);
}

export function generateReferenceCode(prefix: 'ENQ' | 'MSG'): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
}

export function buildEnquiryDedupHash(params: {
  phone: string;
  message?: string | null;
  items: Array<{ productCode?: string | null; productName: string; quantity: number }>;
}): string {
  const normPhone = params.phone.replace(/\D/g, '');
  const normItems = [...params.items]
    .map((i) => `${(i.productCode || '').toUpperCase()}:${i.productName.trim().toLowerCase()}:${i.quantity}`)
    .sort()
    .join('|');
  const normMsg = (params.message || '').trim().toLowerCase();
  return sha256(`${normPhone}::${normItems}::${normMsg}`);
}

export function buildContactDedupHash(params: {
  phone: string;
  subject?: string | null;
  message: string;
}): string {
  const normPhone = params.phone.replace(/\D/g, '');
  const normSubject = (params.subject || '').trim().toLowerCase();
  const normMsg = params.message.trim().toLowerCase();
  return sha256(`${normPhone}::${normSubject}::${normMsg}`);
}
