import type { Category } from '../types';

export const CATEGORY_LABELS: Record<Category, { en: string; ur: string; color: string }> = {
  identity: { en: 'Identity', ur: 'شناخت', color: '#8757FF' },
  travel: { en: 'Travel', ur: 'سفر', color: '#398BFF' },
  vehicle: { en: 'Vehicle', ur: 'گاڑی', color: '#39D9E8' },
  education: { en: 'Education', ur: 'تعلیم', color: '#B388FF' },
  finance: { en: 'Finance', ur: 'مالیات', color: '#34D399' },
  health: { en: 'Health', ur: 'صحت', color: '#F472B6' },
  property: { en: 'Property', ur: 'جائیداد', color: '#FBBF24' },
  legal: { en: 'Legal', ur: 'قانونی', color: '#A78BFA' },
  other: { en: 'Other', ur: 'دیگر', color: '#929AB5' },
};

export const CATEGORIES: Category[] = [
  'identity', 'travel', 'vehicle', 'education', 'finance', 'health', 'property', 'legal', 'other',
];

export interface DocumentTypeDef {
  id: string;
  label: string;
  labelUr: string;
  category: Category;
  /** keywords (EN + Roman Urdu + Urdu transliteration) used by the rule engine */
  keywords: string[];
  /** does this type usually have an expiry date? */
  hasExpiry: boolean;
}

/** 20+ Pakistan document types. No government API — detection is local OCR + keywords. */
export const DOCUMENT_TYPES: DocumentTypeDef[] = [
  { id: 'cnic', label: 'CNIC', labelUr: 'قومی شناختی کارڈ', category: 'identity', keywords: ['cnic', 'national identity', 'nadra', 'شناختی کارڈ'], hasExpiry: true },
  { id: 'passport', label: 'Passport', labelUr: 'پاسپورٹ', category: 'travel', keywords: ['passport', 'پاسپورٹ', 'republic of pakistan', 'type p'], hasExpiry: true },
  { id: 'driving_licence', label: 'Driving Licence', labelUr: 'ڈرائیونگ لائسنس', category: 'vehicle', keywords: ['driving licence', 'driver license', 'licence', 'لائسنس'], hasExpiry: true },
  { id: 'vehicle_registration', label: 'Vehicle Registration', labelUr: 'گاڑی رجسٹریشن', category: 'vehicle', keywords: ['registration', 'vehicle', 'excise', 'motor vehicle'], hasExpiry: false },
  { id: 'vehicle_token', label: 'Vehicle Token Tax', labelUr: 'ٹوکن ٹیکس', category: 'vehicle', keywords: ['token', 'token tax', 'motor vehicle tax'], hasExpiry: true },
  { id: 'domicile', label: 'Domicile', labelUr: 'ڈومیسائل', category: 'identity', keywords: ['domicile', 'ڈومیسائل', 'district'], hasExpiry: false },
  { id: 'fbr_ntn', label: 'FBR / NTN', labelUr: 'ایف بی آر', category: 'finance', keywords: ['ntn', 'fbr', 'national tax', 'income tax'], hasExpiry: false },
  { id: 'nikah_nama', label: 'Nikah Nama', labelUr: 'نکاح نامہ', category: 'legal', keywords: ['nikah', 'marriage', 'نکاح'], hasExpiry: false },
  { id: 'birth_certificate', label: 'Birth Certificate', labelUr: 'برتھ سرٹیفکیٹ', category: 'identity', keywords: ['birth certificate', 'date of birth', 'برتھ'], hasExpiry: false },
  { id: 'matric_certificate', label: 'Matric Certificate', labelUr: 'میٹرک سرٹیفکیٹ', category: 'education', keywords: ['matric', 'secondary school', 'board of intermediate'], hasExpiry: false },
  { id: 'degree', label: 'Degree / Transcript', labelUr: 'ڈگری', category: 'education', keywords: ['degree', 'bachelor', 'university', 'transcript', 'hec'], hasExpiry: false },
  { id: 'bank_statement', label: 'Bank Statement', labelUr: 'بینک اسٹیٹمنٹ', category: 'finance', keywords: ['bank statement', 'account statement', 'bank'], hasExpiry: false },
  { id: 'utility_bill', label: 'Utility Bill', labelUr: 'بجلی / گیس بل', category: 'finance', keywords: ['electricity', 'gas bill', 'lesco', 'sui gas', 'utility'], hasExpiry: false },
  { id: 'rental_agreement', label: 'Rental Agreement', labelUr: 'کرایہ نامہ', category: 'property', keywords: ['rental', 'rent agreement', 'lease', 'landlord'], hasExpiry: true },
  { id: 'employment_contract', label: 'Employment Contract', labelUr: 'ملازمت کا معاہدہ', category: 'legal', keywords: ['employment', 'contract of employment', 'appointment letter'], hasExpiry: true },
  { id: 'insurance_policy', label: 'Insurance Policy', labelUr: 'انشورنس پالیسی', category: 'finance', keywords: ['insurance', 'policy', 'premium'], hasExpiry: true },
  { id: 'prescription', label: 'Medical Prescription', labelUr: 'نسخہ', category: 'health', keywords: ['prescription', 'doctor', 'rx', 'medicine'], hasExpiry: false },
  { id: 'vaccination_card', label: 'Vaccination Card', labelUr: 'ویکسینیشن کارڈ', category: 'health', keywords: ['vaccination', 'vaccine', 'immunization'], hasExpiry: false },
  { id: 'receipt', label: 'Receipt / Invoice', labelUr: 'رسید', category: 'finance', keywords: ['receipt', 'invoice', 'cash memo', 'bill'], hasExpiry: false },
  { id: 'pension_book', label: 'Pension Book', labelUr: 'پینشن بک', category: 'finance', keywords: ['pension', 'pensioner'], hasExpiry: false },
  { id: 'trade_licence', label: 'Trade Licence', labelUr: 'ٹریڈ لائسنس', category: 'legal', keywords: ['trade licence', 'business licence'], hasExpiry: true },
  { id: 'other', label: 'Other Document', labelUr: 'دیگر دستاویز', category: 'other', keywords: [], hasExpiry: false },
];

