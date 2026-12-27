import type { CartItem, PlantProduct } from '../types/nursery.ts';

export const BUSINESS_WHATSAPP_NUMBER = '919456404598';
export const BUSINESS_WHATSAPP_DISPLAY = '94564 04598';

export function formatPrice(price: number | null, unit?: string): string {
  if (price === null || !Number.isFinite(price) || price <= 0) {
    return 'Price on enquiry';
  }
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
  return unit ? `${formatted} ${unit}` : formatted;
}

export function buildSafeWhatsAppUrl(message: string, phoneNumber = BUSINESS_WHATSAPP_NUMBER): string {
  const digits = phoneNumber.replace(/\D/g, '') || BUSINESS_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(
  product: PlantProduct,
  quantity: number,
  phoneNumber = BUSINESS_WHATSAPP_NUMBER
): string {
  const safeQty = Math.max(1, Math.min(999, Math.floor(quantity)));
  const priceLine =
    product.price !== null && product.price > 0
      ? `INR ${product.price.toLocaleString('en-IN')} (${product.priceUnit})`
      : 'To be confirmed on WhatsApp';
  const totalLine =
    product.price !== null && product.price > 0
      ? `INR ${(product.price * safeQty).toLocaleString('en-IN')}`
      : 'To be confirmed on WhatsApp';

  const message = [
    'Hello Farsi Global Nursery! I want to order the following plant:',
    '',
    `Plant Name: ${product.name}`,
    `Price: ${priceLine}`,
    `Quantity: ${safeQty}`,
    `Total: ${totalLine}`,
    '',
    'Please provide availability and delivery details.',
  ].join('\n');

  return buildSafeWhatsAppUrl(message, phoneNumber);
}

export function buildAvailabilityWhatsAppUrl(
  productName: string,
  phoneNumber = BUSINESS_WHATSAPP_NUMBER
): string {
  const message = [
    'Hello Farsi Global Nursery!',
    `I would like to check availability and current price for: ${productName}.`,
    'Please share plant height, pot size, and delivery options.',
  ].join('\n');

  return buildSafeWhatsAppUrl(message, phoneNumber);
}

export function buildCartWhatsAppUrl(
  cartItems: CartItem[],
  products: PlantProduct[],
  customerNote?: string,
  phoneNumber = BUSINESS_WHATSAPP_NUMBER
): string {
  const lines: string[] = [
    'Hello Farsi Global Nursery! I would like to place a plant order enquiry:',
    '',
  ];

  let knownSubtotal = 0;
  let hasUnpricedItems = false;

  cartItems.forEach((item, index) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return;
    const qty = Math.max(1, Math.floor(item.quantity));
    if (product.price !== null && product.price > 0) {
      const lineTotal = product.price * qty;
      knownSubtotal += lineTotal;
      lines.push(
        `${index + 1}. ${product.name} — Qty: ${qty} × INR ${product.price.toLocaleString('en-IN')} = INR ${lineTotal.toLocaleString('en-IN')}`
      );
    } else {
      hasUnpricedItems = true;
      lines.push(`${index + 1}. ${product.name} — Qty: ${qty} (Price on enquiry)`);
    }
  });

  lines.push('');
  if (knownSubtotal > 0 && !hasUnpricedItems) {
    lines.push(`Estimated Total: INR ${knownSubtotal.toLocaleString('en-IN')}`);
  } else if (knownSubtotal > 0 && hasUnpricedItems) {
    lines.push(
      `Known Subtotal: INR ${knownSubtotal.toLocaleString('en-IN')} (+ items requiring price confirmation)`
    );
  } else {
    lines.push('Total: To be confirmed on WhatsApp');
  }

  if (customerNote && customerNote.trim().length > 0) {
    lines.push('');
    lines.push(`Delivery / Customer Note: ${customerNote.trim().slice(0, 400)}`);
  }

  lines.push('');
  lines.push('Please confirm current stock, final pricing, and delivery details.');

  return buildSafeWhatsAppUrl(lines.join('\n'), phoneNumber);
}

export function buildGeneralWhatsAppUrl(
  subject?: string,
  body?: string,
  phoneNumber = BUSINESS_WHATSAPP_NUMBER
): string {
  const parts = ['Hello Farsi Global Nursery!'];
  if (subject && subject.trim()) {
    parts.push(`Enquiry: ${subject.trim()}`);
  }
  if (body && body.trim()) {
    parts.push(body.trim());
  } else {
    parts.push('I would like to know more about your available plants and nursery ordering.');
  }
  return buildSafeWhatsAppUrl(parts.join('\n\n'), phoneNumber);
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/api/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
