# Podporné články Granula: handover pre novú Claude Code session

> **Prvá správa v novej session:** „Prečítaj si `content/blog/PODPORA-HANDOVER.md` a riaď sa ním. Budeme písať podporné články.“
> Tento dokument je zadanie a pravidlá. Podrobnosti o formáte a štýle sú v súboroch, na ktoré odkazuje.

## 1. Čo robíme

Podporné články sú **krátke návody pre existujúcich alebo budúcich zákazníkov** („Ako zmením adresu doručenia?“, „Čo ak balenie príde poškodené?“). Zobrazujú sa na stránke Podpora (`granula.sk/podpora`) v zozname „Návody“ a každý má vlastnú adresu `granula.sk/podpora/<slug>/`.

Nie sú to blogové články. Blog píše pre AI vyhľadávače a o výžive (pravidlá GEO, zdroje, autor). **Podporný článok iba rýchlo a presne odpovie na otázku zákazníka.** Žiadne štúdie, žiadny autor, žiadne GEO pravidlá.

## 2. Najprv si prečítaj

1. `content/blog/STYL.md`: záväzný štýl písania Granuly (prirodzená slovenčina, krátke vety, tykanie). Platí aj pre podporu.
2. `content/blog/CLAUDE.md`, časť **Hlas značky** (tykanie, „granule na mieru“, názvy receptúr podľa mäsa, schválené tvrdenia, bez emoji). Časti o GEO, zdrojoch, autoroch a ponukách sa podpory **netýkajú**.
3. `content/blog/HANDOVER.md`, časti **Git** a **Rozsah**: rovnaké pravidlá ako pre blog (čo smieš meniť).
4. Šablóna `content/blog/_podpora/_template.md` a vzor `content/blog/_podpora/ako-pozastavit-alebo-zmenit-bezodnu-granulu.md`.

## 3. Ako vzniká článok (technicky)

| Čo | Kde |
| --- | --- |
| Zdroj článku (píšeš ty) | `content/blog/_podpora/<slug>.md` (súbory začínajúce `_` build ignoruje) |
| Generátor | `python3 content/blog/build.py` z koreňa repozitára (rovnaký ako blog) |
| Náhľad (každý článok, aj koncept, noindex) | `public/granula/podpora/nahlad/<slug>/` → `granula.sk/podpora/nahlad/<slug>/` |
| Verejný článok (iba `status: published` bez chýb) | `public/granula/podpora/<slug>/` → `granula.sk/podpora/<slug>/` |
| Zoznam na stránke Podpora | `public/granula/podpora.html` medzi značkami `PODPORA-CLANKY:START/END` (vkladá build; bez publikovaných článkov je skrytý) |
| Redakcia | `granula.sk/admin-blog/`, záložka **Support** (dáta z `public/granula/blog/posts.js`) |
| Sitemap, robots | `public/granula/sitemap.xml`, `public/robots.txt` (build; náhľady sú zakázané) |

- **Celý priečinok `public/granula/podpora/` je vygenerovaný**, build ho zmaže a zapíše znova. Ručne v ňom nič neupravuj.
- Vygenerované súbory **commituj** (podpora/, `posts.js`, `podpora.html`, sitemap, robots), ale needituj.
- `--no-pdf` preskočí PDF náhľady blogu (podpora PDF nemá; pri práci len na podpore build spúšťaj s `--no-pdf`, je rýchlejší).
- `--check` len skontroluje bez zápisu.
- Slug nesmie byť rovnaký ako slug blogového článku (build to nahlási).

### Frontmatter

```
title: "Ako zmením adresu doručenia?"     # otázka zákazníka, max. 70 znakov
slug: ako-zmenim-adresu-dorucenia           # malé písmená bez diakritiky, pomlčky
status: draft                               # draft → published (len na pokyn)
description: "…"                            # 120–160 znakov, priama odpoveď v jednej vete
lead: ""                                    # voliteľná jedna veta pod nadpisom
order: 50                                   # poradie v zozname na Podpore (menšie = vyššie)
published: 2026-12-07
updated: 2026-12-07
changelog:
  - "2026-12-07: Prvá verzia"               # najnovší záznam prvý, začína dátumom updated
```

### Telo

Markdown ako v blogu (`##`, zoznamy, `**tučné**`, `[odkaz](ucet.html)`, obrázky `![alt](img/... "popis")`). Odporúčaná štruktúra:

1. **Priama odpoveď tučne v 1–2 vetách** (prvý odsek).
2. `## Postup`: číslovaný zoznam krokov, každý krok jedna akcia.
3. `## Čo ak to nejde`: najčastejší problém a riešenie, prípadne kontakt.

Krátko: väčšina článkov má 80–250 slov. Pod článkom build sám pridá „Nenašiel si odpoveď? Napíš nám na podpora@granula.sk…“ a odkaz späť na Podporu, nepíš to do textu.

