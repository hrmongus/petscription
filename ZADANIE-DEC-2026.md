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
| O1 | Overall | „vrece/vrecko“ → „balenie“ všade (web, dotazník, checkout, e-maily, portál) | |
| O2 | Overall | layout na rôznych veľkostiach, veľké monitory (dead space v konfigurátore) | |
| O3 | Landing | sekcia „Bezodná Granula ∞“ za Porovnaním granúl | |
| H1 | Hero | blok „NA MIERU / vypočítaná dávka“ ďalej od deliacej čiary | |
| P1 | Produkt | miniatúry na prvej obrazovke, šípky ‹ › a indikátor ●○○○○ v hlavnom obrázku | |
| P2A | Produkt | porovnávacia tabuľka ako kód, (?) s vysvetlením pri každom kritériu | |
| P2B | Produkt | stĺpec Granula: milk pozadie, oranžové fajky, zjednotený s ostatnými | |
| P2C | Produkt | väčšie a rozoznateľnejšie ikony kritérií | |
| P3A | Produkt | popup garancie bez rámika o prvej objednávke (hotové 30. 11.) | |
| P3B | Produkt | popup garancie: šípka späť vľavo hore (hotové 30. 11.) | |
| R1 | Recenzie | zastavenie kliknutím, nie hoverom (hotové 30. 11.) | |
| C1 | Porovnanie | poznámka: „priemerné granule“, bez „lacné“ a „regál“ | |
| C2 | Porovnanie | „Rozrež vrecko, uvidíš rozdiel“ → „Na obsahu záleží“ | |
| N1 | Čo nenájdeš | ponechať dve prekrížené pásky, spodnú pásku odstrániť | |
| F1 | FAQ | otázka: aké sú veľkosti balení | |
| F2 | FAQ | kto vyrába: iba „v Prešove na východnom Slovensku“ | |
| F3 | FAQ | viac o veterinároch, konfigurátor na základe veterinárnych štúdií, ako funguje | |
| F4 | FAQ | prechod na nové granule podrobne + odkaz na blog + PDF návod ku každému baleniu | |
| F5 | FAQ | celkovo viac detailov | |
| FT1 | Footer | odstrániť odkaz „Doprava“ | |
| FT2 | Footer | odkazy IG, FB, TT | |
| K1 | Konfigurátor | bežný deň: Neaktívny / Mierne aktívny / Aktívny / Super aktívny | |
| K2A | Konfigurátor | preklep v podnadpise alergií | |
| K2B | Konfigurátor | „Nemá alergie“ + „Neviem“ (rovnaká hodnota) | |
| K2C | Konfigurátor | „Iné“ s voľným textom, AI vylúči receptúry so surovinou | |
| K3 | Konfigurátor | poradie: najprv Alergie, potom „Na čo sa máme zamerať“ | |
| K4 | Konfigurátor | „Na čo sa máme zamerať“ + „Zápach“ | |
| RS1 | Výsledok | odstrániť „{Meno} neznáša tento proteín?“ | |
| RS2 | Výsledok | odstrániť „Ako kŕmiť prvé 2 týždne“ | |
| RS3 | Výsledok | sekcia „Ako prejsť na nové granule“ + blok FREE PDF Guide | |
| RS4 | Výsledok | v tlačidlách veľkostí väčší údaj „vydrží X dní“ | |
| RS5 | Výsledok | odporúčaná veľkosť = najbližšie k 30 dňom | |
| D1 | Objednávka | „Predplatné“ → „Bezodná Granula“ + „Ďalšie balenie pošleme skôr, než to súčasné dôjde.“ | |
| D2 | Objednávka | vysvetlenie trvalo otvorené pod tlačidlom, nový obsah + odznaky | |
| D3 | Objednávka | kroky: 1 Typ nákupu, 2 Kontakt, 3 Doprava | |
| D4 | Objednávka | Kontakt: Meno, Priezvisko, E-mail, Telefón | |
| D5 | Objednávka | Doprava: adresa navrchu, výber dopravy pod ňou | |
| D6 | Objednávka | pri e-maile „S týmto e-mailom budeš mať prístup ku Granula Portálu ⓘ“ | |
| D7 | Objednávka | odstrániť políčko pripomenutia nedokončenej objednávky | |
| D8 | Objednávka | pri platbe: súhlas s VOP (povinný), novinky (nepovinný) | |
| S1 | Podpora | e-mail bez otvárania e-mailového klienta | |
| S2 | Podpora | support články + redakcia s tabmi Support / Blog | |

Výstup: PDF so zoznamom zmien (zadanie, odkaz, Before/After desktop + mobil, každá zmena na samostatnej strane).
