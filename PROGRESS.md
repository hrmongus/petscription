# PROGRESS — Projekt 1: predaj, predplatné a doručenie

Zadanie: `PROJEKT-1.md` · Zdroj pravdy: `SPEC.md` (odchýlky v §10) · Branch: `A`

| Krok | Stav |
|---|---|
| 1. Základ (SPEC P0) | ✅ hotové, preview skontrolované |
| 2. FHB klient (P2) | ✅ hotové, na main |
| 3. Doprava v checkoute (P1b) | ✅ hotové, na main / granula.sk |
| 4. Checkout a predplatné (P1) | ✅ otestované naživo na granula.sk (test mode, FHB sandbox) a na test clocku vrátane obnovenia |
| 5. FHB stavy a emaily | ✅ hotové a nasadené na granula.sk (emaily cez Resend, crony bežia) |
| 6. Test celého toku | ✅ overené na granula.sk (test mode, FHB sandbox) vrátane Apple Pay |

Projekt 7 (analytika): `PROGRESS-P7.md`.

**✅ Projekt 1 je uzavretý (23. 11. 2026, potvrdil používateľ).** Ostáva iba zoznam „Pred spustením predaja“ nižšie (prepnutie na live, `/odstupenie` a `/ucet` z P4, zmazanie testovacej route). Prijatie testovacej príjemky FHB v portáli a pripomienka/obnovenie predplatného používateľa (23. 12. / 26. 12.) sa overia priebežne.

## Pred spustením predaja
- [ ] Prepnúť repo na privátne
- [ ] Zapnúť Vercel Deployment Protection (Settings → Deployment Protection → Vercel Authentication; na kontrolu preview bola 21. 11. vypnutá)
- [ ] Premazať testovacie dáta a prepnúť na live kľúče: Supabase (zákazníci, psy, adresy, predplatné, objednávky, eventy z testov na granula.sk), Stripe test objekty, FHB sandbox (aj 10 testovacích produktov `GRAN-*`); Production env → Stripe live + live webhook secret, FHB produkcia `https://api.fhb.sk/v3`. Až potom `CHECKOUT_ENABLED=true`.
- [ ] **Stripe live webhook `charming-finesse`:** zapnúť ho, URL prepnúť na `https://www.granula.sk/api/stripe/webhook` (granula.sk presmeruje 308 na www a Stripe presmerovania nesleduje), API verzia `2026-08-26.dahlia`, rovnaké eventy ako test webhook `playful-spark`. Jeho `whsec_…`, `sk_live_…` a `pk_live_…` dať do Vercelu (Production).
- [ ] **Vymeniť (roll) testovací Stripe secret key** (Developers → API keys → Roll) a nový dať do Vercelu aj do prostredia Claude Code.
- [ ] `NEXT_PUBLIC_SITE_URL=https://www.granula.sk` vo Verceli (✅ hotové 21. 11.) a pri FHB produkcii `npm run fhb:sync -- --apply --production` (notify_url na www).
- [ ] Stripe → Settings → Payment methods: zvážiť vypnutie Bancontact (belgická metóda, ponúka sa pri jednorazovom nákupe) a overiť doménu pre Apple Pay (Stripe.js varuje, že doména nie je overená).
- [ ] **Čiarový kód na etikete:** EAN od GS1 Slovakia, alebo interný Code 128 s SKU, ak ho FHB akceptuje (spýtať sa FHB). Potom doplniť `ean` do FHB produktov (dnes sa nevypĺňa, identifikátor je SKU; sync skript ean zámerne neposiela, treba ho na to upraviť alebo zadať v ZOE).
- [ ] Pri premazaní testovacích dát **neresetovať sekvenciu `orders.number`** (FHB id `GR-000123` musí ostať unikátne), iba zmazať riadky.
- [ ] **Vercel env pre krok 5:** `CRON_SECRET` (`openssl rand -hex 32`; bez neho crony vrátia 503), `ADMIN_EMAIL` (interné upozornenia), `RESEND_API_KEY` + `EMAIL_FROM` (napr. `Granula <objednavky@granula.sk>`) + `EMAIL_REPLY_TO` (`podpora@granula.sk`) po overení domény granula.sk v Resend. Do vtedy sa emaily iba zapisujú do `email_log` ako `skipped` (po nastavení kľúča sa staré neposielajú).
- [x] ~~**Stránka `/odstupenie`**~~ ✅ 23. 11. (P4, PROGRESS-P3.md) musí existovať pred spustením: potvrdzovací email už odkazuje na `/odstupenie?objednavka=<číslo>`.
- [ ] **Vercel Pro + hodinová kontrola stavov FHB:** po prechode na Pro (Settings → Billing) zmeniť vo `vercel.json` jediný riadok
  `{ "path": "/api/cron/fhb-orders", "schedule": "17 18 * * *" }` → `{ "path": "/api/cron/fhb-orders", "schedule": "17 * * * *" }`
  (každú hodinu v 17. minúte, UTC), commit a nasadiť. Kód netreba meniť: úloha je idempotentná (stav iba dopredu, emaily cez `email_log`). Overenie: v `fhb_events` pribúda každú hodinu záznam `cron.fhb-orders`. Ostatné crony (`fhb-rma`, `fhb-stock`) stačia denne. Na Hobby by nasadenie s hodinovým cronom zlyhalo, preto to nemeniť skôr.
- [ ] **Zmazať testovaciu route `app/api/test/email-preview`** (náhľady emailov, SPEC §10.14).
- [x] ~~**Stránka `/ucet` (P4)**~~ ✅ 23. 11. (PROGRESS-P3.md): emaily na ňu odkazujú („Otvoriť môj účet“, „Upraviť predplatné“, „Prejsť na predplatné“, „zmeň kartu v účte“). Do vtedy vedú na 404.
- [x] ~~Email „pripomienka pred platbou“~~ ✅ 23. 11. (cron `reminders`, SPEC §10.16). Zvyšné emaily (potvrdenie odstúpenia, zrušenia/pauzy) prídu s P4.
- [x] ~~Testovacie predplatné s vymyslenými adresami~~ ✅ 23. 11. zrušené v Stripe (`sub_1UeHWx1U0mpiDjfiMvP0cCBy`, `sub_1UeGw51U0mpiDjfi5tuDsQ46`, `sub_1UeHhE1U0mpiDjfig8W2mdsa`); ponechané predplatné používateľa `sub_1UeopL1U0mpiDjfiLAMcK46W` (test pripomienky 23. 12. a obnovenia 26. 12.). Odteraz `e2e-checkout` predplatné na konci testu sám zruší (ponechať iba s `--keep-subscription`), test clock skripty ho rušia zmazaním clocku, predvolená adresa je `delivered+…@resend.dev`.
- [ ] Opýtať sa FHB na formát notifikácií objednávok (route prijme čokoľvek a loguje do `fhb_events`; po prvej skutočnej notifikácii pozrieť payload).
- [ ] **Klaviyo:** v oboch formulároch („Email Popup“ YcSYzw aj „Rezervacia“ RuSXNc v sekcii úvodnej stránky) je text „Granulu spúšťame 20. novembra“ → opraviť v Klaviyo; pop-up YcSYzw v Klaviyo vypnúť (na webe je už skrytý kódom).
- [ ] **Stripe live:** zaregistrovať doménu `www.granula.sk` aj v live režime (Settings → Payment method domains), inak sa Apple Pay nezobrazí.
- [ ] Stripe účet vedený na Spark Link, s. r. o.
- [ ] Zmazať staré branche (Carbone Company)
- [ ] Záverečná bezpečnostná kontrola: kľúče v histórii gitu, webhooky (podpis, idempotencia), RLS

---

## Krok 1: Základ (21. 11. 2026)

### Hotové
- **Podklady:** `SPEC.md`, `PROJEKT-1.md`, `reference/fanpagekit/` (19 súborov). Pred commitom som v nich hľadal kľúče (`sk_/pk_/whsec_/re_`, JWT, privátne kľúče, heslá, Stripe ID, Supabase URL): nič, kód číta iba `process.env`.
- **Next.js 16.4 (App Router, TypeScript)** v koreni repa. `granula/` → `public/granula/` cez `git mv`. Okrem zámerných úprav nižšie je obsah nezmenený, história ostáva zachovaná.
- **`vercel.json`** = iba `{ "framework": "nextjs" }`. Pravidlá sú v `lib/site-routes.ts`:
  - presmerovania: cleanUrls + 4 pôvodné,
  - rewrites vo fáze `fallback`, aby `/api/*` a `app/` mali vždy prednosť,
  - hlavičky,
  - `/blog` → `/blog/`, `/admin-blog` → `/admin-blog/` a 404 pre `/stranka/` rieši `proxy.ts`, lebo Next pri pravidlách ignoruje koncovú lomku,
  - nastavenia `skipTrailingSlashRedirect`, `skipProxyUrlNormalize` a `experimental.caseSensitiveRoutes`.
- **Blog:** zdroje sú v `content/blog/` (`_src`, `_autori`, `build.py`, `foto.py`, všetky `*.md`). Build zapisuje do `public/granula/blog/`, `public/granula/sitemap.xml` a `public/robots.txt`. Cesty sú opravené v `build.py`, `foto.py`, pokynoch a v komentároch `_src`.
  - **Overenie:** pôvodný build (pôvodný commit, worktree) a nový build dávajú bajtovo zhodné HTML. Rozdiel je len v textoch ciest v `posts.js` a v komentári v `robots.txt`.
  - Prebuild odstránil prázdny riadok v menu náhľadov. Šlo o starý nesúlad: posledný commit zmenil menu bez prebuildovania. PDF náhľady (10) sú pregenerované.
- **Engine:**
  - UMD export (`module.exports` popri `window.GranulaEngine`), logika výpočtu je nezmenená.
  - `reorderLeadDays` 3 → 7, nový `shipDays: 3`, `nextDay = max(1, D − 7 + 3)` (SPEC §10.5).
  - Text v súhrne objednávky (`kviz.js`): „Ďalšie vrece pošleme tak, aby prišlo asi 4 dni predtým, ako sa minie.“
  - Popis nových parametrov v `admin-vypocet.html`.
- **`lib/engine-server.ts`:**
  - zod whitelist odpovedí (neznáme kľúče ako `params` a ceny sa zahodia),
  - `compute` vždy s čerstvou kópiou predvolených `PARAMS`,
  - `quote()` vráti produkt, gramy, D, cenu v centoch, dopravu, nextDay a snapshot,
  - `skuItems()` (18 kg = 2 × 9 kg) a `allSkus()` (10 SKU).
  - Overené, že sa dá zabaliť do API route v Next (dočasná route, potom zmazaná).
- **Supabase:** migrácia `supabase/migrations/20261121120000_p0_schema.sql` (9 tabuliek podľa SPEC P0, RLS všade, bez policies, granty pre anon/authenticated odobraté).
  - Overené na lokálnom Postgrese 16: migrácia prejde, check constraints a unikáty fungujú, anon/authenticated dostanú `permission denied`.
  - Typy `lib/database.types.ts` sú vygenerované z tejto schémy. Klient `lib/db.ts` (service role).
