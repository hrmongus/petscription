# Blog Granula — štýl a feedback

Živý dokument. Sem sa zapisuje **všeobecný feedback** od používateľa (tón, hlas, štruktúra, čo nerobiť), ktorý platí pre všetky články, nielen pre jeden. Je záväzný a **má prednosť** pred všeobecnými pravidlami v `CLAUDE.md`, ak sa s nimi bije.

## Ako sa s týmto súborom pracuje

- Pred písaním alebo úpravou článku si ho prečítaj celý.
- Keď používateľ dá feedback, rozlíš:
  - **Všeobecný** (platí pre ďalšie články: tón, slová, dĺžka, štruktúra, typ obrázkov…) → zapíš ho sem do správnej sekcie ako krátke pravidlo, ideálne s príkladom „takto nie / takto áno“, a pridaj dátum. Potom ho uplatni na **všetky existujúce koncepty** (nie publikované bez súhlasu) a v každom upravenom článku daj záznam do `changelog`.
  - **Konkrétny** (len tento článok, napr. fakt, poradie sekcií) → uprav len článok, sem nezapisuj.
  - Keď si nie si istý, spýtaj sa: „Platí to pre všetky články?“
- Pravidlo neprepisuj ticho. Keď nový feedback mení staršie pravidlo, staré prepíš a pri novom uveď dátum.
- Píš stručne. Jedno pravidlo = jedna odrážka.

## Kontrolný zoznam pre každý ďalší článok (redakcia, 2026-11-30)

Všetky pravidlá, ktoré platili pri prvých 3 publikovaných článkoch, platia pre všetky ostatné. Koncepty sa neprepisujú hromadne vopred: zoznam uplatni na článok vo chvíli, keď sa naň začne pracovať, a návrhy najprv ukáž redakcii v chate.

1. **Zámer článku pre značku:** najprv si ujasni, prečo článok píšeme a čo má čitateľ o Granule pochopiť. Článok nesmie škodiť značke ani spochybňovať náš produkt.
2. **Postoj k múčke a vedľajším produktom** (sekcia Čo nerobiť): žiadne „nie je automaticky zlá“, „nie je dôvod na poplach“ ani „výhody múčky“.
3. **Odporúčania autorky (veterinárky)** majú prednosť pred všeobecnými zdrojmi: prechod na nové krmivo **2–3 týždne** pre každého psa (citlivý pes 4–6 týždňov), pri hnačke **k veterinárovi už po 1 dni** (malé plemená môžu dostať zápal). Píš ich ako naše odporúčanie, nie ako výsledok štúdie.
4. **Jazyk:** prirodzená slovenčina, žiadna „slovenská maďarčina“, žiadne „čulý“, kroky ľudskými vetami. Pred odovzdaním samostatná štylistická korektúra celého článku.
5. **Zdroje** pri prvej zmienke predstav (kto to je a prečo mu veriť), ustálenými opismi.
6. **Hinty z veterinárnej praxe:** aspoň 2, len všeobecné a podložené zdrojom.
7. **Ponuky:** sľubujú len to, čo dotazník naozaj robí (napr. „druh aj percento“ pri mäse, nie „formu“).
8. **Fakty o našich receptúrach** over v `public/granula/engine.js` (zloženie). Zoznam všetkých receptúr nevypisuj (prezrádza ich počet), stačia 2–3 príklady.
9. **Obrázky:** realistické, „fotka z iPhonu 13“, nikdy nie AI vzhľad. Postup v sekcii Obrázky, grafy, ponuky.

## Jazyk: prirodzená slovenčina (NAJDÔLEŽITEJŠIE)

Najväčší problém prvých konceptov (review 2026-11-18): text znel ako doslovný preklad z angličtiny, ťažko sa čítal a niektoré vety nedávali zmysel. Platí:

