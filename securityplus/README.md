# BreachSum — Security+ Readiness Lab

Public, buildless Security+ SY0-701 practice app. Hosted by the parent repository's existing Hugo → GitHub Pages workflow. Hugo copies `static/securityplus/` directly to `/securityplus/`.

## My role in the project

I wanted a Security+ practice engine that could show me when I was ready to schedule the exam, not just give me a score. I chose Jason Dion’s practice exams as a comparison point and asked for a broader question bank, hands-on performance-based questions, and a readiness alert that goes beyond repeated questions. I used AI to implement and refine the simulator, including its interface. The readiness alert is a study signal, not a guarantee of passing.

## Features

- 357 original items available for new sessions: 328 scenario questions and 29 hands-on PBQs. Ten earlier case studies remain available for reviewing or resuming saved sessions.
- Timed 90-question exams: D1 11, D2 20, D3 16, D4 25, D5 18; one PBQ per domain.
- Random question/option order, unseen questions preferred, three completely fresh full exams supported by the bank.
- Adaptive 20-question practice; targeted domain practice; PBQ workshop.
- Exact-match MCQ scoring and equal partial credit inside PBQs. One possible point per exam item.
- Deferred exam feedback; optional immediate practice feedback with answer locking; per-option explanations.
- Individual local profiles, saved sessions, timer persistence, confidence/flag review, domain/objective reports, history, export/import.
- Readiness heuristics explicitly separated from CompTIA scoring and pass probabilities.

## Use

Open the page, create a nickname, and start a timed diagnostic. After submission, indicate whether it was completed closed-book. Review mistakes and uncertain answers, adjust estimated improvement potential under Progress, then use focused practice. Validate readiness with unfamiliar independent material.

## Storage / identity

This release intentionally has no authentication backend, email collection, analytics, or central scores. Profiles use browser `localStorage` under `breachsum-readiness-v1`. Profiles are **not authenticated or protected from other people sharing the browser**. Clearing site data removes them. Export backups before changing devices; import makes a separate profile to avoid overwriting existing progress.

For real sign-in and cloud sync, configure a maintained identity provider and database (for example, Supabase Auth + Postgres row-level security). Keep service-role secrets off GitHub Pages, isolate records by authenticated user ID, implement account deletion/export, and test authorization server-side. No fake login form or password storage is included.

## Scoring method

The dashboard, Progress page and score report display the same recommendation. “Ready to schedule” uses the last 30 days. The two latest qualifying closed-book, timed full exams must each have at least 63 first-seen items and meet 85% overall, 80% accuracy on first-seen items, 75% in every domain and 75% on PBQs. A later weak closed-book exam flags review even if it used repeated items. Quiz evidence requires 80% on the last 20 first-seen adaptive or domain quiz items, or 75% on the last five first-seen workshop cases. Both must meet target if both samples are large enough. A smaller sample remains provisional. Historical case-study workshops do not count as hands-on evidence. If both qualifying exams used the earlier case format, a qualifying hands-on workshop is required. These locally chosen thresholds have no validated conversion to CompTIA scoring.

The lab shows a local readiness toast on reaching or regaining the target and a persistent banner while it is met. The alert only runs in the app; no remote score access, email or push service is configured.

The remaining fresh capacity respects domain and item quotas. The app flags when fewer than 63 first-seen items remain for a new local exam and directs the learner to independent material. It cannot observe exams or quizzes taken elsewhere.

Priority = domain weight × smoothed gap × learner-estimated improvement potential. Smoothed gap is `1 − (points + 1)/(items + 2)` across the last three completed sessions. Potential defaults to 1; user can select 0.75 / 1 / 1.25. Adaptive allocation starts with two per domain and allocates ten more toward priority. Low sample sizes and repeated items are visible.

## Development

Requires no production packages or build step. Use an HTTP static server to preview; ES modules and JSON fetch do not work reliably over `file://`.

```sh
node --test engine.test.mjs
```

Tests cover blueprint consistency over 1,000 randomized exams, option-key remapping, uniqueness, coverage, three fresh exams, partial/exact scoring, adaptive allocation, and readiness exclusions. The tests also exercise freshness limits, quiz and workshop corroboration, equivalent text and numeric entries, the firewall preview, and legacy profile backups.

The original bank in `questions.json` and the additional banks in `applied.json` and `readiness-2026.json` have domain/objective IDs, original stems, answer options, correct indices, and feedback for every option. Current PBQs use separate exhibit tables and configuration or evidence-entry fields. Menus and scenario choices are shuffled. Dates, event timelines and field order retain their operational meaning. Typed entries support explicit equivalent answers; number fields accept equivalent decimal and thousands formatting. The firewall preview computes the behavior of the entered rule against sample traffic. Preserve IDs across wording-only fixes; use new IDs for materially different assessment items so prior first-seen history remains meaningful. Public answer keys make this a learning app, not a proctored assessment.