- **`.env.example`** podľa SPEC §8.
- **Vitest:** 14 testov (`lib/engine-server.test.ts`, `lib/site-routes.test.ts`).
- **Admin stránky:** `admin-vypocet.html` a `admin-blog/` už mali `noindex`, nie sú v sitemap a `robots.txt` ich zakazuje. Pridal som hlavičku `X-Robots-Tag: noindex, nofollow` (aj pre `/blog/nahlad/*`).
- **Dokumentácia:** `CLAUDE.md` (odkazy na SPEC a PROGRESS, pravidlá §0, nová štruktúra), `README.md`.

### Kontrola
- `npm run build` ✅ · `npm run typecheck` ✅ · `npm test` ✅ (14/14)
- **Matica URL** `npm run check:urls`: 211 URL, produkcia (www.granula.sk) proti lokálnemu `next start`. Kontroluje sa každý súbor webu, čisté adresy, priečinky s lomkou aj bez nej a okrajové prípady (`/podpora.html`, `/index`, `/blog/index.html`, `/granula/…`, `/suroviny`, `/SUROVINY`, `/podpora/`, query string).
  - Status a presmerovanie sa líšia iba pri 4 zámerne skrytých interných súboroch: `/blog/CLAUDE.md`, `/blog/HANDOVER.md`, `/blog/build.py`, `/blog/_src/_template.md` (200 → 404).
  - Obsah sa líši iba pri zámerne zmenených súboroch: `engine.js`, `kviz.js`, `admin-vypocet.html`, `blog/posts.js`, `robots.txt`, prebuildované blogové HTML a PDF.
- **Vizuálne** (Playwright, full-page, desktop 1280 aj mobil 390, pixelové porovnanie s produkciou):
  - 0 rozdielnych pixelov: `/` (úvodná), `/podpora`, `/granule-na-mieru`, `/blog/`, náhľad článku, stránka autora, `/obchodne-podmienky`, `/garancia`, na desktope aj mobile (lenivo načítané obrázky sa pred snímkou vynútia, inak sa načasovanie líši aj medzi dvoma lokálnymi snímkami).
  - `admin-vypocet` a `admin-blog` sa líšia zámerne (nový parameter, čas buildu v `posts.js`).
- **Vercel preview:** vznikne po pushnutí branchu A. Treba overiť, či Vercel zoberie `framework` z `vercel.json` (pozri otázky).

### Otvorené otázky
1. ~~**Supabase**~~ ✅ vyriešené 21. 11.: projekt `granula` (ref `pqvnxxoblguckyetkwjd`, eu-central-1). Migrácie `p0_schema` a `p0_fk_indexes` sú aplikované, súbory v `supabase/migrations/` majú rovnaké verzie ako v databáze. Typy sú pregenerované zo Supabase. RLS overené cez REST API: anon číta aj zapisuje 401, service role 200. Security advisor hlási len zámerný stav (RLS bez policies, INFO).
2. **Odchýlky v SPEC §10** (1–8) na potvrdenie. Najdôležitejšie sú `addresses.delivery_method/point_id` (SPS ParcelShop), interpretácia `nextDay` a nový text v súhrne objednávky.
3. **`public/granula/README.md`** je verejný na `/README.md` (interná dokumentácia). Presunúť ho do `content/` alebo `docs/`?
4. **Vercel preview:** framework je nastavený iba cez `vercel.json`. Ak preview zlyhá (napr. projekt má v dashboarde prepísaný Output Directory alebo Build Command), pošli mi build log. Riešenie bez zásahu do dashboardu a produkcie je doplniť do `vercel.json` `"buildCommand": "next build"` a `"outputDirectory": ".next"`.
5. **SKU:** id receptúr z engine sú dlhé (`GRAN-hovadzie-morka-jahna-9`, 27 znakov). Limit dĺžky FHB `product.id` overím v kroku 2 z OpenAPI.
6. **DPH** (krok 4) ostáva otvorená podľa zadania.

### Doplnok ku kroku 1: testovanie na produkcii
- Testuje sa na main / granula.sk. Production env bude mať zatiaľ test kľúče (Stripe test, FHB api-stage). Kód test/live určuje iba z kľúča (`lib/env-mode.ts`: `stripeMode`, `fhbMode`), nikdy z `NODE_ENV` / `VERCEL_ENV`.
- **Prepínač** (`lib/checkout-gate.ts`, `GET /api/checkout/status`):
  - `CHECKOUT_ENABLED=true` otvorí doručenie a platbu všetkým,
  - inak sa otvorí iba s `?test=<CHECKOUT_TEST_TOKEN>` (min. 16 znakov, porovnanie v konštantnom čase).
- **`kviz.js`:** token z URL hneď odstráni (nedostane sa do analytiky ani zdieľaných odkazov), drží ho v `sessionStorage` záložky a posiela v hlavičke `X-Checkout-Test`. Bez otvoreného predaja je dotazník ako dnes („Objednávky od 1. 12.“, oznam o predregistrácii).
- **Overené v prehliadači:** bez tokenu a so zlým tokenom „Objednávky od 1. 12.“, so správnym „Zaplatiť 72,40 €“ a token zmizne z URL. 21 testov ✅.
- **Vercel env (Production aj Preview):** nastav `CHECKOUT_TEST_TOKEN` (napr. `openssl rand -hex 24`) a `CHECKOUT_ENABLED=false`.
- **Otázka:** platí výklad, že `CHECKOUT_ENABLED=true` = spustenie predaja pre všetkých a token = testovanie pred spustením? (SPEC §10.9)

### Kontrola env (21. 11.)
- **Overené z env tohto prostredia, hodnoty sa nevypisovali:**
  - `NEXT_PUBLIC_SUPABASE_URL` ukazuje na projekt `granula`,
  - service role aj anon kľúč fungujú (`/rest/v1/` 200, `/auth/v1/settings` 200),
  - `FHB_API_URL` = `api-stage.fhb.sk`, `POST /login` s `FHB_APP_ID`/`FHB_SECRET` vráti 200 a token.