- **Píš po slovensky od začiatku, neprekladaj.** Zo zdroja si vezmi fakt, zavri ho a napíš vetu tak, ako by ju povedal Slovák kamarátovi pri prechádzke so psom.
- **Test nahlas:** každú vetu si prečítaj nahlas. Keď ju treba čítať dvakrát, je zlá. Prepíš ju.
- **Krátke vety, jedna myšlienka.** Radšej dve krátke vety ako jedna s tromi čiarkami a vloženou vedľajšou vetou.
- **Čitateľ je majiteľ psa, nie veterinár.** Najprv povedz, čo to znamená preňho a čo má urobiť. Čísla a štúdie až potom a len toľko, koľko treba.
- **Žiadne kalky z angličtiny.** Typické chyby a náhrady:
  - „X je za svrbením“ → „svrbenie spôsobuje X“
  - „svrbiaci pes“, „pes svrbí“ → „pes, ktorého trápi svrbenie“, „psa začalo svrbieť“
  - „Pre majiteľa je dôležitejšie iné:“ → povedz rovno, čo je dôležité
  - „blšie uhryznutie“ → „uhryznutie blchou“
  - „istotu dá až…“ → „s istotou to potvrdí až…“
  - „nebol lepší ako náhoda“ → „výsledky boli náhodné“
  - „po jednej“ (suroviny) → „jednu po druhej“
  - „kuracie vajcia“ → „slepačie vajcia“
  - „plnáč“ (preklad „filler“) → „výplň“, „lacná výplň“ (redakcia, 2026-12-09)
  - „čulý“, „inak čulý“ → „správa sa normálne“, „správa sa ako zvyčajne“ (keď ide o to, že pes nie je apatický); v tabuľkách a krátkych výpočtoch „aktívny“, prípadne „aktívny ako vždy“. Nezopakuj „normálne“ ani „zvyčajne“ v jednej vete. (redakcia, 2026-11-24)
  - „Zo všetkých psov u veterinára má kožnú alergiu na krmivo len 1 až 2 %, zo svrbiacich psov 9 až 40 %“ → nezrozumiteľné; rozdeľ: „Alergiu na krmivo má len 1–2 % psov, ktorých prinesú k veterinárovi. Medzi psami, ktorých trápi svrbenie, je to 9–40 %.“
- **Správne slová:** labka → labky, labiek (nie „láp“). Pes → psy (nie „psi“ pri zvieratách, ak to nie je ustálené), nadpisy gramaticky: „Na aké krmivo sú psy najčastejšie alergické?“
- **Žiadne zbytočné slová v nadpisoch** („Ako často je za svrbením psa…“ → „Ako často spôsobuje svrbenie alergia na krmivo?“).
- **Rozpätia s pomlčkou:** „1–2 %“, „9–40 %“, nie „1 až 2 %“. V zozname daj číslo na začiatok: „1–2 % zo všetkých psov…“.
- **Kroky začínaj jednoduchým slovesom:** „Dodržuj diétu“, „Nasaď späť pôvodné krmivo“, nie „Krm len diétu“, „Vráť pôvodné krmivo“.
- **Žiadna „slovenská maďarčina“:** kroky a rady nepíš strnulým rozkazom, ktorý znie ako preklad. Píš ich, ako by to povedal človek. Slovosled vždy podľa slovenskej gramatiky (redakcia, 2026-11-24):
  - „Vráť sa k starému krmivu.“ → „Daj psovi znova staré krmivo.“
  - „Daj psovi stále čerstvú vodu.“ → „Uisti sa, že má pes stále čerstvú vodu.“
  - „Začni nový prechod pomalšie.“ → „Na nové granule prechádzaj pomaly.“
  - „Ak pes je viackrát denne…“ → „Ak psa kŕmiš viackrát denne…“
  - „Zloženie sa radí podľa hmotnosti.“ → „Suroviny sú v zložení zoradené podľa hmotnosti.“
  - „Hnačka spolu so zvracaním psa odvodní rýchlejšie.“ → „Keď pes popri hnačke aj zvracia, rýchlejšie sa odvodní.“
- Pred odovzdaním urob **jazykovú korektúru celého článku** zvlášť od faktov: prirodzenosť, gramatika, zrozumiteľnosť.

