export declare const LIMITS: Readonly<{ name: number; phone: number; service: number; location: number; message: number }>;

export interface EnquiryFields {
  name: string;
  phone: string;
  service: string;
  location: string;
  message?: string;
}

export type EnquiryField = 'name' | 'phone' | 'service' | 'location' | 'message' | 'consent';

export type EnquiryValidation =
  | { ok: true; value: Required<EnquiryFields> }
  | { ok: false; errors: Partial<Record<EnquiryField, string>> };

export declare function normalisePhone(raw: string): string;
export declare function enquiryText(fields: EnquiryFields, sourcePage: string): string;
export declare function validateEnquiry(input: unknown): EnquiryValidation;
