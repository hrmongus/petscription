import { describe, expect, test } from 'vitest';
import engine from '../public/granula/engine.js';
import { allSkus, computeServer, quote, serverParams, skuItems } from './engine-server';

const BRUNO = {
  dogname: 'Bruno', sex: 'pes', breed: 'krizenec-stredny', kg: 17, years: '4', months: '0', weeks: '',
  activity: 'mesto', neutered: 'ano', body: 'akurat', focus: [], allergies: [],
};

describe('engine (SPEC §1)', () => {
  test('LEAD = 7, SHIP_DAYS = 3', () => {
    expect(engine.PARAMS.reorderLeadDays).toBe(7);
    expect(engine.PARAMS.shipDays).toBe(3);
  });
  test('nextDay = D − LEAD + SHIP_DAYS (od doručenia), najmenej 1', () => {
    const { result } = computeServer(BRUNO);
    for (const b of result.bags) expect(b.nextDay).toBe(Math.max(1, b.days - 7 + 3));
  });
  test('nextDay nikdy pod 1 pri krátkej výdrži', () => {
    const { result } = computeServer({ ...BRUNO, breed: 'krizenec-velky', kg: 60, activity: 'praca', neutered: 'nie' });
    for (const b of result.bags) expect(b.nextDay).toBeGreaterThanOrEqual(1);
  });
});

describe('engine-server ignoruje parametre a ceny z klienta', () => {
  test('neznáme kľúče (params, ceny, dni) sa zahodia', () => {
    const evil = { ...BRUNO, params: { bagPrices: { '4': 1, '9': 1, '18': 1 } }, bagPrices: { '9': 1 }, price: 1, days: 999, reorderLeadDays: 0 };
    const { answers } = computeServer(evil);
    expect(answers).not.toHaveProperty('params');
    expect(answers).not.toHaveProperty('bagPrices');
    expect(answers).not.toHaveProperty('price');
    expect(quote({ answers: evil, plan: 'raz', bagId: '9' })).toEqual(quote({ answers: BRUNO, plan: 'raz', bagId: '9' }));
  });
  test('serverParams je kópia: zmena nezmení predvolené PARAMS', () => {
    const p = serverParams();
    p.bagPrices['9'] = 1;
    expect(engine.PARAMS.bagPrices['9']).toBe(75);
    expect(computeServer(BRUNO).result.params.bagPrices['9']).toBe(75);
  });
  test('neplatné odpovede → chyba', () => {
    expect(() => computeServer({ ...BRUNO, breed: 'neexistuje' })).toThrow();
    expect(() => computeServer({ ...BRUNO, kg: 500 })).toThrow();
    expect(() => computeServer({ ...BRUNO, years: '-1' })).toThrow();
    expect(() => computeServer({ ...BRUNO, focus: ['<script>'] })).toThrow();
    expect(() => quote({ answers: BRUNO, plan: 'zadarmo', bagId: '9' })).toThrow();
    expect(() => quote({ answers: BRUNO, plan: 'raz', bagId: '5' })).toThrow();
  });
});

describe('quote', () => {
  test('predplatné: zľava 10 %, doprava 4,90 €, D z engine', () => {
    const q = quote({ answers: BRUNO, plan: 'mesiac', bagId: '9' });
    const { result } = computeServer(BRUNO);
    const bag = result.bags.find((b) => b.bag.id === '9')!;
    expect(q.unitAmountCents).toBe(6750); // 75 € × 0,9
    expect(q.shippingCents).toBe(490);
    expect(q.totalCents).toBe(7240);
    expect(q.daysPerBag).toBe(bag.days);
    expect(q.daysPerBag).toBe(Math.floor(9000 / q.gramsPerDay));
    expect(q.leadDays).toBe(7);
  });
  test('jednorazovo: bez zľavy', () => {
    expect(quote({ answers: BRUNO, plan: 'raz', bagId: '4' }).unitAmountCents).toBe(3500);
  });
  test('vlastná receptúra platí len k odporúčanej', () => {
    const rec = computeServer(BRUNO).result.recommended!.id;
    const other = engine.PRODUCTS.find((p) => p.id !== rec)!.id;
    expect(quote({ answers: { ...BRUNO, recipe: other, recipeFor: rec }, plan: 'raz', bagId: '9' }).productId).toBe(other);
    expect(quote({ answers: { ...BRUNO, recipe: other, recipeFor: other }, plan: 'raz', bagId: '9' }).productId).toBe(rec);
  });
});