- **Zdroj pri prvej zmienke predstav jednou vložkou:** kto to je a prečo mu veriť. Ďalej v článku stačí krátky názov. Opis nesmie byť prehnaný, musí sedieť s tým, ako sa inštitúcia sama opisuje. Ustálené opisy (redakcia, 2026-11-24):
  - Cornell → „veterinári z Cornellovej univerzity, jednej z najuznávanejších veterinárnych fakúlt v USA“
  - PDSA → „PDSA, najväčšia veterinárna charita v Británii“
  - Tufts (Petfoodology) → „veterinárni špecialisti na výživu z Tuftsovej univerzity v USA“
  - FEDIAF → „FEDIAF, európske združenie výrobcov krmív pre zvieratá“ (vždy povedz, že ide o výrobcov)
  - FDA → „americký úrad pre potraviny a liečivá (FDA)“
  - štúdie → „britská štúdia z roku 2025“, „štúdia na psoch z roku 2022“; podrobnosti ostávajú v poznámke pod čiarou

## Tón a hlas

- Tykanie, priateľsky a priamo, ako kamarát, ktorý rozumie psom a výžive. Odborne, ale ľudskými slovami. (zdroj: dizajn systém)
- Kde sú dôkazy slabé alebo zmiešané, povedz to otvorene, ale jednou vetou, nie odsekom. (zoznam tém, 2026-11-17; review 2026-11-18)
- **„pes“ / „psík“:** väčšinou „pes“. „Psík“ občas smieš, keď to sedí (napr. „ak psíka začalo trápiť svrbenie“), nie v každej vete. Iné zdrobneniny nie (psíček, mňamka, papať). (používateľ, 2026-11-18)
- **„jesť“, nie „žrať“:** pri psovi píš „je“, „zje“, „má chuť do jedla“, nikdy „žerie“. Keď by „je“ splývalo so slovesom byť, preformuluj („je čulý a má chuť do jedla“). (používateľ, 2026-11-18)

- **Autorkou je veterinárka (MVDr. Marcela Glezgová).** V každom jej článku nechaj aspoň 2 krátke „hinty“ z veterinárnej praxe, len **všeobecné a podložené zdrojom článku**: „vo veterinárnej praxi sa bežne odporúča…“, „veterinári preto…“, „veterinár pri tom posudzuje…“. Nepíš vety za autorku („v ambulancii sa stretávame“, „často nájdeme“), príbehy pacientov, citáty ani čísla z „našej praxe“. (redakcia, 2026-11-24)

## Slová a formulácie

- „Granule na mieru“, nikdy „recept na mieru“. (zoznam tém, 2026-11-17)
- Receptúry podľa mäsa, nikdy Puppy/Energy; nikdy počet receptúr. (zoznam tém, 2026-11-17)

## Nadpis (headline)

- **Titulok je najdôležitejšia veta článku.** Nikdy nepreber pracovný názov z backlogu. Napíš skutočný headline: konkrétny, ľudský, s prísľubom pre majiteľa (čo sa dozvie alebo čo vyrieši). Navrhni 3 varianty a vyber najlepší. (review 2026-11-18)

## Štruktúra a dĺžka

- **Telo nezahlcuj technikáliami.** Detaily štúdií (počet psov, metodika, kto financoval, rozpätia, autori, výhrady) patria do poznámky pod čiarou `[^id]` alebo do malej poznámky (odsek začínajúci `^ `). V tele ostane zrozumiteľný záver a krátky odkaz na zdroj. (review 2026-11-18)
- **Najdôležitejšiu vetu sekcie zvýrazni** `==takto==` (1× za sekciu, len skutočne kľúčovú informáciu). (review 2026-11-18)
- Kratšie je lepšie. Dlhý článok málokto dočíta; čo nie je pre majiteľa potrebné, vyhoď alebo daj do poznámky. (review 2026-11-18)
- Blok pod titulkom sa volá „Sumár“ (robí build). Kľúčové body v ňom musia byť jednoduché vety, ktorým rozumie každý na prvé prečítanie. (review 2026-11-18)

