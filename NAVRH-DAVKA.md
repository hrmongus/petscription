# Návrh: nový výpočet dennej dávky (engine.js)

Stav: **schválené 7. 12. 2026 a zapracované do `engine.js`** (SPEC §10.40). Rozdiely oproti pôvodnému návrhu sú v sekcii 0. Potvrdenie veterinárom zostáva.

## 0. Čo sa zmenilo pri zapracovaní (overené vo FEDIAF Nutritional Guidelines, september 2025, kap. 7.2.4.1)

- **Hodnoty pre dospelých** sedia s FEDIAF tab. VII-7 presne: < 1 h 95; 1–3 h 110 (nízka záťaž) / 125 (vysoká); 3–6 h pracovné psy 150–175; psy so sklonom priberať ≤ 90. FEDIAF tiež píše, že odporúčania môžu potrebu nadhodnotiť o 10–60 % a je lepšie začať nižšie.
- **Šteňatá:** FEDIAF 2025 nepoužíva rovnicu NRC, ale novšiu (tab. VII-8b, Klein a kol. 2019, súkromne chované šteňatá): **(254,1 − 135,0 × p) × kg^0,75**. Zapracovaná je táto (⚠️ čaká na potvrdenie, schválená bola NRC). Labrador 3 / 4 / 6 / 9 / 12 mes.: dnes 1 181 / 1 013 / 1 373 / 1 658 / 1 750 kcal → FEDIAF 1 176 / 1 383 / 1 566 / 1 571 / 1 545 (NRC 1 517 / 1 705 / 1 811 / 1 759 / 1 722). Tabuľka C nižšie ukazuje pôvodný návrh podľa NRC.
- **Senior:** × 0,90 namiesto 0,95 (FEDIAF: psy nad 7 rokov o 10–15 % menej).
- **Gravidita:** podľa FEDIAF 132 × kg^0,75, v posledných týždňoch + 26 × kg.
- **Nadváha:** podľa návrhu, ale Jeleň & králik sa pri nadváhe nevylučuje (rozhodnutie používateľa).
- FAQ na webe upravené (súhlas používateľa).
Dátum: 7. 12. 2026. Prototyp výpočtu: tabuľky nižšie sú vypočítané z aktuálneho `engine.js` (DNES) a z prototypu návrhu (NÁVRH).

## 1. Prečo to meníme (zhrnutie auditu)

Vzorec (RER × násobok, ME podľa NRC 2006) je zapísaný správne. Zlé sú vstupné čísla:

| Problém | Dnes | Následok |
|---|---|---|
| Násobky = horné hodnoty tabuľky WSAVA (kastrovaný 1,6; neaktívny 1,4 pri rozsahu 1,2–1,4) | prišli s prvým importom enginu, bez zdôvodnenia | bežný pes ~+30 % nad výrobcom |
| „Super aktívny“ (2+ h pohybu) = WSAVA „moderate work“ 3,0 × RER | 210 kcal/kg^0,75 | 2 × tabuľka výrobcu; WSAVA tým myslí pracovné psy (pastierske, záprahové), nie dlhé prechádzky |
| „Aktívny“ (1–2 h) = „light work“ 2,0 × RER | 140 kcal/kg^0,75 | +27 % nad FEDIAF |
| Šteňatá: skok 3,0 → 2,0 × RER v 4. mesiaci | podľa veku, nie podľa rastu | 4–6 mes. o 25–45 % menej než NRC 2006 |
| Skoky pri prechode šteňa → dospelý a dospelý → senior | −20 % a −22 % zo dňa na deň | pri obnovení predplatného sa D skokovo zmení |
| Nadváha: 1,0 × RER ideálnej hmotnosti (veterinárny protokol na chudnutie) | −42 % voči udržiavacej dávke | bez dohľadu veterinára; ~60 % predpokladaného príjmu mikroživín |

**Prečo je aj „doma“ o 14–29 % nad výrobcom:** tabuľka výrobcu zodpovedá pri našej ME ~1,2 × RER (84–90 kcal/kg^0,75, pri 5 kg až 1,11 ×). „Doma“ má 1,4 × RER: 1,4 / 1,2 = +17 %. Pri malých psoch je rozdiel väčší, lebo krivka výrobcu má exponent 0,78 a naša 0,75.

