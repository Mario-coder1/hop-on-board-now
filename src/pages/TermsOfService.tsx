import {
  ArrowLeft,
  FileText,
  Users,
  CreditCard,
  Car,
  MapPin,
  Shield,
  AlertTriangle,
  Ban,
  RefreshCcw,
  Star,
  Trash2,
  Mail,
  Bell,
  MessageSquare,
  Gavel,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import SEO from "@/components/SEO";

const TermsOfService = () => {
  const navigate = useNavigate();
  const lastUpdated = "13. 10. 2026";

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Obchodné podmienky"
        description="Všeobecné obchodné podmienky platformy TakeMe — pravidlá používania služby zdieľaných jázd."
        path="/terms"
      />
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Späť
        </Button>

        <div className="space-y-8">
          <div className="text-center mb-12">
            <FileText className="w-16 h-16 mx-auto text-primary mb-4" />
            <h1 className="font-display text-4xl font-bold mb-4">Obchodné podmienky</h1>
            <p className="text-muted-foreground">Všeobecné obchodné podmienky používania platformy TakeMe</p>
            <p className="text-sm text-muted-foreground mt-2">Posledná aktualizácia: {lastUpdated}</p>
          </div>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Gavel className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">1. Základné ustanovenia</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">1.1.</strong> Tieto všeobecné obchodné podmienky (ďalej len „VOP")
                upravujú vzťahy medzi prevádzkovateľom platformy TakeMe — spoločnosťou{" "}
                <strong className="text-foreground">Dominko s.r.o.</strong>, so sídlom Brehy 82, 023 13 Čierne, IČO:
                45634521, DIČ: 2023074053, IČ DPH: SK2023074053, zastúpenou konateľom{" "}
                <strong className="text-foreground">Pavolom Dominkom</strong> (ďalej len „prevádzkovateľ", „my",
                „platforma") a používateľmi (ďalej len „používateľ", „vy", „vodič", „spolujazdec").
              </p>
              <p>
                <strong className="text-foreground">1.2.</strong> Platforma TakeMe je sprostredkovateľská služba, ktorá
                umožňuje vodičom ponúkať voľné miesta vo svojich vozidlách a spolujazdcom vyhľadávať a rezervovať tieto
                miesta. <strong className="text-foreground">TakeMe nie je dopravcom ani taxislužbou.</strong> Samotnú
                prepravu uskutočňujú výlučne používatelia medzi sebou na vlastnú zodpovednosť.
              </p>
              <p>
                <strong className="text-foreground">1.3.</strong> Registráciou a používaním platformy potvrdzujete, že
                ste sa oboznámili s týmito VOP a so{" "}
                <a href="/privacy" className="text-primary underline">
                  Zásadami ochrany súkromia
                </a>
                , a že s nimi súhlasíte.
              </p>
              <p>
                <strong className="text-foreground">1.4.</strong> Služba je určená osobám starším ako 16 rokov. Osoby
                mladšie ako 18 rokov môžu službu používať len so súhlasom zákonného zástupcu.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <RefreshCcw className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">
                2. Podmienky zrušenia a vrátenia peňazí (Cancellation &amp; Refund Policy)
              </h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">2.0. Čo sa platí online a čo v hotovosti.</strong> Spolujazdec platí
                online platformě TakeMe <strong className="text-foreground">výhradne rezervačný poplatok</strong>{" "}
                (kap. 6.2). <strong className="text-foreground">Cenu jazdy platí spolujazdec priamo vodičovi v
                hotovosti</strong> v jeho vozidle. Nižšie uvedené pravidlá zrušenia a refundácie sa preto vzťahujú
                výhradne na rezervačný poplatok uhradený online; hotovostné vyrovnanie s vodičom TakeMe
                nesprostredkúva.
              </p>
              <p>
                <strong className="text-foreground">2.1. Zrušenie zo strany spolujazdca.</strong> Spolujazdec môže svoju
                žiadosť / rezerváciu zrušiť kedykoľvek pred fyzickým vyzdvihnutím vodičom. Ak vodič žiadosť ešte
                neschválil, alebo bola schválená a vodič ešte neoznámil príchod (stav <em>pending</em> alebo{" "}
                <em>accepted</em>), spolujazdec má nárok na{" "}
                <strong className="text-foreground">refundáciu 100 %</strong> rezervačného poplatku bez akejkoľvek zrážky.
              </p>
              <p>
                <strong className="text-foreground">2.1a. Zrušenie po príchode vodiča (storno poplatok 50 %).</strong>{" "}
                Ak vodič už dorazil na dohodnuté miesto vyzdvihnutia a označil svoj príchod v aplikácii (stav{" "}
                <em>driver_arrived</em>) a spolujazdec následne rezerváciu zruší, refunduje sa mu len{" "}
                <strong className="text-foreground">50 % rezervačného poplatku</strong>. Zvyšných 50 % predstavuje{" "}
                <strong className="text-foreground">storno poplatok</strong>, ktorý si ponecháva prevádzkovateľ TakeMe za už
                poskytnuté sprostredkovanie (vodič z rezervačného poplatku nedostáva nič). Konkrétnu výšku refundácie môže prevádzkovateľ upraviť v
                nastaveniach platformy; aktuálna hodnota je spolujazdcovi zobrazená v aplikácii pred potvrdením
                zrušenia. Pri zrušení je povinné uviesť dôvod.
              </p>
              <p>
                <strong className="text-foreground">2.1b. Vrátenie bez zrážky.</strong> Pri zrušení rezervácie vopred spolujazdcom, pri odmietnutí žiadosti vodičom, pri zrušení jazdy vodičom alebo ak vodič spolujazdca nevyzdvihne (body 2.1, 2.2, 2.3, 2.10), vracia sa celý rezervačný poplatok bez akejkoľvek zrážky. Pri jazdách s odchodom do 6 dní sa rezervačný poplatok pri rezervácii na karte spolujazdca len zablokuje a strhne sa až po potvrdení nástupu nástupným kódom; ak jazda neprebehne, blokácia sa zruší a peniaze sa uvoľnia na účte spolujazdca (podľa banky zvyčajne do niekoľkých dní).
              </p>

              <p>
                <strong className="text-foreground">2.2. Zrušenie zo strany vodiča.</strong> Ak vodič zamietne žiadosť,
                zruší jazdu, nedostaví sa alebo spolujazdca nenaberie, spolujazdec má nárok na{" "}
                <strong className="text-foreground">refundáciu 100 %</strong> rezervačného poplatku.
              </p>
              <p>
                <strong className="text-foreground">2.3. Neuskutočnená jazda.</strong> Ak vodič spolujazdca nevyzdvihol,
                spolujazdec to musí nahlásiť v aplikácii (Moje cesty → „Vodič ma nevyzdvihol") najneskôr do 24 hodín od
                času odchodu. Po overení nahlásenia platformou (vrátane kontroly, či bol zadaný nástupný kód) bude
                rezervačný poplatok refundovaný v plnej výške. Bez nahlásenia sa refundácia neposkytuje. Nepravdivé
                nahlásenie je porušením podmienok a môže viesť k zablokovaniu účtu.
              </p>
              <p>
                <strong className="text-foreground">2.4. No-show spolujazdca.</strong> Ak sa spolujazdec nedostaví na
                dohodnuté miesto ani po primeranej čakacej dobe (min. 10 minút) a vodič odíde bez neho, jazda sa
                považuje za neuskutočnenú zo strany spolujazdca. V takom prípade{" "}
                <strong className="text-foreground">nárok na refundáciu rezervačného poplatku nevzniká</strong> a
                poplatok si ponecháva prevádzkovateľ TakeMe ako úhradu za sprostredkovanie (vodič z neho nedostáva
                nič). Vodič toto vyriešenie označí v aplikácii po tom, čo potvrdil svoj príchod na miesto nástupu;
                spolujazdec je o odobratí z jazdy upozornený. Pri jazdách s odchodom do 6 dní, kde bol poplatok len
                zablokovaný, sa blokácia po no-show strhne.
               </p>
              <p>
                <strong className="text-foreground">2.5. Zrušenie počas jazdy / po vyzdvihnutí.</strong> Po tom, ako bol
                spolujazdec vodičom označený ako vyzdvihnutý (<em>picked_up</em>), sa sprostredkovanie považuje za
                poskytnuté a <strong className="text-foreground">refundácia už nie je možná</strong>, s výnimkou
                preukázateľného pochybenia vodiča (kap. 2.7). Cenu jazdy si spolujazdec s vodičom vyrovná v hotovosti.
              </p>
              <p>
                <strong className="text-foreground">2.6. Spôsob refundácie.</strong> Všetky refundácie rezervačného
                poplatku prebiehajú výhradne cez platobnú bránu{" "}
                <strong className="text-foreground">Stripe</strong> spätne na tú istú platobnú kartu alebo platobnú
                metódu, ktorou bola platba uhradená. TakeMe{" "}
                <strong className="text-foreground">neuchováva peniaze používateľov</strong> na žiadnych interných
                účtoch a neposkytuje výplatu refundácie v hotovosti ani inou cestou.
              </p>
              <p>
                <strong className="text-foreground">2.7. Reklamácia a mimoriadne prípady.</strong> Ak jazda neprebehla
                podľa dohody (napr. iná trasa, hrubé porušenie povinností vodiča, bezpečnostný incident), spolujazdec
                môže do 14 dní od jazdy podať reklamáciu na{" "}
                <strong className="text-foreground">support@takeme.sk</strong>. Prevádzkovateľ ju posúdi a v
                odôvodnených prípadoch iniciuje čiastočnú alebo plnú refundáciu rezervačného poplatku cez Stripe. Spory
                o hotovostnú platbu za jazdu riešia vodič a spolujazdec medzi sebou.
              </p>
              <p>
                <strong className="text-foreground">2.8. Lehota vrátenia.</strong> Stripe iniciuje refundáciu okamžite;
                suma sa u vydávateľa karty typicky vráti do{" "}
                <strong className="text-foreground">5–10 pracovných dní</strong>. Prevádzkovateľ nezodpovedá za
                oneskorenie spôsobené bankou spolujazdca.
              </p>
              <p>
                <strong className="text-foreground">2.9. Právo spotrebiteľa na odstúpenie od zmluvy.</strong> Vzhľadom
                na to, že služba sprostredkovania zdieľanej jazdy sa poskytuje v konkrétnom termíne (§ 7 ods. 6 písm. k)
                zákona č. 102/2014 Z. z.), spotrebiteľ výslovne súhlasí, že po začatí poskytovania služby v dohodnutom
                čase stráca právo na odstúpenie od zmluvy podľa § 7 ods. 1 uvedeného zákona. Právo na refundáciu podľa
                článkov 2.1–2.7 tým nie je dotknuté.
              </p>
              <p>
                <strong className="text-foreground">2.10. Nárok platformy na poplatok len po overení PIN kódu.</strong>{" "}
                Rezervačný poplatok patrí platforme <strong className="text-foreground">výhradne vtedy</strong>, ak bol
                spolujazdec skutočne vyzdvihnutý, t. j. ak spolujazdec pri nástupe do vozidla poskytol vodičovi svoj{" "}
                <strong className="text-foreground">PIN kód</strong> a vodič ho v aplikácii úspešne overil. Bez
                overeného PIN kódu sa žiadosť automaticky zruší a spolujazdcovi sa{" "}
                <strong className="text-foreground">refunduje 100 %</strong> rezervačného poplatku, a to aj vtedy, ak
                vodič jazdu v aplikácii označí ako ukončenú. Účelové označovanie jázd ako dokončených bez vyzdvihnutia
                spolujazdca sa považuje za porušenie týchto VOP a môže viesť k zablokovaniu účtu.
              </p>

            </div>

          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">3. Registrácia a účet</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">3.1.</strong> Pre používanie platformy je potrebná registrácia
                pomocou e-mailovej adresy a hesla, alebo prostredníctvom Google/Apple účtu.
              </p>
              <p>
                <strong className="text-foreground">3.2.</strong> Používateľ je povinný uvádzať pravdivé a aktuálne
                údaje. Neplatné alebo zavádzajúce údaje môžu viesť k zablokovaniu účtu.
              </p>
              <p>
                <strong className="text-foreground">3.3.</strong> Účet je osobný a neprenosný. Nesmiete ho prenajímať,
                požičiavať ani prevádzať na tretie osoby.
              </p>
              <p>
                <strong className="text-foreground">3.4.</strong> Prevádzkovateľ si vyhradzuje právo zablokovať alebo
                zrušiť účet, ak používateľ:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>porušuje tieto VOP alebo platné zákony;</li>
                <li>zneužíva platformu (falošné rezervácie, podvody, obťažovanie);</li>
                <li>opakovane dostáva negatívne hodnotenia alebo hlásenia;</li>
                <li>neaktivuje účet po dobu dlhšiu ako 24 mesiacov.</li>
              </ul>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Car className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">4. Ponúkanie jázd (vodiči)</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">4.1.</strong> Vodič zodpovedá za to, že:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>je držiteľom platného vodičského preukazu a preukazu o evidencii vozidla (TP);</li>
                <li>vozidlo je v prevádzkyschopnom stave a má platné povinné zmluvné poistenie;</li>
                <li>ponúkaná jazda je súkromná a vodič by túto trasu absolvoval aj bez spolujazdca;</li>
                <li>uvedené údaje o trase, čase a cene sú presné a aktuálne.</li>
              </ul>
              <p>
                <strong className="text-foreground">4.2.</strong> Vodič má právo odmietnuť ktoréhokoľvek spolujazdca bez
                uvedenia dôvodu, avšak nie na základe diskriminácie (rasa, pohlavie, náboženstvo, zdravotné
                postihnutie).
              </p>
              <p>
                <strong className="text-foreground">4.3.</strong> Vodič sa zaväzuje čakať na spolujazdca primeranú dobu
                (min. 10 minút) po dohodnutom čase, ak sa nestretnete na dohodnutom mieste.
              </p>
              <p>
                <strong className="text-foreground">4.4.</strong> Vodič môže definovať maximálny okruh odchýlky (detour)
                od trasy, v rámci ktorého je ochotný vyzdvihnúť alebo vysadiť spolujazdca.
              </p>
              <p>
                <strong className="text-foreground">4.5. Spolujazda, nie podnikanie v doprave.</strong> TakeMe je
                platforma na <strong>spolujazdu so zdieľaním nákladov</strong>. Cena za miesto nesmie prevyšovať podiel
                spolujazdca na skutočných nákladoch jazdy (palivo, mýto, parkovanie, opotrebenie). Vodič nesmie jazdami
                dosahovať zisk. Ponúkanie jázd za účelom zárobku je považované za prepravu osôb za odplatu a je bez
                príslušného oprávnenia zakázané.
              </p>
              <p>
                <strong className="text-foreground">4.6. Dane a odvody.</strong> Vodič je nezávislá strana, ktorá si sama
                zodpovedá za splnenie svojich daňových, odvodových a povoľovacích povinností vyplývajúcich z jej
                používania platformy vrátane zdanenia hotovosti prijatej od spolujazdcov. TakeMe tieto povinnosti
                neoveruje, nespravuje a nezodpovedá za ne. TakeMe zdaňuje výhradne vlastný rezervačný poplatok za
                sprostredkovanie.

              </p>
              <p>
                <strong className="text-foreground">4.7.</strong> Registráciou a používaním platformy vodič potvrdzuje
                súhlas s týmito podmienkami vrátane bodov 4.5 a 4.6. Samostatné potvrdzovanie pri každej jednotlivej
                jazde sa nevyžaduje.
              </p>
              <p>
                <strong className="text-foreground">4.8. Overenie totožnosti vodiča (KYC).</strong> Vodič môže
                dobrovoľne overiť svoju totožnosť fotografiou dokladu totožnosti a selfie prostredníctvom externého
                poskytovateľa <strong className="text-foreground">Didit</strong> (Didit Technologies, S.L., Španielsko).
                Po úspešnom overení sa pri profile vodiča zobrazuje odznak „Overený vodič". Výsledok overenia
                zaznamenáva výlučne systém a nie je možné ho meniť. TakeMe si vyhradzuje právo overenie vyžadovať, odznak
                odobrať alebo obmedziť účet pri zistení nepravdivých či sfalšovaných údajov. Odznak potvrdzuje len
                totožnosť, nie spôsobilosť vodiča, stav vozidla ani poistenie, za ktoré zodpovedá vodič podľa bodu 4.1.
              </p>
            </div>
          </section>


          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">5. Rezervácie a spolujazdci</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">5.1.</strong> Spolujazdec môže požiadať o pripojenie k jazde len
                vtedy, ak:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>je na trase alebo v jej dostatočnej blízkosti podľa nastaveného okruhu odchýlky vodiča;</li>
                <li>je na jazde dostatočný počet voľných miest;</li>
                <li>je schopný a ochotný zaplatiť vodičovi dohodnutú cenu jazdy v hotovosti.</li>
              </ul>
              <p>
                <strong className="text-foreground">5.2.</strong> Pri odoslaní žiadosti spolujazdec uhradí online cez
                platobnú bránu Stripe <strong className="text-foreground">len rezervačný poplatok</strong> podľa kap.
                6.2. <strong className="text-foreground">Cenu jazdy platí spolujazdec vodičovi v hotovosti</strong> pri
                nastúpení do vozidla.
              </p>
              <p>
                <strong className="text-foreground">5.3.</strong> Zrušenie a vrátenie rezervačného poplatku sa riadi
                kapitolou 2 (Cancellation &amp; Refund Policy). Refundácie prebiehajú výlučne spätne cez Stripe na
                pôvodnú platobnú metódu.
              </p>
              <p>
                <strong className="text-foreground">5.4.</strong> Spolujazdec má právo hodnotiť vodiča a jazdu po jej
                dokončení. Hodnotenia sú verejné a ovplyvňujú reputáciu vodiča na platforme.
              </p>
              <p>
                <strong className="text-foreground">5.5. Nástup a výstup bez zdržovania premávky.</strong> Spolujazdec
                je povinný byť na dohodnutom mieste nástupu <strong className="text-foreground">včas a pripravený
                nastúpiť okamžite po príchode vozidla</strong>. Nástup aj výstup vykonáva rýchlo a ohľaduplne, aby
                vozidlo{" "}<strong className="text-foreground">zbytočne nestálo a neobmedzovalo plynulosť a bezpečnosť
                cestnej premávky</strong>. Zodpovedá preto za to, že:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>si zvolí miesto nástupu/výstupu, kde je zastavenie bezpečné a prípustné (nie na križovatke, v
                zákrute, na priechode pre chodcov alebo v zákaze zastavenia);</li>
                <li>nastupuje a vystupuje iba vtedy, keď vodič zastavil a dal pokyn; batožinu a veci si pripraví vopred;</li>
                <li>ak mešká alebo nemôže prísť, bezodkladne to oznámi vodičovi cez aplikáciu a prípadne rezerváciu zruší.</li>
              </ul>
              <p>
                <strong className="text-foreground">5.6.</strong> Ak spolujazdec nie je na dohodnutom mieste nástupu do{" "}
                <strong className="text-foreground">5 minút od oznámeného príchodu vodiča</strong> a neoznámi meškanie,
                môže vodič pokračovať v jazde bez neho; ide o nevyužitie jazdy zo strany spolujazdca podľa kap. 2 a
                rezervačný poplatok sa nevracia. Opakované meškanie alebo nebezpečné správanie pri nástupe môže viesť k
                obmedzeniu účtu.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">6. Ceny, platby v hotovosti a rezervačný poplatok</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">6.1.</strong> Cenu jazdy určuje výlučne vodič. Cena musí byť
                primeraná a nesmie presahovať skutočné náklady na jazdu na osobu (spolujazda, nie komerčná preprava).
                Cena sa <strong className="text-foreground">platí vodičovi v hotovosti</strong> priamo vo vozidle; ak
                spolujazdec nastupuje alebo vystupuje mimo krajných bodov trasy, cena sa úmerne kráti podľa
                prejdeného úseku a takáto suma je zobrazená v aplikácii.
              </p>
              <p>
                <strong className="text-foreground">6.2. Rezervačný poplatok.</strong> Za sprostredkovanie si TakeMe
                účtuje jednorazový rezervačný poplatok, ktorý spolujazdec hradí online pri rezervácii. Poplatok je{" "}
                <strong className="text-foreground">15 % z ceny jazdy</strong> za úsek, ktorý spolujazdec reálne
                prejde, vždy však <strong className="text-foreground">minimálne 1 € za každé rezervované miesto</strong>.
                Pri rezervácii viacerých miest sa poplatok vypočíta za každé miesto zvlášť a sčíta.
                Bezplatná rezervácia odpustí poplatok iba za jedno miesto, nie za celú skupinu.
              </p>
              <p>
                Presná výška poplatku je spolujazdcovi zobrazená pred potvrdením rezervácie. Prevádzkovateľ môže
                percento a minimálnu sumu zmeniť; zmena sa vzťahuje len na rezervácie vytvorené po jej zverejnení.
              </p>
              <p>
                <strong className="text-foreground">6.3.</strong> Rezervačný poplatok spolujazdec platí výhradne cez
                integrovanú platobnú bránu <strong className="text-foreground">Stripe</strong>. TakeMe neukladá ani nemá
                prístup k údajom platobnej karty a{" "}
                <strong className="text-foreground">
                  neprevádzkuje žiadnu internú peňaženku ani úschovu peňazí používateľov
                </strong>
                .
              </p>
              <p>
                <strong className="text-foreground">6.4. Žiadne výplaty vodičom.</strong> TakeMe nevypláca vodičom
                žiadne prostriedky, keďže cenu jazdy dostáva vodič priamo od spolujazdca v hotovosti. Vodič je povinný
                prijatú hotovosť riadne zdaniť a splniť súvisiace povinnosti (kap. 4.6).
              </p>
              <p>
                <strong className="text-foreground">6.5.</strong> Rezervačný poplatok je odplatou za sprostredkovanie a
                je jediným príjmom platformy z jazdy. TakeMe zdaňuje výhradne tento poplatok.
              </p>
              <p>
                <strong className="text-foreground">6.6.</strong> TakeMe nie je účastníkom hotovostného vyrovnania medzi
                spolujazdcom a vodičom, nedrží ani nezadržiava finančné prostriedky používateľov na svojich účtoch.
              </p>
            </div>

          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Star className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">6a. Akcie a firemný program</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">6a.1.</strong> TakeMe v súčasnosti neprevádzkuje žiadny bonusový ani
                kreditový program. Prípadné akcie a zľavy budú vopred zverejnené s vlastnými podmienkami a môžu sa
                uplatniť výhradne na rezervačný poplatok TakeMe, nikdy nie na hotovostnú cenu jazdy vodičovi. Zľavu nie
                je možné vyplatiť v hotovosti ani previesť na bankový účet.
              </p>
              <p>
                <strong className="text-foreground">6a.2. Firemný program.</strong> Zamestnávateľ môže s TakeMe uzavrieť
                zmluvu, na základe ktorej jeho zamestnanci (overení pracovným e-mailom) rezervujú jazdy bez platby kartou
                v rámci limitov určených zamestnávateľom (počet jázd, suma, pracovné dni). Zamestnávateľovi sa raz
                mesačne vystaví podklad k faktúre so zoznamom jázd zamestnancov (meno, pracovný e-mail, trasa, dátum,
                suma). Ostatné pravidlá týchto VOP platia rovnako.
              </p>
              <p>
                <strong className="text-foreground">6a.3. Hľadám odvoz.</strong> Spolujazdec môže zverejniť požiadavku na
                odvoz (odkiaľ, kam, dátum, počet miest, poznámka). Požiadavka nie je objednávka prepravy ani záväzok
                žiadnej strany. Ak vodič na požiadavku reaguje ponukou jazdy, ide o jeho vlastnú jazdu, ktorú plánoval
                a uskutoční z vlastného dôvodu aj vtedy, ak si ju spolujazdec, ktorý požiadavku zverejnil, nerezervuje
                alebo rezerváciu zruší. Vodič nesmie jazdu vytvoriť výlučne na prepravu za odplatu ani požadovať viac
                ako podiel na nákladoch cesty. Jazda je dostupná všetkým používateľom a rezervácia, rezervačný poplatok,
                storno a ostatné pravidlá týchto VOP platia rovnako ako pri každej inej jazde. TakeMe nezaručuje, že na
                požiadavku niekto odpovie.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Ban className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">7. Storno zo strany vodiča</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">7.1.</strong> Vodič môže zrušiť ponuku jazdy alebo odmietnuť
                konkrétneho spolujazdca. Pri zrušení sa voľné miesta vracajú do ponuky a všetci dotknutí spolujazdci sú
                upozornení; ich platby sú plne refundované cez Stripe (kap. 2.2).
              </p>
              <p>
                <strong className="text-foreground">7.2.</strong> Pri zrušení je povinné uviesť dôvod. Opakované
                bezdôvodné zrušenia môžu viesť k zablokovaniu účtu.
              </p>
              <p>
                <strong className="text-foreground">7.3.</strong> Ak vodič neschváli žiadnu žiadosť a čas jazdy uplynie,
                platby všetkých žiadateľov sú automaticky refundované.
              </p>
              <p>
                <strong className="text-foreground">7.4. Potvrdenie jazdy („Ide jazda?“).</strong> Ak má jazda
                prihlásených spolujazdcov, vodič dostane približne 15 minút pred odchodom výzvu na potvrdenie, že jazda
                prebehne, a 15 minút po čase odchodu poslednú výzvu. Ak vodič jazdu nepotvrdí, nespustí ju ani neoverí
                nástupný kód žiadneho spolujazdca, jazda sa približne 1,5 hodiny po prvej výzve automaticky zruší a
                spolujazdcom sa vráti celý rezervačný poplatok alebo uvoľní blokácia na karte. Opakované automatické
                zrušenia môžu viesť k obmedzeniu účtu.
              </p>
              <p>
                <strong className="text-foreground">7.5.</strong> Jazdu, ktorej čas odchodu uplynul pred viac ako 15
                minútami a vodič ju nespustil, už nie je možné rezervovať. Spustené (LIVE) jazdy sa automaticky nerušia.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">8. Zakázané správanie</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">8.1.</strong> Na platforme je prísne zakázané:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>používanie platformy na komerčnú prepravu osôb (taxislužba, prepravná služba);</li>
                <li>falšovanie totožnosti, údajov o vozidle alebo trase;</li>
                <li>obťažovanie, diskriminácia alebo akékoľvek násilné správanie voči iným používateľom;</li>
                <li>zneužívanie hodnotení (falošné recenzie, koordinované negatívne hodnotenia);</li>
                <li>šírenie škodlivého softvéru, spamu alebo nevhodného obsahu;</li>
                <li>obchádzanie platieb (platba mimo platformy Stripe);</li>
                <li>zverejňovanie osobných údajov tretích osôb bez súhlasu;</li>
                <li>akékoľvek konanie porušujúce platné zákony Slovenskej republiky alebo EÚ.</li>
              </ul>
              <p>
                <strong className="text-foreground">8.2.</strong> Porušenie týchto pravidiel môže viesť k okamžitému
                zablokovaniu účtu, strate nároku na prípadné bonusy a v prípade vážnych priestupkov aj k podaniu
                trestného oznámenia.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">9. Zodpovednosť</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">9.1.</strong>{" "}
                <strong className="text-foreground">TakeMe je výlučne sprostredkovateľ</strong> a nezodpovedá za:
              </p>
              <ul className="list-disc pl-6 space-y-1">
                <li>kvalitu, bezpečnosť alebo priebeh samotnej jazdy;</li>
                <li>pravdivosť údajov poskytnutých používateľmi;</li>
                <li>škody spôsobené počas jazdy (vrátane dopravných nehôd);</li>
                <li>stratu alebo poškodenie osobných vecí počas jazdy;</li>
                <li>meškanie, zmenu trasy alebo zrušenie jazdy zo strany vodiča alebo spolujazdca.</li>
              </ul>
              <p>
                <strong className="text-foreground">9.2.</strong> Zodpovednosť za priebeh jazdy nesie vodič ako
                prevádzkovateľ vozidla. Zodpovednosť za svoje správanie nesie každý používateľ individuálne.
              </p>
              <p>
                <strong className="text-foreground">9.3.</strong> Prevádzkovateľ nezodpovedá za škody spôsobené vyššou
                mocou, výpadkami internetu, technickými poruchami platobnej brány Stripe alebo iných externých služieb,
                ktoré sú mimo jeho kontroly.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">10. Hodnotenia a moderovanie</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">10.1.</strong> Po dokončení jazdy môže spolujazdec ohodnotiť vodiča
                a uviesť krátke zdôvodnenie. Hodnotenie je verejné a ovplyvňuje umiestnenie vodiča v rebríčku.
              </p>
              <p>
                <strong className="text-foreground">10.2.</strong> Používatelia môžu nahlásiť nevhodné správanie.
                Prevádzkovateľ si vyhradzuje právo preskúmať hlásenia a prijať primerané opatrenia vrátane zablokovania
                účtu.
              </p>
              <p>
                <strong className="text-foreground">10.3.</strong> Verejný chat je moderovaný. Obsah porušujúci pravidlá
                môže byť odstránený bez predchádzajúceho upozornenia.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">11. Notifikácie</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">11.1.</strong> Platforma zasiela push notifikácie a e-maily týkajúce
                sa stavu jazdy, rezervácií a dôležitých oznámení.
              </p>
              <p>
                <strong className="text-foreground">11.2.</strong> Push notifikácie sú zasielané len so súhlasom
                používateľa a je možné ich kedykoľvek vypnúť v profile alebo v nastaveniach zariadenia.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Star className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">12. Rebríček vodičov</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">12.1.</strong> Platforma zobrazuje verejný rebríček TOP vodičov na
                základe priemernej známky a počtu dokončených jázd.
              </p>
              <p>
                <strong className="text-foreground">12.2.</strong> Umiestnenie v rebríčku je informatívne a nezakladá
                žiadny nárok na odmenu alebo výhodu okrem verejného uznania.
              </p>
            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">13. Ukončenie a zrušenie účtu</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">13.1.</strong> Používateľ môže kedykoľvek požiadať o zrušenie účtu v
                profile alebo e-mailom na support@takeme.sk.
              </p>
              <p>
                <strong className="text-foreground">13.2.</strong> Pri zrušení účtu sa osobné údaje vymažú do 30 dní,
                okrem údajov, ktoré sme povinní uchovať zo zákona (napr. účtovné doklady o platbách cez Stripe).
                Hodnotenia zostávajú zachované v anonymizovanej forme.
              </p>
              <p>
                <strong className="text-foreground">13.3.</strong> Platforma nedrží žiadne prostriedky vodiča, preto pri
                zrušení účtu nedochádza k žiadnej výplate; hotovostné platby za jazdy prijíma vodič priamo od
                spolujazdcov.
              </p>

            </div>
          </section>

          <section className="p-6 rounded-2xl bg-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-primary" />
              <h2 className="font-display text-2xl font-semibold">14. Záverečné ustanovenia</h2>
            </div>
            <div className="space-y-3 text-muted-foreground">
              <p>
                <strong className="text-foreground">14.1.</strong> Tieto VOP nadobúdajú účinnosť dňom zverejnenia.
                Používaním platformy po zmene VOP potvrdzujete súhlas s aktuálnym znením.
              </p>
              <p>
                <strong className="text-foreground">14.2.</strong> Vzťahy neupravené týmito VOP sa riadia právnym
                poriadkom Slovenskej republiky, najmä zákonom č. 40/1964 Zb. (Občiansky zákonník), zákonom č. 22/2004
                Z.z. (o elektronickom obchode) a zákonom č. 102/2014 Z. z. (o ochrane spotrebiteľa pri predaji na
                diaľku).
              </p>
              <p>
                <strong className="text-foreground">14.3.</strong> Prípadné spory sa budú snažiť strany riešiť dohodou.
                Spotrebiteľ má právo obrátiť sa aj na platformu{" "}
                <a
                  href="https://ec.europa.eu/consumers/odr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  ec.europa.eu/consumers/odr
                </a>{" "}
                pre online riešenie sporov. V prípade neúspechu je príslušný súd v Slovenskej republike.
              </p>
              <p>
                <strong className="text-foreground">14.4.</strong> Ak by niektoré ustanovenie týchto VOP bolo neplatné
                alebo neúčinné, ostatné ustanovenia zostávajú v platnosti.
              </p>
              <p>
                <strong className="text-foreground">14.5.</strong> Kontakt:{" "}
                <strong className="text-foreground">support@takeme.sk</strong> · Prevádzkovateľ: Dominko s.r.o., Brehy
                82, 023 13 Čierne, IČO: 45634521 · Konateľ: Pavol Dominko · Vývojár platformy: Mário Kubalík
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
