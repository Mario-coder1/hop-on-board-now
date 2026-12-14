import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bell, Car, CheckCircle2, ChevronLeft, ChevronRight, CreditCard, Download, Gift, MapPin, Navigation as NavIcon, Search, ShieldCheck, UserCog, Users, ZoomIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import SEO from '@/components/SEO';
import Navigation from '@/components/Navigation';
import RealRideExamples from '@/components/RealRideExamples';
import TakeMeSocialLinks from '@/components/TakeMeSocialLinks';
import p2Search from '@/assets/tutorial-passenger/p2-search.jpeg.asset.json';
import p3Alert from '@/assets/tutorial-passenger/p3-alert.jpeg.asset.json';
import p5Tracking from '@/assets/tutorial-passenger/p5-tracking.jpeg.asset.json';
import d1Role from '@/assets/tutorial-driver/d1-role.jpeg.asset.json';
import d2Nav from '@/assets/tutorial-driver/d2-nav.jpeg.asset.json';
import d3Type from '@/assets/tutorial-driver/d3-type.jpeg.asset.json';
import d4Rides from '@/assets/tutorial-driver/d4-rides.jpeg.asset.json';
import d5Drive from '@/assets/tutorial-driver/d5-drive.jpeg.asset.json';

type GuideRole = 'passenger' | 'driver';
interface Step {
  label: string;
  title: string;
  description: string;
  checklist: string[];
  tip: string;
  icon: typeof Search;
  image: string | null;
  alt: string;
}

const passengerSteps: Step[] = [
  {
    label: 'Nájdi jazdu', title: 'Kam dnes cestuješ?',
    description: 'Prihlás sa, v Profile vyber rolu Pasažier a otvor hľadanie jázd.',
    checklist: ['Zadaj odkiaľ a kam chceš ísť.', 'Vyber jazdu podľa trasy, času a ceny.'],
    tip: 'Môžeš cestovať aj iba časť trasy vodiča. Presný nástup a výstup vyberieš v detaile.',
    icon: Search, image: p2Search.url, alt: 'Hľadanie jázd v aplikácii TakeMe',
  },
  {
    label: 'Rezervuj', title: 'Vyber si svoje miesto.',
    description: 'V detaile jazdy zadaj presný nástup, výstup a počet miest. Potom pošli žiadosť vodičovi.',
    checklist: ['Vyber počet cestujúcich vrátane seba a skontroluj celkovú cenu.', 'Pri prvej rezervácii je poplatok za jedno miesto zdarma; cestovné platíš vodičovi v hotovosti.'],
    tip: 'Odoslaná žiadosť ešte nie je schválené miesto. Počkaj na potvrdenie vodiča.',
    icon: CreditCard, image: null, alt: 'Samostatné cestovné a rezervačný poplatok',
  },
  {
    label: 'Počkaj na vodiča', title: 'Schválené? Stretnete sa tu.',
    description: 'Keď vodič prijme tvoju žiadosť, dostaneš upozornenie. Počas zdieľania polohy ho môžeš sledovať na mape.',
    checklist: ['Skontroluj dohodnuté miesto nástupu.', 'Sleduj dostupnú polohu vodiča a upozornenie na príchod.'],
    tip: 'Ak vodič polohu nezdieľa, mapa nemusí ukazovať jeho aktuálne miesto.',
    icon: MapPin, image: p5Tracking.url, alt: 'Mapa sledovania vodiča a údaje jazdy',
  },
  {
    label: 'Nastúp a cestuj', title: 'PIN až keď si v aute.',
    description: 'Pri skutočnom nastúpení ukáž vodičovi svoj PIN alebo QR kód. Takto sa potvrdí tvoj nástup.',
    checklist: ['Kód neposielaj vodičovi vopred.', 'Cestovné za svoj úsek zaplať vodičovi v hotovosti.'],
    tip: 'Online platba patrí TakeMe za rezerváciu. Nie je to platba cestovného vodičovi.',
    icon: ShieldCheck, image: p5Tracking.url, alt: 'Obrazovka jazdy s nástupným kódom',
  },
  {
    label: 'Keď jazda chýba', title: 'Tvoja trasa ešte nie je v ponuke?',
    description: 'Nastav si upozornenie na trasu alebo pridaj požiadavku cez „Hľadám odvoz“.',
    checklist: ['Ulož trasu do „Alerty na trasy“.', 'Povoľ upozornenia, aby ti nová jazda neunikla.'],
    tip: 'V „Hľadám odvoz“ zadaj trasu a dátum, kedy potrebuješ cestovať.',
    icon: Bell, image: p3Alert.url, alt: 'Upozornenia na nové jazdy na uloženej trase',
  },
];

