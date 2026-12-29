---
name: kwento
description: KWENTO — long-form Tagalog cartoon DRAMA with several character voices (bida, babae, kontrabida, kaibigan…), like "Maling Send" (6:23, 2026-12-08). Analyze a reference video the user uploads, write an ORIGINAL story with a winning, exciting ending, give per-character ElevenLabs scripts, cut the user's one-file voice recording into lines, animate a vertical 3D-cartoon MP4 with music/SFX, then thumbnails + title/description/tags. Use whenever the user says "KWENTO", "kwento", sends a reference drama/cheating/revenge/pamilya video and asks for "sariling video na katulad", asks for "long form" with "iba-ibang boses", or asks for scripts per character for ElevenLabs. For short English history explainers use `paldo` instead.
---

# KWENTO: reference → original script → user's voices → long-form cartoon drama → thumbnail → title pack

Proven on **"Maling Send"** (`shorts/d-wedding/`, 6:23, 72 lines, 5 voices). Output: 1080×1920, 30 fps MP4, flat bean-head cartoon cards in a toon-shaded 3D world (same engine as `paldo`), dialogue from the user's own ElevenLabs file, synthesized score + SFX at −6 dB vs the voice, **no captions unless asked**.

`kit/` holds the whole working pipeline from "Maling Send" (copy it into a new `shorts/<slug>/`). `references/example_script_maling_send.md` is the script format the user liked.

## Talking to the user
- Reply in **Tagalog/Taglish**. The video's dialogue is **Tagalog**. Code and file names stay English.
- Short progress lines; when the user hasn't heard from you, one line on what you're doing. Give real numbers when asked "ilang oras pa?" (frames done / total, s/frame).
- Send: script(s) → stills sheet → MP4 → thumbnails → title pack. Commit + push after each big step (stop hook requires a clean tree).

## Stage 1 — Analyze the reference video
1. Extract frames (`ffmpeg -vf fps=1/3,scale=270:-1,tile=6x4`) and transcribe the audio (Gemini via proxy, model `gemini-flash-lite-latest`; `gemini-3.5-flash` free quota is only 20/day). Save `reference_transcript.txt`.
2. Summarize in Tagalog: premise, characters, beats, where it was cut off.
3. Write an **original** story with the same *kind* of conflict (never copy its characters, names, dialogue, scenes or look). Always: the **bida wins** in an exciting, satisfying ending (exposé at the right moment, karma for the villains, a bigger win for the hero, a warm final beat). Put the user's requested mark on the hero's outfit (e.g. letter **"D"** on chest; it was also the shop logo).