describe('SKU (SPEC P0)', () => {
  test('15 produktov: 10 bežných + 5 sád 18 kg (2 × 9 kg); objednávka vždy jeden produkt', () => {
    const all = allSkus();
    expect(all).toHaveLength(15);
    expect(all.filter((x) => x.type === 'single')).toHaveLength(10);
    expect(all.find((x) => x.sku === 'GRAN-hovadzie-18')).toMatchObject({ type: 'multi', items: [{ id: 'GRAN-hovadzie-9', quantity: 2 }] });
    // sady až po bežných produktoch (zložka musí existovať skôr)
    expect(all.findIndex((x) => x.type === 'multi')).toBe(10);
    expect(new Set(all.map((x) => x.sku)).size).toBe(15);
    expect(skuItems('hovadzie', '18')).toEqual([{ sku: 'GRAN-hovadzie-18', qty: 1 }]);
    expect(skuItems('hovadzie', '4')).toEqual([{ sku: 'GRAN-hovadzie-4', qty: 1 }]);
    expect(() => skuItems('x', '4')).toThrow();
  });
});

describe('zadanie 12/2026', () => {
  test('odporúčané balenie: najbližšie k 30 dňom (pri zhode dlhšie)', () => {
    for (const kg of [3, 8, 17, 35, 60]) {
      const { result } = computeServer({ ...BRUNO, breed: 'krizenec-stredny', kg });
      const best = Math.min(...result.bags.map((b) => Math.abs(b.days - 30)));
      const rec = result.bags.find((b) => b.bag.id === result.recBag)!;
      expect(Math.abs(rec.days - 30)).toBe(best);
    }
  });
  test('schéma: Neviem, Iné s textom a vylúčenými receptúrami, zameranie Zápach', () => {
    const { answers, result } = computeServer({ ...BRUNO, allergies: ['ine'], allergyOther: 'losos', exclude: ['morka-hus-kacica'], focus: ['zapach'] });
    expect(answers.exclude).toEqual(['morka-hus-kacica']);
    expect(result.product!.id).not.toBe('morka-hus-kacica');
    expect(computeServer({ ...BRUNO, allergies: ['neviem'] }).answers.allergies).toEqual(['neviem']);
    // neznáme id receptúry v exclude schéma odmietne
    expect(() => computeServer({ ...BRUNO, exclude: ['nie-je'] })).toThrow();
  });
});

