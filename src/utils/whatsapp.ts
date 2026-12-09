import { COMPANY_INFO } from '../data/catalogue';

export interface EnquiryLineItem {
  id: string;
  code?: string;
  name: string;
  spec: string;
  quantity: number;
}

export function buildSingleProductWhatsAppMessage(
  name: string,
  spec: string,
  code?: string,
): string {
  const header = `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}),`;
  const itemLine = code
    ? `I would like to enquire about:\n• Code: ${code}\n• Instrument: ${name}\n• Specification: ${spec}`
    : `I would like to enquire about:\n• Instrument / Insert: ${name}\n• Specification: ${spec}`;

  return `${header}\n\n${itemLine}\n\nPlease share pricing, availability, and dispatch details.`;
}

export function buildMultiItemWhatsAppMessage(params: {
  items: EnquiryLineItem[];
  senderName?: string;
  organization?: string;
  city?: string;
  notes?: string;
}): string {
  const lines: string[] = [
    `Hello ${COMPANY_INFO.brandName} (Attn: ${COMPANY_INFO.contactPerson}),`,
    '',
    'Please share a quotation & availability for the following surgical instruments:',
    '',
  ];

  if (params.items.length === 0) {
    lines.push('• General Catalogue Enquiry (Laparoscopic & Surgical Instruments)');
  } else {
    params.items.forEach((item, index) => {
      const codePrefix = item.code ? `[${item.code}] ` : '';
      lines.push(`${index + 1}. ${codePrefix}${item.name} (${item.spec}) — Qty: ${item.quantity}`);
    });
  }

  if (params.senderName || params.organization || params.city) {
    lines.push('');
    lines.push('Buyer Details:');
    if (params.senderName) lines.push(`• Name: ${params.senderName}`);
    if (params.organization) lines.push(`• Hospital / Company: ${params.organization}`);
    if (params.city) lines.push(`• Location: ${params.city}`);
  }

  if (params.notes?.trim()) {
    lines.push('');
    lines.push(`Notes: ${params.notes.trim()}`);
  }

  return lines.join('\n');
}

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
