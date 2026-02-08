# Cursus authoring (slides)

Voor MaasISO-trainingsinhoud werken we primair met **slide-based lessen**.

## Lesinhoud in database

`lessons.content` ondersteunt voor tekstlessen:

```json
{
  "body": "Korte samenvatting van de lesinhoud",
  "phase": "Fase 2: Gap-analyse",
  "sections": [
    {
      "title": "1. Doel en context",
      "paragraphs": ["Uitleg waarom dit onderwerp nodig is."],
      "bullets": ["Kernpunt 1", "Kernpunt 2"]
    }
  ],
  "assignment": {
    "title": "Praktijkopdracht",
    "durationMinutes": 60,
    "steps": ["Stap 1", "Stap 2"],
    "deliverable": "Op te leveren resultaat",
    "evidence": ["Bewijsstuk 1", "Bewijsstuk 2"]
  },
  "checklist": ["Controlepunt 1", "Controlepunt 2"],
  "keyTakeaways": ["Inzicht 1", "Inzicht 2"],
  "quizConfig": {
    "questionsPerAttempt": 3,
    "passScorePercent": 67,
    "totalQuestionPool": 9
  },
  "questionBank": [
    {
      "id": "q-1",
      "prompt": "Voorbeeld vraag",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 1,
      "explanation": "Waarom antwoord B juist is."
    }
  ],
  "slideDeck": {
    "title": "Naam van de slide deck",
    "objective": "Leerdoel van de les",
    "slides": [
      {
        "heading": "Slide titel",
        "bullets": ["Punt 1", "Punt 2"],
        "note": "Optionele trainer-notitie"
      }
    ]
  }
}
```

## Fallback gedrag

- Als `slideDeck` aanwezig is: deze wordt direct getoond in de lesson viewer.
- Als alleen `body` aanwezig is: de backend verrijkt de les automatisch met:
  - subonderdelen (`sections`)
  - praktijkopdracht (`assignment`)
  - checklist en kerninzichten
  - een vragenpool met 9 lesgerichte quizvragen
  - een slide deck op basis van de inhoud

Hierdoor blijven bestaande lessen bruikbaar en kun je geleidelijk richer decks toevoegen.

## Aanbevolen werkwijze

1. Maak per les 5-10 slides.
2. Beperk elke slide tot 3-5 bullets.
3. Definieer per les een vragenpool van 9 inhoudelijke meerkeuzevragen.
4. Toon per poging 3 willekeurige vragen (`quizConfig.questionsPerAttempt = 3`).
5. Sluit iedere les af met concrete actiepunten voor de cursist.
6. Koppel normdocumenten als aparte `download` les.

## Huidige ISO 9001 trainingsopzet

- Cursus: `Implementatietraining ISO 9001` (EUR 249).
- Structuur: 8 modules, 25 lessen totaal.
- Indicatieve studielast: circa 10-12 uur (inclusief opdrachten).
- Richting: strategische roadmap, gap analysis, context/beleid, risico & RCA, procesontwerp, implementatiecultuur, verificatie/review, certificering + continue verbetering.
- Standaard: alle tekstlessen worden als slides gepresenteerd.