export function detectDocumentType(ocrText: string): DocumentTypeDef {
  const text = ocrText.toLowerCase();
  let best: DocumentTypeDef = DOCUMENT_TYPES[DOCUMENT_TYPES.length - 1];
  let bestScore = 0;
  for (const t of DOCUMENT_TYPES) {
    let score = 0;
    for (const kw of t.keywords) {
      if (kw && text.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > bestScore) { bestScore = score; best = t; }
  }
  return best;
}

/** Find dates like 12/03/2030, 12-03-2030, 12 Mar 2030 in OCR text. Returns the furthest future date (usually expiry). */
export function extractExpiryDate(ocrText: string): Date | null {
  const patterns = [
    /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/g,
    /(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})/gi,
  ];
  const dates: Date[] = [];
  for (const re of patterns) {
    let m: RegExpExecArray | null;
    const r = new RegExp(re.source, re.flags);
    while ((m = r.exec(ocrText)) !== null) {
      let d: Date | null = null;
      if (m[3] && m[3].length === 4 && /^\d+$/.test(m[1])) {
        // DD/MM/YYYY or DD Mon YYYY
        const monthNames = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
        const mi = monthNames.indexOf(String(m[2]).toLowerCase().slice(0, 3));
        if (mi >= 0) d = new Date(Number(m[3]), mi, Number(m[1]));
        else d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      }
      if (d && !isNaN(d.getTime()) && d.getFullYear() >= 2020 && d.getFullYear() <= 2050) dates.push(d);
    }
  }
  if (!dates.length) return null;
  dates.sort((a, b) => b.getTime() - a.getTime());
  return dates[0];
}
