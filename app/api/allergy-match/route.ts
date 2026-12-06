import { matchAllergy } from '@/lib/allergy-match';

/*
 * POST /api/allergy-match { text } → { recognized, ingredient, contains[] } (konfigurátor, alergie „Iné“).
 * Dotazník funguje aj bez otvoreného predaja, preto nie je pod prepínačom predaja. Ochrana proti zneužitiu:
 * krátky text, jednoduchý limit na IP (12/min) a cache výsledkov v lib/allergy-match.
 */
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 12;
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (limited(ip)) return Response.json({ error: 'Skús to prosím o chvíľu.' }, { status: 429 });
  const body = (await req.json().catch(() => ({}))) as { text?: unknown };
  const text = typeof body.text === 'string' ? body.text : '';
  if (text.trim().length < 2) return Response.json({ error: 'Napíš surovinu.' }, { status: 400 });
  const r = await matchAllergy(text);
  return Response.json(r, { headers: { 'cache-control': 'no-store' } });
}
