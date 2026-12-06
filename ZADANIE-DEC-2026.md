# Granula – zadanie zmien (december 2026): plán zapracovania

Zadanie používateľa 6. 12. 2026. Rozhodnutia k nejasnostiam (odpovede používateľa):
- odporúčaná veľkosť balenia = počet dní **najbližšie k 30** (doslova);
- „Iné“ pri alergiách = **AI cez Claude API** (server, ANTHROPIC_API_KEY vo Verceli); bez kľúča záložné porovnanie so zoznamom surovín;
- porovnávacia tabuľka = **kód v galérii** ako 2. snímka;
- support články = **systém + 1 vzorový článok**, texty dodá používateľ;
- sociálne siete = instagram.com/granula.sk, facebook.com/granula.sk, tiktok.com/@granula.sk;
- súhlas s VOP a marketing = **iba v Stripe** (metadáta platby: čas, verzia textu), bez DB.

| ID | Sekcia | Zmena | Stav |
|---|---|---|---|
| O1 | Overall | „vrece/vrecko“ → „balenie“ všade (web, dotazník, checkout, e-maily, portál) | ✅ hotové |
| O2 | Overall | layout na rôznych veľkostiach, veľké monitory (dead space v konfigurátore) | ✅ hotové |
| O3 | Landing | sekcia „Bezodná Granula ∞“ za Porovnaním granúl | ✅ hotové |
| H1 | Hero | blok „NA MIERU / vypočítaná dávka“ ďalej od deliacej čiary | ✅ hotové |
| P1 | Produkt | miniatúry na prvej obrazovke, šípky ‹ › a indikátor ●○○○○ v hlavnom obrázku | ✅ hotové |
| P2A | Produkt | porovnávacia tabuľka ako kód, (?) s vysvetlením pri každom kritériu | ✅ hotové |
| P2B | Produkt | stĺpec Granula: milk pozadie, oranžové fajky, zjednotený s ostatnými | ✅ hotové |
| P2C | Produkt | väčšie a rozoznateľnejšie ikony kritérií | ✅ hotové |
| P3A | Produkt | popup garancie bez rámika o prvej objednávke (hotové 30. 11.) | ✅ hotové |
| P3B | Produkt | popup garancie: šípka späť vľavo hore (hotové 30. 11.) | ✅ hotové |
| R1 | Recenzie | zastavenie kliknutím, nie hoverom (hotové 30. 11.) | ✅ hotové |
| C1 | Porovnanie | poznámka: „priemerné granule“, bez „lacné“ a „regál“ | ✅ hotové |
| C2 | Porovnanie | „Rozrež vrecko, uvidíš rozdiel“ → „Na obsahu záleží“ | ✅ hotové |
| N1 | Čo nenájdeš | ponechať dve prekrížené pásky, spodnú pásku odstrániť | ✅ hotové |
| F1 | FAQ | otázka: aké sú veľkosti balení | ✅ hotové |
| F2 | FAQ | kto vyrába: iba „v Prešove na východnom Slovensku“ | ✅ hotové |
| F3 | FAQ | viac o veterinároch, konfigurátor na základe veterinárnych štúdií, ako funguje | ✅ hotové |
| F4 | FAQ | prechod na nové granule podrobne + odkaz na blog + PDF návod ku každému baleniu | ✅ hotové |
| F5 | FAQ | celkovo viac detailov | ✅ hotové |
| FT1 | Footer | odstrániť odkaz „Doprava“ | ✅ hotové |
| FT2 | Footer | odkazy IG, FB, TT | ✅ hotové |
| K1 | Konfigurátor | bežný deň: Neaktívny / Mierne aktívny / Aktívny / Super aktívny | ✅ hotové |
| K2A | Konfigurátor | preklep v podnadpise alergií | ✅ hotové |
| K2B | Konfigurátor | „Nemá alergie“ + „Neviem“ (rovnaká hodnota) | ✅ hotové |
| K2C | Konfigurátor | „Iné“ s voľným textom, AI vylúči receptúry so surovinou | ✅ hotové |
| K3 | Konfigurátor | poradie: najprv Alergie, potom „Na čo sa máme zamerať“ | ✅ hotové |
| K4 | Konfigurátor | „Na čo sa máme zamerať“ + „Zápach“ | ✅ hotové |
| RS1 | Výsledok | odstrániť „{Meno} neznáša tento proteín?“ | ✅ hotové |
| RS2 | Výsledok | odstrániť „Ako kŕmiť prvé 2 týždne“ | ✅ hotové |
| RS3 | Výsledok | sekcia „Ako prejsť na nové granule“ + blok FREE PDF Guide | ✅ hotové |
| RS4 | Výsledok | v tlačidlách veľkostí väčší údaj „vydrží X dní“ | ✅ hotové |
| RS5 | Výsledok | odporúčaná veľkosť = najbližšie k 30 dňom | ✅ hotové |
| D1 | Objednávka | „Predplatné“ → „Bezodná Granula“ + „Ďalšie balenie pošleme skôr, než to súčasné dôjde.“ | ✅ hotové |
| D2 | Objednávka | vysvetlenie trvalo otvorené pod tlačidlom, nový obsah + odznaky | ✅ hotové |
| D3 | Objednávka | kroky: 1 Typ nákupu, 2 Kontakt, 3 Doprava | ✅ hotové |
| D4 | Objednávka | Kontakt: Meno, Priezvisko, E-mail, Telefón | ✅ hotové |
| D5 | Objednávka | Doprava: adresa navrchu, výber dopravy pod ňou | ✅ hotové |
| D6 | Objednávka | pri e-maile „S týmto e-mailom budeš mať prístup ku Granula Portálu ⓘ“ | ✅ hotové |
| D7 | Objednávka | odstrániť políčko pripomenutia nedokončenej objednávky | ✅ hotové |
| D8 | Objednávka | pri platbe: súhlas s VOP (povinný), novinky (nepovinný) | ✅ hotové |
| S1 | Podpora | e-mail bez otvárania e-mailového klienta | ✅ hotové |
| S2 | Podpora | support články + redakcia s tabmi Support / Blog | ✅ hotové |

Výstup: PDF so zoznamom zmien (zadanie, odkaz, Before/After desktop + mobil, každá zmena na samostatnej strane).
