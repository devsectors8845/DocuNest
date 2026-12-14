import { detectDocumentType, extractExpiryDate } from '../data/documentTypes';

export interface OcrResult {
  text: string;
  docTypeId: string;
  expiryDate: Date | null;
  confidence: number;
  source: 'manual';
}

/**
 * MVP text analysis — pure TypeScript, zero native modules.
 *
 * There is NO OCR engine in this MVP on purpose. The previous version
 * depended on @react-native-ml-kit/text-recognition, a native module
 * that does not run in Expo Go: Metro tried to resolve it at bundle
 * time and the app crashed on start. That dependency has been removed
 * completely (package.json + package-lock.json).
 *
 * How text gets into a document in the MVP:
 *  - the user picks a photo/PDF, then confirms the type + expiry date
 *    manually on the Scan screen, or
 *  - the user pastes/types text from the document and analyseText()
 *    below auto-detects the document type + expiry date from keywords.
 *
 * Full on-device OCR (ML Kit) is a Phase 2 feature: it needs a dev
 * build (`npx expo run:android` / EAS dev build) and must be added back
 * as an optional dependency then — never as a hard dependency of the
 * Expo Go build.
 */
export async function runOcr(imageUri: string): Promise<OcrResult> {
  // No native OCR in the MVP — we cannot read text from an image
  // without a native engine, so return an empty result and let the
  // Scan screen ask the user to confirm type + expiry manually.
  void imageUri;
  return { text: '', docTypeId: 'other', expiryDate: null, confidence: 0, source: 'manual' };
}

/** Pure-text path: detect type + expiry from pasted/typed text. */
export function analyseText(text: string): OcrResult {
  const docType = detectDocumentType(text);
  return { text, docTypeId: docType.id, expiryDate: extractExpiryDate(text), confidence: 0.7, source: 'manual' };
}