**Čo znamená „mierne aktívny“:** dotazník definuje kategórie časom, nie počtom prechádzok: neaktívny < 30 min, mierne aktívny 30–60 min, aktívny 1–2 h, super aktívny 2+ h pohybu denne. 30–60 min sú typicky 2 kratšie prechádzky a podľa FEDIAF je to ešte **nízka aktivita (< 1 h) = 95 kcal/kg^0,75**. Dnes za to dávame 112 (kastrovaný) a 126 (nekastrovaný).

## 2. Princíp návrhu

1. Dospelí: namiesto „RER × násobok WSAVA“ priamo **kcal/kg^0,75 podľa FEDIAF** (stred populácie domácich psov pre danú aktivitu). FEDIAF je európsky štandard, na ktorý sú krmivá formulované (minimálne živiny pri 95 a 110 kcal/kg^0,75), a sedí aj s tabuľkou výrobcu.
2. Kastrácia, senior a postava sú **násobky okolo stredu**, nie samostatné kategórie, ktoré prebíjajú aktivitu.
3. Šteňatá: **rastová rovnica NRC 2006** (rovnakú uvádza FEDIAF) podľa toho, koľko % dospelej hmotnosti pes má, nie podľa veku.
4. Všetky prechody (šteňa → dospelý, dospelý → senior) **plynulé**.

Hodnoty FEDIAF treba pred schválením overiť v aktuálnom vydaní FEDIAF Nutritional Guidelines (uvádzam ich podľa tabuľky energetickej potreby dospelých psov: nízka aktivita < 1 h 95; stredná 1–3 h 110 pri nízkej záťaži, 125 pri vysokej; vysoká 3–6 h, pracovné psy 150–175; mladí dospelí 1–2 roky 130; starší psy 95).

## 3. Nové parametre

```js
// dospelý, udržiavacia potreba: kcal × kg^0,75 (FEDIAF)
maintenance: { doma: 85, mesto: 95, sport: 110, praca: 125 },
neuteredMult: 0.95,          // kastrovaný (spolu ±5 % ≈ dnešný rozdiel 1,6 vs 1,8; text v dotazníku „asi o desatinu“ platí ďalej)
intactMult: 1.05,            // nekastrovaný
seniorMult: 0.95,            // senior; nábeh postupne počas 12 mesiacov od seniorFromYears
seniorRampMonths: 12,
youngAdultMonths: 12,        // po konci šteniatka 12 mesiacov plynulý prechod z rastovej potreby na dospelú (FEDIAF: mladí dospelí 130)
growthBase: 130,             // NRC 2006: ME = 130 × kg^0,75 × 3,2 × (e^(−0,87 p) − 0,1), p = kg / dospelá hmotnosť plemena
obeseMult: 0.80,             // nadváha: 80 % udržiavacej potreby pri ideálnej hmotnosti…
obeseFloorRer: 1.0,          // …ale nikdy menej než 1,0 × RER ideálnej hmotnosti
overweightFraction: 0.10,    // bez zmeny
underweightBonus: 0.10,      // bez zmeny
calibration: 1.00            // bez zmeny
// gravidita: bez zmeny (1,8 / 3,0 × RER), patrí k veterinárovi
```

Ruší sa: `factor.puppyUnder4m`, `puppyOver4m`, `adultNeutered`, `adultIntact`, `inactive`, `lightWork`, `moderateWork`, `weightLoss`.

### Výpočet (nová `energy()`)

```
ak gravidná:         kcal = RER × (1,8 | 3,0)                       (bez zmeny)
inak ak šteňa:       kcal = rast(kg, p),  p = min(1, kg / breed.avg)
inak (dospelý/senior):
  k = maintenance[aktivita] × (kastrovaný 0,95 | nekastrovaný 1,05 | nevyplnené 1,0)
  senior: k × (1 − 0,05 × min(1, mesiace_po_seniorFromYears / 12))
  nadváha:  kcal = max(1,0 × 70 × ideál^0,75,  0,80 × k × ideál^0,75),  ideál = kg / 1,10
  inak:     kcal = k × kg^0,75
  mladý dospelý (prvých 12 mes. po puppyUntilMonths, bez nadváhy):
            kcal = (1 − w) × rast(kg, p) + w × kcal,  w = mesiace_po_konci_šteniatka / 12
postava „chudší“: × 1,10 (bez zmeny)
```

Plemeno je v dotazníku povinné (aj kríženci podľa veľkosti majú `avg`), takže `p` vieme vždy. Bez plemena (iba admin) ostáva `adultKg = kg`, teda p = 1.

## 4. Výsledky: DNES → NÁVRH