### Kontrola (SUPPORT_RULES v build.py)

Build pri podpore kontroluje iba: titulok a jeho dĺžku, popis, dátumy, changelog, obrázky (alt, zástupné obrázky, existencia súborov), poznámky pod čiarou, schválené tvrdenia, názvy receptúr, tykanie, emoji. **CHYBY blokujú publikovanie** (článok ostane neverejný), upozornenia sa snaž odstrániť.

## 4. Redakcia (granula.sk/admin-blog/)

- Hore sú dve záložky: **Blog** a **Support**. Support ukazuje podporné články s rovnakým tokom ako blog: koncept → náhľad → schválenie → publikované.
- Pri článku je náhľad, stav, kontrola z buildu a história zmien. Tlačidlo „Nový podporný článok“ pripraví zadanie, ktoré kolegyňa skopíruje do Claude Code.
- Spätnú väzbu dostaneš v chate (text, snímky, PDF s poznámkami). Pokyn od kolegyne z redakcie má rovnakú váhu ako od majiteľa projektu, vrátane schválenia na publikovanie.

## 5. Postup pri každom článku

1. `git pull origin main` na začiatku session.
2. Skopíruj `_template.md` → `_podpora/<slug>.md`, `status: draft`, vyplň.
3. **Fakty over v kóde a na webe** (časť 7). Nič si nevymýšľaj; čo nevieš overiť, nepíš a spýtaj sa.
4. `python3 content/blog/build.py --no-pdf`, opravuj do 0 chýb.
5. `git status`: zmenené smú byť iba súbory z povoleného rozsahu (časť 6).
6. Commit a push na `main` (web sa nasadzuje z `main`, pozri `HANDOVER.md` časť Git).
7. Do chatu: názov článku, odkaz na náhľad `https://www.granula.sk/podpora/nahlad/<slug>/`, čo treba potvrdiť.
8. Úprava podľa spätnej väzby: `updated` na dnešok, nový **prvý** záznam v `changelog`, build, commit, push.
9. **Publikovanie iba na výslovný pokyn** („schvaľujem na publikovanie“): `status: published`, build bez chýb, commit, push, pošli verejnú adresu `https://www.granula.sk/podpora/<slug>/`.

## 6. Rozsah zmien

**Smieš meniť:** `content/blog/_podpora/*.md`, obrázky k článkom cez `content/blog/foto.py` (do `public/granula/img/blog/<slug>/`), tento dokument, a vygenerované súbory z buildu. Prostredie redakcie (`admin-blog/`, `build.py`) iba keď niečo nefunguje alebo je mätúce, podľa `HANDOVER.md`.

**Nesmieš meniť:** `podpora.html` ručne (okrem toho, čo vloží build), FAQ na Podpore ani na úvodnej stránke, landing, dotazník (`granule-na-mieru.html`, `kviz.js`, `engine.js`), portál (`ucet.html`), právne stránky, `granula.css`, všetko v `lib/` a `app/`, `SPEC.md`, koreňový `CLAUDE.md`.

Ak článok odhalí, že web alebo portál robí niečo inak, ako by mal, alebo že FAQ si protirečí s článkom: **nič na webe nemeň**, napíš to do chatu ako požiadavku pre majiteľa projektu.

## 7. Kritické: fakty, na ktoré sa pýtajú zákazníci

Podporný článok, ktorý tvrdí nepravdu, je horší ako žiadny. **Každý fakt over v zdroji v tejto tabuľke** (čítať smieš, meniť nie). Hodnoty nižšie platia k 7. 12. 2026, ale vždy ich over, môžu sa zmeniť.

