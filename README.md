# Matter. — IB Chemistry flashcards

A React prototype based on the requested ESS flashcards layout and the IB Chemistry guide (`Syllabus2025.pdf`). The first deck covers Structure 1–3, Reactivity 1–3, and Tools / Inquiry skills.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Deck behavior

- Standard Level is selected on first load. HL includes both shared cards and HL extension cards.
- Choose one of the seven syllabus sections in the left navigation, or search within it.
- Click a card or press Space to flip; use the arrow keys to move between cards.
- Mark terms learned; progress is saved in local browser storage.
- Edit the syllabus vocabulary and its highlighted exam phrases in `src/data.js`.

Definitions are concise paraphrases of explicitly named syllabus terminology. **Bold phrases** are the key pieces of language to retain. Card codes point to the syllabus section where the term appears.
