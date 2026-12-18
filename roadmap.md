# Automatické zmiznutie ukončenej jazdy
- [x] Súkromné upozornenie bez údajov obnoví mapy po zmene stavu; ukončené a zrušené jazdy zmiznú bez rozšírenia prístupov. Pätnásť testov prešlo; otvorená mapa so simulovaným ukončením odstránila profilovku aj otvorený detail bez obnovenia stránky. Skutočná jazda nebola ukončená.

# Pavlova jazda na živej mape
- [x] Mapa zahŕňa aj jazdu active s polohou zaznamenanou po odchode, bez zmeny stavu jazdy či rezervácií; posledná poloha nie je označená ako čerstvá. Skutočná jazda Pavla Dominka Kysucký Lieskovec → Beluša overená v prihlásenej mape. Detail je pod mapou, aby nezakrýval vodiča. Sedem testov prešlo.

# Oprava živej mapy cestujúceho
- [x] Prebiehajúce jazdy majú samostatné načítanie bez filtrov miest, kategórie a rezervačného času; posledná poloha zostáva viditeľná a po pripojení sa obnoví. Päť testov a prihlásená mapa so simulovanou plnou jazdou, novou trasou a obnovením polohy prešli na počítači aj telefóne. Momentálne nie je žiadna skutočná prebiehajúca jazda; fyzický pohyb vodiča nebol overený.

# Faktúry v administrácii
- [x] Čísla faktúr sú iba číselné v postupnosti za rok podľa šablóny 20260004, rovnako v PDF, ZIP, CSV a názvoch súborov; existujúce číslo ostáva upraviteľné. Dvanásť testov prešlo, prihlásená administrácia stiahla PDF aj ZIP, vizuálna kontrola PDF bez prekrývania či orezania. Nasadený server pri skutočnej novembrovej platbe priradil 20260004; žiadna platba sa nezmenila.
- [x] Názov PDF je Faktúra; každá platba má samostatný upraviteľný dátum vyhotovenia predvolený podľa slovenského dátumu platby. Overené dve rozdielne platby v stiahnutom ZIP-e aj CSV, samostatné PDF a 11 testov; PDF vizuálne bez prekrývania či orezania.
- [x] V administrácii Faktúry a daňový export: jednotlivé PDF a ZIP s CSV, potvrdené firemné údaje a DPH, stabilné upraviteľné čísla a kontrola dátumu. Prihlásená administrácia so skúšobnými platbami stiahla oba súbory; PDF vizuálne aj obsahovo overené, telefón bez pretečenia. Refundácie, iné meny a platby nad 100 € sa vynechávajú s vysvetlením; export nie je účtovná evidencia. Zverejnenie na takeme.sk čaká na používateľa.

# Uzatvorenie požiadavky po nástupe
- [x] Po overení PIN-u sa uzatvorí súvisiaca požiadavka, ostatné dni a cestujúci zostanú zachované. Serverová skúška overila nesprávny/správny/opakovaný PIN, ponuku, schválenie, dátum a vystúpenie; otvorený zoznam skúšobného cestujúceho odstránil požiadavku bez obnovenia stránky. 21 testov prešlo; dočasné jazdy a požiadavky odstránené. Skutočná jazda ani platba neboli vykonané.

# Ponuka existujúcej jazdy
- [x] Pri Hľadám odvoz sa vyberá vlastná dostupná jazda v daný deň, prednostne podľa úseku; nová jazda je iba voliteľná. Štrnásť testov prešlo; počítač a telefón overili ponuku existujúceho ID so simulovanými údajmi bez novej jazdy či zmeny trasy. Skutočné upozornenie cestujúcemu nebolo odoslané.

# História zmien trasy
- [x] Skutočné časy úprav sa ukladajú automaticky a história sa zobrazuje v zoznamoch jázd. Dočasné serverové skúšky overili opakované zmeny, rovnakú trasu, návrat na pôvodnú a ochranu histórie; testy a telefón/počítač so simulovanou kartou prešli. Skutočná zmena počas jazdy a doručenie živej aktualizácie na druhé zariadenie neboli vykonané.

# Pripojenie v meste na ceste vodiča
- [x] Mapa detailu používa rovnakú uloženú cestnú trasu ako kontrola dosahu; zastarané výpočty sa rušia a neplatná geometria neodmieta mesto. 23 testov prešlo, zostavenie bez chýb; prihlásený detail Piešťany – Bratislava zobrazuje čiaru po cestách. Presná zhoda s Google a konkrétne odmietané mesto čakajú na doplnenie používateľa; rezervácia nebola odoslaná.
- [x] Všeobecne: mesto priamo na uloženej trase je dostupné a chýbajúca cestovná trasa nezamietne nástup/vystúpenie podľa priamky; uložená trasa má naďalej kontrolu max. obchádzky. Na reálnej jazde Lachen → Prašice je Bratislava bez chyby „mimo trasy“ a rezervácia je povolená; nič sa neodoslalo. Štyri kontroly geometrie a 12 regresných testov prešlo.