- **`SUPABASE_URL`** (bez `NEXT_PUBLIC_`) ukazuje na iný projekt (`analyzer`, neaktívny). Kód ju nepoužíva, odporúčam ju zmazať, aby sa nepomýlila.
- **Chýbajú:** `CHECKOUT_TEST_TOKEN`, `CHECKOUT_ENABLED`, Stripe test kľúče (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`), `NEXT_PUBLIC_SITE_URL`, `FHB_NOTIFY_TOKEN`, `PACKETA_API_KEY`, Resend, `CRON_SECRET`.

### Kontrola Vercel preview (21. 11.)
- **Preview:** `granula-git-a-hrmo-9099s-projects.vercel.app` (commit `bcc035f`), build OK.
- **Matica URL** (produkcia proti preview, 211 URL):
  - status a presmerovanie sa líšia iba pri 4 zámerne skrytých interných súboroch a pri `/SUROVINY`: Vercel nedrží rozlíšenie veľkosti písmen v presmerovaniach, takže `/SUROVINY` vedie na `/#suroviny` namiesto 404. Neškodné, nechávam tak.
  - `X-Robots-Tag: noindex` je na celom preview, pridáva ho Vercel automaticky (na granula.sk nebude).
- **Vizuálne:** 0 rozdielnych pixelov na všetkých verejných stránkach (desktop aj mobil). Líšia sa iba zámerne zmenené `admin-vypocet` a `admin-blog`.
- **Predaj:** `/api/checkout/status` vráti `closed`. V dotazníku je bez tokenu „Objednávky od 1. 12.“ ako dnes.
- Vercel Authentication pre preview bolo na kontrolu vypnuté → **znova zapnúť**.

---

## Krok 2: FHB klient (21. 11. 2026)

### Hotové
- **OpenAPI:** `reference/fhb-openapi.json` (z `https://api.fhb.sk/v3/openapi`), typy `lib/fhb/openapi.d.ts` (`npm run fhb:types`).
- **`lib/fhb/client.ts`** (`FhbClient`):
  - login s cache tokenu do expirácie (rezerva 120 s), pri 401 jeden nový login,
  - produkty (create, update bez EAN, get, list),
  - objednávky (create, update, get podľa id aj trackingu, delete, history),
  - `parcel-service`, `delivery-point`, `rma/list`, `stock/all`, `stock`,
  - chyby ako `FhbError { status, message, violations, endpoint }` s príznakmi `isValidation` a `isRetryable`; `toJSON()` sa ukladá do `orders.fhb_error`.
- **`lib/fhb/build-order.ts`** (`buildFhbOrder`, podľa SPEC P2):
  - `id` = `orders.id`, `variable_symbol` = `orders.number`, `value`, `cod: 0`,
  - parcel_service podľa spôsobu doručenia, `delivery_point`, notifikačné URL s tokenom,
  - normalizácia telefónu na +421…,
  - lokálne kontroly (VS ≤ 10 číslic, email ≤ 50, výdajné miesto, adresa, dĺžka URL ≤ 255).
- **`lib/fhb/send.ts`** (`sendOrderToFhb`): posiela iba objednávku v stave `paid`/`fhb_error`. Ak je objednávka už vo FHB, overí sa cez `GET /order` a neduplikuje sa.
  - 400 → `fhb_error` so štruktúrou `violations`,
  - sieť/5xx → stav sa nemení, chyba sa vyhodí (zopakuje sa),
  - úložisko nad Supabase.
- **Skripty:**
  - `npm run fhb:sync` (10 SKU; bez `--apply` iba náhľad; zápis do produkcie iba s `--production`),
  - `npm run fhb:smoke` (čítanie; `--write` = testovacia objednávka POST → GET → DELETE, iba sandbox).
- **Testy:** 17 nových testov na mock FHB serveri (spolu 38 ✅). `typecheck` ✅, `build` ✅.

### Overené v sandboxe (api-stage, 21. 11.)
- Login ✅. 10 produktov `GRAN-*` je vytvorených v sandboxe (`fhb:sync --apply`).
- Testovacia objednávka cez SPS výdajné miesto: vytvorená (`pending`, `sps_pudo`, `PS-BJRT0558`) → prečítaná → zmazaná ✅.
- `delivery_point` musí byť `external_code`, nie číselné `id`.
- `validate: true` zlyhá pri každej adrese → pri výdajnom mieste sa nepoužíva, pri kuriérovi sa dá vypnúť (`FHB_VALIDATE_ADDRESS=false`). Pozri SPEC §10.10.
- `notify_url` na produktoch zatiaľ nie je (chýba `FHB_NOTIFY_TOKEN`); po nastavení stačí `npm run fhb:sync -- --apply`.

### Otázky pre FHB (poslať im)
1. **Formát notifikácií objednávok** (`confirmed`, `sent`, `delivered`, `returned`): metóda, telo, podpis? Docs opisujú iba skladovú notifikáciu (POST JSON `id, type, qty, stockQuantity, reason`). Dovtedy notifikácii neveríme, iba ju zalogujeme a stav overíme cez `GET /order`.
2. **Dopravcovia v sandboxe:** `GET /parcel-service` vracia prázdny zoznam. Prosíme povoliť SPS (výdajné miesta aj kuriér) a Packetu a poslať presné kódy. `sps_pudo` funguje, kódy SPS kuriéra a Packety nepoznáme.
3. **Packeta:** aký kód služby a aký formát `delivery_point`? Je to priamo ID výdajného miesta z Packeta widgetu, alebo kód z `GET /delivery-point/<packeta>`? Treba `delivery_point_parameters`?
4. **Kontrola adresy:** v sandboxe `validate: true` odmietne každú adresu („Failed to validate address“), aj bežnú domácu. Je to obmedzenie sandboxu? Ako sa správa produkcia?
5. **Adresa pri výdajnom mieste:** `recipient.address` je povinná aj pri výdajnom mieste. Stačí adresa výdajného miesta, alebo chcete adresu zákazníka?
6. **Sandbox URL:** v emaile uvádzate `api-stage`, v dokumentácii `api-dev` (presmeruje 302). Platí `api-stage`?
7. **Dĺžka `product.id`:** naše SKU má až 27 znakov (`GRAN-hovadzie-morka-jahna-9`). Je to v poriadku? (Sandbox ho prijal.)

### Doplnok ku kroku 2: produkty a sklad (21. 11., zadanie používateľa)
- **18 kg = sada** (`type: multi`, 2 × `GRAN-<receptúra>-9`), spolu 15 produktov. Objednávka nesie vždy jeden produkt (`skuItems`).
- **Sync skript:** sady zakladá až po bežných produktoch, EAN neposiela, `notify_url` = `/api/fhb/stock-notify?t=…`, porovnáva názov, typ a zložky.
- **FHB klient:**
  - príjemky `createStockReceipt` / `updateStockReceipt` / `getStockReceipt` / `deleteStockReceipt`,
  - `archiveProduct`,
  - poznámka, že nízky sklad sa počíta z `free_quantity`.
- **Testy:** 42 ✅. SPEC: SKU (P0), produkty, príjemky a sklad (P2).
- **ID schválené používateľom (21. 11.).** V sandboxe je všetkých 15 produktov (`fhb:sync` ukáže 15 × „bez zmeny“). 10 bežných bolo založených už v kroku 2, 5 sád po schválení.
- **ID** `GRAN-<receptúra>-<kg>`:

| Receptúra | 4 kg | 9 kg | 18 kg (sada 2 × 9 kg) |
|---|---|---|---|
| Hovädzie, morka & jahňa s ryžou | `GRAN-hovadzie-morka-jahna-4` | `GRAN-hovadzie-morka-jahna-9` | `GRAN-hovadzie-morka-jahna-18` |
| Morka, hus & kačica s tekvicou | `GRAN-morka-hus-kacica-4` | `GRAN-morka-hus-kacica-9` | `GRAN-morka-hus-kacica-18` |
| Hovädzie s ryžou | `GRAN-hovadzie-4` | `GRAN-hovadzie-9` | `GRAN-hovadzie-18` |
| Jahňa s batátmi & čučoriedkami | `GRAN-jahna-4` | `GRAN-jahna-9` | `GRAN-jahna-18` |
| Jeleň & králik s batátmi | `GRAN-jelen-kralik-4` | `GRAN-jelen-kralik-9` | `GRAN-jelen-kralik-18` |

### Nasadenie kroku 1 na main / granula.sk (21. 11.)
- **Nasadenie:** `main` fast-forward na `129465c` (krok 1 + prepínač predaja + Supabase), Vercel nasadil za ~30 s.
- **Overenie proti záznamu granula.sk spred nasadenia** (`npm run check:urls -- --against`):
  - 211 URL; status/presmerovanie sa líši iba pri 4 skrytých interných súboroch a `/SUROVINY` (SPEC §10.6),
  - `noindex` pribudol iba na náhľadoch blogu a admin stránkach.
- **Vizuálne:** 11 stránok × desktop/mobil, 0 rozdielnych pixelov oproti stavu pred nasadením.
- **Predaj:** `/api/checkout/status` → `closed`; dotazník bez tokenu aj so zlým tokenom → „Objednávky od 1. 12.“.

---

## Krok 3: Doprava v checkoute (21. 11. 2026, prepracované podľa zadania)

### Hotové
- **3 spôsoby podľa balenia:** Packeta (výdajné miesto / Z-BOX), DPD (odberné miesta a boxy), SPS kuriér na adresu.
  - Pravidlá, predvoľby, ceny a kódy FHB sú v jednom súbore `public/granula/doprava-config.js`.
  - Pri 18 kg sa Packeta neponúka (limit 15 kg).
  - Predvolené: 4 kg Packeta, 9 kg a 18 kg DPD.
- **DPD:** oficiálna mapa DPD v našom okne. Zistenia: nepotrebuje kľúč ani zmluvu. ID z mapy (napr. `SK21286`) = kód vo FHB `dpd_sk`; zhoda 3 951 zo 4 077 miest. Záloha je zoznam nad FHB (prepínač „Zoznam“).
- **Packeta:** bez `PACKETA_API_KEY` vyhľadávanie a zoznam nad FHB `zasielkovna_sk`. S kľúčom oficiálny widget a pod ním „Vyhľadať v zozname“; ak sa widget nenačíta, otvorí sa zoznam.
- **SPS výdajné miesta odstránené** (pop-up, mapa Leaflet, mock so súradnicami).
- **Povinné údaje:** telefón (+421/+420) a e-mail (≤ 50 znakov), meno; adresa iba pri kuriérovi. Výsledok je jeden objekt `delivery` v stave dotazníka.
- **Cena dopravy** sa v súhrne berie podľa zvoleného dopravcu a balenia (`GranulaCarriers.price`). Zatiaľ všade 4,90 €.
- **Server:**
  - `lib/carriers.ts` (`methodsFor`, `defaultMethodFor`, `isMethodAllowed`, `shippingPrice`, `fhbServiceFor`),
  - `lib/delivery-points.ts` (`getPoints`, `searchPoints`, `findPoint` na overenie pred platbou),
  - `GET /api/delivery-points?service=packeta|dpd`,
  - `buildFhbOrder` podľa konfigurácie.
- **DB:** migrácia `p1b_carriers_dpd` (carrier `packeta`/`dpd`/`sps`, method `packeta_point`/`dpd_pickup`/`sps_courier`), aplikovaná na projekt `granula`.
- **Testy:** 51 ✅. `typecheck` ✅, `build` ✅.

### Overené
- **FHB sandbox:** testovacie objednávky Packeta (`zasielkovna_sk`, miesto `6658`) aj DPD (`dpd_sk`, `SK23096`) prijaté → prečítané → zmazané.
- **Prehliadač (desktop aj mobil):**
  - zatvorený predaj: 0 rozdielnych pixelov oproti granula.sk,
  - ponuka podľa balenia: 4 kg Packeta*, DPD, SPS · 9 kg Packeta, DPD*, SPS · 18 kg DPD*, SPS; ceny 4,90 €,
  - DPD mapa → výber `SK21286` → okno sa zavrie, karta s adresou,
  - DPD zoznam (PSČ 010 01), Esc z vyhľadávacieho poľa zavrie okno a vráti fokus,
  - Packeta bez kľúča → zoznam → výber → `delivery` s `point.id` = číslo Packety.

### Rozhodnutia používateľa (21. 11.)
- **18 kg:** DPD (predvolené) + SPS kuriér, Packeta nie.
- **18 kg do DPD:** iba odberné miesta, bez boxov (`BOXES`). V prehliadači overené: mapa pri 18 kg 0 boxov z 200 miest, pri 9 kg 70 boxov zo 100.
- **Kód DPD:** zatiaľ `dpd_sk` (jedno nastavenie), používateľ potvrdí s FHB.

### Otvorené otázky
1. **`PACKETA_API_KEY`** (používateľ zisťuje u FHB), kód SPS kuriéra a potvrdenie `dpd_sk` od FHB.

### Nasadenie na main / granula.sk (21. 11.)
- **Nasadenie:** `main` fast-forward na `f507e98`, Vercel nasadil za ~40 s.
- **`/api/delivery-points?service=dpd`** na produkcii vracia skutočné miesta z FHB sandboxu (`source: fhb`, 3 961). `/api/checkout/status` → `closed`.
- **Porovnanie so záznamom spred nasadenia (214 URL):** zmenili sa iba `granule-na-mieru` a `kviz.js` a pribudli `doprava.js`, `doprava.css`, `doprava-config.js`.
- **Vizuálne:** 11 stránok × desktop/mobil, 0 rozdielnych pixelov. Krok objednávky pri zatvorenom predaji: pôvodné tlačidlo „Objednávky od 1. 12.“, nový výber skrytý.
  - Jedno meranie ukázalo drobné rozdiely aj na nezmenených stránkach (načítanie písma). Opakované meranie dalo 0.

---

## Krok 4: Checkout a predplatné (21. 11. 2026)

### Hotové
- **`lib/stripe.ts`** (vzor FanpageKit): klient, `APP_METADATA = { app: "granula" }`, `isOurs`, `eventMetadata`, `idOf`.
- **`lib/checkout.ts`** (`prepareCheckout`):
  - validácia vstupu (zod), `quote()` zo servera (dávka, D, cena),
  - doručenie: spôsob povolený pre balenie, výdajné miesto overené vo FHB (názov a adresa z FHB, nie z prehliadača), boxy pri 18 kg zamietnuté, telefón +421, e-mail ≤ 50,
  - cena dopravy z `doprava-config.js`, položky `skuItems`.
- **`sessionParams`:**
  - predplatné: `mode: subscription`, krmivo + doprava ako opakované položky `interval: day, interval_count: D`, EUR, `subscription_data.metadata`,
  - jednorazovo: `mode: payment`, `invoice_creation`, `setup_future_usage: off_session`,
  - `ui_mode: embedded_page`, metadata `app=granula` + id draftu, produkt, balenie, D, ceny, spôsob doručenia.
- **`POST /api/checkout`:** prepínač predaja → príprava → draft zákazník/pes/adresa → Stripe zákazník → Products → Session → `{ clientSecret, publishableKey }`.
- **`GET /api/checkout/session`:** stav pre stránku Hotovo (`paid` s číslom objednávky / `processing` / `open`).
- **`POST /api/stripe/webhook`:** podpis, cudzie eventy 200 bez spracovania, idempotencia (`stripe_events` + unikátne `stripe_ref` / `stripe_subscription_id`), chyba → 500.
- **`lib/fulfillment.ts`:**
  - `checkout.session.completed` → predplatné v DB + `trial_end` na prvé obnovenie (doručenie + D − 7) + objednávka `first`/`one_off` → FHB,
  - `invoice.paid` (`subscription_cycle`) → prepočet D (vek šteňaťa) → `renewal` → FHB, pri zmene D jeden `changePlan`,
  - `invoice.payment_failed` → `past_due`,
  - `customer.subscription.updated` / `.deleted` → stav a dátum ďalšej platby.
- **`lib/subscription-schedule.ts`:** dátumy (prvé obnovenie, zmena D, prepočet po doručení) a úpravy predplatného (posun, preskočenie, zmena D/ceny v JEDNOM update s `trial_end` a `proration_behavior: none`, pauza, obnovenie, zrušenie) pre projekty 2 a 3.
- **Dotazník (iba pri otvorenom predaji):** pôvodné platobné polia skryté, „Pokračovať k platbe“ → Embedded Checkout pod krokom 3; zmena doručenia alebo plánu pripravenú platbu zruší. Hotovo: číslo objednávky zo servera.
- **`scripts/stripe-test-clock.ts`** (`npm run stripe:test-clock`): overenie cyklu na test clocks, iba so `sk_test_`.
- **Testy:** 80 ✅ (29 nových: dátumy, Stripe úpravy, príprava a Session, webhooky na pamäťovej DB, webhook route s podpisom). `typecheck` ✅, `build` ✅.

### Overené bez kľúčov
- **Zatvorený predaj:** krok objednávky 0 rozdielnych pixelov oproti granula.sk.
- **API:** bez tokenu `/api/checkout` 403; s tokenom, ale bez Stripe kľúčov 503 „Platby momentálne nie sú dostupné.“ (dotazník ju zobrazí); webhook bez secretu 400.
- **Dotazník** posiela `{ answers, plan, bag, delivery }` (bez ceny a dní). Hotovo s neznámou Session → „Platba nebola dokončená“.

### Čaká na Stripe test kľúče
1. **Do Vercelu** (Production aj Preview): `STRIPE_SECRET_KEY` (`sk_test_…`), `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_test_…`). **Webhook** v Stripe (test mode) na `https://granula.sk/api/stripe/webhook` s eventmi zo SPEC §10.12 → `STRIPE_WEBHOOK_SECRET`.
2. **Potom:**
   - `npm run stripe:test-clock` (obnovenie po D dňoch, zmena intervalu bez okamžitej platby),
   - živý test na granula.sk s `?test=` (predplatné, jednorazovo, zlyhaná karta `4000 0000 0000 0341`),
   - kontrola objednávky v DB a vo FHB sandboxe.
