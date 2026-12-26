# Every World — Core Gameplay Loop

**Document type:** Core loop design (draft for approval)  
**Status:** Loop shape and first-slice direction decided; specific content, rules and numbers remain open  
**Related documents:** [Core Ideas](Core_Ideas.md), [Development Standards](Development_Standards.md)

This document answers the open item in Core Ideas Section 13: the distinct player promise and the core gameplay loop. Items marked **Decided** come from the project owner. Items marked **Proposed** are suggestions awaiting approval. Items marked **Open** must not be guessed in implementation.

## 1. Player promise

**Proposed (edit freely):** In Every World, you live one person's life from the cradle, deciding how they grow, who they depend on, and what they leave behind.

## 2. The loop

**Decided:** The core loop mixes three layers that feed each other.

1. **Daily activities.** A day has limited time. The player picks activities, each costs time, and each has a small outcome. This is where most play happens, so it must be quick and varied.
2. **Events.** After time passes, the game checks the character's situation (age, relationships, recent history). Sometimes a short scene interrupts the day with its own choices. Events are the main source of NPC stories.
3. **Milestones.** At certain points in a life, the player faces a big decision that reshapes what comes next, including which daily activities are available.

```text
activities -> growth and relationships -> unlock events -> lead to milestones
     ^                                                          |
     +------------ milestones change the activity menu <--------+
```

The final arrow is required: a choice made today must be able to change what the player is offered later.

## 3. Progression principles

**Proposed**, consistent with the approved goals in Core Ideas Section 1:

- Growth comes mainly from events and milestones, not from counting repeated clicks.
- Repeating an activity should change it (new text, new options, different reactions) instead of repeating it identically.
- Failure is content: it should close one door and open another.
- Limited time creates trade-offs, which is where meaningful choice comes from.
- No tedious repetition is required for slow progression.

## 4. First playable slice

**Decided:** The slice begins at age 0.

- **Infancy (about age 0 to 5): a short narrated prologue.** A few brief moments establish where the character comes from. The player does not pick daily activities.
- **Childhood (about age 6 to 10): the first fully playable stage.** The daily-activity loop begins here, constrained by what a child can do.

**Proposed scope**, to prove one complete cycle cheaply: a few in-game days, a small set of activities, one NPC, one event, and one milestone at the end of the slice. Exact activities, NPCs, events and the milestone are **Open** and need separate approval.

## 5. Family and origin

**Decided:**

- The player chooses the character's family situation freely, including being born with parents or without.
- Origin affects difficulty. A supportive family, a difficult family, and no family are each valid starting points (the exact list is **Open**).
- Every origin is a trade-off, with benefits and costs. No origin is simply best.
- Having family can help whichever style the player invests in, including social and combat approaches. Communication is a strength.
- **The player is not told what each origin means.** They learn by living it.

**Proposed fairness rules** for hidden consequences:

- Every origin must be viable. Hard is not the same as unwinnable.
- No invisible traps: consequences may be undisclosed in advance, but must be understandable once they happen.
- Origin scenes may use story tone, but not mechanical summaries.
- The designer-facing effects of each origin are documented and tested, even though the player does not see them.

**Tone (Proposed):** Because the protagonist is a child at this stage, hardship should come from circumstances such as poverty, neglect, strict or conflicted households and loneliness, written age-appropriately and without graphic depiction of harm to the child. Adult content from any reference game remains out of scope (Core Ideas Section 10).

## 6. Engine implications

**Proposed**, following the Development Standards:

- Origin is stored in the game state as stable data and saved with the character (this requires a new save version and migration).
- Activities, events and milestones use shared **requirements** (rules such as "available only at this age" or "only for this origin") and **effects** (what an outcome changes). These live in the pure engine and are not duplicated per scene.
- An **event check** runs after time advances, decides whether an event triggers, and is deterministic given a seeded random source.
- Content stays data-driven; the engine does not hard-code specific events.

## 7. The calendar dependency

The prologue skips years while a childhood day lasts a few hours, so one clock must support both. Time costs are in minutes, so large skips are possible, but the real calendar becomes necessary:

- The length of a day and a year is **Open**. The current `MINUTES_PER_YEAR = 120` is a testing value that cannot support days.
- "Day" and "time of day" should be derived from the clock in one place, the same way age is.

Settle the loop, then the calendar, then build.

## 8. Open questions

- The exact list of origins (and whether a guardian or relative option exists).
- How the player makes the origin choice in the fiction (a story moment or a start screen).
- How much, if anything, a later life remembers of earlier lives.
- The slice's activities, NPC, event and milestone.
- The real calendar: day length, year length, and what a "day" is as a unit of play.
- How a "day" ends and how many activities fit in one.
- What character state matters first (the only statistic today is a placeholder).

## 9. Out of scope for the first slice

Combat rules, magic, careers, marriage, inheritance, and the full world simulation. These remain future directions in Core Ideas.
