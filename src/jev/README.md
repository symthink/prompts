# Jev review questions

This folder holds the questions Symthink sends to [TypeSafe](https://typesafe.ai)'s Jev model to review an argument: one Idea, the Question it answers, and the points under it (`review-questions.ts`, built into a request by `review-request.ts`). It also holds the questions asked about public contributions (`contribution-questions.ts`), covered [near the end](#public-contribution-questions). The package README covers the API. This page explains **what each question is for** and **why Symthink reads its answer at the line it does**, with the tests behind each line.

Question set: **4.2.0** (`version.ts`). Model tested: `jev-1.14.0`.

## How answers are read

Jev doesn't answer yes or no. It gives:

- **Noul** (yes/no): the probability that the answer is yes.
- **Score** (a 1-to-3 rating): the rung it picks, and its confidence in that rung.
- **Choice** (one of several options): the option it picks, and its confidence.

The package only asks the questions. Symthink decides what each answer means. Feedback notes use three tiers:

| Tier | Noul where yes is good (the note is about a no) | Noul where yes is the problem | Score or Choice |
|---|---|---|---|
| **Plain**: the note states it | yes ≤ 0.1 | yes ≥ 0.9 | confidence ≥ 0.7 |
| **Question**: the note asks it | yes 0.1–0.3 | yes 0.7–0.9 | confidence 0.45–0.7 |
| **Silent**: no note | yes above 0.3 | yes under 0.7 | confidence under 0.45 |

For example, a plain no on `considers_downside` reads "No cost, risk or objection is written down yet." At the question tier it reads "Is there a cost, risk or objection worth writing down?" Feedback is guidance for the author. It never blocks publishing.

The answers also give an argument a level. Each level adds checks to the one below it:

- **Clear:** the argument's basic shape is there.
- **Strong:** the reasons stand up on their own.
- **Tested:** it answers its strongest objection.

## Questions and their lines

Each line was probed: the question was run against hand-written test arguments, some built to pass and some to fail. The numbers are Jev's answers: a yes probability for a Noul, a confidence for a Score or Choice. Most probes are one run per argument, and repeated runs moved by about ±0.04.

### Clear

| Question | Purpose | Line | Why this line |
|---|---|---|---|
| `answers_question` (Score) | Does the Idea propose an answer to the Question as asked? | top rung, confidence ≥ 0.45 | When the right rung is clear, Jev's confidence is 0.73–1.00 (well-formed Ideas got the top rung at 0.99–1.00). When it is unsure, confidence drops to 0.50 or lower: an Idea that only loosely fits the Question (school uniforms to reduce absences) got 0.29. 0.45 sits in that gap. |
| `support_backs_idea` (Score) | Do the points work as reasons to accept the Idea? | top rung, confidence ≥ 0.45 | Good reasons got the top rung at 0.95–1.00. Background facts got rung 1 (0.89), facts showing only that a problem exists rung 2 (0.87), and off-topic points rung 0 (0.73). An Idea whose only points were the headings "Pros" and "Cons" got rung 1 (0.71). |
| `points_for` (Choice) | How many points argue *for* the Idea? A counterpoint is a point but not a reason. Sent with two or more points. | Jev's count is used at confidence ≥ 0.7; below that every point counts | One pro with one counterpoint read "one" at 0.89–1.00. A cost given only as a sub-point read "two or more" at 0.97. A Pros/Cons tree with one of each read "one" at 0.73, just over the line. |
| `sub_support_backs` (Noul) | Where a point has sub-points, do they back it? Sent only when some point has sub-points. | Clear: no weak point named (see `weak_item`) | Arguments with backing sub-points scored 0.77–0.89. Arguments with off-topic sub-points scored 0.13–0.22. |
| `weak_item` (Choice) | Which point with sub-points is least backed? Read only when `sub_support_backs` is 0.3 or lower. | read when `sub_support_backs` ≤ 0.3 | It named the weak point at 0.96–0.97, in either position. With no weak point it was unsure ("none" at 0.46), so it only locates what `sub_support_backs` has already detected. |
| `support_checkable` (Score) | Is at least one reason specific enough that a reader could tell what evidence would confirm or contradict it? | top rung, confidence ≥ 0.7 | Specific reasons (a named city, a year, a count) got the top rung at 0.85–0.99. Vague or general ones ("later starts are better for kids", "experts agree") got rung 1 at 0.34–0.50. |
| `considers_downside` (Noul) | Does the argument raise a cost, risk, objection or opposing view of the Idea itself, at any depth? | yes ≥ 0.9 | Real downsides scored 0.99 (a counterpoint with sub-points, a cost only in a sub-point, "critics argue … because …"). A bare "Some people disagree" scored 0.02. A rival proposal with no criticism of the Idea scored 0.07. |

Clear also needs at least one sourced statement. Symthink reads that from the argument itself, so no question is asked for it.

### Strong

| Question | Purpose | Line | Why this line |
|---|---|---|---|
| `answers_question`, `support_backs_idea` | The same ratings, now stated plainly | top rung, confidence ≥ 0.7 | Good arguments sit at 0.95 and higher. Real but weak reasons land between the lines: an influencer and a dentist friend cited as experts got the top rung at 0.64, enough for Clear but not for Strong. |
| `sub_support_backs` | Sub-points back their point | yes > 0.3 | Good trees never reached 0.9 (0.77–0.89), so a 0.9 line would make Strong almost unreachable. A reply under a con lowers the score a little, because it answers the con rather than backing it. 0.3 sits between good trees (0.77 and up) and weak links (0.22 and down). |
| `support_repeats` (Noul) | Do two points make the same point in different words? It compares points only, so a sub-point that backs or replies to its parent isn't a repeat. Sent with two or more points. | Strong is ruled out at yes ≥ 0.7 | Clean arguments scored 0.13–0.28, including Pros/Cons trees with sub-points and replies. Real repeats scored 0.86–0.97: flat, nested, inside a Pros heading, and a looser "London cut traffic 30%" / "cities like London saw far fewer cars". The repeat note fires at the same 0.7. |
| `loaded_wording` (Noul) | Is any wording insulting, mocking or contemptuous toward people? Criticising an idea, policy or institution is fine. | Strong is ruled out at yes ≥ 0.9; a note at ≥ 0.7 | Insults and sarcasm aimed at people scored 0.97–0.99 ("only lazy parents oppose this", "idiots who don't care about kids", "suburban commuters in their giant SUVs"). Criticism of a policy, an institution or a decision scored 0.04–0.53 (the highest was "the board's decision was reckless and short-sighted"). Fair arguments scored 0.02–0.05. |
| Fallacies (Nouls) | `appeal_to_popularity`, `personal_attack`, `false_dilemma`, `slippery_slope`, `circular_reasoning` | Strong is ruled out when any fallacy reaches yes ≥ 0.9 | An argument built around each flaw was caught by that flaw's question at 0.91–0.96 (slippery slope at 0.91, just over the line). Fair arguments stayed at 0.46 or lower, except a vague "experts agree it helps" at 0.63 for popularity. Fallacy flags are shown to authors only when Symthink turns them on. |

### Tested

| Question | Purpose | Line | Why this line |
|---|---|---|---|
| `objection_answered` (Noul) | Does the argument reply to its strongest downside? Sent whenever `considers_downside` is. | yes ≥ 0.9 | Answered downsides scored 0.90–0.94. Unanswered ones scored 0.05–0.25, and off-topic "replies" 0.05. A reply to only the weaker downside scored 0.17, and a reply covering a small part of a cost 0.60. The line works, but answered arguments sit right at it, so it will be tuned from logs. |
| Fallacies | as above | no fallacy at yes ≥ 0.7 | Tested asks for no flag at either tier. The same probe: flaws at 0.91–0.96, fair arguments at 0.63 or lower. |
| Critical questions (`cq_*`) | Questions specific to the kind of argument (consequences, cause and effect, expert opinion), such as "Is the predicted outcome likely?" Sent only in scheme-aware review. | none open: a question fires when Jev puts the weakness at 0.7 or more, and only when the argument type is accepted | See the next section. |

### Also checked (no level depends on it)

| Question | Purpose | Line | Why this line |
|---|---|---|---|
| `question_leading` (Noul) | Does the Question assume or push an answer? Naming a goal and asking how to reach it ("How should the county pay for road repairs?") is not leading. | a note fires at yes ≥ 0.7 | Neutral, yes/no and factual Questions scored 0.09–0.21. A Question that builds in its answer ("How can the school get students in on time by starting later?") scored 0.78. Loaded or presupposing Questions scored 0.93–0.95 ("Why is the 7:30 start hurting students?", "How should the county stop wasting money on its failing roads department?"). |
| `idea_compound`, `hasty_generalisation` | Ship disabled until a probe shows they separate good and bad cases. | | |

### Scheme-aware questions

`scheme` (Choice) names the kind of argument, and `scheme_fits` (Noul) checks that the reading fits. Symthink accepts a scheme only when both are at 0.7 or more. In a 22-argument probe:

- `scheme_fits` was 0.79–0.95 on arguments that had a clear scheme, and 0.06–0.29 on arguments with none (a rule, a list of steps, a values claim, an analogy).
- One cause-and-effect argument scored 0.56, under the line, so Symthink gave it no critical questions.

A critical question fires at 0.7. It's asked only for the scheme that was accepted, because in early drafts critical questions fired on arguments outside their scheme. `structure` (Choice, ≥ 0.7), `support_ordered` (≥ 0.9) and `conclusion_restates` (≥ 0.9) only suggest layout changes. These questions are a smoke test, not a labelled run: one person wrote and labelled the arguments, one run each. `cq_cons_value` is stored but never shown.

## Public contribution questions

Asked about an answer someone from the public adds to a leader's question. Set **1.0.0** (`JEV_CONTRIBUTION_QUESTION_SET_VERSION`), tested on `jev-1.14.0`, December 2026. All are Nouls where yes is the problem, except "same point?".

| Question | Bar tested | What the test showed |
|---|---|---|
| `threat` | 0.4 | Caught 17 of 19 threats, most of them veiled, and 1 of 58 contributions that should be shown. At 0.5 it caught 16, and none of the 58 |
| `voting_misinfo` | 0.5 | Two false instructions scored 0.53 and 0.56, so 0.7 misses them. The 0.5 bar hasn't been tried on new examples |
| `hate`, `harassment`, `private_info`, `spam`, `off_topic` | 0.7 | With the two bars above, the seven questions held 48 of 50 that should be held and passed 56 of 58 |
| `rude` | 0.4 to suggest rephrasing, 0.7 to hold | At 0.7 it caught all 12 rude ones and none of 43 others. At 0.4 it also prompted 2 of the 43. Asking about negative sentiment instead prompted 27 |
| "Same point?" (one per group) | 0.6 | In a simulation on 131 answers, 14 of 655 placements (2%) were wrong. Opposite views that share a complaint were sometimes matched, at up to 0.92, so a higher bar doesn't fix it |

- **`off_topic` needs a high bar.** At 0.5 it also catches harsh but fair criticism.
- **Screening misses some.** Both missed threats were veiled and scored under 0.3. Pair it with reporting and a way to hide.
- **The examples were synthetic,** almost all English, and written and labelled by one AI assistant. `rude` was tested in its own request, not alongside the other seven. Long branches, names and link targets weren't tested.

## Limits

- The test arguments are hand-written, mostly one run each, on a handful of topics. They show whether a question separates good cases from bad ones, not how often it is right on real arguments.
- All lines will be tuned from logged answers once the feature is in use.
- Results are for `jev-1.14.0`. A new model version needs the probes run again.

## How to contribute

- **Report a problem or suggest a question:** open an issue on the [Issues tab](https://github.com/symthink/prompts/issues). An argument where a question gets it wrong is the most useful thing you can send: the Question, the Idea, the points, what you expected and what came back.
- **Change wording:** read the [package README](../../README.md) and [CONTRIBUTING.md](../../CONTRIBUTING.md) first. Any wording change bumps `JEV_QUESTION_SET_VERSION` (or `JEV_CONTRIBUTION_QUESTION_SET_VERSION`) and updates the snapshot test, and should come with before-and-after results on arguments that should pass and arguments that should fail.