## Obrázky, grafy, ponuky

- **Ponuka predáva prínos, nie ovládanie dotazníka.** Nepíš názvy volieb ani tlačidiel („zaškrtni Nesedí mu každé mäso“, „cez Netoleruje tento typ proteínu porovnáš…“). Napíš, čo majiteľ získa (napr. „Granule vyberieme podľa toho, čo tvoj pes potrebuje, a dennú dávku spočítame na gramy.“). Prínos musí byť pravdivý: nesľubuj funkciu, ktorú dotazník nemá. Štítok ponuky je „Granule na mieru“ (robí build). (review 2026-11-18)
- **Ponuky:** 1 v prvej polovici článku (za sekciou, s ktorou súvisí) + záverečná pod zhrnutím (build ju dáva nad zdroje). Viac nie; na konci článku je ich málokto uvidí. (review 2026-11-18)
- **Každá ponuka má vizuál, ktorý zaujme.** Bez `obrazok:` ho build doplní sám: vejár troch balení granúl (nesľubuje konkrétnu receptúru). Vlastný `obrazok:` (konkrétne balenie, grafika) daj len vtedy, keď presne sedí s textom ponuky (monoproteín → len receptúra s `monoprotein: true`). (používateľ + redakcia, 2026-11-18)
- Ponuka nesľubuje konkrétnu receptúru, ak ju dotazník nemusí vybrať (pravidlá R1–R10 majú poradie). (redakcia, 2026-11-18)

- **Realistické obrázky (redakcia, 2026-11-24 až 30):** kolegyňa generuje v Higgsfielde podľa promptov od Claude. Prvý obrázok článku generuj **len z textu, nikdy so starou AI predlohou ako referenciou** (preberie AI vzhľad). Ďalšie obrázky článku generuj s týmto novým realistickým obrázkom ako referenciou (rovnaký pes, osoba, byt). Do promptu: amatérska fotka z iPhonu 13 (Smart HDR, presvetlené okno, jemný šum, trochu nakrivo), pohľad zhora z výšky stojaceho človeka, slnko z okna a tmavšia zvyšná miestnosť, bežné veci v pozadí, uprataný ale obývaný byt (nie starý ani špinavý), drobné prirodzené nedokonalosti, nič aranžované. Pozor na ruky (musia niečo držať), zdvojené predmety a vymyslený text. Formát: hlavná fotka 16:9, fotky v texte 3:2 (pri prompte ho vždy uveď). Etiketu nech AI nechá prázdnu bielu; skutočné zloženie (vyrenderovaná etiketa z `engine.js`) na ňu vloží Claude perspektívnou transformáciou a zladí farbu papiera, tiene a šum s fotkou. Na neznačkovom balení nepíš v popise, že ide o náš obal.

## Čo nerobiť

- **Postoj značky k múčke (redakcia, 2026-11-25):** mäsová múčka a nepomenované „vedľajšie živočíšne produkty“ do kvalitných granúl nepatria (pomleté zvyšky, z obalu nikto nezistí, čo v nich je, pre nás surovina najnižšej kvality). Čerstvé a sušené mäso sú to isté pomenované mäso, líšia sa vodou. Píš to slušne, s dôvodmi a zdrojmi, nikdy nie o konkrétnej značke. Slovo „odpad“ nepíš ako fakt. Na pomenované vnútornosti s percentom (napr. kuracia pečeň) neútoč, sú v našich receptúrach.

- Nepíš verejne nič, čo spochybňuje schválené tvrdenie o produkte (napr. výklad slova „čerstvé“ pri „Čerstvé mäso“). Rozpor nahlás používateľovi. (používateľ, 2026-11-18)

