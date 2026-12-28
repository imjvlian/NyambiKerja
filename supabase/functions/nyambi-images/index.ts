import { deliveryFor, imageLimit, imageType } from './image.ts';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

function env(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw Error('Missing configuration');
  return value;
}

function apiKey(keys: string, fallback: string): string {
  const values = JSON.parse(Deno.env.get(keys) ?? '{}');
  return values?.default || Object.values(values)[0] || env(fallback);
}

function reply(status: number, message: string) {
  return Response.json({ message }, { status });
}

async function readImage(request: Request) {
  if (Number(request.headers.get('content-length')) > imageLimit) return;
  const reader = request.body?.getReader();
  if (!reader) return;
  const chunks: ArrayBuffer[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > imageLimit) { await reader.cancel(); return; }
    chunks.push(value.slice().buffer);
  }
  const blob = new Blob(chunks);
  const mime = imageType(new Uint8Array(await blob.slice(0, 12).arrayBuffer()));
  return mime ? blob.slice(0, size, mime) : undefined;
}

export async function handle(request: Request) {
  if (request.method !== 'POST') return reply(405, 'POST required');
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return reply(401, 'Sign in required');
  try {
    const base = env('SUPABASE_URL');
    const identity = await fetch(base + '/auth/v1/user', {
      headers: { authorization, apikey: apiKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY') },
    });
    if (!identity.ok) return reply(401, 'Invalid session');
    const user = await identity.json();
    if (!user.email_confirmed_at || !user.id) return reply(403, 'Verification required');
    const owner = encodeURIComponent(user.id);
    const apikey = apiKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
    const headers: Record<string, string> = { apikey, 'Content-Type': 'application/json' };
    if (!apikey.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + apikey;
    const db = async (path: string, init?: RequestInit) => {
      const result = await fetch(base + '/rest/v1/' + path, { ...init, headers });
      if (!result.ok) throw Error('Storage unavailable');
      return result;
    };
    const [profile] = await (await db('profiles?id=eq.' + owner + '&select=role,details')).json();
    if (!profile) return reply(403, 'Profile required');
    const purpose = request.headers.get('x-purpose') ?? '';
    const cloud = env('CLOUDINARY_CLOUD_NAME');
    if (!/^[a-z0-9_-]+$/i.test(cloud)) throw Error('Invalid configuration');
    const action = request.headers.get('x-action');
    if (purpose === 'proof' && action === 'preview') {
      const id = request.headers.get('x-image-id') ?? '';
      if (!/^[a-f0-9-]{36}$/.test(id)) return reply(400, 'Invalid ID');
      const [claim] = await (await db('task_claims?proof=eq.' + id + '&status=eq.submitted&select=worker,employer')).json();
      if (!claim || ![claim.worker, claim.employer].includes(user.id)) return reply(403, 'Proof unavailable');
      // Keep Cloudinary's signed delivery URL on the server. Return only the image.
      const path = 'nyambi/proof/' + id;
      const input = new TextEncoder().encode(path + env('CLOUDINARY_API_SECRET'));
      const digest = await crypto.subtle.digest('SHA-1', input);
      const signature = btoa(String.fromCharCode(...new Uint8Array(digest))).slice(0, 8).replaceAll('+', '-').replaceAll('/', '_');
      const asset = await fetch('https://res.cloudinary.com/' + cloud + '/image/authenticated/s--' + signature + '--/' + path,
        { redirect: 'error', signal: AbortSignal.timeout(20000) });
      if (!asset.ok) return reply(502, 'Image unavailable');
      const bytes = new Uint8Array(await asset.arrayBuffer());
      const type = imageType(bytes);
      if (!type) return reply(502, 'Invalid image');
      return new Response(bytes, { headers: { 'Content-Type': type, 'Cache-Control': 'private, no-store' } });
    }
    const delivery = deliveryFor(purpose, profile.role);
    if (!delivery) return reply(403, 'Unsupported purpose');
    const upload = (action: string, body: FormData) => fetch('https://api.cloudinary.com/v1_1/' + cloud + '/image/' + action, {
      method: 'POST', body, redirect: 'error', signal: AbortSignal.timeout(25000),
      headers: { Authorization: 'Basic ' + btoa(env('CLOUDINARY_API_KEY') + ':' + env('CLOUDINARY_API_SECRET')) },
    });
    const destroy = async (publicId: string) => {
      const body = new FormData();
      body.set('public_id', publicId);
      body.set('type', delivery);
      body.set('invalidate', 'true');
      const result = await upload('destroy', body);
      if (!result.ok || !['ok', 'not found'].includes((await result.json()).result)) throw Error('Deletion failed');
    };
    if (action === 'discard') {
      if (purpose === 'proof') return reply(409, 'Proof retained');
      const id = request.headers.get('x-image-id') ?? '';
      if (!/^[0-9a-f-]{36}$/.test(id)) return reply(400, 'Invalid ID');
      const path = 'profile_images?owner_id=eq.' + owner + '&id=eq.' + id + '&purpose=eq.' + purpose;
      const [record] = await (await db(path + '&select=public_id,url')).json();
      if (!record) return reply(404, 'Missing image');
      if (record.url && JSON.stringify(profile.details).includes(record.url)) return reply(409, 'Still in use');
      await destroy(record.public_id);
      await db(path, { method: 'DELETE' });
      return Response.json({ removed: true });
    }
    const recent = new Date(Date.now() - 60000).toISOString();
    const images = await (await db('profile_images?owner_id=eq.' + owner + '&created_at=gte.' + recent + '&select=id&limit=10')).json();
    if (images.length >= 10) return reply(429, 'Try later');
    const file = await readImage(request);
    if (!file) return reply(400, 'Expected JPEG, PNG or WebP up to 5 MB');
    const id = crypto.randomUUID();
    const publicId = 'nyambi/' + purpose + '/' + id;
    const body = new FormData();
    body.set('public_id', publicId);
    body.set('file', file, 'photo.' + file.type.split('/')[1]);
    body.set('type', delivery);
    body.set('overwrite', 'false');
    body.set('allowed_formats', 'jpg,jpeg,png,webp');
    const response = await upload('upload', body);
    if (!response.ok) return reply(502, 'Image rejected');
    const asset = await response.json();
    const url = delivery === 'authenticated' ? null : asset.secure_url;
    try {
      if (asset.public_id !== publicId || asset.type !== delivery) throw Error('Unexpected image');
      await db('profile_images', { method: 'POST', body: JSON.stringify({
        id, owner_id: user.id, purpose, public_id: publicId, asset_id: asset.asset_id, version: asset.version, delivery, url,
      }) });
    } catch (error) {
      await destroy(publicId);
      throw error;
    }
    return Response.json({ id, url });
  } catch {
    return reply(502, 'Image service unavailable');
  }
}

Deno.serve(handle);
