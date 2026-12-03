---
name: roger
description: ROGER ("Mga Fact ni Roger") — 18+ Tagalog "harsh facts" history/trivia rant shorts in a 2D split screen. Top half: bold infographic cards on a spinning sunburst (podium 1–4, A/B/C/D quiz with timer, locked "SAGOT" chest, ID cards, stamps, pills). Bottom half: Roger (the LUGAR character with the mole under his mouth, striped tee, finger raised, holding a "LISTAHAN NG UTANG" notebook) angrily lecturing the viewer, mouth lip-synced to the voice, faces that change (galit, sigaw, asar, tawa, ngiti), and 1–2-word captions (yellow; curse words in red). Pipeline: topic → countdown script with tags for anger/shouting and comedic swearing → user records the voice (ElevenLabs "Juan Galit") → word alignment → 2D render → music/SFX → thumbnail → not-for-kids publishing pack. Use this whenever the user says "ROGER", "roger", "/roger <topic>", "harsh facts", "mga fact ni Roger", "yung nagmumura na history", "ano ka noon", or asks for a video like the "Ano Ka Noon?" one, even for a single stage.
---

> **Mix levels (user rule, Dec 2026):** the user said the music/SFX covered the narrator. `kit/mix.py` now puts music at **−14 dB** and SFX at **−12 dB** vs the voice (peaks ≤ 0.5×). Expect it to print `music -14.0 dB` / `sfx -12.0 dB`; wherever this file says −6 dB, use these instead. Override only with `MUSIC_DB=… SFX_DB=…` if the user asks.

# ROGER: "Mga Fact ni Roger" (18+ harsh-facts rant shorts)

Proven on **"Ano Ka Noon? (Bago ang Kastila)"** (`gat-bunganga/`, 2:06): pre-colonial classes Datu · Maharlika · Timawa · Alipin, with Roger as the narrator, using the user's own ElevenLabs take. Style inspired by Filipino "harsh facts" rant channels. **Never copy another channel's name, script, character or card designs**: topic, lines, character and cards are always our own.

## Narrator (updated)
**The default narrator is now DENNIS CAPS**, the character from the user's photo (preset `dennis` in `kit/web/main.js` → `NARRATORS`): **black shades** (eyes hidden; mood shows through brows and mouth), shaggy spiky dark-brown hair with a fringe over the forehead, tan skin `#d39a6e`, **bungi** (one front tooth missing, visible whenever the mouth opens), a thin moustache, black V-neck tee, dark shorts, finger up, notebook in the other hand. **No mole.** The old striped-tee Roger is still available as preset `roger` (set `window.NARRATOR = 'roger'`). Reference: `references/narrator_dennis_caps.jpg`; 3D sheet `blocky-character/out/dennis_caps_sheet.png`. The 3D blocky version of the same person lives in `blocky-character/` (hair `messy`, `bungi`, `thinStache`, `vneck`, `shades`). Name him "Dennis Caps" in credits and descriptions; the header text is **"DENNIS CAPS HARSH TRUTH · 18+ LANG"** (in `renderFrame`); credit the narrator as Dennis Caps.

**Latest template:** `kit/web/main.js` is the "Ang Kasamahan Mong Sipsip" build: generic `options(x, y, f, starts, hi, names)`, `podium` with per-tier `ICONS`, office figures `fig('boss'|'worker'|'ikaw'|'q')`. Word timing: run `work/nuclei.py 0 1`, then `work/align.py` (DP with syllable nuclei); fix bad groups by writing the segment map in `work/manual_align.py` (prints segments with nucleus counts; check the total nuclei ≈ total script syllables first).

## The format
- **1080×1920, 30 fps, about 1:45–3:00.** Split screen: **top 0–960** is the info card; **bottom 960–1920** is Roger on soft pastel diagonal stripes in the card's colour.
- **Top card:**
  - spinning sunburst in a bright colour, with a white Nunito Black title (dark rim) and a flat icon illustration
  - a header with the four categories (current one in yellow), "MGA FACT NI ROGER · 18+ LANG" under it, and a tiny source line at the bottom
  - a new card every 2–4 s, with a white flash, whoosh and pop