### A. Dospelí, Hovädzie s ryžou, 4 roky, porovnanie s tabuľkou výrobcu (g/deň)

| kg | Výrobca | doma, kastr. | **mesto, kastr.** | mesto, nekastr. | šport, kastr. | práca, kastr. |
|---|---|---|---|---|---|---|
| 5 | 70 | 90 → 75 (+7 %) | **100 → 80 (+14 %)** | 115 → 90 (+29 %) | 125 → 95 (+36 %) | 190 → 105 (+50 %) |
| 10 | 130 | 150 → 120 (−8 %) | **170 → 135 (+4 %)** | 190 → 150 (+15 %) | 210 → 160 (+23 %) | 320 → 180 (+38 %) |
| 15 | 185 | 200 → 165 (−11 %) | **230 → 185 (0 %)** | 260 → 205 (+11 %) | 285 → 215 (+16 %) | 430 → 245 (+32 %) |
| 20 | 220 | 250 → 205 (−7 %) | **285 → 230 (+5 %)** | 320 → 255 (+16 %) | 355 → 265 (+20 %) | 535 → 300 (+36 %) |
| 30 | 290 | 340 → 280 (−3 %) | **385 → 310 (+7 %)** | 435 → 345 (+19 %) | 485 → 360 (+24 %) | 725 → 410 (+41 %) |
| 40 | 360 | 420 → 345 (−4 %) | **480 → 385 (+7 %)** | 540 → 425 (+18 %) | 600 → 450 (+25 %) | 900 → 510 (+42 %) |

Najčastejší prípad (mierne aktívny kastrovaný) je v rozmedzí 0 až +7 % od výrobcu (dnes +24 až +43 %). Neaktívny je mierne pod výrobcom, aktívnejšie psy logicky nad ním. Super aktívny už nie je 2 ×, ale +32 až +42 %. Pri 5 kg ostáva rozdiel väčší (exponent výrobcu 0,78); FEDIAF uvádza pre malé plemená a teriérov vyššiu potrebu na kg^0,75, takže to nepovažujem za chybu.

### B. kcal/kg^0,75 (20 kg pes)

| Aktivita | Dnes kastr. / nekastr. | Návrh kastr. / nekastr. | FEDIAF |
|---|---|---|---|
| Neaktívny < 30 min | 98 / 98 | 81 / 89 | < 95 |
| Mierne aktívny 30–60 min | 112 / 126 | 90 / 100 | 95 |
| Aktívny 1–2 h | 140 / 140 | 105 / 115 | 110 |
| Super aktívny 2+ h | 210 / 210 | 119 / 131 | 125 |

### C. Šteňatá (kcal/deň; NRC 2006 = referencia)

| Plemeno | Vek | kg | Dnes | Návrh = NRC |
|---|---|---|---|---|
| Labrador (30 kg) | 3 mes. | 10 | 1 181 | 1 517 |
| | 4 mes. | 14 | 1 013 | 1 705 |
| | 6 mes. | 21 | 1 373 | 1 811 |
| | 9 mes. | 27 | 1 658 | 1 759 |
| | 12 mes. | 29 | 1 750 | 1 722 |
| | 18 mes. (koniec šteniatka) | 30 | 1 436 (skok −20 %) | 1 701, potom plynulo |
| | 30 mes. | 30 | 1 436 | 1 157 (dospelý, mesto, kastr.) |
| Jack Russell (6 kg) | 2 / 4 / 6 / 9 mes. | 2 / 3,8 / 5 / 5,8 | 353 / 381 / 468 / 523 | 454 / 539 / 535 / 515 |
| Kríženec stredný (17 kg) | 3 / 4 / 6 / 9 mes. | 6 / 8 / 12 / 15 | 805 / 666 / 903 / 1 067 | 1 014 / 1 116 / 1 183 / 1 154 |

V gramoch: labrador vo 4. mesiaci 260 → 435 g (Morka, hus & kačica), kríženec vo 4. mesiaci 165 → 280 g. Na konci rastu sa obe metódy stretnú (±5 %). Skok vo 4. mesiaci zmizne.

Pri veľkých a obrích plemenách sa v praxi často kŕmi mierne pod rastovou krivkou (prevencia ochorení kostí a kĺbov). Ak to veterinár odporučí, stačí jeden parameter `growthLargeMult` (napr. 0,90) iba pre `velke` a `obrie`. V návrhu nie je, kým to nepotvrdí veterinár.

### D. Senior (labrador 30 kg, kastr., mesto)

