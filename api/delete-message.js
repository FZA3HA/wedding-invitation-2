/* Vercel serverless function: delete one guestbook message (moderation).
 *
 * Required environment variables (set in Vercel project settings — NOT in client code):
 *   SUPABASE_URL              e.g. https://YOUR-PROJECT.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY secret server key (scope: read+delete); NEVER expose in browser
 *   ADMIN_PASSWORD            any password only you know; passed in x-admin-password header
 *
 * POST /api/delete-message
 *   headers: { "Content-Type": "application/json", "x-admin-password": "<ADMIN_PASSWORD>" }
 *   body:    { "id": <message id> }
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) { res.status(500).json({ error: 'Server not configured' }); return; }

  const sent = req.headers['x-admin-password'];
  if (!sent || sent !== adminPassword) { res.status(401).json({ error: 'Unauthorized' }); return; }

  const id = (req.body && req.body.id) != null ? req.body.id : null;
  if (id == null || id === '') { res.status(400).json({ error: 'Missing id' }); return; }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !KEY) { res.status(500).json({ error: 'Server not configured' }); return; }

  try {
    const r = await fetch(
      SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/guestbook?id=eq.' + encodeURIComponent(String(id)),
      {
        method: 'DELETE',
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
      }
    );
    if (!r.ok) { res.status(502).json({ error: 'Delete failed' }); return; }
    res.status(200).json({ ok: true });
  } catch (_) {
    res.status(502).json({ error: 'Delete failed' });
  }
}