- **Bottom:**
  - the narrator (see **Narrator** above; default preset `dennis` (Dennis Caps)): blocky head, right index finger up (wagging), notebook "LISTAHAN NG …" in the other hand
  - his mouth opens with the voice envelope; he jumps sides every 4 captions (jump-cut feel)
  - faces by mood: `angry` (default V-brows), `shout` (red cheeks, sweat drop, big mouth; automatic on curse words), `smirk` (one eyelid down, crooked mouth), `laugh` (closed eyes, wide grin), `smile`, `whisper`, `talk`
- **Captions:** 1–2 words at a time at y 1700, opposite side from Roger. **Yellow**; **red for curse words**; popping in (86 % → 100 %). They come from real word timings, never guesses.

## Script formula (Tagalog, aggressive, comedic)
1. **Insult hook (0–2 s):** "Hoy, ulol! Akala mo, …?" (a wrong belief).
2. **Context:** where/when, one concrete fact.
3. **"Apat na uri / apat na …"**, then "Isa ka doon. Hulaan mo!" and the A/B/C/D options, then "Di mo alam, no? Sige, mabait ako ngayon. Isa-isahin natin, hayop ka."
4. **Countdown #1 → #4:** "Number one: …!" plus 2–3 facts and **one roast of the viewer** per level, ending with a curse ("Punyeta.", "Inutil.", "gago!").
5. **"At ang pinakamasakit…" then #4 = "Ikaw 'yan! Sabi ko sa'yo eh!"** (the chest opens).
6. **The turn:** a hopeful or ironic fact that ties back to the viewer's life today (e.g. utang → "bayaran mo, malaya ka ulit"), then a final burn.
7. **CTA:** "Kaya ikaw, ano ka noon? A, B, C o D? I-comment mo!" plus a last joke curse.

Other rules:
- **Budget:** about 2.2 words/s for an angry read (277 words ran 2:05).
- **Plant the twist object early:** the notebook in Roger's hand pays off at the end.
- **Facts must be verified with WebSearch** (primary or scholarly sources) and put in the description. Hedge where sources disagree ("ayon sa mga tala noong 1500s").
- **Swearing rules:** comedic and aimed at the *viewer's laziness or excuses* only. Allowed: ulol, gago, bobo, inutil, hayop ka, punyeta, putang ina, letse, tangina. Never slurs or insults about ethnicity, religion, gender, disability or any real person, and no sexual content.

**Deliver two scripts:**
- `script.txt`: plain, one phrase per line. Used for alignment and captions.
- `script_tagged.txt`: the same words with ElevenLabs v3/v4 tags: `[shouting]` hook/curses/"Number four", `[angry]` facts said with heat, `[sarcastic]` roasts, `[serious]` facts, `[whispers]` before #4, `[laughs]` "Ikaw 'yan!", `[excited]` "Number one/two/three", `[sighs]`, `[pause]`, `[mischievously]`, `[calm]`, `[happy]`.

## Voice (the user records it)
- **Voice:** ElevenLabs **"Juan Galit – Irritated Filipino Male (Angry)"**, `voice_id vAAknm7Di5LUE4hb4E59` (moody, aggressive, irritated). Re-confirm with `creative_list_voices` (languages ["fil"], gender male, search "angry"). Model v3/v4, Stability about 0.3–0.5.
- **Who generates it:** our connector's credits are usually used up, so **send the tagged script and let the user generate it** in their own ElevenLabs. They send back one MP3. If credits are available and the user asks, generate it with `creative_generate_speech`.
- **Rules:** never edit or re-time the voice. Pad the end with 1.5 s of silence (`apad=pad_dur=1.5`).

## Build (copy `kit/` into `<slug>/`)
1. Copy the kit:
   ```
   cp -r .claude/skills/roger/kit/* <slug>/
   cp take.mp3 takes/
   ffmpeg -i takes/take.mp3 -af apad=pad_dur=1.5 -c:a libmp3lame -b:a 192k voice.mp3
   ```