## References

- [CompTIA official SY0-701 objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/0f9b974d3b1837fe85ab8e6553f4d623/CompTIA-Security-Plus-SY0-701-Exam-Objectives.pdf)
- [CompTIA PBQ format and public simulation example](https://www.comptia.org/en-us/resources/test-policies/exam-development/performance-based-questions-explained/)
- [NIST SP 800-61 Rev. 3](https://doi.org/10.6028/NIST.SP.800-61r3)
- [NIST SP 800-207](https://doi.org/10.6028/NIST.SP.800-207)
- [NIST SP 800-30 Rev. 1](https://doi.org/10.6028/NIST.SP.800-30r1)

SY0-701 phase terminology is retained for exam alignment; the Method page distinguishes current NIST incident-response guidance. Vendor-specific examples are supplemental. Independent educational project; not affiliated with or endorsed by CompTIA.

## Independent validation

Do not infer a scaled CompTIA result from a lab percentage. Three full first-seen
forms are possible from an unused profile; workshop or quiz exposure can reduce
capacity. Use timed closed-book local exams for planning and check your readiness
with a separate, unfamiliar provider. The lab covers SY0-701 only, not SY0-801.

## Study alignment update · December 2026

Louie compared the lab with his consolidated notes and private Security Ontology, spotted missing teaching paths, and asked for explanations and fresh applied practice rather than a higher item count. The public lab now includes original objective lessons and recall prompts for all 28 SY0-701 objectives, learning links from checked answers and scored reviews, targeted case practice where available, and two-way protocol and port drills with missed-item replay. The private guide and Ontology source are not embedded or linked publicly.

The active pool is **357 items**: 328 scenario questions and 29 hands-on simulated workspaces. The additions cover Zero Trust planes, malware distinctions, data-exfiltration motivation versus investigation evidence, roles and modern protocol choices, and technical debt. The four new cases cover monitoring, mail authentication, data loss prevention, and orchestration guardrails. The timed blueprint remains 90 minutes, 85 regular items and 5 PBQs; see the Method tab for scoring limits. Drill scores do not change readiness. Use unfamiliar PBQs and the reserved final before booking. An outside check is optional, not part of this curriculum.

Run `npm test` from this directory to run both the engine regression suite and the study-content acceptance checks.


## Reserved final and self-contained course path

Use **Study** to learn and recall all 28 objectives, **Practice** to apply them in previously unseen questions and simulated cases, and **Final** for an objective checklist and a 90-minute unassisted assessment. The final has 85 original scenario items and five simulated workspaces, using a separate bank with at least one item for every objective. It is isolated from regular exams, quizzes, workshop selection and the practice readiness alert.

The test screen withholds hints and explanations until submission. Study routes are paused in the app while the final is in progress; the browser timer continues across navigation and reload. The first completed final is retained and cannot be reopened as fresh evidence in the same learner profile. A learner can review the final without contaminating the regular question pool. Successful backup restores recompute scores and preserve the attempt. This is client-side and closed-book status is self-reported; it is not proctoring. Never read the bank source if you want an honest first attempt.

The internal final benchmark is 85% overall and at least 75% per domain and on the PBQs, with an original closed-book result in the past 30 days. It is a useful check on transfer to a new form, not an official score or a validated prediction of passing. A failed or stale result should send you back to targeted lessons and unfamiliar practice, rather than retaking a memorized form.

## v1.1.0 · Daily Review

Daily Review is a separate, browser-local active recall queue. Completed
ordinary quizzes, workshops and simulations schedule missed, partial-credit,
uncertain, guessed or flagged objectives for the next local calendar day. A
correct self-rating advances the interval to 1, 3, 7, 14 and 30 days; a miss
returns the objective to tomorrow. New misses reset the interval. The card
hides the rationale until opened and links back to the lesson for a separate
scenario. The ratings are self-reported and travel with profile backups. They
do not modify exam scores or readiness calculations. The reserved final never
seeds this queue, and Daily Review is unavailable during timed exams. This
feature runs when the site is open; it does not send email or push reminders.


## v1.2.0 · Two Answers Look Right

Open **Practice → Two Answers Look Right** for 12 original, untimed scenarios
on availability, data protection, and identity and access. Answer first; then
identify the deciding clue, reject the closest alternative, and see when that
alternative would fit. The drill keeps only the current run in memory and does
not draw from or write to the assessment bank, browser profile, adaptive
scheduler, Daily Review, or reserved final. It is unavailable during timed exams.