3. ~~DPH~~ ✅ firma nie je platiteľ, ceny sú konečné, „s DPH“ sa neuvádza (SPEC P1). Stripe API verzia `2026-08-26.dahlia` (webhook endpoint nastaviť na ňu).
4. **Zľavový kód** v súhrne je zatiaľ maketa (Stripe `allow_promotion_codes` sa dá zapnúť neskôr).

### Test kroku 4 (21. 11., test mode na granula.sk, FHB sandbox)

**Premenné (overené bez vypisovania hodnôt):** Stripe `sk_test_`/`pk_test_`/`whsec_` ✅, Supabase = projekt `pqvnxxoblguckyetkwjd` ✅, FHB `api-stage` ✅ (login 200), `FHB_APP_ID` 32 alfanumerických znakov bez medzery či znaku navyše ✅, `FHB_NOTIFY_TOKEN`, `CHECKOUT_TEST_TOKEN`, `CHECKOUT_ENABLED=false`, `NEXT_PUBLIC_SITE_URL` ✅. Chýbajú (krok 5 a neskôr): `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `CRON_SECRET`, `PACKETA_API_KEY`, voliteľné `FHB_SERVICE_*`, `FHB_VALIDATE_ADDRESS`.

**Nájdené a opravené chyby:**
1. **Webhook nedostal ani jeden event:** `granula.sk` presmeruje 308 na `www.granula.sk` a Stripe presmerovania nesleduje (20 zlyhaných doručení z test clocku). Test webhook `playful-spark` je prepnutý cez API na `https://www.granula.sk/api/stripe/webhook`. `NEXT_PUBLIC_SITE_URL` je vo Verceli `https://www.granula.sk` (používateľ), `notify_url` 15 produktov vo FHB sandboxe prepísané na www (`fhb:sync --apply`), notifikačné URL objednávok už idú na www.
2. **FHB odmietol každú objednávku:** `order.id` má limit 30 znakov (`TOO_LONG_ERROR`, OpenAPI ho neuvádza), UUID má 36. Teraz FHB id = `fhbOrderId(orders.id)` (UUID v base36, 25 znakov, spätne `orderIdFromFhb`). Mock FHB limit vynucuje. SPEC §10.13 ⚠️ na potvrdenie.
3. **`invoice.paid` bez predplatného v DB** (napr. predplatné vytvorené mimo checkoutu): predtým 500 a 3 dni opakovania. Teraz vždy varovanie v konzole + `audit_log` (id faktúry, predplatného, suma, metadata). Bez draftu z checkoutu → 200, s draftom → 500 (Stripe zopakuje). Overené na produkcii: 2 záznamy `stripe.invoice_paid.subscription_missing`, doručenia 200.
4. **Adaptive Pricing:** Stripe účet má zapnuté prepočítavanie meny; zahraničná IP dostala cenu v USD s poplatkom 4 %. Session má teraz `adaptive_pricing: { enabled: false }` (iba EUR podľa SPEC P1).

**Test clock, jednoduchý** (`npm run stripe:test-clock`, kontroly v skripte, exit 1 pri chybe): všetkých 7 kontrol OK. Prvé obnovenie v deň zaplatenie + 3 + D − 7 o 06:00 UTC, potom každých D dní; zmena D 37 → 45 a ceny jedným `changePlan` **nestiahla platbu hneď** (vznikne iba faktúra 0,00 € `subscription_update`), ďalšia platba 73,90 € v nový dátum a potom o 45 dní. Doručenia webhooku 200.

**Test clock cez skutočný nákup** (`npx tsx scripts/stripe-e2e-clock.ts`): zákazník na test clocku → produkčné `POST /api/checkout` (draft v DB) → Embedded Checkout, karta 4242 → produkčný webhook → posun hodín na prvé obnovenie. Všetkých 9 kontrol OK:

| | Objednávka | DB | FHB (sandbox) | Stripe |
|---|---|---|---|---|
| first | #3 `25e23d48-…` 72,40 € | `sent_to_fhb` | `28qoismpyl92uqxfove2ew818` pending, `dpd_sk` SK21286 | `cs_test_b03weAKE…`, `sub_1UeGqo1U0mpiDjfiWlMxb3Ve`, trial_end 24. 12. 06:00 = next_charge_at |
| renewal (po 32,6 dňa na clocku) | #4 `d9275f68-…` 72,40 € | `sent_to_fhb` | pending | `in_1UeGr21U0mpiDjfibicYNfdi` (subscription_cycle), ďalšia platba o D = 37 dní |

Prvý beh (pred opravou id) dal objednávky #1 a #2 so stavom `fhb_error` (`TOO_LONG_ERROR`); ostávajú ako záznam chyby.

**Živý nákup cez dotazník na www.granula.sk s `?test=`** (`npx tsx scripts/e2e-checkout.ts <scenár>`, Playwright: krok objednávky, kontakt, výber miesta v zozname, Embedded Checkout), na nasadení `0f22a92`:

| Scenár | Výsledok | Dôkazy |
|---|---|---|
| Predplatné, 9 kg, DPD SK21286, 4242 | ✅ 13/13 | #7 `4eeb548a-…` first 72,40 €, DB `sent_to_fhb`, FHB `4o76ojze9imlk2potwm4pg7a8` pending; `sub_1UeHWx1U0mpiDjfiMvP0cCBy` trialing, D 37, interval položiek 37 dní, trial_end 24. 12. = next_charge_at; Hotovo „Číslo objednávky: 7.“; Session `cs_test_b0ktDZ02…` |
| Jednorazovo, 4 kg, Packeta 30361 (Žilina), 4242 | ✅ 11/11 | #8 `7473335d-…` one_off 39,90 €, DB `sent_to_fhb`, FHB `6w6s5lbpl1hz4me39ggghbuy3` pending `zasielkovna_sk`; bez predplatného; Hotovo „Číslo objednávky: 8.“; Session `cs_test_b0pQE0Ut…` |
| Zamietnutá karta 4000 0000 0000 0002, SPS kuriér | ✅ 7/7 | Checkout: „Vaša kreditná karta bola odmietnutá…“; Session `cs_test_b0XEwDzU…` open/unpaid; žiadna objednávka ani predplatné (ostáva iba draft zákazníka/psa/adresy); bez presmerovania na Hotovo |

Ďalej: token zmizne z URL, Session nesie `metadata.app=granula` a spôsob doručenia, Checkout iba v EUR. Zlyhané doručenia webhooku za posledných 50 min: 0. Testy 82 ✅, typecheck ✅.

**Poznámky:**
- Pri jednorazovom nákupe Checkout ponúka aj Bancontact (nastavenie účtu), karta je v akordeóne. Pozri „Pred spustením predaja“.
- Drafty (zákazník/pes/adresa) zo zamietnutých alebo nedokončených platieb ostávajú v DB. Upratovanie starých draftov: návrh do P3 (admin) alebo cron.
- `checkout.session.async_payment_failed` je na endpointe (7. event), kód ho zatiaľ nespracúva (200).

---

## Krok 5: FHB stavy a emaily (21. 11. 2026)

Plán schválený vopred („approve everything“). Rozhodnutia v SPEC §10.14. Predvolené voľby, ktoré som urobil sám: potvrdenie objednávky aj pri obnovení, `ADMIN_EMAIL` pre interné upozornenia, odkaz na `/odstupenie` v emaile už teraz, crony iba denne, `vercel.json` s `crons`.

### Najprv (zadanie používateľa 21. 11.)
- **FHB id = `GR-000123`** (z `orders.number`, rovnaké číslo ako na stránke Hotovo a v emaile). Poistka proti kolízii: ak POST zlyhá a vo FHB už objednávka s týmto id je, za odoslanú sa berie iba pri zhode VS, e-mailu a položiek, inak `fhb_error` `ID_COLLISION`. Sekvencia `orders.number` sa nesmie resetovať. Overené: smoke test v sandboxe, živý nákup #9 → FHB `GR-000009`, #10 → `GR-000010`.
- **EAN:** pole `ean` sa do FHB nikdy neposiela (sync skript aj klient), identifikátor je SKU. Úloha na čiarový kód v „Pred spustením predaja“.

