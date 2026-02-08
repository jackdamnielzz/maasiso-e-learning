# MaasISO Huisstijlrichtlijn (Verplicht)

Dit document is de **enige bron van waarheid** voor visuele keuzes in de MaasISO E-learning applicatie.

## 1. Merkpalet (vast)

- Orange (primary CTA): `#ff8300`
- Dark blue (brand base): `#071631`
- White (base background/text-on-dark): `#ffffff`
- Green (success/trust accent): `#00764e`

## 2. Analyse van huidige MaasISO homepage

Op basis van de aangeleverde homepage-screenshot zijn dit de dominante stijlelementen:

1. Donkerblauwe hero/footerblokken als hoofdidentiteit.
2. Oranje als primaire actieknop en aandachtstrekker.
3. Groene accenten voor vertrouwen/inhoudelijke highlights.
4. Witte en lichtgrijze contentvlakken voor rust en leesbaarheid.
5. Heldere kaartstructuur met subtiele borders en voldoende whitespace.
6. Zeer beperkte kleurmix: vooral blauw/wit met oranje en groen als gecontroleerde accenten.

## 3. Verplichte kleurtoepassing

1. `Primary actions` (belangrijkste knoppen, conversie): **altijd orange**.
2. `Brand surfaces` (hero, footer, prominente banners): **altijd dark blue**.
3. `Success/trust` (status geslaagd, beveiliging, checkmarks): **altijd green**.
4. `Body backgrounds`: wit of lichtgrijs, geen willekeurige kleurexperimenten.
5. `Tekst op donkere achtergrond`: wit.
6. `Tekst op lichte achtergrond`: dark blue of afgeleide leeskleur.

## 4. Implementatiestandaard in code

1. Gebruik kleurvariabelen uit `src/app/globals.css` (`--brand-orange`, `--brand-orange-hover`, `--brand-blue`, `--brand-blue-soft`, `--brand-blue-muted`, `--brand-green`, `--brand-green-hover`, `--brand-white`).
2. Nieuwe UI mag geen losse Tailwind-kleuren introduceren zoals `emerald-*`, `amber-*`, `slate-*` voor branding.
3. Gebruik semantische tokens (`--primary`, `--secondary`, `--accent`) i.p.v. ad-hoc hexwaarden.
4. Afwijkingen op huisstijlkleuren zijn alleen toegestaan met expliciete productbeslissing.

## 5. Componentregels

1. Primary button: orange achtergrond, witte tekst.
2. Secondary button: dark blue of witte variant met dark blue border/tekst.
3. Status "veilig/afgerond": green accent.
4. Cards: witte achtergrond, subtiele border, geen zware schaduwen.
5. Data dashboards: numerieke focus in dark blue, icon-accent in orange/green.

## 6. Toegankelijkheid

1. Houd minimaal WCAG contrast 4.5:1 voor standaardtekst.
2. Gebruik kleur nooit als enige informatiekanaal; combineer met labels/iconen.
3. Focus states moeten zichtbaar blijven op alle merkachtergronden.

## 7. PR-checklist (verplicht)

1. Zijn uitsluitend MaasISO-kleuren/tokens gebruikt?
2. Is primary CTA duidelijk orange?
3. Zijn dark-blue sections consistent met merkuitstraling?
4. Zijn green accenten alleen gebruikt voor status/trust-context?
5. Is contrast op alle belangrijke teksten voldoende?

Als één punt "nee" is, wordt de UI-wijziging niet gemerged.

## 8. Automatische handhaving

1. Voer lokaal uit: `npm run brand:check`.
2. CI draait deze check automatisch via `.github/workflows/quality-gate.yml`.
3. Een PR met overtredingen op kleurgebruik mag niet worden gemerged.