## Stage 2 — Script + per-voice ElevenLabs scripts
- **Structure (standing rule):** 0–3 s conflict/question → 3–20 s situation + pain → 20–50 s test + turning point → ending twist/payoff + one-line aral (details in `references/hooks_cta_captions.md`).
- **Retention (standing rule, see `references/hooks_cta_captions.md`):** conflict/emotion + a BIG on-screen hook text on the first frame (readable on mute); something new every 5–8 s; plant an early clue that pays off at the twist; fast in conflict, hold 1–2 s on emotional beats.
- Line 1 (narrator) is the opening hook in the style of `references/hooks_cta_captions.md`; the last narrator line is a non-bait CTA.
- Format like `references/example_script_maling_send.md`: numbered lines `**NN SPK:** [v3 tags] text`, scenes as headings, stage notes in (…) that are NOT read. 60–75 lines ≈ 5–6.5 min. 4–5 voices; small parts (pari, tita, bisita) share one voice.
- Lines that replay a recording (voice message on speakers) reuse an earlier line; assemble adds the echo — tell the user they need not record them.
- Then give **one copy-paste code block per character** (only that character's lines, in id order, with v3 tags), because the user records them in ElevenLabs one voice at a time and sends **one MP3** with the sections in a fixed order (DAN, BEA, MARCO, LIA, PARI). Ask them to keep a short pause between lines.

## Stage 3 — Cut the user's voice file into lines
```
cp <upload>.mp3 voices/v1.mp3; write work/lines.json [{id,spk,text}] (tags and (…) stripped)
python3 tools/split_pieces.py voices/v1.mp3          # pauses + per-piece Gemini transcripts (resumable, ~10 s/piece)
python3 tools/assign_lines.py voices/v1.mp3 DAN,BEA,MARCO,LIA,PARI 48,50
```
- Read the printout. Lines recorded without a pause come out merged (`MISSING id`): find the split with `ffmpeg -ss A -to B -i voices/v1.mp3 -af silencedetect=n=-32dB:d=0.08` and check halves with `python3 tools/transcribe_ranges.py voices/v1.mp3 A:B B:C`. Put the fixed cuts in `work/cuts.json`; replayed sub-clips in `work/extra.json`.
- `python3 assemble.py` → `work/voice.wav`, `web/timing.js` (line id → frames). Gaps: 0.32 s default, 0.85 s before a new scene, special pauses in `gap_after`. Phone EQ for calls/voice messages, hall echo for speakers.
- Never re-time or pitch the user's voices.

## Stage 4 — Sets, cast, shots (engine: see `paldo/references/engine.md`)
`web/world.js` sets far apart on x; `web/castx.js` cast/props/screens; `web/story.js` shots keyed to line ids (`A(id)`, `Bn(id)`, `cut(id)`), `SPK` map for lip-flap (`_t` talking faces), `TRANSITIONS`, `FLASHES`, `worldAt`. One shot per 1–3 lines; reaction close-ups on big lines.

## THE USER'S QUALITY RULES (hard gates, 2026-12-08)
These are standing orders. Check every one on the stills sheet **before** the full render, and again on the QA sheet.

**1. No cut-off text anywhere ("putol ang mga letra").**
- Title/overlay text auto-fits (`drawTitle`, `tx(..., {max})` in castx.js) and a title card's width = `sz·vh·res[0]/res[1]` must be ≤ 0.9 × visible width (vertical frame: vw = 0.5625·vh).
- Every sign/board/banner/screen mesh goes in `H.texts` (world.js). `main.js` checks each shot: partial in frame > 50 % → hidden for the shot; otherwise it fades out near the edge; the big screen drops its text when cut > 20 %. Run `window.hideReport()` (see main.js) and **reframe key shots** so important signs (shop name, banner reveal, ending sign) are fully inside: visible half-width = `d·tan(fov/2)·0.5625`.
- Never mirrored text (no lettering on windows seen from inside).

**2. No overlapping pictures ("huwag hayaang nagpapatong ang mga larawan; klaro at buo").**
- An overlay card (phone, document, bank screen, photo, call screen) must never cover a character's face or another card, and must be fully inside the frame. While a big card (sz ≥ 0.6) is up, show only that card + background (hide/move the characters or cut to an insert shot).
- Small cards (photo, call pop-up) go in empty screen space: place with `dx/dy` away from the speaking character; at most ONE card on screen at a time.
- Crowd guests must not overlap each other's faces in close/medium shots: space seats ≥ 0.62 m, stagger rows, and never put a guest card in front of the speaker's face. Characters standing together keep ≥ 0.25 card-widths between faces.
- Stills gate: for every frame on the sheet ask "is anything on top of a face or of another picture?" — if yes, fix before render.

**3. Sitting must look real ("pag-upo sa upuan").**
- `mode:'sit'` card must sit ON the seat: hips at seat height (chair seat y 0.46 → card base so the bottom of the torso meets the seat top), feet on the floor in front of the chair, card drawn in front of the chair back (z + 0.05 toward the camera from the backrest), never hidden behind the backrest or floating.
- In crowd shots from behind, show the backs of heads above the chair backs (use `drawBack`), not front faces through the chair.
- Check sitting characters on the stills sheet from 2 angles (front and 3/4).

**4. Styled clothes ("lagyan ng style ang damit").**
- NEW OUTFITS EVERY VIDEO (2026-12-12): no outfit (colour + pattern) may repeat from an earlier video. Before designing, grep `TEX`/`DEFS` in char3d.js for earlier looks (blue polo, plain white uniform, star tee, red cap…) and pick new colours/patterns; give new characters new DEFS keys (duplicate keys silently override).
- Each character gets a designed outfit, not a plain blob: collar/lapels, buttons or zipper, belt, pockets, pattern or trim (stripes, polka dots, lace hem), accessories (necklace, earrings, watch, bag, tie/bow tie, flower), shoes with colour. Hero: logo/letter on chest in every outfit change (work shirt, wedding suit, casual).
- Change outfits by scene (work clothes → casual → formal) and give the villain/side characters a clear colour identity.
- Use `torso` extras in castx.js (canvas drawings over the body); add new ones instead of flat fills.

**5. Movement with life ("bigyan ng buhay ang paglakad at simpleng galaw").**
- Walking: always `mode:'stroll'`/'march' with `phase: stride(distance)`, body bob, arm swing opposite to legs, slight forward lean, ease in/out at start/stop (`ss(win())`), feet never sliding (stride length matched to the distance moved).
- Idle: every visible character breathes (idle bob/tilt), blinks, shifts weight every 2–4 s, looks at whoever is talking (`facing`), and reacts (nod, shrug, hands on hips, cross arms, point) 0–3 frames before the word.
- Talking: mouth flap only while their line plays, plus 1 gesture per line (`armR/armL` poses: point, reach, open palm, hold prop).
- Entrances/exits: characters walk in/out of frame or through doors; no popping in/out. Running = faster stride + bigger lean.
- Big moments: anticipation squash before a jump/shock, small overshoot after (`back`), camera kick.

**6. Real hands and arms; nothing ever stands still (user, 2026-12-28).**
- Every hand has a palm, four two-joint fingers and a thumb; fingers curl per pose (`CURL` in char3d.js). Arms have a visible elbow and a slimmer forearm and wrist.
- Hands go up ONLY when they do something (hold, give, wave goodbye, point at a thing, reach for someone, hand on the heart, cover the mouth, wipe tears, clap). Talking alone is not a reason: the talker's hands stay down with only a small wrist and finger beat. Seated people rest their hands on their laps (`lap`), or on a table only when there is one (`counter`).
- Touch poses (`chest`, `mouth`, `face`) reach the real spot with IK (hand on the heart, hand at the mouth, hand wiping under the eye). Arm poses ease from one to the next over ~10 frames, never snap.
- Listeners breathe, blink and their hands drift a little. The camera always pushes in slowly and drifts (main.js).
- Every set has motion: sea, boats, palm fronds, birds, clouds, curtains, fans, IV drip, monitors, dust motes. Check the QA freeze list: nothing static for over 1 s.

**7. Phones (user, 2026-12-28).**
- A held phone turns its screen to the holder's eyes (the viewer sees its back), sits in the hand and never passes through the hand, face or body. Use the actor `{ p: 'phone', read: '<char>', side, screen }` and the `read`/`read2` arm pose; `holdPhone` in char3d.js reaches the arm to it.
- The screen is dark unless `screen: true`. Show the screen's content only as an overlay card while the text on it is being read, then take it away.

## Stage 5 — Stills review (hard gate)
`node stills.mjs stills/a` (mid-frame of every shot) → `python3 sheet.py stills/a out/sheet_a.jpg`. Read the sheet against ALL quality rules above + framing (faces whole, camera in front of the speaker, not behind a guest). Re-render only fixed frames to verify. Send the sheet to the user.

## Stage 6 — Sound
`python3 audio.py` (score per scene from `work/timing.json`: drone hook, light groove for happy life, piano for grief, suspense pulse for the plan, organ + bells for the wedding, dead stop on the twist line, comedy groove for karma, brass march for the win, warm ending) + SFX (phone buzz, ding, rain, café murmur, doors, gasps, laughter, cheers, applause, confetti pop, birds, whooshes on scene cuts). Then `python3 mix.py work/voice.wav out/music.wav out/sfx.wav` → must print music −6.0 dB, SFX ≤ −6 dB, peak ≤ 0.70×.

## Stage 7 — Render, finish, QA, deliver
- WATERMARK on every video (standing order 2026-12-17): faint "This video is owned by Dams Studio" in the CENTRE of the frame, horizontal (user's order 2026-12-20; `kit/watermark.py`, ~26 % white + soft shadow). `kit/chunks.sh` bakes it into each segment; `kit/finish.sh` overlays it. Copy `watermark.py` + `fonts/` with the kit; never ship a video without it (WATERMARK=0 only if the user asks).
- 3 workers on 4 cores: `RESUME=1 nohup node render.mjs frames A-B &` ×3 (≈2 s/frame each → 6 min video ≈ 2.2 h). Watch with a background until-loop; the 2 h background limit can kill the watcher, not the render — just check `ls frames | wc -l`.
- `CAPTIONS=0 bash finish.sh "Title"` → MP4 + QA (freezes, black, loudness, `out/qa_sheet.jpg`). Fix static stretches > 1 s (e.g. phone screens: add a push-in) and re-render only those frames.
- Send the MP4, a Tagalog summary with honest caveats, commit + push (gitignore frames/, stills/, out/*.mp4, out/*.wav, work/voice.wav).

## Stage 8 — Thumbnail + title pack
- `python3 thumb.py`: built from rendered frames, **no stretching** (crop at the target aspect, never resize one axis), faces whole, the hero's letter visible, text in its own band (never over a face), font Luckiest Guy, auto-fit. Vertical 1080×1920 (key scene top + hero vs villain split) and YouTube 1280×720.
- Give 5 Tagalog titles (one recommended), a description, hashtags and tags in copy-paste blocks.
- **Titles/captions (standing rule):** search-friendly sentence `Kwentong may aral: <who + conflict>. Panoorin hanggang dulo.` / `Tagalog cartoon story tungkol sa <…>. Sino ang tama?` and ONLY 3–5 relevant hashtags incl. #DamsStudio (see `references/hooks_cta_captions.md`).
- **Hooks/CTA/caption/question (standing rule):** follow `references/hooks_cta_captions.md` — on-screen opening hook in the first 3 s, a non-bait CTA at the end (never "Type 1 kung…"/"Like kung…"), a moral caption with #DamsStudio, and an audience question. Add all four to every title pack.