/* Denná potreba energie podľa FEDIAF 2025 (NAVRH-DAVKA.md, SPEC §10). */
describe('energia psa (FEDIAF 2025)', () => {
  const ADULT = { sex: 'pes', breed: null, kg: 20, years: '4', months: '0', weeks: '', activity: 'mesto', neutered: 'ano', body: 'akurat', focus: [], allergies: [] };
  const run = (o: Record<string, unknown>) => engine.compute({ ...ADULT, ...o });
  const perKg075 = (o: Record<string, unknown>) => run(o).energy.kcal / Math.pow(Number(o.kg ?? 20), 0.75);
  const months = (m: number) => ({ years: String(Math.floor(m / 12)), months: String(m % 12) });

  test('dospelý: kcal × kg^0,75 podľa pohybu (FEDIAF tab. VII-7), kastrácia ±5 %', () => {
    expect(perKg075({ activity: 'doma', neutered: '' })).toBeCloseTo(85, 5);
    expect(perKg075({ activity: 'mesto', neutered: '' })).toBeCloseTo(95, 5);
    expect(perKg075({ activity: 'sport', neutered: '' })).toBeCloseTo(110, 5);
    expect(perKg075({ activity: 'praca', neutered: '' })).toBeCloseTo(125, 5);
    expect(perKg075({ neutered: 'ano' })).toBeCloseTo(95 * 0.95, 5);
    expect(perKg075({ neutered: 'nie' })).toBeCloseTo(95 * 1.05, 5);
  });

  test('Hovädzie s ryžou: mierne aktívny kastrovaný pes do +8 % od tabuľky výrobcu (10–40 kg)', () => {
    const beef = engine.PRODUCTS.find((p: { id: string }) => p.id === 'hovadzie')!;
    for (const [kg, maker] of beef.makerTable as [number, number][]) {
      if (kg < 10) continue;
      const g = run({ kg, recipe: 'hovadzie' }).doses.find((d: { product: { id: string } }) => d.product.id === 'hovadzie')!.grams;
      expect(g / maker - 1).toBeGreaterThanOrEqual(-0.05);
      expect(g / maker - 1).toBeLessThanOrEqual(0.08);
    }
  });

  test('super aktívny už nie je 2 × tabuľka výrobcu', () => {
    const g = run({ activity: 'praca' }).doses.find((d: { product: { id: string } }) => d.product.id === 'hovadzie')!.grams;
    expect(g).toBeLessThan(220 * 1.5);
  });

  test('šteňa: (254,1 − 135,0 × p) × kg^0,75, p = hmotnosť / priemer plemena', () => {
    const r = run({ breed: 'labradorsky-retriever', kg: 14, ...months(4), neutered: 'nie' });
    const p = 14 / 30;
    expect(r.derived.stage).toBe('puppy');
    expect(r.energy.kcal).toBeCloseTo((254.1 - 135 * p) * Math.pow(14, 0.75), 5);
  });

  test('žiadny skok pri prechode šteňa → dospelý ani dospelý → senior (mesiac po mesiaci < 3 %)', () => {
    const cases: [string, number, number, number][] = [
      ['labradorsky-retriever', 30, 12, 108], ['jack-russell-terier', 6, 6, 132], ['nemecka-doga', 65, 18, 96], ['krizenec-stredny', 17, 9, 120],
    ];
    for (const [breed, kg, from, to] of cases) {
      let prev = 0;
      for (let m = from; m <= to; m++) {
        const k = run({ breed, kg, ...months(m) }).energy.kcal;
        if (prev) expect(Math.abs(k / prev - 1)).toBeLessThan(0.03);
        prev = k;
      }
    }
  });

  test('senior: o 10 % menej po roku nábehu', () => {
    const adult = run({ breed: 'labradorsky-retriever', kg: 30, years: '5' }).energy.kcal;
    expect(run({ breed: 'labradorsky-retriever', kg: 30, years: '9' }).energy.kcal / adult).toBeCloseTo(0.9, 5);
  });

  test('nadváha: 80 % potreby ideálnej hmotnosti, najmenej 1,0 × RER ideálu; Jeleň & králik ostáva povolený', () => {
    const ideal = 20 / 1.1;
    const r = run({ body: 'navyse' });
    expect(r.energy.kcal).toBeCloseTo(Math.max(0.8 * 95 * 0.95 * Math.pow(ideal, 0.75), 70 * Math.pow(ideal, 0.75)), 5);
    expect(run({ body: 'navyse', activity: 'doma' }).energy.kcal).toBeCloseTo(70 * Math.pow(ideal, 0.75), 5);
    expect(r.recommended!.id).toBe('jelen-kralik');
  });

  test('gravidita: 132 × kg^0,75, v posledných týždňoch + 26 × kg', () => {
    const f = { sex: 'fenka', neutered: 'nie' };
    expect(run({ ...f, pregnant: 'early' }).energy.kcal).toBeCloseTo(132 * Math.pow(20, 0.75), 5);
    expect(run({ ...f, pregnant: 'late' }).energy.kcal).toBeCloseTo(132 * Math.pow(20, 0.75) + 26 * 20, 5);
  });

  test('profil psa: os energie z tej istej energie ako dávka', () => {
    const pr = engine.profilPsa({ ...ADULT, activity: 'praca' }, 8);
    const r = run({ activity: 'praca' });
    expect(pr.nasobok).toBeCloseTo(r.energy.factor, 5);
  });
});
