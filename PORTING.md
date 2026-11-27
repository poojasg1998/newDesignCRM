# Porting the SiteCRM mobile design to Ionic (static data)

Source design (read-only): `G:\NewDesign\_ref\SiteCRM-mobile.html` (team leader build, line numbers below refer to this file; icon CSS stripped).
`SiteCRM-executive-mobile.html` is the SAME app for a sales executive ("Hemanth"): it differs only by role flags
(no Team / Automation, no "Assign" on feedback, reports are "My activity", greeting name). We ship ONE app with a role flag:
`SessionService.isLeader()` (see `src/app/core/session.service.ts`). Where the prototype has `TL` / `ME === 'Kishor'` / `tl`, use `session.isLeader()`
and `session.name()`. Hide Team + Automation in More when not leader (and in anything else the executive file removes - `diff` the two files in `_ref` to check).

Goal: pixel-faithful Ionic Angular screens with STATIC values. Later the user hands over an API and the static data gets replaced,
so keep each screen's data in a typed constant / small service (`src/app/data/<area>.data.ts`) instead of hard-coding it in templates.
No API calls, no fake network delays.

## Stack and conventions
- Angular 22 standalone components, Ionic 9. Import Ionic things from `@ionic/angular` (NOT `/standalone`). Use signals for state.
- The prototype's CSS is already copied verbatim to `src/theme/sitecrm.scss` (classes like `.cd .row .lc .pill .seg .chp .tmc ...`) and
  tabler icons work as `<i class="ti ti-NAME"></i>` (`src/theme/tabler-icons.scss`). REUSE the existing class names and markup structure from the
  prototype so the look is identical. If the prototype used `style="..."` inline, keep it. Add NEW css only in the component's own `styles` (component-scoped)
  or, if truly global, append to the end of `src/theme/sitecrm.scss` under a comment with your area name. Do not edit existing rules.
- Convert the prototype's template-string builders to real Angular templates (`@for`, `@if`, `[class.on]`, `(click)`). No innerHTML of built strings
  (except where a sample string genuinely contains markup, then use a small typed structure instead).
- Pages: `src/app/pages/<id>/<id>.page.ts` (+ optional `.html/.scss`), class `<Id>Page`, `host: { class: 'ion-page' }`, template root
  `<div class="sc-page"> <sc-appbar .../> <main class="view"> ... </main> [bottom bar] </div>`. Stubs already exist with the right file/class names and
  are already wired in `src/app/app.routes.ts` - REPLACE the stub contents, keep the class name and file path. Do not edit `app.routes.ts`
  (if you need a new route tell the lead in your final report).
  `home, leads, followups, visits, more` live under the tab-bar shell (the shell draws the tab bar and Assistant button; the prototype's `nav:` key). Pages with the prototype's `bottom:` (action bar) render it inside `.sc-page` after `<main class="view">` using the same `.bbar` / `.cbar` markup.
  Pages whose prototype `top` is `'navy'` (home) or `'ai'` use `class="sc-page navy-top"` (see sitecrm.scss) - for `ai` give the host its own dark background.
- Query-param tabs (`?tab=missed`): read with `ActivatedRoute.queryParamMap` (signal via `toSignal`), change via `NavService.setQuery({tab})`.
- Navigation: `NavService.go('lead')`, `go('calls?tab=missed')` mirrors the prototype's `data-go`; `nav.back()` for `data-back` (sc-appbar does this already);
  `nav.tab('home')` for tab switches. Never use `routerLink` with absolute guesses.
- Bottom sheets (prototype `SHEETS`/`data-sheet`): `SheetService.open('name', data?)`, `close()`. Sheet components live in
  `src/app/sheets/<id>/<id>.sheet.ts` (stubs exist, registered in `core/sheet-registry.ts`), receive `@Input() data`, and render the sheet CONTENT only
  (starting with `<div class="grab"></div><div class="shd">...`); the host adds the overlay + `.sheet` wrapper. Sheet registry keys:
  `create update status(+statusmeeting statusother statustech statusrun, same StatusSheet with data.step) callsum planadd fbassign booking dayshare reportshare pop`.
  A new sheet = new file + one line in the registry (you may add lines to the registry for sheets you own).
- Toast (`mtoast`): `ToastService.show('Image saved to your phone')`.
- Shared kit already available (read these files first, do not duplicate): `shared/appbar.component.ts` (`<sc-appbar title sub [back]>` + right-side buttons projected),
  `shared/kit.ts` (`sc-avatar`, `sc-pill`, `sc-itile`, `sc-seg`, `sc-chips`, `sc-sh`; `KIT` array), `shared/lead-card.component.ts` (`sc-lead-card`),
  `core/ui.ts` (TONE, STAGE, SRC, DOT, callStat, dur, mmss, clock12, ...), `data/mock.ts` (PROJECTS, EXEC, LEADS, FU), `core/session.service.ts`, `core/nav.service.ts`, `core/sheet.service.ts`, `core/toast.service.ts`.
  You may extend shared files only by ADDING exports; never change existing behavior (other people use them in parallel). Put new reusable pieces in your own new files.
- Interactions that the prototype implements in JS (toggles, picks, timers, check-offs, chat send, etc.) must work (local component state only).
- Keep it compiling: run `npx ng build` in `G:\NewDesign\sitecrm-app` before you finish and fix errors in YOUR files. Other people are editing other
  files at the same time, so if the build fails in someone else's file just retry a little later; never edit files you do not own.
- Verify visually if you can: `npx ng serve --port <your port>` (use the port given in your brief) and look at `http://localhost:<port>/<route>` in the
  built-in browser at mobile size (375x812); compare against the prototype opened from `G:\NewDesign\_ref\SiteCRM-mobile.html#/<route>` (use `?mobile` query for the phone-only view). Kill your dev server when done.
- Do not create git commits. Do not install new npm packages.

## Final report
Short: files created, what was verified, anything in your area you could not port or that needs a decision (e.g. a route you needed).