# Moderný profil
- [x] Zmodernizovaný iba vzhľad profilu: rozloženie, fotografia, odznaky, údaje a odkazy. Prihlásený profil overený na mobile, tablete a počítači aj v tmavej téme bez pretečenia; upozornenia sa rozbalia/zavrú, ponuka rolí a formulár fungujú, návod sa otvorí, dialóg mazania bezpečne zrušený. Tri testy odkazov prešli, zostavenie bez chýb; účet, fotografia ani uložené nastavenia neboli menené.

# Modernejšie hlavné obrazovky
- [x] Zmenený iba vzhľad vodiča a cestujúceho; prihlásené obrazovky overené na telefóne, tablete a počítači bez pretečenia, mapy aj reálne jazdy sa načítajú. Otvorenie existujúceho detailu a formulára novej jazdy funguje, tmavé zobrazenie overené, 15 regresných testov prešlo; rezervácie, platby ani zdieľanie GPS neboli vykonané.

# Otvorenie hromadného upozornenia
# Modernejší návod
- [x] Návod má interaktívne kroky pre obe roly, zväčšenie obrázkov appky, aktuálne vysvetlenie platieb, otázky a PDF odkazy. Prihlásené prepínanie krokov, obe roly, zväčšenie a mobil bez pretečenia overené; 15 regresných testov prešlo, zostavenie bez chýb.
# Viac rezervácií
- [x] Zlepšiť Ako to funguje: jasný nástup/výstup, schválenie, PIN a samostatné platby; doplniť odkazy na hľadanie.
- [x] Pridať overené reálne trasy pre neprihlásených a aktuálne jazdy pre prihlásených. Overený prechod na skutočný detail, mobil bez pretečenia, 15 testov prešlo; rezervácia ani platba neboli vykonané.
- [x] Pridať potvrdený Facebook na úvodnú stránku aj Ako to funguje.
- [ ] Pridať Instagram — čaká na oficiálnu adresu od používateľa.

- [x] GPS ukončenie odstránené, celú jazdu ukončuje „Som v cieli“ s potvrdením; dva testy overujú polohu v Banskej Bystrici bez automatického dokončenia a manuálne potvrdenie bez GPS. Zostavenie bez chýb. Prihlásený účet nemá jazdu, preto nebolo vykonané ukončenie skutočnej jazdy.
- [x] Obsadenie sedadiel po úsekoch: serverová kapacita, jednotné rezervácie, automatické počty a označenie čiastočných miest. Osem matematických kontrol a 15 regresných testov prešlo; databázová skúška prijala nadväzujúce úseky, odmietla prekrývanie a opakované vystúpenie nezvýšilo kapacitu. Zostavenie bez chýb; dočasná jazda odstránená.
- [x] Prihlásený cestujúci rezervoval Nitra – Košice; vodič prijal žiadosť a po skúšobnom nastavení nástupu potvrdil vystúpenie cez obrazovku, kapacita sa vrátila presne na 1. Hľadanie aj cestujúci zobrazili voľný Bratislava – Nitra a skryli obsadenú celú trasu; stránky miest a dvojíc trás používajú úsekovú dostupnosť. Overené telefón/počítač v oboch témach, 19 regresných testov a sedem kapacitných kontrol prešlo. Nová platba kartou a reálna jazda neboli vykonané; skúšobné údaje odstránené.
- [x] Na žiadosť používateľa spresnená kontrola pripomienok na každú minútu (približne 30 minút pred odchodom); bežné správy neobsahujú skúšobný text a dočasné skúšobné správy sú odstránené. Používateľ potvrdil prijatie upozornenia na telefóne.
- [x] Pripomienka 30 minút pred odchodom vodičovi aj potvrdeným cestujúcim, kontrola každých 5 minút a jedinečný záznam na jazdu/osobu/čas odchodu; osem časových testov a tri testy odkazov prešli. Prvý pravidelný beh uspel a vytvoril dve pripomienky; používateľ nemôže spúšťať odosielanie ani čítať interné záznamy, zostavenie bez chýb. Prijatie systémového push na telefóne nebolo overené.
- [x] Opakované spustenie vrátilo 0 nových pripomienok. Skúšobná správa čitateľná na počítači v svetlom aj tmavom zobrazení; skúšobné údaje odstránené. Kontrolu mobilného otvorenia a zatvorenia prerušilo nestabilné skúšobné prihlásenie; prijatie systémového push a otvorenie vodičovej/cestujúceho jazdy z telefónu zostávajú neoverené.
- [x] Kliknutie na nové push upozornenie otvorí konkrétnu celú správu, aj mimo posledných 20 upozornení; cieľ sa zachová pri prihlásení.
- [x] Tri automatické testy prešli a zostavenie je bez chýb. Prihlásená stránka načítala celú správu; úplné vizuálne overenie prerušila výzva na zapnutie push a nestabilné skúšobné prihlásenie. Skúšobné správy odstránené. Skutočný klik na systémové upozornenie telefónu nebol vykonaný.