### Hotové
- **`lib/fhb/sync.ts` `applyFhbOrder`:** stav z FHB → DB (iba dopredu), tracking, `shipped_at`, `delivered_at`, audit; pri `sent` email s trackingom; pri `delivered` `last_delivered_at` a pri prvej objednávke prepočet prvého obnovenia (Stripe `trial_end`).
- **`/api/fhb/notify/<typ>/<orders.id>?t=`** (GET aj POST, akékoľvek telo) → `fhb_events` → overenie `GET /order` → `applyFhbOrder`. **`/api/fhb/stock-notify?t=`** → `fhb_events` + kontrola skladu.
- **Cron** (`vercel.json`, `Authorization: Bearer CRON_SECRET`): `fhb-orders` (znova odoslať `paid` + `order/history`), `fhb-rma` (vrátené zásielky), `fhb-stock` (nízky sklad z `free_quantity` vs. spotreba predplatných × 35 dní).
- **Emaily** (`lib/email.ts`, `lib/emails.ts`, Resend): potvrdenie objednávky (first, one_off, renewal) s tlačidlom **„Odstúpiť od zmluvy tu“**, zásielka odoslaná, neúspešná platba (odkaz na faktúru Stripe), interné: chyba FHB, vrátená zásielka, nízky sklad. Idempotencia cez `email_log` (nová tabuľka, migrácia `p5_email_log` aplikovaná) + Idempotency-Key. Bez kľúča `skipped`, chyba emailu webhook neprerušuje (`audit_log` `email.failed`).
- **Testy:** 101 ✅ (18 nových: stavy FHB, prepočet obnovenia, emaily a šablóny, mailer, sklad, cron autorizácia, emaily z webhooku). `typecheck` ✅, `build` ✅.

### Overené
- **Lokálne (`next start` proti DB a FHB sandboxu):** notifikácia so zlým tokenom 401, neznámy typ 404, POST s JSON → `fhb_events` (`notify.confirmed`, telo aj query uložené) a overenie cez FHB; stock-notify → `fhb_events` (`stock`) a nízky sklad `GRAN-morka-hus-kacica-9` (sandbox má 0 ks, test predplatné sú aktívne); crony bez autorizácie 401, s ňou `fhb-orders` / `fhb-rma` / `fhb-stock` prebehli.
- **Produkcia (nasadenie `1462d1f`, crony vo `vercel.json` Vercel prijal):** cron bez `CRON_SECRET` 503 (vo Verceli ešte nie je), notifikácia 401 / 200 `verified: true`. Živý nákup jednorazovo **#10** → FHB `GR-000010`, potvrdenie v `email_log` (`skipped`, chýba Resend kľúč). E2E test clock: first **#11**, renewal **#12** (`in_1UeHup1U0mpiDjfiWnHxdlkd`), obe vo FHB, potvrdenie oboch v `email_log`. Zlyhané doručenia webhooku: 0 (2 prechodné počas prepnutia nasadenia, Stripe ich doručil na druhý pokus).
- **Náhľady emailov:** potvrdenie, odoslané, neúspešná platba (Granula štýl, Mlieko/Kobalt/Oranž, bez „DPH“).

### Neoverené (chýba v sandboxe alebo v env)
- **Prechody `sent` / `delivered` / `returned` naživo:** FHB sandbox objednávky sám neposúva (všetky ostávajú `pending`). Logika je pokrytá testami; naživo sa overí pri teste s FHB (ich testovací portál) v kroku 6.
- **Skutočné odoslanie emailu** (chýba `RESEND_API_KEY`, doména).
- **Cron na Verceli** (chýba `CRON_SECRET`).

### Poznámky
- Testovacie objednávky #3–#8 sú vo FHB sandboxe pod starými base36 id; synchronizácia ich ignoruje (iba testovacie dáta, premažú sa).
- `invoice.payment_failed` posiela email pri každom pokuse (kľúč faktúra + pokus); Stripe Smart Retries skúša ~4×.

---

## Krok 6: Test celého toku (priebežne, 21. 11. 2026)

Spustené automaticky v noci („do as much as possible“). Opakovateľné skripty:
- `npx tsx scripts/e2e-checkout.ts <predplatne|jednorazovo|zamietnuta>`: živý nákup cez dotazník na www.granula.sk,
- `npx tsx scripts/stripe-e2e-clock.ts [--fail-renewal] [--no-delivery]`: skutočný checkout na test clocku + obnovenie.

| Časť toku | Stav | Dôkaz |
|---|---|---|
| Dotazník → doručenie → platba (predplatné, DPD) | ✅ | #7, #9 (FHB `GR-000009`) |
| Jednorazový nákup (Packeta) | ✅ | #8, #10 (FHB `GR-000010`) |
| Zamietnutá karta | ✅ | Session `cs_test_b0XEwDzU…` open/unpaid, žiadna objednávka |
| Objednávka v DB → FHB sandbox | ✅ | všetky `sent_to_fhb`, FHB `pending`, VS = číslo objednávky |
| Potvrdzovací email | ✅ zapísaný (`skipped`, chýba Resend) | `email_log` `order-confirm:*` pre #10–#15 |
| Odoslané → email s trackingom | ✅ **simulované** (sandbox stav neposúva) | #13, #15: stav `sent`, tracking, `email_log` `shipped:*` |
| Doručené → prepočet prvého obnovenia | ✅ **simulované** doručenie, skutočný Stripe | #13: doručené +5 dní → obnovenie 24. 12. → **26. 12.** v DB aj v Stripe `trial_end` |
| Obnovenie na test clocku → renewal → FHB | ✅ | #14 (`in_1UeHxC1U0mpiDjfirbv7ylgb`) v nový deň 26. 12., vo FHB; ďalšia platba o 37 dní |
| Zlyhané obnovenie | ✅ | `in_1UeHyM1U0mpiDjfiAFQuVGOt` open, predplatné `past_due`, `email_log` `payment-failed:…:1`, žiadna renewal objednávka |
| Zmena D bez okamžitej platby | ✅ | `npm run stripe:test-clock` |
| Skutočné `sent`/`delivered` z FHB | ⏳ | treba FHB testovací portál (posunúť stav objednávky) alebo FHB produkciu |
| Posun, preskočenie, zmena váhy, storno v `pending`, refund | ⏳ | funkcie v `lib/subscription-schedule.ts` sú, akcie (UI/API) prídu v P3 (admin) a P4 (portál) |
| Odstúpenie od zmluvy | ⏳ | P4 (`/odstupenie`) |
| Vrátená zásielka (RMA) | ⏳ | cron `fhb-rma` hotový; sandbox RMA prázdne |

---

## Emaily podľa návrhu (23. 11. 2026)

- **Návrh od používateľa** (`granula-emaily.zip`): 5 šablón (potvrdenie predplatného, obnovenie, jednorazovo, odoslaná zásielka, neúspešná platba), fotky vriec, logo. Logo z dodaného SVG vyrenderované do PNG (600 × 133, priehľadné pozadie).
- **Kód:** zdroje `content/emails/*.html` → `npm run emails` → `lib/email-templates.ts`; `lib/emails.ts` dopĺňa premenné (meno, pes v páde, receptúra a fotka vreca, rozpis ceny, doručenie, dátumy, odkazy) a skladá textovú verziu; `lib/dog-name.ts` skloňovanie. Webhook a FHB synchronizácia posielajú psa a rozpis ceny. Úpravy oproti návrhu v SPEC §10.15.
- **Obrázky:** `public/granula/img/email/` (logo + 5 vriec).
- **Testy:** 104 ✅ (nové: všetkých 5 šablón bez nevyplnených premenných, fotky, skloňovanie, podmienené bloky, aktuálnosť vygenerovaného modulu). Náhľady desktop aj mobil skontrolované.
- **Overené na produkcii (23. 11.):** obrázky `/img/email/*` 200; 8 testovacích emailov podľa nového návrhu odoslaných na email používateľa (Resend `sent`); skutočný nákup #17 (jednorazovo, Packeta) → potvrdenie novou šablónou, `email_log` `sent`. Cron na Verceli: `cron.fhb-rma` 23. 11. 05:37:30 UTC `ok: true` (záznam v `fhb_events`).
- **E2E skripty** teraz predvolene používajú testovaciu adresu Resend `delivered+…@resend.dev` (emaily už naozaj odchádzajú; nedoručiteľné adresy by zhoršili reputáciu domény). Vlastnú adresu cez `--email=`.

---

## Pripomienka pred platbou a FHB testovací sklad (23. 11. 2026)

- **Pripomienka:** šablóna `content/emails/6-pripomienka-platby.html`, `renewalReminderEmail`, `lib/reminders.ts`, cron `/api/cron/reminders` (07:07 UTC, `vercel.json`). Testy 106 ✅. Suchý beh nad produkčnou DB (bez odoslania) s dátumom 21.–23. 12.: pripomienky pre 3 testovacie predplatné (platba 24. 12.) a predplatné používateľa (platba 26. 12., pripomienka 23. 12.).
- **FHB sandbox:** založená príjemka `TEST-SANDBOX-2026-11-23` (30 × `GRAN-morka-hus-kacica-9`, 15 × `-4`), stav `created`. Treba ju prijať v portáli (Stock receipts) alebo cez FHB; potom FHB začne testovacie objednávky (14 v stave pending kvôli chýbajúcemu tovaru) spracúvať → skutočné `sent` / `delivered`, notifikácie a ich formát (`fhb_events` `notify.*`).
- **Portál FHB:** dokumentácia uvádza iba produkčný portál `zoe2.fhb.sk`. Portál, v ktorom používateľ vidí objednávky `GR-…`, je napojený na sandbox (objednávky sme posielali iba na `api-stage`). Presnú adresu testovacieho a ostrého portálu potvrdiť s FHB.
- **Crony na Verceli overené (23. 11.):** `cron.fhb-rma` 05:37:30 UTC `ok: true` (0 vrátených); `cron.fhb-stock` 06:47:46 UTC `ok: true`, nízky sklad `GRAN-morka-hus-kacica-9` (sandbox 0 ks, spotreba 0,11 ks/deň) → `audit_log` `stock.low` + interné upozornenie na `ADMIN_EMAIL` (`email_log` `admin-stock-low:2026-11-23:…` `sent`). `fhb-orders` (18:17 UTC) a `reminders` (07:07 UTC) sa zapíšu do `fhb_events` pri najbližšom behu.

---

## Vlastný platobný formulár a Klaviyo pop-up (23. 11. 2026, po teste 1 používateľa)

- **Platba:** Stripe Elements (Checkout Session `ui_mode: 'elements'`) v pôvodnom rozložení sekcie Platba (SPEC §10.17). Iba karta + Apple Pay / Google Pay, bez Link, slovenčina, krajina SK, bez mena/e-mailu/telefónu (máme z doručenia), bez textov Stripe o predplatnom (vlastný súhlas s opakovanou platbou pod tlačidlom). Server: iba `ui_mode`, `payment_method_types`, `wallet_options`. Doména `www.granula.sk` zaregistrovaná pre Apple/Google Pay (test mode).
- **Klaviyo:** pop-up skrytý v `cookies.js`, scroll odomknutý, „Chcem byť prvý →“ → `#zapis` (SPEC §10.18).
- **Testy (lokálne `next start` proti produkčnej DB, Stripe test, FHB sandbox; `scripts/e2e-checkout.ts`, `--mobile` = iPhone 13):**

| Scenár | Počítač | Mobil |
|---|---|---|
| Predplatné, DPD, 4242 | ✅ #26 | ✅ #24 |
| Jednorazovo, Packeta, 4242 | ✅ #23 | — |
| 3D Secure 4000 0025 0000 3155 (predplatné) | ✅ #22 | ✅ #25 |
| Zamietnutá karta 4000 0000 0000 0002 | ✅ chyba v našom formulári, tlačidlo znova aktívne, žiadna objednávka | ✅ |

  Každá objednávka: `ui_mode elements`, iba karta, v DB aj vo FHB (`GR-…`), Hotovo s číslom objednávky; predplatné na D dní a na konci testu zrušené. Klaviyo: pop-up vložený, ale skrytý, formulár v sekcii vykreslený, scroll funguje.