const driverSteps: Step[] = [
  {
    label: 'Vyber rolu', title: 'Máš v aute voľné miesto?',
    description: 'Otvor Profil a v rozbaľovacom výbere roly vyber „Vodič“.',
    checklist: ['Skontroluj svoje profilové údaje.', 'Prejdi do časti pre vodiča.'],
    tip: 'Výber v tomto návode nemení tvoju rolu v aplikácii. Tú prepneš v Profile.',
    icon: UserCog, image: d1Role.url, alt: 'Profil a výber roly v TakeMe',
  },
  {
    label: 'Vytvor jazdu', title: 'Tvoja cesta, spoločná jazda.',
    description: 'Otvor „Nová“ a vyplň trasu svojej jazdy.',
    checklist: ['Vyber miesto odchodu a cieľ cez vyhľadávanie adresy.', 'Doplň zastávky, cenu a počet voľných miest.'],
    tip: 'Cestujúci môžu žiadať aj o jazdu medzi zastávkami na tvojej trase.',
    icon: Car, image: d2Nav.url, alt: 'Navigácia vodiča s vytvorením novej jazdy',
  },
  {
    label: 'Zverejni trasu', title: 'Raz alebo pravidelne?',
    description: 'Vyber jednorazovú jazdu alebo pravidelné opakovanie a nastav odchod.',
    checklist: ['Pri jednorazovej jazde vyber dátum a čas.', 'Pri pravidelnej jazde vyber dni, v ktorých cestuješ.'],
    tip: 'Pred zverejnením ešte skontroluj trasu, čas a cenu.',
    icon: NavIcon, image: d3Type.url, alt: 'Výber jednorazovej alebo pravidelnej jazdy',
  },
  {
    label: 'Prijmi cestujúcich', title: 'Rozhodni, koho vezmeš.',
    description: 'V „Tvoje jazdy“ otvor „Pasažieri“ a pozri si nové žiadosti.',
    checklist: ['Skontroluj nástup, výstup a požadované miesta.', 'Žiadosť prijmi alebo zamietni.'],
    tip: 'Cestujúci dostane upozornenie na tvoje rozhodnutie.',
    icon: Users, image: d4Rides.url, alt: 'Tvoje jazdy a správa cestujúcich',
  },
  {
    label: 'Vyraz a dokonči', title: 'Od nástupu až do cieľa.',
    description: 'Zapni živé zdieľanie polohy a pri nástupe potvrď PIN alebo QR kód cestujúceho.',
    checklist: ['Na mieste nástupu stlač „Som na mieste“.', 'Celú jazdu ukonči tlačidlom „Som v cieli“ a potvrdením.'],
    tip: 'GPS ani príchod do centra mesta jazdu automaticky neukončia. O konci rozhoduješ ty.',
    icon: CheckCircle2, image: d5Drive.url, alt: 'Živá jazda vodiča s mapou a cestujúcimi',
  },
];

