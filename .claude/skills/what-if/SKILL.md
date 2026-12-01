---
name: what-if
description: WHAT IF — the "What If …?" animated short pipeline, a sister format to PALDO. It picks a hypothetical question grounded in real science or history ("What If the Moon Disappeared?", "What If Rome Never Fell?"), writes a timeline-style narration of the consequences, voices it with ElevenLabs Nick, animates it as a vertical 3D-cartoon MP4 with music, SFX and word-by-word captions using the PALDO kit, then makes thumbnails and the title/description/tags. Use this whenever the user says "what if", "/what-if", "what if video", "gawa tayo ng what if", "hypothetical short", "paano kung …" as a video idea, or asks for ideas, a script, voice, video, thumbnail or description for a What-If short, even for only one stage.
---

# WHAT IF: question → consequences timeline → Nick voiceover → animated short → thumbnail → publishing pack

WHAT IF reuses the whole PALDO production pipeline. Only the **story format** is different. Before Stage 5, read `../paldo/SKILL.md` and follow its rules: talking to the user, captions, mix, polish rules, cinematic look, render, finish, thumbnail, publish and upload. Use the kit at `../paldo/kit/` (copy it into the new `<slug>/` project folder, the same way PALDO does). If this file and PALDO's disagree, this file wins for story and script. PALDO wins for everything technical.

## One-command mode (`/what-if`): the default
- `/what-if` or "what if": run all stages back to back. Post 10 ideas, **pick the strongest one yourself**, say which and why in one line, then keep going. Wait for a number only if the user writes `/what-if pili`, "ako pipili", or similar.
- `/what-if <question>`: check it, then go straight to the script.
- One stage only: `/what-if ideas`, `/what-if script`, `/what-if voice`, `/what-if thumbnail`, `/what-if description`. These act on the latest What-If project folder.
- The only hard stop is the same as PALDO's: not enough ElevenLabs credits. Script-first mode (the user sends their own voiceover) works the same as in PALDO.
- Reply in **Tagalog/Taglish**. The video itself is in **English**.

## Story format: "WHAT IF …? → SO …"
Every short answers one **"What If …?"** question. The answer must be **built from real science, real history or real numbers**, not pure fantasy.
- **Title** is the question: "What If the Moon Disappeared?", "What If You Fell Into a Black Hole?", "What If Everyone Jumped at Once?".
- **First line** asks the question over the most dramatic image. The second line is the stake ("It would take less than a day for things to go very wrong.").
- **Body is a timeline of consequences.** Use time stamps the viewer can follow: "In the first second…", "After one hour…", "By day three…", "One year later…". Each step is bigger than the last. Put one exaggeration joke in the middle.
- **Pivot:** "But here's the strange part…" introduces the surprise consequence most people don't expect.
- **Last line starts with "So …"** and lands a real lesson about how the world works today: "So the Moon isn't just pretty. It's the reason our days are only twenty-four hours long."
- **Honesty labels** for each idea: **Science** (well established), **Estimate** (real numbers, rough model), or **Speculation** (alternate history or open question). In the narration use "scientists think", "probably" or "one estimate says" wherever the answer isn't settled.
- Avoid: questions about real living people, real disasters with recent victims treated as entertainment, gore, and questions whose answer is "nothing happens".
- Don't repeat topics already made on the user's channel (stickArts1998). Check the project folders in the repo first.

## Stage 1: 10 ideas
Give exactly 10 ideas, numbered, mixed across themes: space, Earth and nature, the human body, animals, history (alternate history), technology, physics, and everyday "what if everyone…". For each idea give:
- the **Title** (the "What If …?" question, 4–8 words)
- the **Hook** line
- the **Timeline**: 3–4 escalating steps in a few words each
- the **Surprise** and the **"So …" ending**
- **Why it animates well**: 2–3 big visual moments
- the **label** (Science / Estimate / Speculation), with the caveat

Run WebSearch checks for the candidates in parallel in one turn, then end with a "Sources:" list.

Good ideas have:
- one simple change the viewer understands in a second
- consequences you can **show**: a counter, a map, a gauge, a cutaway diagram
- an everyman hero who lives through the timeline
- sets built from boxes and cylinders (a city, a beach, a lab, a planet surface)

## Stage 2: Script
Formula: question → stake → timeline step 1 → step 2 → step 3 (with the joke) → "But here's the strange part…" → "So …" ending. Plain spoken English, contractions, numbers written as words.

Word budget for Nick (about 2.6 words/s with pauses): **≈ 145 words for 55 s**, **≈ 155 words for 60 s**.

Reply with the script in a code block, the word count and estimated length, a one-paragraph visual plan, and fact notes with sources. Save it to `<slug>/script.txt`, one paragraph per line.

## Stages 3–9: production (follow PALDO)
Do these exactly as in `../paldo/SKILL.md`: Stage 4 (Nick voiceover), Stage 5 (animation, with timing from real word timestamps), Stage 6 (sound), Stage 7 (render, finish, deliver), Stage 8 (thumbnail), Stage 9 (title, description, tags), and Stage 10 (upload and schedule, only when the user asks).

What-If additions on top of PALDO:
- **Timeline clock on screen:** every timeline step gets an in-world counter or clock (a canvas texture redrawn from `worldAt(f)`) that ticks to the new time stamp ("T + 1 HOUR", "DAY 3"). Keep it under 65% of the visible width, per the PALDO polish rules.
- **Before/after:** open on the normal world for about 1 s, then make the change happen with a `zoom` or FLASH so the viewer sees exactly what changed.
- **Cutaway diagrams** for the science (orbits, tides, the inside of the Earth) on a dark backdrop.
- **The "So …" ending** goes back to today's normal world with a slow push-in and the warm `golden` grade.
- **Thumbnail:** the hero reacting to the changed world, with the text in two lines, a white setup and a yellow payoff ("NO MOON?" / "DAY 3 IS CHAOS"). Don't give away the "So …" lesson.
- **Title in the description:** the same "What If …?" question. Put the honesty label in the description, for example "Based on real science; numbers are estimates."

## Rules (in addition to PALDO's)
- Stories, characters and shots are original. Never recreate another creator's What-If video, characters or art style.
- Every number in the script must come from a source found with WebSearch. Credit the sources in the reply and in the description.
- Commit and push the project to the session's branch after major steps, with the same `.gitignore` as PALDO.
