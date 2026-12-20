# 13thmonth.ca: rules for Claude

## Stack
- Back end: C# / .NET API. All calendar logic stays in the API.
  Never move calendar logic into the front end.
- Front end: React in web/, moving to Next.js. All front-end work stays in web/.
- Hosting is undecided. Ask before changing anything about hosting or deployment.

## How to ask
Before any "Ask first" change, explain the change, its pros, cons, and impact.
Then wait for a clear yes.

## Never touch
- EthiopianCalendar.Api, EthiopianCalendar.Core, EthiopianCalendar.Export
- EthiopianCalendar.slnx
- .github/
- .gitignore
- .claude/
- tools/

## Ask first
- Any test change: adding, editing, or deleting tests
  (EthiopianCalendar.Tests and *.test.ts files in web/)
- web/package.json, web/package-lock.json (adds or removes libraries)
- web/tsconfig*.json, web/vite.config.ts
- Dockerfile, .dockerignore
- render.yaml (every push to main redeploys the live site)
- widget/ (published to GitHub Pages on every push)
- parishes/ (real parish data used by the published site)
- Deleting or renaming any file

## May edit
- web/, except the files listed above
- docs/

## Never at all
- Commit, push, or deploy. The maintainer does that.

## Design
- The final design is not decided. It is being explored through prototypes.
  Do not lock in a style or treat any earlier wireframe as final.
- Every visual choice needs a reason tied to the content: the Ethiopian
  Orthodox calendar, its fasts and feasts, and Ge'ez script.

## Do not reproduce the current site's look
- Near-black background with one amber accent colour
- Inter as the only font, in heavy bold
- Uppercase labels with wide letter spacing
- Rounded cards with thin borders around every section
- Pill-shaped navigation or buttons
- One narrow phone-width column centred on a desktop screen
- Sticky header with a blur effect
- Ge'ez script set small, inline, as an afterthought
- Anything that looks like a generic dark-mode app template