- **Link a povinné polia (23. 11.):** Link povolený ako zelené tlačidlo nad formulárom (Express Checkout), vo formulári karty bez ukladania do Link (inak povinný telefón). Hviezdičky pri povinných poliach. Overené lokálne: predplatné #34 (počítač), 3D Secure #35 (mobil).
- **Ceny vriec na stránke výsledku (23. 11.):** karty ukazujú cenu s predplatným (4 kg 31,50 €, 9 kg 67,50 €, 18 kg 126,00 € pri vzorovom psovi), SPEC §10.20.
- **Platba ako samostatná stránka `#platba` (23. 11.):** SPEC §10.21. Lokálne: predplatné #39 (počítač), zamietnutá karta (mobil), 3D Secure #40 (mobil); späť a znova bez zmeny = 1 Checkout Session; predregistrácia bez zmeny.
- **Karty dopravcov (23. 11.):** tlačidlo výberu miesta v karte, vybrané miesto pod kartou, adresa kuriéra pod kartou SPS (SPEC §10.22). Lokálne: DPD #43, Packeta (mobil) #44, kuriér + zamietnutá karta.
- **Apple Pay (23. 11., test používateľa v Safari):** prvý pokus zlyhal: `confirm()` bez `expressCheckoutConfirmEvent`. Opravené: peňaženky potvrdzujú s udalosťou z Express Checkout, akcie Stripe sú pripravené vopred (okno peňaženky nečaká), pri chybe sa okno zatvorí a chyba sa ukáže na stránke. Karta overená znova: #46, zamietnutá + druhý pokus inou kartou prejde. Apple Pay naostro overí používateľ.
- **Platba (23. 11.):** box „Karta“ odstránený (vyzeral ako tlačidlo). Súbory dotazníka majú v `granule-na-mieru.html` (a `cookies.js` v `index.html`) verziu `?v=20261123c`; **pri zmene `doprava.*`, `kviz.js`, `cookies.js` ju zvýšiť** (Safari inak použil starú kópiu a používateľ videl pôvodnú chybu Apple Pay).
- **Apple Pay overené používateľom (23. 11., Safari):** objednávka #49, Stripe `card.wallet = apple_pay` (Mastercard •6131), DB `sent_to_fhb`, potvrdzovací e-mail `sent`.
- **Alergie, doručenie, logá (23. 11.):** „Na nič nie je alergický“ prvá a najvýraznejšia; doprava bez predvolenej voľby (súhrn „od 4,90 €“); logá Packeta/DPD/SPS v kartách (SPEC §10.23). Verzia súborov `?v=20261123d`.
- **Emaily (23. 11.):** meno psa vždy s veľkým začiatočným písmenom každého slova („gut“ → „Gut“, „pre Guta“, „Gutovi“), zvyšok mena sa nemení (McQueen). Adresa doručenia: za číslicami neviditeľný znak U+200C, aby ju Gmail neprelinkoval na mapu (text vyzerá rovnako); v šablónach CSS `a[x-apple-data-detectors]` pre iOS Mail. Testy `lib/dog-name.test.ts`.
- **✅ Projekt 1 uzavretý (23. 11. 2026).**
- **Cenník dopravy (23. 11.):** jednorazovo vs. predplatné, výdajné miesto pri predplatnom zadarmo, Packeta pri 9 kg už nie (SPEC §10.24). Overené lokálne všetkých 6 kombinácií plán × balenie. `podpora.html` (FAQ Doprava) prepísané podľa nového cenníka so súhlasom používateľa.

---

# Projekt 2: admin portál (SPEC P3), branch `p2-admin`

Zadanie a plán: `PROJEKT-2.md` · Appka: `admin/` (`admin/README.md`) · Rozhodnutia: SPEC §10.25–34.

| Krok | Stav |
|---|---|
| 1. Kostra `admin/`, prihlásenie (Supabase Auth + 2FA), audit | ✅ |
| 2. Objednávky (zoznam, detail, FHB naživo, platba, akcie) | ✅ otestované |
| 3. Predplatné (posun, preskočenie, pauza, zmena s prepočtom, doručenie, zrušenie) | ✅ otestované |
| 4. Neúspešné platby, vrátené zásielky, odstúpenia | ✅ otestované |
| 5. Sklad, prehľad dňa | ✅ |
| 6. Kontrola výpočtu (`/vypocet`), z webu odstránená | ✅ |
| 7. Test, build ako na Verceli, dokumentácia | ✅ (čaká nasadenie a admin účet) |

## Zdieľané zmeny v `lib/` (minimálne)
- nové: `lib/order-actions.ts` (stav vo FHB, úprava doručenia, storno, refund, poslať znova), `lib/subscription-actions.ts` (zmena s prepočtom, doprava pri zmene doručenia), testy;
- `lib/checkout.ts`: overenie doručenia vyčlenené do `resolveDelivery` (správanie checkoutu bez zmeny, testy prechádzajú);
- `lib/stock.ts`: `stockRows` (všetky riadky; `lowStock` ju používa); `lib/subscription-schedule.ts`: preskočenie o 06:00 UTC;
- `lib/site-routes.ts`: bez pravidla `/admin-vypocet`; `lib/database.types.ts` + migrácia `20261123102956_p3_admin_reship.sql` (aplikovaná);
- `tsconfig.json` vylučuje `admin`, `vitest.config.mts` beží aj `admin/**/*.test.ts`. Webhook bez zmeny.

## Testy
- `npm test` 138 ✅ (nové: order-actions 17, subscription-actions 8, admin 4), `npm run typecheck` ✅, `npm run build` ✅ (web), admin build ✅ aj v čistej kópii repa postupom Vercelu (`cd .. && npm ci`, `npm run build`).
- **Naživo (test mode: produkčná DB, Stripe test, FHB sandbox; admin lokálne):**

| Akcia | Výsledok |
|---|---|
| Zmena DPD miesta objednávky v pending | #53 → SK26376 u nás aj vo FHB (`PUT /order`) |
| Storno + refund | #53 zmazaná vo FHB, 72,40 € vrátené, stav `refunded`, 3 záznamy v audit_log |
| Čiastočný refund | #52 1,50 € (Stripe succeeded), stav sa nemení |
| Chyba FHB, znova odoslať | #29 (SPS kuriér, sandbox odmieta adresu) → chyba s violations zobrazená, znova odmietnuté s hlásením |
| Poslať znova (vrátená) | #54 (stav `returned` nasimulovaný) → nová #57, 0 €, vo FHB |
| Refund z odstúpenia | odstúpenie k #55 → 67,50 € vrátené, stav odstúpenia „peniaze vrátené“ |
| Predplatné `88a62409…` | posun 28. 12., preskočenie → 3. 2. 2027, pauza, obnovenie 30. 12., doručenie → SPS kuriér (doprava v Stripe 4,90 → 1,90 €), zrušenie ku koncu, odvolanie, zrušenie hneď |
| Zmena plánu `3606d9b0…` (`sub_1Ueuen…`) | 9 → 18 kg, 17 → 25 kg: 320 g/deň, D 56, 126 €, ďalšia platba 14. 1. 2027; v Stripe iba faktúry 0,00 € (žiadna okamžitá platba) |
| Neúspešná platba | test clock `clock_1UeulZ…`, karta zlyhá → webhook `past_due` → obrazovka s dôvodom „Your card was declined“, „skúsiť znova“ → zamietnuté |
| Prihlásenie (produkčný build) | neprihlásený → `/login` (aj `/vypocet`, `engine.js`), zlé heslo → „Nesprávny e-mail alebo heslo.“, podvrhnutý token s `aal2` odmietnutý |

Celé prihlásenie s 2FA som neprešiel: vytvoriť testovací admin účet v produkčnom Supabase mi prostredie nepovolilo. Over po vytvorení svojho účtu.

## Testovacie dáta, ktoré ostali (na vyskúšanie v admine)
- predplatné `3606d9b0…` (`sub_1Ueuen1U0mpiDjfilD7tt4m5`, 18 kg) a nezaplatené `23b66fd6…` (`sub_1Ueula1U0mpiDjfihriqNREq`, test clock `clock_1UeulZ1U0mpiDjfiKuoq9ATR`): po vyskúšaní zrušiť v admine (clock zmazať v Stripe).
- objednávka #57 (poslaná znova) vo FHB sandboxe.

## Doplnky po rozhodnutiach (23. 11.)
- **E-maily zákazníkovi** (SPEC §10.34): overené naživo, všetky `sent` v `email_log`: zmena predplatného `3606d9b0…`, storno + refund #56 (jeden e-mail so sumou), čiastočný refund #62 5,00 €, zrušenie predplatného; druhé zrušenie → „e-mail už dostal“ (neodišiel znova). Náhľad desktop aj mobil.
- **Odstúpenia: refund až po vrátení tovaru** (SPEC §10.33): odstúpenie k #58: „čakáme na vrátenie“ → tlačidlo refundu skryté s vysvetlením → „tovar prijatý, otvorené“ → čiastočný refund 60 €, zapísané `refunded_at`, `refund_amount_cents`, `stripe_refund_id`. Starší refund k #55 doplnený do nových stĺpcov.
- **`scripts/stripe-e2e-clock.ts` opravený:** nákup cez skutočný dotazník a vlastný platobný formulár (spoločné kroky `scripts/e2e-quiz.ts`, používa ich aj `e2e-checkout.ts`). Normálny beh: first #59 → simulované doručenie → obnovenie 28. 12. → renewal #60 (`in_1UevBR1U0mpiDjfi2Tmyy2bo`), všetky kontroly OK. `--fail-renewal`: first #61 → faktúra `in_1UevEj1U0mpiDjfihFTmFzZI` open → `past_due` → email `payment-failed` sent, žiadna renewal objednávka, OK. `e2e-checkout.ts 3ds` (#62) a `jednorazovo` po refaktore OK.
- **Admin účty vytvorené** (`create-admin`): jakub@granula.sk, viktoria@mamsacare.com (rola admin, prihlásenie heslom overené, 2FA si nastavia pri prvom prihlásení).

## Otvorené
1. SPEC §10.25–33 na potvrdenie (hlavne prepínač parametrov v kontrole výpočtu, §10.32).
2. Vercel: nový projekt + doména + env podľa `admin/README.md`.
3. Merge do main po P7 (p7-analytics).

---