- Nepíš o produkte nič, čo web reálne nerobí (napr. prechodový plán v zásielke, zákaznícka podpora), ani to, čo je len v pláne. (redakcia, 2026-11-18)
- Verejne nepíš o slabinách produktu, ktoré patria do vývoja (napr. „táto voľba v dotazníku nič nemení“). Nahlás ich používateľovi. (redakcia, 2026-11-18)
- Neuvádzaj súčet percent mäsa ani iné marketingové číslo, ktoré nie je doslova v zložení. (redakcia, 2026-11-18)

## Komunikácia s používateľom

- Keď v chate spomínaš článok, používaj jeho **názov** (titulok), nie kód z backlogu (F3, A1…). Kód môžeš pridať do zátvorky. (používateľ, 2026-11-18)

## Feedback z review (chronologicky)

_Sem zapisuj všeobecný feedback v poradí, ako prišiel: dátum, čo používateľ povedal, ktoré pravidlo vyššie z toho vzniklo._

- **2026-11-18, review F6 (ručné poznámky v PDF + správa):** „Najväčší problém je, že to znie ako doslovný preklad z angličtiny, ťažko sa to číta, niektoré vety nedávajú zmysel. Treba to skorigovať v slovenčine.“ Ďalej: titulok je len pracovný názov z backlogu; „Krátka odpoveď“ → „Sumár“; „láp“ → „labiek“; kľúčové body zjednodušiť; percentá na začiatok, „až“ → pomlčka; technikálie do poznámok pod čiarou; zvýrazniť najdôležitejšie; ponuka bez názvov volieb dotazníka, štítok „Granule na mieru“; záverečná ponuka nad zdroje; história zmien zo stránky preč; dlhý článok s viacerými ponukami málokto dočíta. → sekcie Jazyk, Nadpis, Štruktúra, Obrázky/ponuky vyššie.
- **2026-11-18, odpovede na otvorené otázky:** v článku o čerstvom mäse vyhodiť vetu o význame „čerstvé“ (stret so schváleným tvrdením); „je“ namiesto „žerie“; väčšinou „psa“, občas „psíka“; viditeľnú históriu zmien nevracať; v chate spomínať články názvom. → Tón a hlas, Čo nerobiť, Komunikácia.
- **2026-11-18:** „Ten offer vždy potrebuje vizuál ako balenie granúl alebo grafiku alebo niečo, čo zaujme.“ → predvolený vejár balení v builde, pravidlo v Obrázky, grafy, ponuky.
- **2026-11-24, redakcia (sumár článku o hnačke):** veta „Ak je pes inak čulý, zvyčajne odznie za 1–3 dni.“ nedávala zmysel (nejasné, čo odznie; „inak čulý“ znie ako preklad). → „čulý“ nahradené v sekcii Jazyk, opravené vo všetkých konceptoch.
- **2026-11-24, redakcia (článok o hnačke):** „Vždy vysvetliť v skratke ten zdroj, prečo je relevantný… nech to znie prirodzene a odborne.“ → pravidlo o predstavení zdroja v sekcii Jazyk, uplatnené vo všetkých konceptoch.
- **2026-11-24, redakcia:** „Autorom týchto blogov bude veterinárka, texty by mali obsahovať malé hinty, že to píše veterinárka.“ Redakcia povolila aj vety z pohľadu ambulancie s potvrdením autorky. → pravidlo v sekcii Tón a hlas, uplatnené v 9 konceptoch autorky.
- **2026-11-24, redakcia:** hinty len všeobecné (typ A), aspoň 2 v každom článku; vety z pohľadu ambulancie (typ B) vymazať. → pravidlo v sekcii Tón a hlas upravené.
- **2026-11-24, redakcia:** „Veľa viet vyznie strašne divne (pomaďarčene)… vyslovene sa drž slovenskej gramatiky.“ → pravidlo „Žiadna slovenská maďarčina“ v sekcii Jazyk; 37 opráv v troch článkoch.
- **2026-11-25, redakcia (článok o mäse):** cieľ článku: čerstvé a sušené mäso sú v poriadku a skoro to isté, múčka je nekvalitná a do dobrých granúl nepatrí; autorka je silno proti múčke a vedľajším produktom. → postoj značky v sekcii Čo nerobiť.
