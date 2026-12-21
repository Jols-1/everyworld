# Every World

A local Django prototype of a text-based fantasy life RPG. The
[approved slice contract](Docs/Every_World_First_Playable_Slice_Brief.md) defines
temporary content; [Development Standards](Docs/Fantasy_Life_RPG_Development_Standards.md)
define architecture. See the [checkpoint checklist](Docs/Every_World_Implementation_Checklist.md)
for implementation status. Phase 1 provides one persistent activity, **Tend the
planters**, with a synthetic adult protagonist, private saves and an elapsed clock.

## Local setup (PowerShell)

Use the existing CPython **3.12.10** installation and Django **5.2.20 LTS**.
Django 5.2 supports the Python 3.12 series; runtime compatibility still needs
verification in the project environment. No additional Python installation is needed.
Only Django is a direct dependency; `requirements.txt` also pins its verified
required packages: asgiref 3.14.0, sqlparse 0.6.1 and tzdata 2026.6 on Windows.
No frontend build, task queue or additional testing library is required.

Django's required `sqlparse` dependency currently reports end of maintenance
([upstream notice](https://pypi.org/project/sqlparse/)). Do not replace Django's
dependency machinery or add a parser independently. Review this upstream status
when updating the dependency set and before any hosted release.

This existing interpreter was verified in both VS Code PowerShell and the agent
session after session access was enabled:

```powershell
$pythonPath = 'C:\Users\Jc\AppData\Local\Microsoft\WindowsApps\python.exe'
& $pythonPath -m venv .venv
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
New-Item -ItemType Directory -Force .local | Out-Null
$env:DJANGO_DEBUG = '1'
$env:DJANGO_SECRET_KEY = (& .\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(64))")
& .\.venv\Scripts\python.exe manage.py migrate
& .\.venv\Scripts\python.exe manage.py check
& .\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run
& .\.venv\Scripts\python.exe manage.py test
& .\.venv\Scripts\python.exe -m unittest game_engine.tests
& .\.venv\Scripts\python.exe manage.py create_local_player
& .\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

The generated secret stays in the process environment. Generate it again for a
new shell; this invalidates old sessions. Never commit secrets or local saves.
Debug defaults off and an absent secret fails startup. Hosts are restricted to
loopback; these settings do not authorize or configure external deployment.
SQLite data lives in ignored `.local/`. `create_local_player` prompts for a username
and hidden password, validates it through Django, and creates an ordinary account
with no staff/superuser privileges. Sign in, begin a courtyard life, then select
Tend the planters. Existing lives remain accessible from the home screen. Do not
put passwords in command arguments, scripts or Git.

## Boundaries

- `config/`: Django configuration and entry points.
- `courtyard/`: views parse intent and call application services; services enforce
  ownership, revisions, retries and atomic persistence using the models.
- `game_engine/`: pure Python, with no Django, ORM, HTTP or persistence imports.
  Immutable state/intent/result contracts, validated activity definitions and
  authoritative resolution are implemented. Synthetic courtyard content lives
  separately in `game_engine/content/`.
- `templates/` and `static/`: reusable presentation, no authoritative rules.
  The local SVG is a project-created placeholder; see `static/ASSET_NOTICES.md`.

Save format revision 1 stores protagonist UUID, label and synthetic birth-minute
reference, owned world time, observation state, definition revision and optimistic
version. Age remains derivable from birth reference and elapsed time; no permanent
calendar or age formula is introduced. Migration from Phase 0 preserves save IDs
and owners and assigns a unique protagonist to each existing save.

Each activity POST carries a stable activity ID, expected version and UUID request
key. The service's first SQL statement inside its transaction conditionally
increments the owned save's expected version. SQLite serializes writers before
state is read; state, time, receipt and history then commit or roll back together.
Exact retries return the original result; changed-intent key reuse and stale
versions return 409. Lock contention also returns 409 without internally replaying
an action. Read-only navigation does not advance time. History text is a committed
snapshot; the interface shows the most recent 30 entries, retaining all entries.

Run Django tests sequentially: they use the private file-backed SQLite database
`.local/test.sqlite3`, including independent connection races and held-lock tests.
Do not use that reserved test path for real saves. Application services must not
be wrapped in an outer read transaction; `ATOMIC_REQUESTS` is explicitly disabled.

## Verification status

Phase 1 evidence, independent agent execution and limitations are recorded in the
[checkpoint report](Docs/Every_World_Phase1_Checkpoint.md). This is one activity,
not the complete courtyard slice. Other activities, allocation, NPC developments
and continuation remain unimplemented. In particular, passing minute 30 does not
yet trigger Ivo's approved event; Phase 2 must implement it without rewriting
elapsed chronology. No alternative world event or time cap is invented here.

The earlier sandbox limitations are resolved for development checks. Protected
skills were not changed. This local prototype has no public registration, password
recovery or internet-facing login hardening. Browser smoke checks are not a full
accessibility audit. Human gameplay enjoyment has not been evaluated.

Version references: [Django supported releases](https://www.djangoproject.com/download/),
[Python compatibility](https://docs.djangoproject.com/en/5.2/faq/install/),
[Python releases](https://www.python.org/downloads/).
