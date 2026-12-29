// A diagnostic for this installation only. A ticket confirms acceptance, not delivery.
export async function submitPushTest(token: string, recipient: string, request = fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await request('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        to: token, title: 'Nyambi Kerja Alpha', body: 'Notifikasi push uji diterima.',
        channelId: 'default', sound: 'default', ttl: 60,
        data: { type: 'dev-announcement', recipient },
      }),
    });
    if (!response.ok) throw Error('Push request failed');
    const { data } = await response.json();
    const ticket = Array.isArray(data) ? data[0] : data;
    if (ticket?.status !== 'ok' || !ticket.id) throw Error('No push ticket');
  } finally {
    clearTimeout(timeout);
  }
}
