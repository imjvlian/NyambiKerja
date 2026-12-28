export const imageLimit = 5 * 1024 * 1024;

export function imageType(bytes: Uint8Array) {
  if (bytes.length < 12 || bytes.length > imageLimit) return;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) return 'image/png';
  const text = String.fromCharCode(...bytes.subarray(0, 12));
  if (text.startsWith('RIFF') && text.endsWith('WEBP')) return 'image/webp';
}

export function deliveryFor(purpose: string, role: string) {
  if (role === 'employer' && purpose === 'logo') return 'upload';
  if (role !== 'job_seeker') return;
  if (purpose === 'proof') return 'authenticated';
  if (purpose === 'avatar' || purpose === 'portfolio') return 'upload';
}
