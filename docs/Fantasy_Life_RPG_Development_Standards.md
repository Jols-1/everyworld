# Every World — Development & Architecture Standards

**Document type:** Project development rules / architectural planning  
**Status:** Active architecture decision + development standards; gameplay details remain undecided  
**Related document:** [Core Ideas](Fantasy_Life_RPG_Core_Ideas.md)  
**Platform:** Browser-based fantasy life-simulation RPG  
**Technology decision:** **Python + Django selected**  
**Architecture decision:** **Django MTV (MVC-equivalent) + application services + framework-independent game engine, in one modular monolith**  
**Frontend direction:** Django templates, HTML, CSS, JavaScript; HTMX is a proposed enhancement  
**Database direction:** SQLite for local prototyping, PostgreSQL preferred for production; deployment is not yet finalized

---

## 1. Goal

Build a slow-paced, character-focused, text-based fantasy RPG that is modular, maintainable, reusable, testable, and expandable.

The approved player experience and visual-character directions are canonical in [Core Ideas, Sections 1 and 10](Fantasy_Life_RPG_Core_Ideas.md#1-core-vision). Apply them when assessing interface and prototype scope; text-based presentation does not imply a text-only interface. Specific gameplay mechanics still require approval.

Give each shared behavior one authoritative implementation, with variation through data, parameters, or clear extension points. Reuse or improve existing capabilities instead of duplicating them. Optimize for maintainability, not minimum line count; consider future systems without building them early.

## 2. Non-negotiable Principles

1. **DRY:** Keep shared rules authoritative; do not duplicate them across pages, endpoints, events, or character types.
2. **Single source of truth:** Read canonical information instead of maintaining conflicting copies.
3. **Separate responsibilities:** Keep presentation, application flow, game rules, data access, and content distinct.
4. **Cohesion and low coupling:** Give modules focused purposes and clear interfaces; avoid dependencies on internals.
5. **Extend existing capabilities:** Prefer shared systems with data, settings, or small extensions.
6. **Readable over clever:** Use clear names and logic; avoid dense abstractions and giant all-purpose functions.
7. **No premature abstraction:** Combine behaviors only when shared rules and variation points are understood.
8. **Safe changes:** Never silently break existing behavior, saves, or systems.
9. **Independent testing:** Run and test core rules without the website.
10. **Incremental development:** Add and verify small pieces.

## 3. Shared Behavior vs. Unique Variation

If A can say `hello` and B can say `hello` or `hi`, use one greeting action that validates the character's permitted greeting. Derive choices from shared defaults plus character capabilities.

Use small, meaningful conditions where appropriate. As variations grow, use capabilities, configuration, rules, or registered handlers instead of character-specific condition chains. Never copy a whole function to change one condition.

Similar wording or appearance alone does not justify combining behaviors with different rules or responsibilities.

## 4. Single Source of Truth & Safe Renaming

- Define each authoritative concept once; reference it through stable IDs, shared schemas, or central configuration.
- Separate internal IDs from display names. For example, `attribute_001` stays stable while its label, `Strength`, can change.
- Resolve current labels from definitions in interfaces, journals, menus, rules, and database records where appropriate.
- Do not duplicate names, descriptions, formulas, or constants, or use display names as database keys or conditions.
- Centralized display-name changes must update intended interfaces without rewriting rules or invalidating saves.
- Stable-ID changes may require database/save migrations and compatibility tests; global search-and-replace is not automatically safe.
- Decide per case whether player-written text, journal snapshots, and historical records retain old names or show current ones.

## 5. Confirmed Architecture: Django MTV + Service Layer + Modular Monolith

Use Django MTV: views handle requests (the MVC controller role), templates render UI, and models persist data. Keep domain rules in a separate Python engine that runs without the website.

Start with one deployable Django application and one main database, divided into internal modules. Do not start with microservices, multiple backend languages, or a separate always-on simulator.

### Request flow

Browser intent -> URL/view authentication and request-shape validation -> application service loads state through the ORM -> engine resolves state, definitions, action, and RNG/time context -> service validates and atomically persists changes and history -> view returns a template/partial.

This describes responsibility and request flow, not unrestricted bidirectional imports.

### Responsibilities and boundaries

| Part | Owns | Must not own |
|---|---|---|
| Templates/browser | Layout, compact text, choices, accessibility, display-only updates | Authoritative rolls, requirements, progression, save mutations |
| Django views | HTTP, authentication, input parsing, service calls | Full outcomes, economy rules, world progression |
| Application services | Orchestration, transactions, permissions, state loading/saving, idempotency | Duplicated domain calculations, hard-coded specific content |
| Pure-Python engine | Actions, requirements, calculations, outcomes, domain events | Django imports, ORM, sessions, templates, HTTP calls |
| Models/persistence | Schemas, constraints, queries, migrations, stored state | Primary implementation of complex gameplay rules |
| Content definitions | Stable IDs, labels, requirements, choices, tuning | Arbitrary executable code in user-editable data |

### Dependency rules

1. Views call services; do not scatter gameplay rules across templates or model methods.
2. Services call engine APIs and manage persistence.
3. Engine modules may import standard Python and other engine modules through documented public interfaces, never Django or application services.
4. Low-level modules must not import callers. Avoid import cycles and circular feature dependencies.
5. Direct ORM queries in small services are acceptable. Add repositories only for demonstrated testing, reuse, or data-access needs; do not create interfaces for every table.
6. Use explicit services and domain events for crucial consequences; Django signals must not be the primary gameplay flow.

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
- **Narrative system:** Events, career quests, branching consequences, hidden world history.
- **Personal journal:** Important decisions, milestones, life records.
- **Persistence:** Accounts, save states, migrations, continuity.
- **Interface:** Character dashboard, choice presentation, navigation, mobile layout.

**Do not duplicate cross-system logic.** For example, several modules may need the same requirement check, modifier calculation, time advancement, or event recording behavior. Such capabilities should be implemented centrally when they truly share the same rules.

## 7. Data-Driven Design

Separate content from processing where practical:

- Use structured definitions for repeated content variations.
- Reuse evaluators for the same condition category and resolution flows for the same action lifecycle.
- Keep numbers, labels, and tuning in canonical definitions/configuration; validate definitions before loading.
- Add registries or strategy handlers only when configuration is insufficient.
- Do not automatically create a table, service, or subclass for each content item.

New instances usually need data; genuinely new behavior may need code.

## 8. Consistent Action & Event Handling

For actions sharing a lifecycle:

1. Receive a stable action ID, character/save ID, validated parameters, and an idempotency key for mutations.
2. Authenticate; verify ownership and permission to act.
3. Load authoritative state/version, definitions, and execution context.
4. Check eligibility, prerequisites, resources, and world conditions on the server.
5. Resolve through the pure-Python engine with controlled RNG and time.
6. Validate proposed effects against invariants; apply through state owners.
7. Record relevant events, milestones, and results.
8. Persist all related changes atomically and mark the request processed.
9. Return a short outcome and updated view model.

The browser submits intent, never authoritative stats, rolls, or awards. Reusing an idempotency key must not apply consequences twice. Handle concurrent requests with database locking or optimistic version checks; PostgreSQL row locking and SQLite behavior differ.

Share validation, resolution, and persistence contracts while delegating distinct rules to their modules. Avoid a giant all-action function or `if/elif` chain.

## 9. Reusable UI and Text Presentation

- Reuse UI components for recurring interface patterns.
- Keep presentation labels centralized where appropriate.
- Keep event text separate from the rules that decide the event's outcome.
- Support concise default text and optional expanded descriptions.
- Make the interface responsive for desktop and mobile browsers.
- Avoid multiple pages each independently calculating the same displayed statistic.
- Ensure a change to a shared component updates its intended uses consistently.

**Important:** Shared UI does not mean every screen must look identical. Reuse the common structure while allowing documented variations.

## 10. Persistence, Stability & Compatibility

- Every saved character and world state must have an identifiable data format/version.
- Keep stable IDs for content referenced by saves.
- Plan database and save migrations before changing persisted structures.
- Preserve historical journal entries where appropriate.
- Validate every player action on the server; never trust client-submitted values for authoritative game state.
- Treat save updates as transactions when multiple records must change together.
- Protect against duplicate action submissions and inconsistent state.
- Record errors with useful context, without exposing private data.
- Make calculations deterministic when possible and control randomness in tests.

## 11. Testing Standards

At minimum, test the following whenever shared code is changed:

- **Unit tests:** The shared behavior works correctly for different valid configurations and edge cases.
- **Integration tests:** Connected systems exchange information correctly.
- **Regression tests:** Existing features still behave as before unless a change was intentional.
- **Save compatibility tests:** Existing saves still load, or a documented migration correctly upgrades them.
- **Permission and validation tests:** Invalid or unauthorized actions cannot alter game state.
- **Renaming tests:** Changing a display name updates intended surfaces while IDs and saved references remain valid.

Reproduce reported bugs with a test when practical, fix the underlying shared rule, and rerun affected tests. Do not patch the same bug independently in multiple places.

## 12. Rules for Adding or Modifying Features

1. Search for existing behavior before adding code.
2. Identify shared rules and genuine differences.
3. Choose the smallest safe reuse, configuration change, or interface extension before duplicating code.
4. Locate the canonical source for new names, constants, and rules.
5. Identify affected systems, UI, saves, and tests.
6. Use the correct layer; keep domain logic out of controllers, templates, and database-access code.
7. Test new behavior and existing behavior sharing the code.
8. Remove unnecessary duplication and complexity without generalizing unrelated features.
9. Document important decisions, stable IDs, interfaces, and migrations.

## 13. Standards for AI Coding Assistants and Contributors

Contributors and assistants must:

- Read these standards and relevant code before implementation.
- Briefly explain which module/service will be reused or extended.
- Follow existing naming, folder, definition, error, and validation conventions.
- Update shared implementations instead of adding competing utilities or near-identical handlers.
- Prefer suitable data-driven variation to giant special-case chains.
- Avoid unnecessary dependencies, frameworks, and layers.
- Preserve working behavior unless the requested change explicitly alters it.
- Include focused tests for shared-rule changes.
- Report save-format changes, migrations, compatibility risks, and which files changed and why.
- Never invent unspecified gameplay content to fill inventory categories.

If a request conflicts with the architecture, first explain the conflict and propose the smallest maintainable approach.

## 14. Definition of Done

A feature is not complete unless:

- [ ] It fulfills the requested behavior.
- [ ] It reuses existing logic where appropriate.
- [ ] It introduces no unnecessary duplicated business rules.
- [ ] It puts new definitions in their authoritative location.
- [ ] It respects module boundaries.
- [ ] It handles invalid and edge-case input.
- [ ] It has relevant automated tests or a documented reason tests are not feasible yet.
- [ ] It does not unexpectedly break other features or existing saves.
- [ ] It can be understood and maintained by another developer.
- [ ] Any new assumptions or architecture decisions are documented.

## 15. Game Engine: Scope and Core Contracts

The engine calculates valid, reproducible consequences from character/world snapshots and an action. It neither renders pages nor saves database rows.

### Required capabilities

- **Actions:** Consistent resolution lifecycle with category-specific rules.
- **Requirements:** Reusable preconditions, permission-to-act rules, state restrictions, and costs.
- **Effects:** Describe approved changes, including cross-system effects.
- **Modifiers:** Combine bonuses, penalties, and other modifiers consistently where semantics match.
- **Time:** Determine which activities advance time and resulting changes.
- **Events:** Evaluate eligibility and select events from state and validated definitions.
- **Results:** Produce structured outcomes/events for UI and journals without rule recalculation.
- **Testing:** Inject seeded randomness and controlled game time.

These responsibilities do not decide formulas or gameplay content.

### Conceptual contract

Inputs: `action_intent` (stable ID and validated parameters), `actor_snapshot`, `world_snapshot`, validated/versioned `definitions`, and `execution_context` (game time and injected RNG).

Output: `ActionResult` with accepted/rejected status, `reason_codes`, `proposed_effects`, `time_effect`, `domain_events`, and `display_tokens`.

This is a contract sketch. Services validate and commit proposed changes; do not build a full plugin framework prematurely.

### Essential invariants

- Changes require an authorized, validated action or explicit simulation rule.
- All required related changes commit together or none do.
- Retries cannot duplicate rewards or costs.
- Persisted entities have stable identities; UI labels are not IDs.
- Saves must match the rules/definitions needed to interpret them or have a migration.
- Character/world state remains consistent after every commit.

## 16. System Communication: Commands, Queries, and Domain Events

Use explicit communication:

| Type | Responsibility | Technical example |
|---|---|---|
| Command/use case | Service coordinates one coherent transition across necessary domain modules | `PerformAction` |
| Query/read model | Compose presentation data without changing game state | `GetCharacterSummary` |
| Domain event | Engine describes a completed fact; explicit handlers update derived data/history | `ActionResolved`, `CharacterMilestoneReached`, `WorldStateChanged` |

These examples do not define gameplay content. Follow the action flow in Section 8, with effects routed through their owners and history recorded in the transaction.

- Each system owns its rules and authoritative writes. Coordinate cross-system changes through a use case, not arbitrary writes to another module's tables.
- Required immediate consequences run synchronously in the same transaction, never eventual background work.
- Store important history explicitly. Player-readable journal entries may differ from internal domain events.
- Django signals do not replace explicit game events.
- Add an in-process dispatcher only when needed; no initial message broker, distributed event bus, or full event sourcing.
- Run any later external side effects, notifications, or noncritical jobs after successful commit. Use `transaction.on_commit`, or a durable outbox when delivery must be guaranteed.

## 17. World State, Game Time, and Slow Progression

Preserve slow, meaningful growth and player agency between age milestones. Brief prose must not accelerate life progression.

- Keep one authoritative clock per persistent world/save scope, separate from real server time.
- Derive age from birth state and world time, not scattered increments.
- Actions declare engine-controlled time costs/effects. Screens, menus, and journal reading do not advance time themselves.
- Advance NPCs/world only under defined simulation rules responding to meaningful game-time changes.
- Initially prefer event-driven or on-demand simulation, not continuous whole-world updates every second.
- Leave calendar units, aging rate, offline progression, time skips, and multi-world behavior unresolved until gameplay design; do not hard-code guesses.
- Make time advancement scoped, idempotent, and testable; never repeat a milestone accidentally.

## 18. Data Ownership and Consistency

Plan ownership without overdesigning every table today:

| Concern | Authoritative ownership | Other systems should do |
|---|---|---|
| Character identity and condition | Character domain | Read through supported services; propose changes through a use case |
| Attributes, skills, traits | Character/progression domain | Request evaluation or effects; avoid private formulas |
| Relationships, reputation, rumors | Social domain | Submit meaningful facts/requests, not edit unrelated records directly |
| Careers and career progress | Career domain | Use shared eligibility and action contracts |
| World time, regions, government, history | World domain | Read authoritative snapshots and publish requested changes |
| Choice eligibility, outcome rules | Core game engine + responsible domain module | Use common evaluation paths |
| Milestones and personal journal | History/journal domain | Consume committed facts and render human-readable summaries |
| Accounts and ownership | Django authentication/application layer | Enforce access checks for every save mutation |

**Boundaries may be combined in the earliest prototype.** This ownership table expresses responsibilities, not a requirement to create a database, Django app, service class, or interface for every row.

### Save integrity safeguards

- Use Django database transactions (`transaction.atomic`) for grouped writes.
- Enforce important invariants using a combination of domain rules and database constraints.
- Use a version field / optimistic concurrency check where one save may receive simultaneous actions.
- Use server-generated, unique action IDs and/or client idempotency keys with database uniqueness constraints for mutating requests.
- Lock carefully if using PostgreSQL; **SQLite's locking capabilities differ**, so test concurrent behavior before deployment.
- If a failed action should not consume random outcomes, avoid persisting or exposing tentative changes prematurely.
- Keep an auditable record of important committed changes without logging secrets or unnecessary personal data.

## 19. Definition Registry, Renaming, and Rule Versioning

A conceptual definition contains `stable_id`, `display_name`, `category`, `revision`, and `rule_reference` (stable handler/schema key).

- Keep one validated canonical source. Choose Python files, fixtures, or database definitions later based on authoring needs; never maintain divergent copies.
- Use stable IDs in saves, action rules, UI view models, and journal metadata.
- Use limited, explicit condition/effect types; never execute `eval`, raw Python, or executable strings from editable content.
- Keep definition revisions separate from save-schema versions.
- Consider old saves, queued actions, journal history, and migrations when rule meaning changes.
- Display-name changes must not require engine or save-reference changes. Historical snapshots may intentionally retain old names.

## 20. Proposed Django Project Structure (Adapt as Needed)

Keep the initial project as **one Django deployment** and split into apps when boundaries are real. This is a **directional skeleton**, not an instruction to generate every file immediately.

```text
fantasy_life_rpg/
├── manage.py
├── config/                  # Django settings, root URLs, ASGI/WSGI
├── apps/
│   ├── accounts/            # Authentication / player account ownership
│   ├── characters/          # Character state and character-focused queries
│   ├── gameplay/            # Request handlers and action use cases
│   ├── world/               # Authoritative world state and game clock
│   └── journal/             # Committed history and player-readable journal
├── game_engine/             # Pure Python; NO Django imports
│   ├── actions/             # Shared action contracts and resolution
│   ├── rules/               # Requirements, effects, and modifiers
│   ├── time/                # Game-time logic
│   ├── events/              # Domain event definitions
│   └── definitions/         # Validated definitions / schema helpers
├── templates/
├── static/
├── tests/                   # Cross-feature and end-to-end tests
├── requirements.txt        # Or pyproject.toml; choose one package workflow
└── README.md
```

**Within each Django app:** Use `models.py`, `views.py`, `urls.py`, `services.py`, `selectors.py`, or a `tests/` package **only when justified**. A Django app is not obligated to copy this exact structure. Prefer organizing by feature over dumping everything into massive global `models/` and `controllers/` directories.

**Tooling decisions:** Python + Django are confirmed. Django templates, HTML/CSS/JavaScript are the default frontend. HTMX is **tentatively selected** for small partial-page interactions, not mandatory for every page. Database begins with SQLite for the local prototype; PostgreSQL is the target for a hosted release requiring reliable concurrency. Production hosting and exact dependency versions are still open.

## 21. Testing the Engine and the Django Integration

In addition to the general standards in Section 11, test these architecture-specific cases:

- **Pure game rules:** Can be run without initializing Django, a database, or a browser.
- **Identical inputs + controlled random seed/context:** Produce reproducible outcomes where the rules are deterministic.
- **Disallowed action:** Cannot change attributes, costs, inventory, relationships, time, or world state.
- **Duplicate request:** A retried action with the same idempotency key does not apply changes twice.
- **Concurrent requests:** Cannot bypass a prerequisite or spend the same resource twice.
- **Cross-system action:** All required records commit together, or all roll back.
- **Rule revision and renaming:** Old stable IDs and compatible saves remain interpretable.
- **Time advance:** Exactly the permitted amount of game time advances; no accidental repeats.
- **Django authorization:** One account cannot act on another account's save.
- **Presentation:** UI queries do not mutate authoritative state and short text reflects the committed outcome.

Use Django's testing tools for views, ORM, and persistence; use ordinary Python tests for the engine. Prefer a small working vertical slice with tests over empty folders and speculative layers.

## 22. Security, Operations, and Debugging Foundations

- Use supported Django authentication and sessions; do not invent a login protocol.
- Keep CSRF protection and appropriate HTTP methods; never mutate state through GET.
- Recheck authorization and action conditions on every server mutation; distrust browser-calculated state.
- Keep secrets in environment configuration, never Git.
- Maintain migration history and test backup/restore before supporting real saves.
- Log relevant action/save IDs, error categories, and rule versions without credentials or private information.
- Rate-limit expensive actions and bound simulation work per request when needed.
- Move expensive/noncritical work outside responses only when an actual task queue exists; do not promise initial always-on simulation.
- Before deployment, verify Python/Django, database, persistent storage, HTTPS, and configuration support. PHP-only hosting is not assumed compatible.

## 23. Recommended Implementation Order (Architecture First)

These are technical milestones, not a fixed gameplay roster, schedule, or story.

**0. Foundation**

- Initialize Django, source control, environment settings, baseline tests, and minimal templates.
- Define the pure-Python engine boundary and action-result contract.
- Add a small set of stable definition IDs and a validator.

**1. Small playable vertical slice**

- Account creation/login with an owned persistent character/save.
- Basic character display, including the placeholder protagonist sprite described in [Core Ideas, Section 10](Fantasy_Life_RPG_Core_Ideas.md#10-interface-and-reading-experience), and one approved choice/action.
- View -> service -> engine -> transaction -> updated UI.
- Persist a milestone/history entry and safely reload the result.

**2. Safe progression infrastructure**

- Controlled game time, shared requirements/effects, idempotency, and version/concurrency handling.
- Tests for retries, authorization, transitions, and save compatibility.

**3. Gradual system expansion**

- Connect character, social, career, world, and narrative systems through established contracts.
- Add gameplay content only after its rules are explicitly decided in the game design document.

## 24. Decisions Finalized vs. Still Open

### Finalized

- Browser-based, mobile-friendly, slow-paced, character-focused, text-first RPG.
- **Python + Django** backend.
- **Modular monolith** with Django MTV for the web layer, application services for orchestration, and a **pure-Python, Django-independent game engine** for domain rules.
- Server-authoritative game state, centralized definitions, safe IDs, testable action flow, and modular ownership.
- No invented specific career lists, quests, world storylines, or mechanical formulas in this standards document.

### Still open (do not guess in implementation)

- Hosted-release Django/Python versions and deployment host. Local prototype
  dependency targets and setup are recorded in [README](../README.md#local-setup-powershell);
  their selection does not imply successful runtime verification.
- Final frontend enhancement approach (HTMX remains optional).
- Production database cutover and precise database schema.
- Game-time granularity, aging rates, simulation scheduling, and world-instance model.
- Domain event storage and when background processing becomes justified.
- Individual action, attribute, combat, social, career, and world rules.
- Definition authoring tools and content formats.
- Initial gameplay content and aesthetic decisions.

**Do not silently turn an open question into a hard-coded design decision.** Keep uncertain choices documented and implement only the smallest interface needed to proceed safely.

---

**Guiding statement:** **One shared behavior, one authoritative implementation. Many variations can reuse it.** Build systems that are easy to extend, but only abstract what truly belongs together.