| Téma | Zdroj pravdy | Stav k 7. 12. 2026 |
| --- | --- | --- |
| Doprava, dopravcovia, ceny, doby | `public/granula/doprava-config.js` | Packeta výdajné miesto alebo Z-BOX (iba 4 kg), DPD odberné miesta a boxy (18 kg iba odberné miesta, nie box), SPS kuriér na adresu. Doručenie: výdajné miesta 2–3 pracovné dni, kuriér 1–2. S Bezodnou Granulou výdajné miesto zadarmo, kuriér 1,90 € (18 kg 3,90 €). Jednorazovo výdajné miesto 3,90 € (18 kg 4,90 €), kuriér 4,90 / 5,90 / 9,90 € podľa balenia. |
| Balenia | `engine.js` (`BAGS`) | 4 kg, 9 kg, 18 kg (posiela sa ako 2 × 9 kg). |
| Bezodná Granula (predplatné) | `engine.js` (`PARAMS`), `SPEC.md` §1 | 10 % zľava, bez viazanosti. Interval z dennej dávky a balenia; platba 7 dní pred minutím, balenie príde asi 4 dni predtým, ako sa súčasné minie. |
| Granula Portál (čo zákazník urobí sám) | `public/granula/ucet.html`, `app/api/ucet/**` | Prihlásenie e-mailom z objednávky a kódom (bez hesla). Pri predplatnom: posunúť, preskočiť, pozastaviť a obnoviť, zmeniť váhu psa (prepočet dávky), zmeniť plán (receptúra, balenie), zmeniť doručenie, zrušiť a zrušenie vrátiť. Ďalej: objednávky, karta a faktúry, zmena e-mailu, odstúpenie od zmluvy. |
| Garancia spokojného psa | `public/granula/garancia.html` | Prvé balenie, do 15 dní od doručenia formulár na webe, balenie späť; výber: iná receptúra alebo vrátenie peňazí. Presné podmienky čítaj na stránke. |
| Odstúpenie od zmluvy | `public/granula/odstupenie.html` | 14 dní od prevzatia (pri predplatnom od prvého balenia), formulár na webe alebo v portáli, peniaze do 14 dní. |
| Reklamácia, poškodené balenie | `lib/email-templates.ts`, FAQ v `public/granula/podpora.html` | E-mail po nahlásení sľubuje kontrolu a odpoveď do 3 pracovných dní. Postup over v FAQ na Podpore. |
| Kontakt | `public/granula/podpora.html` | podpora@granula.sk, odpoveď do 24 hodín v pracovné dni. Na webe sa e-mail ukazuje ako text s tlačidlom „Kopírovať“, nie ako `mailto:` odkaz. |
| Ako sa vyberajú granule, alergie, dávka | `public/granula/engine.js`, `SPEC.md` §10.40 | Alergia vylúči receptúry so surovinou (tuky a oleje, napr. bravčový tuk alebo lososový olej, nie sú alergén). Keď nesedí žiadna, odporučíme najbližšiu vhodnú s upozornením. Dávka sa počíta na gramy. |
| Prechod na nové granule | FAQ v `public/granula/index.html`, výsledok v `granule-na-mieru.html` | 2–3 týždne, kroky 10 / 25 / 50 / 75 / 90 / 100 %, každý aspoň 3 dni (citlivé trávenie 5–7), počítať v gramoch, PDF návod ku každej objednávke. |

> **Pozor:** `obchodne-podmienky.html`, `reklamacny-poriadok.html` a `ochrana-sukromia.html` majú zatiaľ **zástupný text (Lorem ipsum)**. Nič z nich necituj a články o reklamácii, VOP či osobných údajoch píš až s textom od Granuly (alebo po doplnení týchto stránok).

### Jazykové a obsahové pravidlá Granuly (záväzné)

- Píšeme **„granule na mieru“**, nikdy „konfigurátor“ ani „recept na mieru“.
- Predplatné voláme **„Bezodná Granula“**, portál **„Granula Portál“**.
- **„Balenie“**, nikdy „vrece“ ani „vrecko“.
- Výdajné miesto zadarmo píšeme ako **„doprava na výdajné miesto zadarmo“** (nie „alebo do boxu“).
- **Nikdy neuvádzaj počet receptúr.** Receptúry pomenúvaj presne podľa mäsa (`public/granula/README.md`).
- Bez strašenia (krv v stolici, zvracanie a pod. nepíšeme, pokiaľ to výslovne nechce Granula). Pri zdravotných problémoch krátko: poraď sa s veterinárom.
- Odkazy vedú na stránky webu (`ucet.html`, `garancia.html`, `podpora.html`, `granule-na-mieru.html`), nie na blog, keď by zákazník odišiel z objednávky.
- Žiadne ceny ani čísla, ktoré si neoveril v zdroji.

## 8. Témy (návrh, poradie potvrdí Granula)

Granula dodá texty alebo zadanie; ty z nich spravíš článok vo formáte. Bez zadania nové články nepíš. Možné témy:

- Ako pozastavím alebo zmením Bezodnú Granulu? (vzor už existuje, `status: draft`)
- Ako sa prihlásim do Granula Portálu?
- Ako zmením adresu alebo výdajné miesto?
- Ako posuniem alebo preskočím dodávku?
- Ako zruším Bezodnú Granulu?
- Ako zmením kartu a kde nájdem faktúry?
- Kedy mi príde ďalšie balenie a kedy sa platí?
- Balenie prišlo poškodené alebo nesprávne. Čo teraz?
- Ako funguje garancia spokojného psa?
- Ako odstúpim od zmluvy?
- Psovi sa zmenila váha. Ako upravím dávku?
- Ako prejsť na nové granule? (krátka verzia s odkazom na PDF návod)

## 9. Na konci každej session

- `git status` čistý, všetko na `main`.
- Do chatu zhrnutie: ktoré články (názvom), stav (koncept / publikované), odkazy na náhľady, otvorené otázky.