2. **Word timing without ASR:** `python3 work/align.py > work/align.txt`. This is a DP alignment of words onto voiced segments (rate match, with pause and punctuation agreement) and writes `work/words.json`.
   - **Verify** with `python3 work/nuclei.py <a> <b>`, which prints syllable-nucleus frames between frames a and b. The number of nuclei in each group should roughly match the group's syllable count (it matched to ±1 on the first video).
   - **If Scribe is available** (enough credits), prefer `creative_transcribe_audio` words instead.
3. `python3 prep.py` writes `web/data.json` (the lip-sync envelope and caption chunks; curse words are flagged red). Set `TOTAL` in `web/main.js` to the frame count it prints.
4. Edit `web/main.js` (the "Ano Ka Noon?" template is there):
   - **`CARDS`:** one `K(startFrame, colour, TITLE, draw(f, a), {hl, titleY, noHead})` per beat, with frames taken from `work/align.txt`.
   - **Helpers:** `idCard`, `podium(x, y, s, highlight, f, a)`, `options(x, y, f, [starts])`, `chest(x, y, s, open, label, inside)`, `notebook`, `house`, `boat`, `carabao`, `calendar`, `bubble`, `pill`, `stamp`, `xMark`, `check`, `tagPrice`, `fig(kind)` (datu/maharlika/timawa/alipin/ikaw/q).
   - **New topics:** add new icon helpers in the same flat style (thick #1e1a24 outlines, rounded rects, bright fills).
   - **Header:** update the four names in `renderFrame` (`NM`) and the footer source line.
   - **`MOODS`:** `[frame, mood]` for Roger's face. Curse captions switch to `shout` on their own.
5. Stills: `node render.mjs stills/a "<frames>"` → `python3 sheet.py stills/a stills/sheet_a.jpg`. Check that captions don't sit on Roger, titles fit, and icons aren't cut off. Then send the sheet.
6. Sound:
   - Run `audio.py`: a quirky pizzicato loop, whoosh + pop on every card (read from `K(` lines), a hit on each "Number …", a buzzer on ✗/stamps, a ding on ✓, tocks for the quiz timer, and music ducked before #4.
   - Then run `python3 mix.py voice.mp3 out/music.wav out/sfx.wav`. Music must be −6.0 dB; SFX at or below −6 dB with a peak of 0.70× or less.
7. Render (2D is fast, about 150 s for 3800 frames with one worker): `node render.mjs frames "0-<TOTAL-1>"`. Then `bash finish.sh "Title"`. There is no `out/captions.ass`, because the captions are drawn in the canvas. Read `out/qa_sheet.jpg`. If the file is over 100 MB, re-encode at 9M.
8. Thumbnail: pick the #4 reveal frame and run `python3 thumb.py <frame>`. Edit the text lines first: a red top band "IKAW, ANO KA …?!", plus a red payoff line like "ALIPIN KA, GAGO!".

## Publishing pack (`out/publish.md`, see `references/example_publish.md`)
- **Title:** must end with **"(18+ | Hindi Pambata)"**.
- **Description:**
  - opens with **"⚠️ BABALA: HINDI ITO PAMBATA. 🔞"**, a line that Roger loves to swear (comedy rant, walang personalan), and "i-skip mo kung bata ka"
  - then **📜 TUNGKOL SA VIDEO** with the four levels as a numbered list and the turn
  - then the A/B/C/D comment prompt, **📚 sources**, the original-animation note and "Voiceover generated with ElevenLabs"
  - ends with "🔞 This content is NOT made for kids. Strong language throughout, for adults (18+) only."
- **Also include:** a Shorts caption, tags and hashtags (including #18plus).
- **Upload tips:** Audience "No, it's not made for kids"; Age restriction 18+; "Altered or synthetic content": Yes; expect limited ads because of the swearing.

## Talking to the user
Reply in Tagalog/Taglish. Workflow: send the script (plain + tagged) and the voice recommendation, wait for the MP3, then build and deliver the MP4, thumbnails and publish pack. Commit and push after each major step (the `.gitignore` covers frames/, stills/, out/*.wav).
