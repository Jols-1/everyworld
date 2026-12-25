# Every World

A browser-based, text-first fantasy life RPG. Live one character's whole life through short scenes and meaningful choices, and leave something behind.

> **Status:** early prototype. The scene-and-choice system works; characters, time, saving and most game systems are still ideas.

## The idea

Every World is about attachment to a single persistent character: the people they meet, the things they achieve, the mistakes they make. The goals behind it:

- **Short reading sessions** with real decisions instead of walls of text
- **Slow, satisfying progression** that doesn't depend on tedious repetition
- **Choices with consequences** that shape later opportunities
- **Many life paths**, combat and non-combat alike
- **A living world** where people and places change on their own
- **Desktop and mobile** play, straight from the browser

The full vision is in [`docs/Fantasy_Life_RPG_Core_Ideas.md`](docs/Fantasy_Life_RPG_Core_Ideas.md). Most of it is brainstorming, not a feature list.

## What works today

- Scenes with a title, a short description and a set of choices
- Choices that lead to other scenes, or end the story
- One reusable display: the screen draws any scene from data, so new scenes need no new UI code

## Tech stack

| Tool | Purpose |
|---|---|
| [TypeScript](https://www.typescriptlang.org/) | Language, with type checking for game data |
| [React](https://react.dev/) | Building the interface |
| [Vite](https://vite.dev/) | Dev server and build tool |
| [Oxlint](https://oxc.rs/) | Linting |

## Getting started

You need [Node.js](https://nodejs.org/) (the LTS version) and npm, which comes with it.

```bash
git clone https://github.com/Jols-1/everyworld.git
cd everyworld
npm install
npm run dev
```

Then open the `localhost` address that appears in the terminal.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Check the code for problems |

## Project structure

```text
everyworld/
├── docs/                  Design notes and development standards
├── public/                Static files served as-is
├── src/
│   ├── types/game.ts      Scene and Choice definitions
│   ├── scenes.ts          The game's scenes (content)
│   ├── App.tsx            Draws the current scene
│   └── main.tsx           App entry point
├── index.html
├── package.json
└── vite.config.ts
```

## Adding a scene

Scenes are plain data in `src/scenes.ts`. Add an entry, then point a choice at it:

```ts
well: {
  id: 'well',
  title: 'The Old Well',
  body: 'Cold air rises from the dark water below.',
  choices: [
    { id: 'back', text: 'Return to the crossroads', nextSceneId: 'start' },
  ],
},
```

- `id` must match the key the scene is stored under.
- A choice with `nextSceneId: null` ends the story.
- A scene with no choices shows "The end."

The shapes are defined in [`src/types/game.ts`](src/types/game.ts), and TypeScript will flag a mistake before it reaches the browser.

## Roadmap

These are ideas, not promises, and the order may change.

- [x] Scenes and choices driven by data
- [ ] Separate the scene display into its own component
- [ ] A protagonist with a placeholder sprite
- [ ] Game time and age
- [ ] Saving and loading
- [ ] Choices that depend on, and change, character state
- [ ] Your first activity and event loop

## Design principles

The rules this project follows are in [`docs/Fantasy_Life_RPG_Development_Standards.md`](docs/Fantasy_Life_RPG_Development_Standards.md). In short:

- One shared rule, one authoritative place for it
- Content (text, choices) kept separate from the code that runs it
- Stable IDs for things that get saved, so renaming never breaks a save
- Small, tested steps instead of building everything at once

## License

No license has been chosen yet, so all rights are reserved by default.
