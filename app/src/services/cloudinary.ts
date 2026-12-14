// Cloudinary (free plan) image/PDF storage — replaces Firebase Storage,
// which needs the Blaze plan. Upload with an UNSIGNED upload preset, then
// store the returned secure_url in the Firestore document's fileURL.
// Setup: Cloudinary Console → Settings → Upload → add an unsigned preset,
// and put your cloud name + preset name below.
export const cloudinaryConfig = {
  cloudName: 'ff0yub9d',
  uploadPreset: 'ff0yub9d',
};

export const isCloudinaryConfigured =
  cloudinaryConfig.cloudName !== 'YOUR_CLOUD_NAME' &&
  cloudinaryConfig.uploadPreset !== 'YOUR_UNSIGNED_PRESET';

export async function uploadToCloudinary(localUri: string): Promise<string> {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary is not configured — add cloudName + uploadPreset in src/services/cloudinary.ts');
  }
  const form = new FormData();
  // React Native file object; `any` is required because FormData accepts it at runtime.
  form.append('file', { uri: localUri, name: 'upload', type: 'image/jpeg' } as any);
  form.append('upload_preset', cloudinaryConfig.uploadPreset);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/auto/upload`,
    { method: 'POST', body: form },
  );
  if (!res.ok) {
    throw new Error(`Cloudinary upload failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return data.secure_url as string;
}
