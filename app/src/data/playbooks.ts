import type { Playbook } from '../types';

/**
 * Renewal Playbooks — STATIC editorial content stored in Firestore in production.
 * No NADRA / no government API is called. Fees are test proposals — verify at the office
 * before publishing. This local copy is the seed data + offline fallback.
 */
export const PLAYBOOKS: Playbook[] = [
  {
    id: 'passport',
    title: 'Passport Renewal',
    titleUr: 'پاسپورٹ تجدید',
    category: 'travel',
    feePKR: 4500,
    feeNote: 'Normal 36-page, 5 years (test proposal — verify at office). Urgent costs more.',
    challan: 'Pay at National Bank / online via Passport office fee challan.',
    requiredDocs: ['Old passport (original + copy)', 'CNIC (original + copy)', '2 passport-size photos', 'Fee challan (paid)'],
    requiredDocsUr: ['پرانا پاسپورٹ', 'قومی شناختی کارڈ', '2 پاسپورٹ سائز تصاویر', 'فیس چالان'],
    office: 'Nearest Passport Office (Directorate General Immigration & Passports)',
    steps: [
      { title: 'Gather documents', titleUr: 'دستاویزات جمع کریں', detail: 'Check the required-docs list. Make copies of CNIC + old passport.' },
      { title: 'Pay the fee', titleUr: 'فیس جمع کروائیں', detail: 'Pay the challan at the bank and keep the receipt safe in DocuNest.' },
      { title: 'Visit the Passport Office', titleUr: 'پاسپورٹ آفس جائیں', detail: 'Biometrics + photo at the counter. Keep your token number.' },
      { title: 'Track & collect', titleUr: 'وصول کریں', detail: 'Collect on the date given, or check delivery status. Update the new expiry in DocuNest.' },
    ],
    processingTime: 'Usually 10–15 working days (normal) — verify at office',
  },
  {
    id: 'cnic',
    title: 'CNIC Renewal / Modification',
    titleUr: 'شناختی کارڈ تجدید',
    category: 'identity',
    feePKR: 750,
    feeNote: 'Normal Smart CNIC (test proposal — verify at NADRA centre).',
    challan: 'Pay at NADRA centre counter.',
    requiredDocs: ['Old CNIC', 'Birth certificate / B-Form (if required)', 'Marriage certificate (if status changed)'],
    requiredDocsUr: ['پرانا شناختی کارڈ', 'برتھ سرٹیفکیٹ', 'نکاح نامہ (اگر ضرورت ہو)'],
    office: 'Nearest NADRA Registration Centre',
    steps: [
      { title: 'Visit NADRA centre', titleUr: 'نادرا سینٹر جائیں', detail: 'Take old CNIC + supporting documents.' },
      { title: 'Biometrics & photo', titleUr: 'بائیومیٹرک اور تصویر', detail: 'Fingerprint + photo at the counter.' },
      { title: 'Pay fee & collect slip', titleUr: 'فیس اور رسید', detail: 'Keep the tracking slip. Update the new expiry in DocuNest when collected.' },
    ],
    processingTime: 'Usually 7–30 days depending on normal / urgent — verify at centre',
  },
  {
    id: 'driving_licence',
    title: 'Driving Licence Renewal',
    titleUr: 'ڈرائیونگ لائسنس تجدید',
    category: 'vehicle',
    feePKR: 1500,
    feeNote: 'Car/Jeep, 5 years (test proposal — varies by province, verify).',
    challan: 'Pay via bank challan / online as per your province (Punjab: e-Pay, Sindh: traffic police).',
    requiredDocs: ['Old licence', 'CNIC (copy)', '2 photos', 'Medical certificate (if required)'],
    requiredDocsUr: ['پرانا لائسنس', 'شناختی کارڈ', '2 تصاویر', 'میڈیکل سرٹیفکیٹ'],
    office: 'District Traffic Police / Licensing Authority office',
    steps: [
      { title: 'Medical (if required)', titleUr: 'میڈیکل', detail: 'Get eyesight/medical certificate if your province asks for it.' },
      { title: 'Pay fee', titleUr: 'فیس جمع کروائیں', detail: 'Pay challan and keep receipt.' },
      { title: 'Visit licensing office', titleUr: 'لائسنس آفس جائیں', detail: 'Submit old licence + documents, photo + biometrics.' },
      { title: 'Collect new licence', titleUr: 'نیا لائسنس وصول کریں', detail: 'Update expiry in DocuNest.' },
    ],
    processingTime: 'Usually same day to 2 weeks — verify at office',
  },
  {
    id: 'vehicle_token',
    title: 'Vehicle Token Tax',
    titleUr: 'گاڑی ٹوکن ٹیکس',
    category: 'vehicle',
    feePKR: 2500,
    feeNote: 'Annual, varies by engine size / province (test proposal).',
    challan: 'Pay via e-Pay Punjab / Sindh Excise online / bank.',
    requiredDocs: ['Vehicle registration book/card', 'CNIC (copy)', 'Previous token receipt'],
    requiredDocsUr: ['رجسٹریشن بک', 'شناختی کارڈ', 'پچھلی رسید'],
    office: 'Excise & Taxation office / online portal',
    steps: [
      { title: 'Check amount', titleUr: 'رقم چیک کریں', detail: 'Check token amount by vehicle CC on the excise portal / in DocuNest playbook.' },
      { title: 'Pay online or at bank', titleUr: 'ادائیگی کریں', detail: 'Pay and save the receipt in DocuNest.' },
      { title: 'Update expiry', titleUr: 'تاریخ اپڈیٹ کریں', detail: 'Set next due date to +1 year in DocuNest.' },
    ],
    processingTime: 'Same day when paid online',
  },
  {
    id: 'vehicle_registration',
    title: 'Vehicle Registration',
    titleUr: 'گاڑی رجسٹریشن',
    category: 'vehicle',
    feePKR: null,
    feeNote: 'Varies by vehicle value / province — verify at Excise office.',
    challan: 'Pay at Excise office / bank as instructed.',
    requiredDocs: ['Sale invoice / import documents', 'CNIC', 'Proof of address'],
    requiredDocsUr: ['خریداری کی رسید', 'شناختی کارڈ', 'پتہ کا ثبوت'],
    office: 'Excise & Taxation office',
    steps: [
      { title: 'Prepare documents', titleUr: 'دستاویزات تیار کریں', detail: 'Invoice, CNIC, address proof.' },
      { title: 'Visit Excise office', titleUr: 'ایکسائز آفس جائیں', detail: 'File application, vehicle inspection if required.' },
      { title: 'Pay fee & collect card', titleUr: 'فیس اور کارڈ', detail: 'Collect registration card/book and save a scan in DocuNest.' },
    ],
    processingTime: 'Usually 2–4 weeks — verify at office',
  },
];

export function getPlaybook(docTypeId: string): Playbook | undefined {
  return PLAYBOOKS.find((p) => p.id === docTypeId);
}
