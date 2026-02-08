-- Optional seed data for local development
-- First production-ready course requested by MaasISO

insert into public.courses (slug, title, description, status, price_cents)
values
  (
    'implementatietraining-iso-9001',
    'Implementatietraining ISO 9001',
    'Praktische implementatietraining ISO 9001 voor MKB-organisaties: van nulmeting tot certificering in 6-9 maanden.',
    'published',
    24900
  )
on conflict (slug) do update
set
  title = excluded.title,
  description = excluded.description,
  status = excluded.status,
  price_cents = excluded.price_cents,
  updated_at = timezone('utc', now());

with selected_course as (
  select id
  from public.courses
  where slug = 'implementatietraining-iso-9001'
)
delete from public.lessons
where module_id in (
  select m.id
  from public.modules m
  where m.course_id = (select id from selected_course)
);

with selected_course as (
  select id
  from public.courses
  where slug = 'implementatietraining-iso-9001'
)
delete from public.modules
where course_id = (select id from selected_course);

with selected_course as (
  select id
  from public.courses
  where slug = 'implementatietraining-iso-9001'
)
insert into public.modules (course_id, title, order_index)
select selected_course.id, m.title, m.order_index
from selected_course,
(
  values
    ('Strategische basis en roadmap', 1),
    ('Diagnose en gap analysis', 2),
    ('Fundament: context, stakeholders en beleid', 3),
    ('Risico''s, kansen en probleemoplossing', 4),
    ('Procesontwerp en documentatie', 5),
    ('Implementatie en cultuur', 6),
    ('Verificatie en management review', 7),
    ('Certificering en continue verbetering', 8)
) as m(title, order_index);

with selected_course as (
  select id
  from public.courses
  where slug = 'implementatietraining-iso-9001'
),
selected_modules as (
  select id, order_index
  from public.modules
  where course_id = (select id from selected_course)
)
insert into public.lessons (module_id, title, type, content, order_index, duration_minutes)
select
  sm.id,
  l.title,
  l.type::public.lesson_type,
  case
    when l.content_kind = 'body' then jsonb_build_object('body', l.content_value)
    when l.content_kind = 'file' then jsonb_build_object('file', l.content_value)
    else '{}'::jsonb
  end,
  l.order_index,
  l.duration