| Vek | 6 r. | 7 r. | 7,5 r. | 8 r.+ |
|---|---|---|---|---|
| Dnes | 1 436 | 1 256 (skok −13 %; nekastrovaný −22 %) | 1 256 | 1 256 |
| Návrh | 1 157 | 1 157 | 1 128 | 1 099 |

Senior už automaticky neprepisuje aktivitu na „neaktívny“. Aktívny senior dostane viac ako neaktívny senior.

### E. Nadváha (20 kg, kastr.)

| Aktivita | „Akurát“ (návrh) | „Kilo navyše“ dnes | „Kilo navyše“ návrh |
|---|---|---|---|
| Neaktívny | 764 kcal | 616 | 616 (−19 %, poistka 1,0 × RER) |
| Mierne aktívny | 854 | 616 | 636 (−26 %) |
| Aktívny | 988 | 616 | 736 (−26 %) |

Dnes je rez −42 % voči vlastnej udržiavacej dávke psa (pri vtedajších nadsadených násobkoch). Návrh: ~−20 až −26 %, stále jasné chudnutie, ale bez veterinárneho protokolu. K tomu dve odporúčania mimo vzorca: pri nadváhe nevyberať **Jeleň & králik** (pravidlo R3), kým výrobca nedodá vitamíny a minerály, a pri výsledku ukázať vetu „pri väčšej nadváhe sa poraď s veterinárom“.

### F. Vplyv na D a tržby

- **Dospelý, 20 kg, mesto, kastr., Morka, hus & kačica, 9 kg vrece:** 270 g → 220 g, D 33 → 40 dní. Tržba na bežného dospelého psa klesne ~18 %. Je to cena za to, že sa dávka zhoduje s obalom a zákazníkom sa doma nehromadí krmivo (menej preskočení a zrušení).
- **Šteňatá 3–9 mes.:** D sa skráti o 10–40 %.
- **Super aktívni:** D sa predĺži skoro na dvojnásobok.

## 5. Čo všetko sa musí zmeniť pri implementácii

1. `public/granula/engine.js`: `PARAMS` (sekcia 3), `factorFor()` a `energy()` (kroky `steps` pre kontrolnú stránku), `profilPsa()` (os „Energia“ dnes berie násobok z `factorFor`; prepočítať na ekvivalent × RER, aby graf a dávka stáli na rovnakých údajoch).
2. `lib/*.test.ts`: testy na tabuľky A, C, D, E (hodnoty vyššie), žiadny skok > 3 % pri zmene veku o 1 mesiac, priechodnosť všetkých kombinácií odpovedí.
3. `admin/vypocet/admin-vypocet.html`: popisy parametrov (sekcia „Násobky RER“), sekcia 6 (porovnanie s výrobcom), poznámka „Dávka vs. výrobca“.
4. `public/granula/README.md`: odsek „Denná dávka“ a bod 1 v „Čo treba doplniť“.
5. **Texty na webe** (statické stránky, menia sa iba so súhlasom): FAQ na `index.html` a `podpora.html` píše „násobí podľa … WSAVA a AAHA“. Návrh textu: „Potrebu energie počítame podľa európskych odporúčaní FEDIAF a rastovej rovnice NRC 2006 pre šteňatá; výdatnosť granúl rovnicou NRC 2006.“
6. **Existujúce predplatné:** `lib/fulfillment.ts` pri každom obnovení volá `quote()` s aktuálnymi odpoveďami, takže nové D sa prejaví pri najbližšej platbe automaticky (jeden `changePlan`). Kým beží iba test mode, nič reálne sa nemení.
7. `SPEC.md` §10: zapísať rozhodnutie. `PROGRESS.md`: zápis.

## 6. Otvorené otázky na rozhodnutie

1. Schvaľuješ hodnoty `maintenance` 85 / 95 / 110 / 125 a kastrácia ±5 %?
2. Šteňatá presne podľa NRC (návrh), alebo veľké a obrie plemená −10 %?
3. Nadváha 80 % udržiavacej dávky s poistkou 1,0 × RER, a zákaz Jeleň & králik pri nadváhe?
4. Smiem upraviť FAQ text o WSAVA/AAHA na `index.html` a `podpora.html`?
5. Pošleme návrh veterinárovi pred nasadením, alebo nasadiť a overiť dodatočne?
6. Vyžiadať od výrobcu deklarovanú ME a dávkovacie tabuľky všetkých 5 receptúr (dnes kalibrujeme podľa jedinej).
