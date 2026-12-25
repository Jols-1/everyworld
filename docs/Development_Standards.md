# Every World — Development & Architecture Standards

**Document type:** Project development rules / architectural planning  
**Status:** Active architecture decision + development standards; gameplay details remain undecided  
**Related document:** [Core Ideas](Core_Ideas.md)  
**Platform:** Browser-based fantasy life-simulation RPG  
**Technology decision:** **TypeScript + React + Vite selected** (replaces the earlier Python + Django plan)  
**Architecture decision:** **React interface + game state layer + framework-independent TypeScript game engine + data-driven content, in one client-side application**  
**Persistence decision:** Browser `localStorage` behind a replaceable `SaveStorage` interface; versioned save format (currently **version 2**) with hand-written validation; no server or accounts initially  
**Testing decision:** Vitest (`npm test`) alongside Oxlint (`npm run lint`) and the TypeScript build (`npm run build`)  
**Deployment direction:** Static hosting is sufficient for the prototype; hosting is not yet chosen

---

## 1. Goal

Build a slow-paced, character-focused, text-based fantasy RPG that is modular, maintainable, reusable, testable, and expandable.

The approved player experience and visual-character directions are canonical in [Core Ideas, Sections 1 and 10](Core_Ideas.md#1-core-vision). Apply them when assessing interface and prototype scope; text-based presentation does not imply a text-only interface. Specific gameplay mechanics still require approval.

Give each shared behavior one authoritative implementation, with variation through data, parameters, or clear extension points. Reuse or improve existing capabilities instead of duplicating them. Optimize for maintainability, not minimum line count; consider future systems without building them early.

## 2. Non-negotiable Principles

1. **DRY:** Keep shared rules authoritative; do not duplicate them across screens, scenes, events, or character types.
2. **Single source of truth:** Read canonical information instead of maintaining conflicting copies.
3. **Separate responsibilities:** Keep presentation, application flow, game rules, persistence, and content distinct.
4. **Cohesion and low coupling:** Give modules focused purposes and clear interfaces; avoid dependencies on internals.
5. **Extend existing capabilities:** Prefer shared systems with data, settings, or small extensions.
6. **Readable over clever:** Use clear names and logic; avoid dense abstractions and giant all-purpose functions.
7. **No premature abstraction:** Combine behaviors only when shared rules and variation points are understood.
8. **Safe changes:** Never silently break existing behavior, saves, or systems.
9. **Independent testing:** Run and test core rules without the interface.
10. **Incremental development:** Add and verify small pieces.
11. **Let the compiler help:** Model game data with explicit TypeScript types; avoid `any` and unchecked casts.

## 3. Shared Behavior vs. Unique Variation

If A can say `hello` and B can say `hello` or `hi`, use one greeting action that validates the character's permitted greeting. Derive choices from shared defaults plus character capabilities.

Use small, meaningful conditions where appropriate. As variations grow, use capabilities, configuration, rules, or registered handlers instead of character-specific condition chains. Never copy a whole function to change one condition.

Similar wording or appearance alone does not justify combining behaviors with different rules or responsibilities.

## 4. Single Source of Truth & Safe Renaming

- Define each authoritative concept once; reference it through stable IDs, shared types, or central configuration.
- Separate internal IDs from display names. For example, `attribute_001` stays stable while its label, `Strength`, can change.
- Resolve current labels from definitions in interfaces, journals, menus, rules, and saves where appropriate.
- Do not duplicate names, descriptions, formulas, or constants, or use display names as save keys or conditions.
- Centralized display-name changes must update intended interfaces without rewriting rules or invalidating saves.
- Stable-ID changes may require save migrations and compatibility tests; global search-and-replace is not automatically safe.
- Decide per case whether player-written text, journal snapshots, and historical records retain old names or show current ones.

## 5. Confirmed Architecture: React UI + State Layer + Pure TypeScript Engine

The game runs entirely in the browser. Keep the domain rules in a plain TypeScript engine that runs without React, the DOM, or browser storage.

Start with one application and one build. Do not start with microservices, a separate backend, multiple languages, or continuous background simulation.

### Flow

Player input -> React component raises an intent -> state layer calls the engine with current state, definitions, and context -> engine returns a result -> state layer validates and applies the new state, then records history -> persistence saves the state -> React renders the new state.

This describes responsibility and flow, not unrestricted bidirectional imports.

### Responsibilities and boundaries

| Part | Owns | Must not own |
|---|---|---|
| React components | Layout, compact text, choices, accessibility, display-only state (open panels, hover) | Rolls, requirements, progression, direct save mutation |
| State layer (hooks / reducer / store) | Current game state, applying engine results, calling persistence | Duplicated domain calculations, hard-coded specific content |
| Pure TypeScript engine | Actions, requirements, calculations, outcomes, domain events | React, DOM, `localStorage`, `fetch`, `Date.now()`, `Math.random()` |
| Persistence module | Save format, versioning, migration, validation on load | Gameplay rules |
| Content definitions | Stable IDs, labels, requirements, choices, tuning | Arbitrary executable code |

### Dependency rules

1. Components call the state layer; do not scatter gameplay rules across components.
2. The state layer calls engine functions and the persistence module.
3. Engine modules import only other engine modules and shared types, never React or browser APIs.
4. Low-level modules must not import callers. Avoid import cycles.
5. Keep engine functions **pure**: same inputs give the same outputs, and they return a new state instead of changing the old one.
6. Use explicit domain events for crucial consequences, not hidden side effects.

## 6. Game System Modules: High-Level Inventory Only

Each category below should eventually have a clear owner, API, and data model. **These are planning headings only; do not design individual careers, races, quests, or story events in this document.**

- **Character identity:** Creation, age, appearance, origin, background.
- **Character development:** Attributes, skills, traits, abilities, affinities, conditions.
- **Ancestry:** Races, bloodlines, transformations.
- **Life progression:** Time, aging, milestones, death, legacy.
- **Career system:** Combat, non-combat, strength-based, crafting, economic, political, noble-society, criminal/evil, and other career categories.
- **Social system:** NPCs, relationships, social status, reputation, factions, rumors.
- **World system:** Empires, kingdoms, countries, regions, government, history, evolving world state.
- **Activities and interactions:** Actions, choices, exploration, combat, crafting, social activities.
- **Narrative system:** Scenes, events, career quests, branching consequences, hidden world history.
- **Personal journal:** Important decisions, milestones, life records.
- **Persistence:** Save states, migrations, export/import, continuity.
- **Interface:** Character dashboard, choice presentation, navigation, mobile layout.

**Do not duplicate cross-system logic.** Several modules may need the same requirement check, modifier calculation, time advancement, or event recording behavior. Implement such capabilities centrally when they truly share the same rules.

## 7. Data-Driven Design

Separate content from processing where practical:

- Use structured definitions for repeated content variations (the current `scenes` table is the first example).
- Reuse evaluators for the same condition category and resolution flows for the same action lifecycle.
- Keep numbers, labels, and tuning in canonical definitions; validate definitions before use.
- Add registries or strategy handlers only when configuration is insufficient.
- Do not automatically create a file, component, or type for each content item.

New instances usually need data; genuinely new behavior may need code.

## 8. Consistent Action & Event Handling

For actions sharing a lifecycle:

1. Receive a stable action ID and validated parameters.
2. Load current state and definitions.
3. Check eligibility, prerequisites, resources, and world conditions in the engine.
4. Resolve through the engine with injected randomness and time.
5. Validate proposed effects against invariants.
6. Apply the effects as one new state, so partial changes never exist.
7. Record relevant events, milestones, and results.
8. Save the new state.
9. Return a short outcome for the interface.

The interface submits intent, never final stats, rolls, or awards. A double click must not apply an action twice: disable the control while the action resolves, or give the action a unique ID that the state layer ignores if repeated.

Share validation, resolution, and persistence contracts while delegating distinct rules to their modules. Avoid a giant all-action function or `if/else` chain.

## 9. Reusable UI and Text Presentation

- Reuse UI components for recurring interface patterns (for example, one scene component that renders any scene).
- Keep presentation labels centralized where appropriate.
- Keep event text separate from the rules that decide the event's outcome.
- Support concise default text and optional expanded descriptions.
- Make the interface responsive for desktop and mobile browsers.
- Avoid multiple screens independently calculating the same displayed statistic.
- Ensure a change to a shared component updates its intended uses consistently.
- Render text as text, never as raw HTML, unless the content has been deliberately sanitized.

**Important:** Shared UI does not mean every screen must look identical. Reuse the common structure while allowing documented variations.

## 10. Persistence, Stability & Compatibility

- Every save must contain a **format version** number.
- Keep stable IDs for content referenced by saves.
- Plan save migrations before changing the saved structure, and write the migration in the same change.
- Preserve historical journal entries where appropriate.
- **Validate every save on load.** TypeScript types do not exist at runtime, so check the shape of loaded data before trusting it. Corrupted, edited, or outdated saves must fail safely and never crash the game or overwrite good data.
- Never silently overwrite a save that could not be read.
- Offer save export and import, because browser storage is tied to one browser on one device and can be cleared by the user.
- Make calculations deterministic when possible and inject randomness and time so tests can control them.
- Record errors with useful context, without exposing private data.

### Current save behavior (implemented)

- **One version constant.** `SAVE_VERSION` lives in `src/persistence/saveFormat.ts` and is currently `2`.
- **Pure migration steps.** `migrateSave` upgrades older saves one version at a time (currently version 1 to 2) before final validation. Versions that are missing, non-integer, or newer than the game understands are rejected safely without throwing.
- **Validation builds a clean object.** `parseSave` checks each field by hand and returns a fresh state object rather than the raw parsed JSON. Time values must be non-negative safe integers, and the birth reference cannot be after the elapsed time.
- **Three places describe the saved shape:** the `GameState` type, `serializeSave`, and `parseSave` (plus its migrations and tests). Adding a saved field means updating all of them and deciding whether a version bump and migration are needed.
- **Storage is isolated.** Only `src/persistence/storage.ts` touches `localStorage`, through a small `SaveStorage` interface so tests can use a fake and IndexedDB can replace it later. Every storage call is wrapped in `try/catch`.
- **When saving happens.** The game saves only inside the choice handler, using the next state it just computed. It never saves on startup, never from an effect that watches state, and never inside a state-updater function.
- **Invalid saves block play.** If a save cannot be read, the game leaves it untouched and offers only "Start a new life" or "Import save". Play cannot continue (and so cannot autosave over it).
- **Destructive actions ask first.** "New life" and replacing the game by importing a save both ask for confirmation. The "Begin a new life" button on the ending screen does not, because the story is finished.
- **Export and import exist.** Export downloads the current save as JSON. Import validates the file first and changes nothing if it is invalid.

**Single-player note:** Because the game runs on the player's device, players can edit their own saves. That is acceptable for a single-player game. If online features such as leaderboards, shared worlds, or accounts are added later, a server must become the authority for the shared parts, and this document must be revised first.

## 11. Testing Standards

At minimum, test the following whenever shared code is changed:

- **Unit tests:** The shared behavior works correctly for different valid configurations and edge cases.
- **Integration tests:** Connected systems exchange information correctly.
- **Regression tests:** Existing features still behave as before unless a change was intentional.
- **Save compatibility tests:** Existing saves still load, or a documented migration correctly upgrades them.
- **Validation tests:** Invalid actions and corrupted saves cannot alter or destroy game state.
- **Renaming tests:** Changing a display name updates intended surfaces while IDs and saved references remain valid.
- **Content tests:** Every scene or choice reference points to a definition that exists.

Reproduce reported bugs with a test when practical, fix the underlying shared rule, and rerun affected tests. Do not patch the same bug independently in multiple places.

Before each commit, run `npm run lint`, `npm run build`, and `npm test`. The build also type-checks the project.

**Tooling status:** Vitest is installed and configured (`npm test`). Test files sit next to the code they cover as `*.test.ts`. Existing tests cover choice transitions, scene integrity (every reference exists, IDs match keys, no dead ends other than the ending), time advancement and age derivation, save round-trips, migration, rejection of invalid saves, and failing storage. There is no automated continuous integration yet, so run the three checks yourself before pushing. Prefer a small working slice with tests over empty folders and speculative layers.

## 12. Rules for Adding or Modifying Features

1. Search for existing behavior before adding code.
2. Identify shared rules and genuine differences.
3. Choose the smallest safe reuse, configuration change, or interface extension before duplicating code.
4. Locate the canonical source for new names, constants, and rules.
5. Identify affected systems, UI, saves, and tests.
6. Use the correct layer; keep domain logic out of components and storage code.
7. Test new behavior and existing behavior sharing the code.
8. Remove unnecessary duplication and complexity without generalizing unrelated features.
9. Document important decisions, stable IDs, interfaces, and migrations.

## 13. Standards for AI Coding Assistants and Contributors

Contributors and assistants must:

- Read these standards and relevant code before implementation.
- Briefly explain which module will be reused or extended.
- Follow existing naming, folder, definition, error, and validation conventions.
- Update shared implementations instead of adding competing utilities or near-identical handlers.
- Prefer suitable data-driven variation to giant special-case chains.
- Avoid unnecessary dependencies, frameworks, and layers.
- Preserve working behavior unless the requested change explicitly alters it.
- Include focused tests for shared-rule changes once a test runner exists.
- Report save-format changes, migrations, compatibility risks, and which files changed and why.
- Never invent unspecified gameplay content to fill inventory categories.
- Work on a feature branch (`feat/...`), never directly on `main`. Keep commits small and focused, open a pull request into `main`, and leave merging to the project owner.
- Do not stage changes that are only line-ending noise (Windows CRLF warnings).
- Report real command output for lint, build, and tests; do not claim a check passed without running it.
- **Teach, don't just generate.** The project owner is learning TypeScript. Make one small change at a time, explain what it does and why, and avoid large rewrites the owner cannot follow.

If a request conflicts with the architecture, first explain the conflict and propose the smallest maintainable approach.

## 14. Definition of Done

A feature is not complete unless:

- [ ] It fulfills the requested behavior.
- [ ] It reuses existing logic where appropriate.
- [ ] It introduces no unnecessary duplicated business rules.
- [ ] It puts new definitions in their authoritative location.
- [ ] It respects module boundaries.
- [ ] It handles invalid and edge-case input.
- [ ] It passes `npm run lint`, `npm run build`, and `npm test`.
- [ ] It has relevant automated tests or a documented reason tests are not feasible yet.
- [ ] It does not unexpectedly break other features or existing saves.
- [ ] It can be understood and maintained by another developer.
- [ ] Any new assumptions or architecture decisions are documented.

## 15. Game Engine: Scope and Core Contracts

The engine calculates valid, reproducible consequences from character and world snapshots plus an action. It neither renders screens nor saves data.

### Required capabilities

- **Actions:** Consistent resolution lifecycle with category-specific rules.
- **Requirements:** Reusable preconditions, permission-to-act rules, state restrictions, and costs.
- **Effects:** Describe approved changes, including cross-system effects.
- **Modifiers:** Combine bonuses, penalties, and other modifiers consistently where semantics match.
- **Time:** Determine which activities advance time and resulting changes.
- **Events:** Evaluate eligibility and select events from state and validated definitions.
- **Results:** Produce structured outcomes and events for the interface and journals without rule recalculation.
- **Testing:** Inject seeded randomness and controlled game time.

These responsibilities do not decide formulas or gameplay content.

### Conceptual contract

Inputs: an `ActionIntent` (stable ID and validated parameters), an actor snapshot, a world snapshot, validated and versioned definitions, and an execution context (game time and injected random source).

Output: an `ActionResult` with accepted or rejected status, reason codes, proposed effects, a time effect, domain events, and display tokens.

This is a contract sketch, to be expressed as TypeScript types when first needed. The state layer validates and commits proposed changes; do not build a full plugin framework prematurely.

### Essential invariants

- Changes require a validated action or an explicit simulation rule.
- All required related changes apply together or not at all.
- Retried or repeated actions cannot duplicate rewards or costs.
- Persisted entities have stable identities; UI labels are not IDs.
- Saves must match the rules and definitions needed to interpret them, or have a migration.
- Character and world state remain consistent after every change.

## 16. System Communication: Commands, Queries, and Domain Events

Use explicit communication:

| Type | Responsibility | Technical example |
|---|---|---|
| Command / use case | The state layer coordinates one coherent transition across the necessary modules | `performAction` |
| Query / selector | Compose presentation data without changing game state | `selectCharacterSummary` |
| Domain event | The engine describes a completed fact; explicit handlers update derived data and history | `ActionResolved`, `MilestoneReached`, `WorldStateChanged` |

These examples do not define gameplay content.

- Each system owns its rules and authoritative writes. Coordinate cross-system changes through one use case, not arbitrary writes to another module's data.
- Required immediate consequences run synchronously as part of the same state update.
- Store important history explicitly. Player-readable journal entries may differ from internal domain events.
- Add an in-process dispatcher only when needed; no message broker or full event sourcing initially.
- Run noncritical side effects (such as analytics or sound) only after the state has been saved.

## 17. World State, Game Time, and Slow Progression

Preserve slow, meaningful growth and player agency between age milestones. Brief prose must not accelerate life progression.

- Keep one authoritative clock per save, separate from real-world time.
- Derive age from birth state and game time, not scattered increments.
- Actions declare engine-controlled time costs and effects. Screens, menus, and journal reading do not advance time themselves.
- Advance NPCs and the world only under defined simulation rules responding to meaningful game-time changes.
- Initially prefer event-driven or on-demand simulation, not continuous whole-world updates.
- Leave calendar units, aging rate, offline progression, time skips, and multi-world behavior unresolved until gameplay design; do not hard-code guesses.
- Make time advancement scoped, repeat-safe, and testable; never repeat a milestone accidentally.

### Current time implementation

- The clock is `elapsedMinutes` on `GameState`: a non-negative whole number that never reads the real-world clock.
- The protagonist has a `birthMinute` reference on `Player`. Age is not stored.
- A `Choice` may declare an optional `timeCost` in minutes (default 0). `applyChoice` is the only place the clock advances, by exactly that amount, returning a new state.
- `getAge` in `src/engine/time.ts` is the only place age is calculated: whole completed years from `elapsedMinutes - birthMinute`.
- `MINUTES_PER_YEAR` lives in `src/engine/timeConfig.ts` and is the only place the year length appears. Its current value (**120**) is a small provisional number for testing aging by hand, **not a design decision**.
- The `timeCost` values in the scene data and the raw-minutes display are also provisional.
- Rendering, menus, export, and import never advance time.

## 18. Data Ownership and Consistency

Plan ownership without overdesigning every file today:

| Concern | Authoritative ownership | Other systems should do |
|---|---|---|
| Character identity and condition | Character domain | Read through supported functions; propose changes through a use case |
| Attributes, skills, traits | Character / progression domain | Request evaluation or effects; avoid private formulas |
| Relationships, reputation, rumors | Social domain | Submit meaningful facts or requests, not edit unrelated records directly |
| Careers and career progress | Career domain | Use shared eligibility and action contracts |
| World time, regions, government, history | World domain | Read authoritative snapshots and request changes |
| Choice eligibility, outcome rules | Game engine + responsible domain module | Use common evaluation paths |
| Milestones and personal journal | History / journal domain | Consume committed facts and render human-readable summaries |
| Saves and versions | Persistence module | Never read or write browser storage directly |

**Boundaries may be combined in the earliest prototype.** This table expresses responsibilities, not a requirement to create a folder, file, or type for every row.

### Save integrity safeguards

- Build the next state completely, then replace the old state in one step, so a half-applied action never exists.
- Write the save only after the new state is valid.
- Keep the previous save until the new one is written successfully, where storage allows.
- Enforce important invariants with validation functions in the engine and persistence module.
- Keep an auditable record of important changes without storing unnecessary personal data.

## 19. Definition Registry, Renaming, and Rule Versioning

A conceptual definition contains a `stableId`, `displayName`, `category`, `revision`, and a `ruleReference` (a stable handler or schema key).

- Keep one validated canonical source for each kind of definition. Decide later whether definitions live in TypeScript files or JSON files, based on authoring needs; never maintain divergent copies.
- Use stable IDs in saves, action rules, view models, and journal metadata.
- Use limited, explicit condition and effect types; never execute `eval`, `new Function`, or code strings from editable content.
- Keep definition revisions separate from save-format versions.
- Consider old saves, history, and migrations when rule meaning changes.
- Display-name changes must not require engine or save-reference changes. Historical snapshots may intentionally retain old names.

## 20. Proposed Project Structure (Adapt as Needed)

Keep the project as **one Vite application**. This is a **directional skeleton**, not an instruction to create every folder immediately. Create a folder when it has a real purpose.

```text
everyworld/
├── docs/                      Design notes and these standards
├── public/                    Static files served as-is
├── src/
│   ├── main.tsx               App entry point
│   ├── App.tsx                Top-level screen; connects UI, engine and persistence
│   ├── types/game.ts          Scene, Choice, Player and GameState types
│   ├── data/scenes.ts         Scene content (data, not logic)
│   ├── engine/                Pure TypeScript; NO React or browser APIs
│   │   ├── applyChoice.ts     The one state transition
│   │   ├── initialState.ts    A fresh starting state
│   │   ├── time.ts            getAge (the only age calculation)
│   │   └── timeConfig.ts      Provisional year length
│   ├── persistence/
│   │   ├── saveFormat.ts      Version, serialize, migrate, validate
│   │   └── storage.ts         The only code that touches localStorage
│   └── components/            SceneView, TimeStatus
├── index.html
├── package.json
└── vite.config.ts
```

Tests sit beside the code as `*.test.ts` files.

**Planned, not created yet** (create a folder only when it has a real purpose): `engine/actions/`, `engine/rules/` (requirements, effects, modifiers), `engine/events/` (domain events), and `state/` (a reducer or store, if `useState` in `App.tsx` becomes too limiting).

Prefer organizing by feature over dumping everything into large global folders.

**Current state:** The structure above reflects the repository today. The engine, persistence module, and tests are in place. `App.tsx` still holds the game state with `useState` and also contains the save, load, export, and import handlers. Moving those into a small hook is a reasonable cleanup when it next grows. Move toward the planned structure gradually.

**Tooling decisions:** TypeScript, React, Vite, Oxlint, and Vitest are confirmed. Hosting and any continuous integration are still open.

## 21. Testing the Engine and the Interface

In addition to the general standards in Section 11, test these architecture-specific cases:

- **Pure game rules:** Run without React, a browser, or storage.
- **Identical inputs + controlled random seed and time:** Produce reproducible outcomes where the rules are deterministic.
- **Disallowed action:** Cannot change attributes, costs, inventory, relationships, time, or world state.
- **Repeated action:** A duplicated submission does not apply changes twice.
- **Cross-system action:** All required changes apply together, or none do.
- **Rule revision and renaming:** Old stable IDs and compatible saves remain interpretable.
- **Time advance:** Exactly the permitted amount of game time advances; no accidental repeats.
- **Corrupted or outdated save:** Fails safely, or migrates correctly.
- **Presentation:** Reading and navigating do not mutate game state, and short text reflects the committed outcome.

## 22. Security, Operations, and Debugging Foundations

- Never commit secrets, keys, or personal data to Git. Keep local-only files out through `.gitignore`.
- Treat all loaded data as untrusted: saves, imported files, and any future external content.
- Do not inject unsanitized HTML into the page.
- Avoid unnecessary third-party dependencies; each one adds maintenance and security risk. Review them before adding and keep them updated.
- Log relevant action IDs and error categories without private information.
- Before a public release, verify the production build (`npm run build`, then `npm run preview`) on desktop and mobile.
- Add a backup path for players (save export) before asking anyone to rely on a save.

## 23. Recommended Implementation Order (Architecture First)

These are technical milestones, not a fixed gameplay roster, schedule, or story.

**0. Foundation** *(done)*

- [x] Vite + React + TypeScript project, source control, and linting.
- [x] Scene and choice types and a data-driven scene table.
- [x] A single reusable component that renders any scene.

**1. Engine and persistence** *(done)*

- [x] One `GameState` and a pure `applyChoice` transition, with tests.
- [x] Versioned save and load with validation, migration, export, and import.
- [x] A test runner with tests for transitions, scenes, and save compatibility.

**2. A life that passes time** *(mostly done)*

- [x] One game clock, a birth reference, and derived age.
- [x] Provisional time costs on choices.
- [ ] Decide the real calendar and aging rate (see Section 17 and Section 24).

**3. The protagonist and the interface**

- [ ] A named protagonist and a character panel.
- [ ] A placeholder protagonist sprite (see [Core Ideas, Section 10](Core_Ideas.md#10-interface-and-reading-experience)).
- [ ] A responsive layout for desktop and mobile, with readable text.

**4. Safe progression infrastructure**

- [ ] Shared requirements, effects, and modifiers, so choices can depend on character state.
- [ ] Protection against applying the same action twice, if the interface makes it possible.
- [ ] Optionally, continuous integration that runs lint, build, and tests on every push.

**5. Gradual system expansion**

- [ ] First, define the core gameplay loop in the design documents.
- [ ] Then connect character, social, career, world, and narrative systems through the established contracts.
- [ ] Add gameplay content only after its rules are explicitly decided in the game design document.

## 24. Decisions Finalized vs. Still Open

### Finalized

- Browser-based, mobile-friendly, slow-paced, character-focused, text-first RPG.
- **TypeScript + React + Vite** client-side application.
- **Pure TypeScript game engine**, independent of React and browser APIs.
- Data-driven content, safe stable IDs, testable action flow, and modular ownership.
- **Vitest** for tests, alongside Oxlint and the TypeScript build.
- **`localStorage`** for saves, behind a `SaveStorage` interface, with hand-written runtime validation and no extra validation library for now.
- **One `GameState` object** changed only through the pure engine.
- **A versioned save format with step-by-step migrations** (currently version 2).
- **Time as `elapsedMinutes`**, with age always derived and never stored.
- No invented specific career lists, quests, world storylines, or mechanical formulas in this document.

### Still open (do not guess in implementation)

- Whether to move from `localStorage` to IndexedDB (decide when saves grow, or if storage limits become a problem).
- State management approach (React `useState` today; revisit with `useReducer` or an external store as state grows).
- Hosting provider, and whether any backend is ever needed.
- Whether definitions live in TypeScript files or JSON.
- The real calendar, game-time granularity, aging rates, simulation scheduling, and world-instance model.
- Domain event storage.
- Individual action, attribute, combat, social, career, and world rules.
- Definition authoring tools and content formats.
- Initial gameplay content and aesthetic decisions.

### Provisional values to revisit

These exist so the prototype works. They are placeholders, not decisions:

- `MINUTES_PER_YEAR = 120` in `src/engine/timeConfig.ts`.
- The `timeCost` values on choices in `src/data/scenes.ts`.
- Courage as the only player statistic, and the story scenes themselves.
- Showing elapsed time as raw minutes.

**Do not silently turn an open question into a hard-coded design decision.** Keep uncertain choices documented and implement only the smallest interface needed to proceed safely.

---

**Guiding statement:** **One shared behavior, one authoritative implementation. Many variations can reuse it.** Build systems that are easy to extend, but only abstract what truly belongs together.