from selected_modules sm
join (
  values
    (1, 'Waarom ISO 9001 strategisch inzetten', 'text', 'body', 'ISO 9001 levert pas echt waarde op als het systeem wordt ingezet voor strategische sturing, risicobeheersing en klantwaarde.', 1, 25),
    (1, 'Roadmap van 6 tot 9 maanden', 'text', 'body', 'Werk gefaseerd met duidelijke mijlpalen: diagnose, fundament, procesontwerp, implementatie, verificatie en certificering.', 2, 30),
    (1, 'Projectcharter en governance', 'text', 'body', 'Leg doel, scope en succescriteria vast in een projectcharter. Werk met duidelijke RACI-rollen en stuur op voortgang met vaste reviewmomenten.', 3, 30),

    (2, 'Nulmeting op clausules 4 t/m 10', 'text', 'body', 'Voer per normclausule een gap analysis uit en leg per onderwerp vast wat al goed staat en waar actie nodig is.', 1, 35),
    (2, 'Kwantitatieve scorekaart 0-100%', 'text', 'body', 'Maak voortgang bestuurbaar met een scoremodel en dashboard voor directie en proceseigenaren.', 2, 30),
    (2, 'Prioriteren van bevindingen en verbeterbacklog', 'text', 'body', 'Prioriteer verbeterpunten op risico, impact en implementatie-inspanning. Zet ze om naar een backlog met eigenaar, deadline en opvolging.', 3, 30),

    (3, 'Stakeholderanalyse en organisatiecontext', 'text', 'body', 'Breng interne en externe stakeholders in kaart en vertaal hun eisen naar de scope van het kwaliteitssysteem.', 1, 25),
    (3, 'Kwaliteitsbeleid en KPI''s', 'text', 'body', 'Formuleer kwaliteitsdoelen die direct bijdragen aan bedrijfsstrategie, klanttevredenheid en operationele prestaties.', 2, 25),
    (3, 'Kwaliteitsdoelen, KPI''s en monitoringritme', 'text', 'body', 'Vertaal beleid naar SMART-doelen en bepaal per KPI eigenaarschap, meetfrequentie en escalatiegrenzen. Gebruik een vast reviewritme met teams en directie.', 3, 30),

    (4, 'Risicomatrix en kansenanalyse (clausule 6.1)', 'text', 'body', 'Werk met een impact-kansmatrix en koppel beheersmaatregelen aan eigenaarschap en deadlines.', 1, 30),
    (4, 'Root Cause Analysis met 5x Waarom', 'text', 'body', 'Los afwijkingen structureel op door door te vragen naar de echte oorzaak en niet alleen het symptoom.', 2, 20),
    (4, 'Kansenportefeuille en besluitvorming', 'text', 'body', 'Maak voor kansen een business case op kwaliteit, kosten en doorlooptijd. Prioriteer kansen in dezelfde governance als risico''s en afwijkingen.', 3, 25),

    (5, 'Procesmapping met SIPOC en Turtle', 'text', 'body', 'Maak processen visueel met input, output, middelen, competenties, methoden en meetwaarden.', 1, 40),
    (5, 'Documentatie-light en gedocumenteerde informatie', 'text', 'body', 'Vervang zware handboeken door praktische werkafspraken, checklists en heldere flowcharts.', 2, 30),
    (5, 'Turtle-diagram en proceseigenaarschap', 'text', 'body', 'Gebruik Turtle-diagrammen om procesbeheersing en eigenaarschap aantoonbaar te maken. Koppel elk diagram aan KPI''s en verbeteracties.', 3, 35),
    (5, 'Normenkader ISO 9001 (download)', 'download', 'file', '/assets/courses/iso9001/9001-Norm_ISO-9001_2015_NL-Kwaliteitsmanagementsystemen.pdf', 4, 15),

    (6, 'Verandermanagement met ADKAR', 'text', 'body', 'Gebruik ADKAR om medewerkers mee te nemen: awareness, desire, knowledge, ability en reinforcement.', 1, 35),
    (6, 'Training, eigenaarschap en werkafspraken', 'text', 'body', 'Laat proceseigenaren zelf processen vastleggen zodat het systeem blijft werken zonder externe afhankelijkheid.', 2, 25),
    (6, 'Teamtraining en competentiematrix', 'text', 'body', 'Bepaal per rol welke competenties nodig zijn en plan korte praktijkgerichte trainingen. Meet of de nieuwe werkwijze aantoonbaar wordt toegepast.', 3, 30),

    (7, 'Interne audit als kritische vriend', 'text', 'body', 'Audit op effectiviteit en PDCA. Kijk of acties echt worden uitgevoerd en leiden tot verbetering.', 1, 30),
    (7, 'Management review als strategisch overleg', 'text', 'body', 'Gebruik management review voor besluiten over risico''s, kansen, prestaties en prioriteiten.', 2, 25),
    (7, 'Correctieve acties, opvolging en audittrail', 'text', 'body', 'Leg afwijkingen vast met eigenaar, deadline en effectmeting. Zorg voor een complete audittrail van besluit tot en met verificatie.', 3, 30),

    (8, 'Voorbereiding externe audit', 'text', 'body', 'Bereid teams voor om processen met vertrouwen toe te lichten richting certificerende instelling.', 1, 25),
    (8, 'Valkuilen en digitale QMS-aanpak', 'text', 'body', 'Voorkom over-documentatie en stimuleer managementbetrokkenheid. Digitaliseer direct om versiebeheer te borgen.', 2, 25),
    (8, '12-maanden verbeterkalender en hercertificering', 'text', 'body', 'Plan audits, reviews en verbeteracties in een vaste jaarcyclus. Gebruik reminders op 60, 30 en 7 dagen voor hercertificering.', 3, 30)
) as l(module_order, title, type, content_kind, content_value, order_index, duration)
  on sm.order_index = l.module_order;
