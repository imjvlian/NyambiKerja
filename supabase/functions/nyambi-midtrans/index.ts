import { paymentState, validCheckout } from './payment.ts';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

type Order = { id: string; account: string; amount: number; state: string; checkout: string | null };
const reply = (status: number, data: object = {}) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const base = Deno.env.get('SUPABASE_URL');
function key(group: string, legacy: string): string {
  const values = JSON.parse(Deno.env.get(group) ?? '{}');
  return values.default || Object.values(values)[0] || Deno.env.get(legacy);
}

async function db<T = Order[]>(path: string, method = 'GET', data?: object): Promise<T> {
  const apikey = key('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY');
  const headers: Record<string,string> = { apikey, 'Content-Type': 'application/json',
    Prefer: method === 'POST' ? 'resolution=ignore-duplicates,return=representation' : 'return=representation' };
  if (!apikey.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + apikey;
  const result = await fetch(base + '/rest/v1/' + path, {
    method, headers, body: JSON.stringify(data), signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw Error('Database unavailable');
  return result.json();
}

async function midtrans(orderId: string, amount?: number) {
  const secret = Deno.env.get('MIDTRANS_SANDBOX_SERVER_KEY')?.trim();
  if (!secret?.startsWith('SB-')) throw Error('Sandbox key required');
  const headers: Record<string,string> = {
    Authorization: 'Basic ' + btoa(secret + ':'), Accept: 'application/json', 'Content-Type': 'application/json',
  };
  if (amount) headers['X-Override-Notification'] = base + '/functions/v1/nyambi-midtrans';
  const result = await fetch(amount ? 'https://app.sandbox.midtrans.com/snap/v1/transactions'
    : 'https://api.sandbox.midtrans.com/v2/' + orderId + '/status', {
    method: amount ? 'POST' : 'GET', headers, redirect: 'error', signal: AbortSignal.timeout(9000),
    body: amount ? JSON.stringify({ transaction_details: { order_id: orderId, gross_amount: amount } }) : undefined,
  });
  const data = await result.json();
  // Snap does not expose a status until the customer selects a payment method.
  if (!amount && String(data.status_code) === '404') return null;
  if (!result.ok || (!amount && !data.transaction_status)) throw Error('Provider unavailable');
  return data;
}

async function sync(order: Order) {
  if (order.state !== 'pending') return order.state;
  const status = await midtrans('NK-' + order.id);
  if (!status) return 'pending';
  const state = paymentState(order, status);
  if (state !== 'pending') {
    await db('sandbox_orders?id=eq.' + order.id + '&state=eq.pending', 'PATCH',
      { state, provider_id: status.transaction_id, checkout: null });
  }
  return state;
}

Deno.serve(async request => {
  if (request.method !== 'POST') return reply(405);
  if (Number(request.headers.get('content-length')) > 65536) return reply(413);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return reply(400);
  try {
    // Notifications are hints only. Never trust client or callback payment fields.
    if (typeof body.order_id === 'string') {
      if (!/^NK-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(body.order_id)) return reply(400);
      const [order] = await db('sandbox_orders?id=eq.' + body.order_id.slice(3));
      if (order) await sync(order);
      return reply(200);
    }
    const authorization = request.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ')) return reply(401);
    const identity = await fetch(base + '/auth/v1/user', {
      headers: { authorization, apikey: key('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY') },
    });
    if (!identity.ok) return reply(401);
    const user = await identity.json();
    if (!user.email_confirmed_at || !user.id) return reply(403);
    const account = encodeURIComponent(user.id);
    const self = await fetch(base + '/rest/v1/profiles?select=role&id=eq.' + account, {
      headers: { authorization, apikey: key('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY') },
    });
    if (!self.ok) return reply(403);
    const [profile] = await self.json();
    if (!['job_seeker','employer'].includes(profile?.role)) return reply(403);
    const own = 'sandbox_orders?account=eq.' + account;
    if (body.action === 'status') {
      if (typeof body.id !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(body.id)) return reply(400);
      const [order] = await db(own + '&id=eq.' + body.id);
      if (!order) return reply(404);
      return reply(200, { state: await sync(order) });
    }
    if (body.action === 'refresh') {
      const orders = await db(own + '&state=eq.pending&checkout=not.is.null&order=created.desc&limit=3');
      const states = await Promise.all(orders.map(sync));
      const payments = orders.filter((_, i) => states[i] === 'pending')
        .map(order => ({ id: order.id, amount: order.amount, url: order.checkout }));
      return reply(200, { payments, pending: payments[0] });
    }
    const { amount, token } = body;
    if (body.action !== 'create' || !Number.isInteger(amount) || amount < 10000 || amount > 10000000 ||
        typeof token !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(token)) return reply(400);
    const [created] = await db('sandbox_orders?on_conflict=account,request_id', 'POST',
      { account: user.id, request_id: token, amount });
    const order = created ?? (await db(own + '&request_id=eq.' + token))[0];
    if (order?.state !== 'pending' || order.amount !== amount) return reply(409);
    if (validCheckout(order.checkout)) return reply(200, { id: order.id, url: order.checkout });
    // Retry an interrupted request using the same provider order ID.
    const snap = await midtrans('NK-' + order.id, amount);
    if (!validCheckout(snap.redirect_url)) throw Error('Unexpected checkout');
    const [saved] = await db('sandbox_orders?id=eq.' + order.id + '&state=eq.pending&checkout=is.null',
      'PATCH', { checkout: snap.redirect_url });
    if (!saved) return reply(409);
    return reply(200, { id: saved.id, url: saved.checkout });
  } catch {
    return reply(502, { message: 'Pembayaran sandbox belum dapat diproses.' });
  }
});