const Tutorial = () => {
  const [role, setRole] = useState<GuideRole>('passenger');
  const [stepIndex, setStepIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const steps = role === 'passenger' ? passengerSteps : driverSteps;
  const step = steps[stepIndex];
  if (!step) return null;
  const Icon = step.icon;
  const isLast = stepIndex === steps.length - 1;
  const actionPath = role === 'driver' ? '/create-ride' : '/search';
  const actionLabel = role === 'driver' ? 'Ponúknuť jazdu' : 'Nájsť jazdu';

  return (
    <>
      <SEO title="Ako funguje TakeMe — rezervácia spolujazdy krok za krokom" description="Nájdi spolujazdu, rezervuj miesto alebo ponúkni jazdu. Prehľadný návod pre cestujúcich aj vodičov. Prvá rezervácia bez poplatku TakeMe." path="/tutorial" />
      <div className="tutorial-page min-h-screen bg-background pb-28 safe-top">
        <main className="mx-auto max-w-6xl px-4 py-5 sm:px-8 sm:py-8">
          <Button asChild variant="ghost" className="mb-6 -ml-3 tracking-normal">
            <Link to="/search"><ArrowLeft /> Späť na jazdy</Link>
          </Button>
          <header className="mb-7 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><NavIcon className="h-4 w-4" /> Tvoja prvá spolujazda</p>
              <h1 className="text-3xl font-bold leading-tight tracking-normal sm:text-4xl">Ako funguje TakeMe</h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">Nájdi si odvoz. Alebo vezmi niekoho so sebou.</p>
            </div>
            <Tabs value={role} onValueChange={value => { if (value === 'driver' || value === 'passenger') { setRole(value); setStepIndex(0); } }} aria-label="Návod podľa roly">
              <TabsList className="grid h-12 w-full grid-cols-2 md:w-80">
                <TabsTrigger className="h-full gap-2 tracking-normal" value="passenger"><Users className="h-4 w-4" /> Pasažier</TabsTrigger>
                <TabsTrigger className="h-full gap-2 tracking-normal" value="driver"><Car className="h-4 w-4" /> Vodič</TabsTrigger>
              </TabsList>
            </Tabs>
          </header>

          <section aria-label={role === 'passenger' ? 'Návod pre pasažiera' : 'Návod pre vodiča'} className="border-y border-border">
            <nav aria-label="Kroky návodu" className="grid grid-cols-5 gap-1 border-b border-border py-4 sm:gap-3">
              {steps.map((item, index) => (
                <Button key={item.label} variant="ghost" onClick={() => setStepIndex(index)} aria-label={`Krok ${index + 1}: ${item.label}`} aria-current={index === stepIndex ? 'step' : undefined} className={`h-auto min-h-12 flex-col gap-2 rounded-lg px-1 py-2 tracking-normal ${index === stepIndex ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${index === stepIndex ? 'bg-primary text-primary-foreground' : index < stepIndex ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {index < stepIndex ? <CheckCircle2 className="h-4 w-4" /> : String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="hidden whitespace-normal text-center text-xs leading-snug sm:block">{item.label}</span>
                </Button>
              ))}
            </nav>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`${role}-${stepIndex}`} initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.16 }} className="grid items-center gap-7 py-7 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:py-9">
                <div aria-live="polite" aria-atomic="true" className="min-w-0">
                  <p className="mb-4 flex items-center gap-2 text-sm font-medium text-primary"><Icon className="h-5 w-5" /> {step.label} <span className="ml-auto font-mono text-xs text-muted-foreground md:ml-3">{stepIndex + 1} / {steps.length}</span></p>
                  <h2 className="text-2xl font-bold leading-tight tracking-normal sm:text-3xl">{step.title}</h2>
                  <p className="mt-4 text-base leading-relaxed text-muted-foreground">{step.description}</p>
                  <ul className="mt-6 space-y-4">
                    {step.checklist.map(item => <li key={item} className="flex items-start gap-3 text-sm leading-relaxed"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /><span>{item}</span></li>)}
                  </ul>
                  <p className="mt-6 border-l-2 border-warning pl-4 text-sm leading-relaxed text-muted-foreground">{step.tip}</p>
                </div>
                <div className="flex flex-col items-center gap-3 bg-muted/50 px-4 py-5">
                  {step.image ? <>
                  <img src={step.image} alt={step.alt} className="h-[300px] w-full max-w-[320px] object-contain sm:h-[360px]" />
                  <Dialog>
                    <DialogTrigger asChild><Button variant="ghost" size="sm" className="tracking-normal"><ZoomIn /> Zväčšiť obrázok</Button></DialogTrigger>
                    <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg">
                      <DialogTitle className="pr-6 tracking-normal">{step.label}</DialogTitle>
                      <DialogDescription>{step.alt}</DialogDescription>
                      <img src={step.image} alt={step.alt} className="mx-auto max-h-[65dvh] w-full object-contain" />
                    </DialogContent>
                  </Dialog>
                  </> : <div className="flex min-h-[300px] w-full max-w-[320px] flex-col justify-center sm:min-h-[360px]">
                    <p className="mb-6 flex items-center gap-2 text-sm font-semibold text-primary"><CreditCard className="h-5 w-5" /> Tvoja rezervácia</p>
                    <div className="border-y border-border py-5"><p className="text-sm text-muted-foreground">Cestovné za tvoj úsek</p><p className="mt-2 text-xl font-semibold tracking-normal">V hotovosti vodičovi</p></div>
                    <div className="border-b border-border py-5"><p className="text-sm text-muted-foreground">Poplatok TakeMe · prvá rezervácia</p><p className="mt-2 text-3xl font-bold tracking-normal text-success">0 €</p></div>
                    <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Poplatok je 15 % z ceny úseku, najmenej 1 € za každé miesto. Zdarma je iba poplatok za jedno miesto. Cestovné sa platí osobitne.</p>
                  </div>}
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center justify-between gap-3 border-t border-border py-4">
              <Button variant="ghost" disabled={stepIndex === 0} onClick={() => setStepIndex(index => Math.max(0, index - 1))} className="px-3 tracking-normal"><ChevronLeft /> Späť</Button>
              {isLast ? <Button asChild className="tracking-normal"><Link to={actionPath}>{actionLabel}<ArrowRight /></Link></Button> : <Button onClick={() => setStepIndex(index => Math.min(steps.length - 1, index + 1))} className="tracking-normal">Ďalší krok<ChevronRight /></Button>}
            </div>
          </section>

          <section className="mt-8 flex items-start gap-4 border-b border-border pb-8">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success"><Gift className="h-5 w-5" /></span>
            <div><h2 className="text-lg font-semibold tracking-normal">Prvé miesto bez poplatku</h2><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">Cestovné za všetkých cestujúcich platíš vodičovi v hotovosti. Poplatok TakeMe je 15 % z ceny úseku, najmenej 1 € za každé miesto. Pri prvej rezervácii je poplatok za jedno miesto zdarma. Presný rozpis uvidíš pred potvrdením.</p></div>
          </section>

          <section className="py-8" aria-labelledby="tutorial-questions">
            <h2 id="tutorial-questions" className="mb-3 text-xl font-bold tracking-normal">Ešte niečo pred cestou?</h2>
            <Accordion type="single" collapsible>
              <AccordionItem value="approval"><AccordionTrigger className="text-left tracking-normal">Mám miesto hneď po odoslaní žiadosti?</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">Nie. Žiadosť musí vodič schváliť. Jeho rozhodnutie nájdeš v aplikácii a dostaneš aj upozornenie.</AccordionContent></AccordionItem>
              <AccordionItem value="payment"><AccordionTrigger className="text-left tracking-normal">Čo platím online a čo vodičovi?</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">Online platíš iba rezervačný poplatok TakeMe za každé miesto. Pri prvej rezervácii je poplatok za jedno miesto zdarma; ostatné miesta sú spoplatnené. Samotné cestovné za celú skupinu platíš vodičovi osobitne v hotovosti.</AccordionContent></AccordionItem>
              <AccordionItem value="no-ride"><AccordionTrigger className="text-left tracking-normal">Čo ak nenájdem svoju trasu?</AccordionTrigger><AccordionContent className="text-muted-foreground">Nastav upozornenie na trasu alebo pridaj požiadavku na odvoz.<Button asChild variant="link" className="mt-2 h-auto whitespace-normal px-0 tracking-normal"><Link to="/auth?next=%2Fhladam-odvoz">Hľadám odvoz <ArrowRight /></Link></Button></AccordionContent></AccordionItem>
              <AccordionItem value="end"><AccordionTrigger className="text-left tracking-normal">Kedy sa jazda ukončí?</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">Vodič ukončí celú jazdu tlačidlom „Som v cieli“ a potvrdením. Poloha GPS ani príchod do centra mesta ju automaticky neukončia.</AccordionContent></AccordionItem>
            </Accordion>
          </section>
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-center">
            <h2 className="text-lg font-semibold tracking-normal">Pripravený vyraziť?</h2>
            <Button asChild size="lg" className="tracking-normal"><Link to={actionPath}>{actionLabel}<ArrowRight /></Link></Button>
          </div>
          <section className="mt-8"><RealRideExamples /></section>
          <TakeMeSocialLinks />
          <footer className="mt-8 flex flex-col justify-between gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
            <h2 className="text-sm font-medium tracking-normal">Návod na stiahnutie · PDF</h2>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="ghost" size="sm" className="tracking-normal"><a href="/tutorials/TakeMe-Tutorial-Pasazier.pdf" download><Download /> Pasažier</a></Button>
              <Button asChild variant="ghost" size="sm" className="tracking-normal"><a href="/tutorials/TakeMe-Tutorial-Vodic.pdf" download><Download /> Vodič</a></Button>
            </div>
          </footer>
        </main>
        <Navigation />
      </div>
    </>
  );
};
export default Tutorial;