## Checkout na mobile (24. 11. 2026, pripomienky testera, SPEC §10.37)
- iOS Safari priblížil stránku po ťuknutí do poľa (písmo < 16 px) → obsah vybiehal doprava v doručení aj platbe. Polia na dotykových zariadeniach 16 px (aj Stripe karta), počítač bez zmeny. Úzky displej 320 px: súhrn už nepreteká.
- „i“ pri Predplatnom rozbalí vysvetlenie predplatného.
- Overené lokálne (Playwright iPhone 13 a 320 px, šírka stránky = displej; všetky polia 16 px; mobilný nákup #73 OK), testy 205 ✅, build ✅. Súbory dotazníka `?v=20261124a`.

## FHB odpoveď (24. 11. 2026, SPEC §10.38)
- **Prepravcovia v sandboxe** (`GET /parcel-service`): `zasielkovna_sk` (Packeta SK), `sps_pudo` (SPS Balikovo), `sps` (SPS SK). **DPD nie je pridelené.** #63 (`dpd_sk`) je vo FHB `pending` a tak ostane; #68 nie je DPD, ale SPS kuriér a je `cancelled` (vo FHB nie je). Staršie DPD objednávky (#9–#49) prešli v sandboxe aj do `confirmed`/`delivered`, to robil FHB ručne.
- **SPS kuriér = `sps`** v `doprava-config.js`.
- **Adresa zákazníka aj pri výdajnom mieste:** dotazník (polia pod vybraným spôsobom, „Tvoja adresa“), server (`resolveDelivery` = checkout, `/ucet`, admin), DB (`addresses.point_*`, helper `addressRowOf`), FHB `recipient.address` = zákazník, `delivery_point` = miesto. `/ucet` predvyplní adresu a ukáže „Tvoja adresa“, admin ju ukazuje v detaile objednávky aj predplatného.
- **PSČ pred platbou:** `public/granula/psc.js` (3 283 PSČ: Slovenská pošta + výdajné miesta FHB; 71 obcí podľa názvu), kontrola po opustení poľa aj pri odoslaní, server odmietne s „PSČ 040 99 na Slovensku neexistuje“.
- **Notifikácie FHB** fungujú (existovali od kroku 2): 24. 11. 07:45 prišli `notify.sent`/`notify.delivered` (GET bez tela) → #18 `delivered` (delivered_at 24. 11. 08:42), #19 `sent` (tracking, email „Balík je na ceste“ odoslaný).
- **#18 prepočet:** prvé obnovenie 30. 11. → 28. 11. (doručené 24. 11. + D 11 − LEAD 7), Stripe `trial_end` 28. 11. 06:00 sedí; `/ucet` „Doručené“ + lehota na odstúpenie do 8. 12. #18 email „Balík je na ceste“ nedostal: FHB ho prepol rovno na delivered (zámerne bez emailu, balík už má).
- **Oprava:** cron hlásil pri každom behu zmenu trackingu #19 (jsonb preusporiada kľúče) → porovnanie bez ohľadu na poradie kľúčov.
- ✅ **Migrácia aplikovaná používateľom (25. 11.)**, 86 starých riadkov výdajných miest presunutých do `point_*`; zlúčené do main (e741dba).
- Build admina padal na main (TS chyba v `admin/lib/withdrawals.test.ts`, null vs. enum) → opravené a samostatne poslané do main (e345f25).
- **Testovacie nákupy na granula.sk (25. 11., DPD vynechané, kým ho FHB nepridelí):** jednorazovo Packeta #74, predplatné Packeta 4 kg na mobile #77, jednorazovo SPS kuriér #75, predplatné SPS kuriér #76. Vo všetkých: FHB `recipient.address` = adresa zákazníka (Hlavná 1, 040 01 Košice), `parcel_service` `zasielkovna_sk` / `sps`, pri Packete `delivery_point`, pri kuriérovi bez neho; v DB ship_to aj `addresses` zákazník + `point_*`. Predplatné sa na konci testu zrušili. Server odmietne neexistujúce PSČ aj priamym volaním API („PSČ 040 99 na Slovensku neexistuje“). `e2e-checkout` má nové `--method=` a `--bag=`.
- ⚠️ **DPD sa v dotazníku stále ponúka** (pri 9 a 18 kg je to jediné výdajné miesto). Kým ho FHB nepridelí, DPD objednávky ostanú vo FHB `pending`; pred spustením predaja buď pridelenie od FHB, alebo DPD dočasne vypnúť v `doprava-config.js` (BY_BAG).
- **Pätička „Máš otázky?“ (26. 11., zadanie používateľa):** namiesto ikony bubliny fotka zákazníckej podpory s menom „Viktoria Vincentová, Manažérka spokojnosti zákazníkov“ (`public/granula/img/podpora.jpg`, výrez 240×240, 11 kB) na všetkých statických stránkach; blog pregenerovaný `build.py` (pätičku berie z `index.html`).
- **Úvodná stránka (26. 11., zadanie používateľa):** odstránené sekcie „04. Odborníci“ (aj odkaz v navigácii sekcií) a predregistrácia „Štartujeme 1. decembra / Buď pri tom prvý“ s formulárom Klaviyo `RuSXNc`. Horný pruh „Štartujeme 1. decembra · Prvé vrecko −30 %“ na stránkach ostal; **formulár `RuSXNc` treba v Klaviyo vypnúť alebo prestať propagovať**.
- **Foto recenzie (26. 11., „Reviews pre Granulu“):** 12 nových foto recenzií (Beny, Lola, Bruno, Bady, Riky, Sára, Ema, Roko, Sunny, Spotty = premenovaný Fliačik, Emil, Lejdy) s majiteľmi a vrecom podľa fotky, `img/recenzie/*.webp` 600×600; 3 placeholdery odstránené, 7 pôvodných foto aj všetky textové recenzie bez zmeny. `reviews.js?v=20261126`.
- **Foto recenzie (26. 11.):** pôvodných 7 foto recenzií odstránených aj so súbormi (dievca-dalmatin, pes-v-rukach, pes-luka, pes-zlta-stena, pes-banan, border-kolia, psi-nos); ostáva iba 12 z dávky „Reviews pre Granulu“ + 10 textových (počet v produktovej sekcii 22). Textové recenzie Laury B. (Bady) a Juraja H. (Max) sa teraz ukazujú, predtým ich skrývala ich foto recenzia.
- **Mobilný audit celého webu (26. 11.):** 19 stránok/obrazoviek (web, blog, dotazník, výsledok, objednávka, 404) × 320/375/390 px, automaticky (presah, plochy na ťuknutie, písmo, polia) + vizuálne. Opravené: presah 2 px na úvodnej stránke pri 320 px (hero čísla); polia produktovej sekcie 16 px na dotyku (iOS nepribližuje); celý riadok otázky vo FAQ je plocha na ťuknutie; odkazy v pätičke 31 px namiesto 23 px (rovnaký vzhľad); „i“ v dotazníku s plochou ~44 px; štítky grafu v dotazníku 7,5 → 8,5 px a pri ≤340 px menšie logo (prekrývalo sa so štítkom „Granula“ už predtým); **„Chcem byť prvý →“ v hornom pruhu viedlo po odstránení predregistrácie nikam → vedie do dotazníka**; `cookies.js?v=20261126m` na všetkých stránkach. Bez horizontálneho posúvania a bez JS chýb na všetkých šírkach.
- **Bez „1. decembra“ (26. 11., zadanie používateľa: „ako keby hard launched“):** horný pruh na všetkých stránkach a v blogu „Granule na mieru pre tvojho psa · S predplatným doprava na výdajné miesto zadarmo · Vybrať granule →“ (odkaz do dotazníka); preč zľava −30 % pre predregistrovaných a texty predregistrácie. Predaj ostáva vypnutý (rozhodnutie používateľa): pri zatvorenom predaji tlačidlo „Objednávky čoskoro“ a oznam bez dátumu. `cookies.js`/`kviz.js` `?v=20261126n`.
- **Horný pruh na mobile (26. 11.):** max. 2 riadky (pod 640 px skrátený text „Výdajné miesto zadarmo s predplatným“ + tlačidlo, od 640 px jeden riadok, od 900 px aj „Granule na mieru pre tvojho psa“). `granula.css?v=20261126t` na všetkých stránkach (predtým bez verzie).
- **Hlavička (26. 11., pripomienky):** horný pruh čierny (tlačidlo oranžové), v odznaku „Vyrobené na Slovensku“ slovenská vlajka vo farbách (biela, modrá #0B4EA2, červená #EE1C25, so štátnym znakom), páska pod hlavičkou úvodnej stránky odstránená (hlavička uzavretá čiarou), „Vytvorené s veterinármi“ zelené (limetka #C9F04D z dizajn systému). `granula.css?v=20261126u`.
- **Páska pod hlavičkou vrátená (26. 11., na želanie používateľa)** v pôvodnej podobe; čierny pruh, vlajka a zelená nálepka ostávajú.
- **Porovnanie „Rozrež vrecko“ (26. 11.):** všetky percentá rovnako veľké (18 px počítač, 15 px mobil; predtým podľa hodnoty 15/18/22 px). Platí na úvodnej stránke aj vo výsledku dotazníka. `compare.js?v=20261126`, `granula.css?v=20261126v`.
- **Produktová galéria (26. 11.):** prvá fotka „pes s granulou“ nahradená fotkou misky napoly (mäso, batáty, čučoriedky / granule), `img/produkt/miska-porovnanie.webp` 880×880 (štvorcový výrez, galéria je štvorcová).
- **Náš príbeh (26. 11.):** navrch sekcia „O nás / Vyrobené na Slovensku“ podľa návrhu: text „Výroba našich krmív prebieha v Prešove z prevažne lokálnych prírodných surovín.“, tlačidlá Granule na mieru + Naše suroviny, mapa SR (obrys Natural Earth 1:10M, Bratislava a Prešov podľa súradníc, pulzujúci bod, štítok „Prešov – tu vyrábame“). Pôvodný nadpis „Náš príbeh.“ (zatiaľ zástupný text) ostal pod ňou ako h2.
- **Detail suroviny (26. 11.):** pri všetkých 38 surovinách odstránený blok „V recepte“ (percentá, „v X z 5 receptúr“, názov receptúry); ostáva „Prínos“. Dáta `r` v ingrediencie.js ostali (nezobrazujú sa). `ingrediencie.js?v=20261126`.
- **Produktová galéria (26. 11.):** „Rozrež vrecko“ nahradené porovnaním „To je iná liga“ (`porovnanie-liga.webp`), stará koláž recenzií novou kolážou s psami zákazníkov z dávky recenzií (`recenzie-488-zakaznici.webp`); staré súbory zmazané.
- **Foto recenzie (26. 11.):** nové fotky pre Roka, Sunny a Spottyho (`roko-2`, `sunny-2`, `spotty-2`.webp, staré zmazané), popisy upravené podľa fotiek. `reviews.js?v=20261126c`.
- **Foto recenzie (26. 11.):** nové fotky pre Lolu a Bruna (`lola-2`, `bruno-2`.webp, staré zmazané). `reviews.js?v=20261126d`.
- **Oprava: výber „Kríženec – stredný“ (30. 11.):** dotazník bral stredného kríženca ako predvolenú hodnotu a pole plemena nechal prázdne aj po výbere (priamo v dotazníku aj po prechode z produktovej sekcie s `?plemeno=krizenec-stredny`), takže výber vyzeral, že nefunguje. `breed-search.js` má `isSet`: keď zákazník plemeno vybral (`state.breedSet`), pole ho ukáže vždy. `breed-search.js?v=20261130`, `kviz.js?v=20261130`.
- **Okno „Garancia spokojného psa“ (30. 11.):** z okna odstránený rámček „Platí pre prvú objednávku, raz na domácnosť…“ (ostáva na stránke /garancia s celými podmienkami); vľavo hore tlačidlo „← Späť“, zavrie okno ako „Rozumiem“ a krížik (na mobile pevne hore). `granula.css?v=20261130`.
- **Recenzie (30. 11.):** pás sa nezastavuje prejdením kurzorom, ale kliknutím (ďalšie kliknutie ho znova rozbehne, klávesnica Enter/medzerník). `reviews.js?v=20261130`, `granula.css?v=20261130b`.
- **Porovnanie (30. 11.):** poznámka pod tlačidlom bez slova „lacné“: „Bežné granule = ilustrácia typického zloženia bežných granúl, nie konkrétna značka.“ (úvodná stránka aj výsledok dotazníka).
- **Nadpis „Granula! znamená NULA…“ (30. 11.):** riadkovanie 1 → 1,28, logo už neprekrýva mäkčeň v „Čo“.
- **Výsledok, „Ako kŕmiť prvé 2 týždne“ (30. 11.):** „Chudne“ → „Ak nechcene chudne“, „Priberá“ → „Ak nechcene priberá“; „264 g / deň“ sa na úzkom mobile nezalomí. `kviz.js?v=20261130b`.
- **Dotazník, kastrácia (30. 11.):** „i“ pri otázke „Je kastrovaný?“ rozbalí vetu „Po kastrácii pes spáli denne asi o desatinu menej energie, preto mu podľa toho upravíme dávku, aby nepriberal.“ (engine: faktor 1,6 vs. 1,8 ≈ −11 %). `kviz.js?v=20261130c`.
- **Dotazník, alergie (30. 11.):** „Na nič nie je alergický“ → „Nič / Neviem“ (aj chybová hláška: „Ak nemá alergiu alebo nevieš, daj „Nič / Neviem“.“); hodnota `ziadne` a výpočet bez zmeny. `kviz.js?v=20261130d`.
- **Výsledok (30. 11.):** „… neznáša tento proteín?“ (výmena receptúry) zatiaľ skryté, mätúce. Prepínač `SWAP_OFF` v kviz.js, kód ostáva; skôr uložená výmena receptúry sa zruší (bez tlačidla by ju zákazník nevidel ani nevrátil). `kviz.js?v=20261130e`.

## Zadanie zmien, december 2026 (6. 12. 2026)

Všetkých 46 bodov z `ZADANIE-DEC-2026.md` hotových (rozhodnutia SPEC §10.39): landing (galéria so šípkami a tabuľkou porovnania v kóde, Bezodná Granula, FAQ, pätička so sieťami), konfigurátor (aktivita, alergie Neviem / Iné cez Claude API, poradie, Zápach), výsledok (prechod na nové granule s PDF návodom, väčšie dni, odporúčanie k 30 dňom), objednávka (Bezodná Granula, kroky 1–3, adresa navrchu, Granula Portál, súhlasy v Stripe), podpora (e-mail bez mailto, podporné články + redakcia Blog/Support), „balenie“ všade, veľké monitory. Testy 220, typecheck, web aj admin build OK.
- **Treba doplniť:** `ANTHROPIC_API_KEY` vo Vercel (web) pre AI pri alergii „Iné“; dovtedy textové porovnanie. Texty podporných článkov (vzor: `content/blog/_podpora/ako-pozastavit-alebo-zmenit-bezodnu-granulu.md`).
- **Galéria, tabuľka (6.–7. 12.):** tabuľka porovnania je v rovnakom štvorci ako fotky (šípky a bodky nepreskakujú), `produkt.js` ju zmenší (`zoom`) tak, aby sa zmestila celá, aj na mobile (klasická tabuľka, krátke hlavičky veľkým písmom). Obrázky krmív orezané, aby vyplnili kruh (`porovnanie/*.webp?v=2`). Stĺpec Granula rovnaký ako ostatné (šírka, pozadie, orámovanie, políčka), líši sa iba oranžovými fajkami a logom.
- **FAQ (7. 12.):** texty podľa Granuly na úvodnej stránke aj v Podpore: bez slova „konfigurátor“ (granule na mieru), veľkosti balení bez zliav (4 / 9 / 18 kg), „Čo je Bezodná Granula a ako často mi príde nové balenie?“, prechod bez strašenia (bez krvi v stolici), „Kde sa granule vyrábajú?“ (Prešov, lokálne suroviny, juka, lososový olej, fenikel zo zahraničia), „Ako sú navrhnuté receptúry?“.
- **FAQ 2 (7. 12.):** garancia („Stať sa to môže: sto psov, sto chutí…“, výber vrátenie peňazí / iná receptúra) na úvodnej stránke aj v Podpore; doprava na úvodnej stránke bez cien (iba výdajné miesta Packeta a DPD 2–3 dni, kuriér SPS 1–2 dni, s Bezodnou Granulou výdajné miesto zadarmo, inak podľa doručenia a balenia). Podpora `#doprava` ostáva s cenami.
- **Úvodná stránka (7. 12.):** sekcia Blog presunutá nad FAQ (značky `blog-home` presunuté spolu s ňou, build.py ich nájde), FAQ má hornú čiaru `bt`.
- **Pätička (7. 12.):** Facebook odkazuje na `facebook.com/profile.php?id=61595539001006` (všetky stránky, šablóny build.py).
- **Alergie „Iné“ (7. 12.):** plus ako hrubá SVG ikona (18 px ako ostatné), po overení iba „✓ Receptúry so surovinou „…“ vylúčime.“ bez zoznamu receptúr. `kviz.js?v=20261207`.
- **Alergie „Neviem“ (7. 12.):** ikona otáznik v krúžku namiesto fajky.
- **Zameranie „Zápach“ (7. 12.):** ikona tri vlnky (`vlny` v icons.js) namiesto yuccy; `icons.js?v=20261207`.
- **Alergie (7. 12., SPEC §10.40):** bravčový tuk nie je alergén; alergia sama nezapína monoproteín ani „jednoduché zloženie“; nesplnená potreba R1–R4 má poznámku vo výsledku; „Iné“ vo všetkých receptúrach vylúči všetko; výsledok bez receptúry iba so správou a tlačidlom „Zmeniť odpovede“. Test v `lib/engine-server.test.ts` (221 testov).
- **Výsledok, prechod (7. 12.):** „Ako prejsť na nové granule“ je prvý rozbaľovací blok nad Zložením (zatvorený), text podľa FAQ (zásoba starého krmiva, gramy kvôli energetickej hodnote, bez veterinára / krvi v stolici).
- **Alergie (7. 12., dokončenie):** lososový olej nie je alergén pre „Ryby“; keď žiadna receptúra nie je bez alergénu, zákazníka neblokujeme: najbližšia vhodná pre vek a veľkosť s poznámkou, že alergén obsahuje, bez štítku „Bez alergénov“ (`allergyFallback`). `engine.js?v=20261207b`, `kviz.js?v=20261207d`.
- **Výsledok, prechod (7. 12., text):** nový text podľa Granuly (nové granule, dávka psa v úvode, poradie bodov: zásoba, citlivé trávenie, tempo podľa trávenia, váženie s príkladom), bez odkazu na blog (nestratiť košík). Meno psa vždy s veľkým začiatočným písmenom (kviz.js aj `AnswersSchema`).
- **Handover podpory (7. 12.):** `content/blog/PODPORA-HANDOVER.md` pre novú session na podporné články (technika, redakcia, rozsah, zdroje faktov, pravidlá jazyka); odkaz z `content/blog/CLAUDE.md`.
- **Úvodná stránka, Bezodná Granula (7. 12.):** nová sekcia bez modrého pozadia: „Granule vypusť z hlavy.“, 3 kroky (výpočet, pripomienka a doručenie ~4 dni vopred, Granula Portál), príklad časovej osi 9 kg / 240 g = 37 dní, výhody s vysvetlením, CTA „Spočítaj dávku pre svojho psa“. `granula.css?v=20261207e`.
- **Súhrn objednávky, doprava (7. 12.):** pri Bezodnej Granule je doprava zvýraznená modrou ako zľava, s prečiarknutou jednorazovou cenou („Doprava na výdajné miesto ~~3,90 €~~ zadarmo“, kuriér ~~5,90 €~~ 1,90 €), aj na stránke platby. `kviz.js?v=20261207f`.
- **Objednávka, typ nákupu (7. 12.):** oranžová fajka vo vybranej voľbe; „i“ pri Bezodnej Granule otvorí vysvetlenie (predtým trvalo otvorené): predplatné (subscribe & save), dni podľa dávky psa, odoslanie ~7 dní pred minutím + e-mail pred platbou, zmeny v portáli bez viazanosti, 10 % zľava a doprava na výdajné miesto zadarmo. `kviz.js?v=20261207g`.
- **Úvodná stránka, Bezodná Granula v2 (7. 12.):** podľa návrhu Granuly: „Predplatné“, veľký nadpis Bezodná Granula, „Granule vypusť z hlavy.“, oranžové nekonečno s textom, ktorý sa pomaly posúva (SVG textPath + requestAnimationFrame, stojí pri prefers-reduced-motion a mimo obrazovky), 3 karty s číslom, modrou ikonou a štítkami (−10 %, 0 € doprava, bez viazanosti), CTA „Nájdi granule“. `granula.css?v=20261207f`.
- **Bezodná Granula v3 (7. 12.):** presne podľa HTML návrhu Granuly (desktop aj mobil): nekonečno s prekrížením (horný pás nad spodným), frázy a hviezdičky sa posúvajú cez SVG SMIL (bez JS), ikony a rozmery kariet z návrhu. `granula.css?v=20261207g`.
- **Úvodná stránka, navigácia sekcií (7. 12.):** pridaná položka „Bezodná Granula“ (#bezodna) medzi „My vs. bežné granule“ a „Otázky“.
- **Pásky (8. 12.):** všetky pásky idú rovnako 30 px/s (site.js dopočíta animation-duration zo šírky, aj po zmene veľkosti okna a načítaní písma). `site.js?v=20261208`.
- **Recenzie (8. 12.):** pri foto recenziách bez obrázka balenia, štítok s menom psa a majiteľa menší a len na šírku textu. `reviews.js?v=20261208`, `granula.css?v=20261208`.
- **Názvy (8. 12., SPEC §10.41):** všade pre zákazníka „Bezodná Granula“ a „Granula Portál“, načasovanie „odošleme približne 7 dní predtým“: horná lišta (mobil „Bezodná Granula: výdajné miesto 0 €“), produkt, výsledok, súhrn a platba, FAQ, Podpora, odstúpenie, Granula Portál (titulok, texty, tlačidlá, hlášky v `lib/ucet/actions.ts`), všetky e-maily (HTML aj textová verzia, `npm run emails`). Testy upravené na nové texty.