# Spiatočná jazda
- [x] Predvyplniť obrátenú trasu vodiča a zastávky v existujúcom formulári, zachovať kategóriu a nastavenia.
- [x] Štyri testy prešli; prihlásený vodič vytvoril spiatočnú jazdu s obrátenou trasou a zastávkou, uloženie overené na detaile, skúšobná jazda odstránená. Telefón bez vodorovného pretečenia a zostavenie bez chýb.

# Payment text consistency
- [x] Correct registration FAQ and all language versions.
- [x] Audit and update obsolete payment text throughout passenger, driver, legal and admin screens, payment receipts and public summaries; hide obsolete wallet bonus and settings.
- [x] Verify all four FAQs and legal pages in the browser, 17 targeted tests, and current build OK. No live payment was made.

# Driver languages on ride cards
- [x] Show saved driver languages on passenger and search ride cards without hiding them on mobile.
- [x] Verify both lists with an eight-language test ride at phone width, no horizontal overflow, and current build OK.
# Facebook náhľad zdieľanej jazdy
- [x] Zobraziť vo Facebook skupine trasu, opis a obrázok pri zdieľanom odkaze jazdy.
- [x] Overiť verejný náhľad a presmerovanie na konkrétnu jazdu.

# Rozbeh TakeMe
- [x] Overiť zapnuté upozornenia, návštevnosť a rezervácie.
- [x] Pripraviť konkrétny 14-dňový postup a prirodzené texty na získanie prvých vodičov a cestujúcich.

# Firemný benefit cez pozvánku
- [ ] Registrácia firmy a pozvánka pre ľubovoľný overený email, pripojenie/odpojenie firemného režimu.
- [ ] HR iba súhrn jázd, odhad CO₂ a fakturačný podklad; oddelené cesty a bezpečná rezervácia v limitoch.
- [ ] Overiť pravidlá, prihlásený postup a aktuálne zostavenie.

# Prehľad hľadaní a rezervácií
- [x] Pridať meranie hľadaní a prázdnych výsledkov bez presných polôh.
- [x] Pridať administrátorský súhrn a overiť prihlásené zobrazenie; 4 testy prešli, skúšobné hľadanie sa zobrazilo a mobil nemá vodorovné pretečenie.

# Viditeľnosť aktívnych jázd
- [x] Odstrániť časové skrývanie aktívnych jázd zo zoznamov; Pavlova jazda je viditeľná v prihlásenom vyhľadávaní, 4 testy prešli. Rezervačné a automatické ukončovacie pravidlá zostali bez zmeny.

# Poloha pri pripojení po odchode
- [x] Vysvetliť blokovanie nových žiadostí bez LIVE bez tvrdenia, že jazda skončila; zobraziť dostupnú poslednú polohu s časom, inak oznámiť nedostupnosť. Prihlásený detail reálnej jazdy overený, 4 testy prešli a zostavenie je bez chýb.

# Pripojenie bez LIVE
- [x] Odstrániť časové blokovanie z formulára, platobnej funkcie a bežnej aj firemnej rezervácie; ponechať ochranu ukončených a zrušených jázd aj dostupných miest. Deväť testov prešlo.

# Posledná obec a prejdený nástup
- [x] Zobraziť iba obec/mesto s časom uloženej polohy aj po zatvorení appky.
- [x] Zablokovať už prejdený nástup pred platbou aj pri odoslaní rezervácie bez požiadavky LIVE; pri posune počas platby uvoľniť blokáciu alebo refundovať poplatok.
- [x] Overiť geometriu proti skutočnému serveru a prihlásený formulár s vybraným nástupom. Skutočný pohyb vodiča a platba/refundácia kartou neboli vykonané.

