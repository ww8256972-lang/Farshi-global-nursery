export type AvailabilityStatus =
  | 'Check availability'
  | 'In Stock'
  | 'Seasonal'
  | 'Limited'
  | 'Pre-Order'
  | 'Out of Stock';

export interface PlantProduct {
  id: string;
  slug: string;
  name: string;
  botanicalName: string;
  categories: string[];
  price: number | null;
  priceUnit: string;
  currency: 'INR';
  availability: AvailabilityStatus;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  seasonal: boolean;
  isWholesale?: boolean;
  photoSource?: 'original' | 'reference';
  cultivars?: string[];
  imageUrl: string;
  galleryImages: string[];
  imageAlt: string;
  shortDescription: string;
  description: string;
  careInstructions: string;
  watering: string;
  sunlight: string;
  soil: string;
  sizeInfo: string;
  createdAt: string;
  updatedAt: string;
}

export type MediaKind = 'plant' | 'care' | 'flyer' | 'brand' | 'uncategorized' | 'reference';

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  title: string;
  category: string;
  kind: MediaKind;
  alt: string;
  notes: string;
  linkedProductId?: string;
  source?: 'original' | 'reference';
  credit?: string;
  sourcePage?: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  productId?: string;
  productName?: string;
  createdAt: string;
  status: 'new' | 'reviewed' | 'replied';
}

export interface TestimonialRecord {
  id: string;
  customerName: string;
  location: string;
  quote: string;
  plantPurchased: string;
  createdAt: string;
}

export interface PolicyContent {
  delivery: string;
  returns: string;
  privacy: string;
  terms: string;
}

export interface SiteContent {
  brandName: string;
  taglinePrimary: string;
  taglineSecondary: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  instagramHandle?: string;
  instagramUrl?: string;
  address?: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementText: string;
  aboutHeading: string;
  aboutBody: string;
  specialOffersNote: string;
  careCenterNote: string;
}

export interface PublicStoreData {
  products: PlantProduct[];
  categories: string[];
  media: MediaAsset[];
  testimonials: TestimonialRecord[];
  siteContent: SiteContent;
  policies: PolicyContent;
  storageMode: 'local-server';
}

export interface AdminAuthCredentials {
  salt: string;
  hash: string;
}

export interface ServerStoreData extends PublicStoreData {
  enquiries: EnquiryRecord[];
  adminAuth: AdminAuthCredentials | null;
}

export interface CartItem {
  productId: string;
  quantity: number;
}
