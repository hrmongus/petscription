import { describe, expect, test, vi } from 'vitest';
import type Anthropic from '@anthropic-ai/sdk';
import { clean, matchAllergy, matchText } from './allergy-match';

/* alergia „Iné“ (zadanie 12/2026): AI cez Claude API, bez kľúča textové porovnanie so zložením receptúr */
const fake = (reply: { stop_reason?: string; text?: string } | Error) => {
  const create = vi.fn(async () => {
    if (reply instanceof Error) throw reply;
    return { stop_reason: reply.stop_reason ?? 'end_turn', content: [{ type: 'text', text: reply.text ?? '{}' }] };
  });
  return { client: { beta: { messages: { create } } } as unknown as Anthropic, create };
};

describe('allergy-match', () => {
  test('clean: bez značiek a najviac 60 znakov', () => {
    expect(clean('  <b>losos</b> {x} ')).toBe('b losos /b x');
    expect(clean('a'.repeat(80))).toHaveLength(60);
  });
  test('textové porovnanie: losos nájde receptúry s lososom, neznáme slovo nič', () => {
    const r = matchText('losos');
    expect(r.recognized).toBe(true);
    expect(r.contains.length).toBeGreaterThan(0);
    expect(matchText('xyzqw').recognized).toBe(false);
  });
  test('AI: model, záložný model servera, JSON schéma; neznáme id receptúr zahodí', async () => {
    const { client, create } = fake({ text: JSON.stringify({ recognized: true, ingredient: 'Losos', contains: ['morka-hus-kacica', 'neexistuje'] }) });
    const r = await matchAllergy('lososový olej test1', { client });
    expect(r).toMatchObject({ recognized: true, source: 'ai', contains: ['morka-hus-kacica'] });
    const arg = (create.mock.calls[0] as unknown[])[0] as Record<string, unknown>;
    expect(arg).toMatchObject({ model: 'claude-opus-5-5', fallbacks: 'default', betas: ['server-side-fallback-2026-07-01'] });
    expect(JSON.stringify(arg.messages)).toContain('<surovina_od_zakaznika>');
  });
  test('AI odmietne alebo zlyhá → textové porovnanie', async () => {
    expect((await matchAllergy('losos test2', { client: fake({ stop_reason: 'refusal' }).client })).source).toBe('text');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await matchAllergy('losos test3', { client: fake(new Error('down')).client })).source).toBe('text');
  });
});