# Formulár jazdy bez posúvania a s mapou na kliknutie
- [x] Odstrániť automatické posúvanie k mape pri vypĺňaní a mapu nahradiť tlačidlom, ktoré ju otvorí.
- [x] Overiť na telefóne: vypísanie trasy neposunie stránku, mapa sa otvorí z tlačidla a po zatvorení zostáva rovnaké miesto; dva strážne testy prešli a zostavenie je bez chýb.

# Spodné menu sa schová pri rolovaní
- [x] Mobilné spodné menu zmizne pri rolovaní dole a vráti sa, keď človek rolbuje hore alebo sa vráti na začiatok stránky.
- [x] Overené na telefóne (390×700) na Vytvoriť jazdu: hore viditeľné, po rolovaní dole skryté, po rolovaní hore zase viditeľné; 5 testov prešlo, spolu 88/88, zostavenie bez chýb.

# Meranie pridania appky na plochu
- [x] Merať prvú zistenú inštaláciu a otvorenie z plochy cez vstavanú analytiku so súhlasom, bez osobných údajov; počet je pozorovaný od nasadenia, nie historický počet ľudí.
- [x] Šesť testov overilo Android udalosť, iPhone otvorenie, opakovanie, súhlas, GPC aj neskoré načítanie analytiky; v prehliadači overená simulovaná udalosť na existujúcej stránke inštalácie, zostavenie aj oba katalógové záznamy sú platné. Skutočná inštalácia na telefóne a prijatie dát zo zverejnenej appky ešte neboli overené.

# Daňový export presne na cent
- [x] Všetky sumy exportu a potvrdenia o platbe sa počítajú z celých centov, DPH sa rozdeľuje pri každej platbe zvlášť, takže základ dane + DPH = suma poplatku.
- [x] Overené priamo zo Stripe: október 3,00 € (DPH 0,57 €, základ 2,43 €), november 1,00 € (DPH 0,19 €, základ 0,81 €); 103 testov a zostavenie bez chýb.

# Poplatok Stripe v daňovom exporte
- [x] Export zobrazuje aj sumu, ktorú si strhol Stripe (po refundácii úmernie), a zvyšok po jeho poplatku; DPH základ ostáva z celej poplatkovej sumy.
- [x] Overené priamo zo Stripe: október 3,00 € poplatkov, Stripe 0,81 €, zvyšok 2,19 €; november 1,00 €, Stripe 0,27 €, zvyšok 0,73 €. 104 testov a zostavenie bez chýb.

# Zmena cesty počas jazdy
- [x] Vodič môže vybrať alternatívnu cestu alebo prejazd cez obec/ulicu; cieľ, zastávky, miesta cestujúcich a ceny zostávajú zachované, živá cesta sa ukladá samostatne.
- [x] 12 cielených testov prešlo, mapa aj simulované uloženie overené na počítači a telefóne bez pretečenia; zostavenie bez chýb.
- [ ] Uloženie počas skutočnej jazdy a živé zobrazenie u cestujúceho: účet nemá aktívnu jazdu; simulované overenie nie je náhradou tohto testu.

# Živá mapa prebiehajúcich jázd
- [ ] Na hlavnej obrazovke cestujúceho zobraziť prebiehajúce jazdy, aktuálnu cestnú trasu, čerstvú polohu vodiča a čas poslednej aktualizácie; zdielať živé polohy aj s mapou vyhľadávania. Overiť zmenu trasy, starú polohu, telefón aj počítač.

# Rezervácia viacerých miest
- [x] Výber počtu osôb, uloženie a serverová kontrola kapacity všetkých miest. Integračná skúška prijala skupinu, odmietla preplnenie, zakázala zmenu počtu a overila vrátenie miest aj nadväzujúce úseky; všetky skúšobné údaje boli vrátené späť.
- [x] Cena a poplatok za každé miesto; zdarma iba jedno miesto, aj pri skupinovej platbe. Kredit sa uplatní spolu s overenou platbou a vráti iba raz pri zrušení pred nástupom; firemné jazdy používajú spoločné potvrdenie a limity.
- [x] Počet osôb u vodiča/cestujúceho, 47 testov prešlo, aktuálne zostavenie bez chýb. Prihlásený formulár na počítači a mobile so simulovanou jazdou overil 2/3 miesta, jedno bezplatné miesto, blokovanie 4 osôb a desatinného počtu; vodič aj moje jazdy zobrazili skupinu. Platobné funkcie nasadené; skutočná platba kartou, jej refundácia a firemná rezervácia neboli vykonané. Zverejnenie rozhrania čaká na používateľa.
