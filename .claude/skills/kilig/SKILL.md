---
name: kilig
description: KILIG — the full "AI drama / love story" short pipeline, start to finish. It writes an original emotional love story (10 premise ideas → script with narrator + HER/HIM dialogue), voices it with ElevenLabs (narrator + two character voices, with emotion tags), generates consistent cinematic AI scene images with ElevenLabs image models, and assembles a vertical 1080×1920 MP4 with slow Ken Burns motion, dissolves, a film grade, speaker-coloured captions, a synthesized piano score and rain/heartbeat SFX. It then makes the thumbnails and writes the title, description, tags and hashtags. Use this whenever the user says "KILIG", "kilig", "AI drama", "love story", "drama short", "kwentong pag-ibig", "gawa tayo ng love story/drama", "sad love story video", "romance short", or asks for any one stage of a story made this way (ideas, script, voices, images, video, thumbnail, description).
---

# KILIG: premise → script → voices → AI scenes → cinematic short → thumbnail → publishing pack

KILIG is PALDO's sister pipeline (`../paldo/`), built for **emotional fiction** instead of history. What it produces:
- a 45–75 s vertical MP4 (1080×1920, 30 fps)
- 10–16 AI-painted scenes of the same two characters
- slow camera moves with dissolves
- a narrator plus HER and HIM voices
- word-chunk captions coloured by who is speaking
- a soft piano score that drops out on the big line

Everything runs from `kit/`:

| File | What it does |
|---|---|
| `voice_join.py` | joins the line clips into `voice.mp3` and writes exact line timings to `work/segments.json` |
| `captions.py` | writes `work/captions.ass` |
| `music.py` | writes `out/music.wav` and `out/sfx.wav` from `work/music.json` |
| `mix.py` | voice + music at −6 dB + SFX, giving `out/mix.wav` |
| `sheet.py` | builds the scene contact sheet |
| `assemble.py` | renders the film, finishes the audio, encodes and runs QA |
| `thumb.py` | makes the thumbnails |

Dependencies: python3, numpy, Pillow, ffmpeg with libass, and the Inter font. There's no browser render, so a 60 s film takes about 4 minutes on 4 cores.

## One-command mode (`/kilig`): the default
`/kilig`, `/kilig <premise>` or "KILIG" runs stages 1 → 8 back to back. Pause only where the choice is truly the user's. Defaults:
- **Language:** **Tagalog/Taglish** narration and dialogue, which suits Filipino drama audiences. Switch to English when the user writes "English" or says it's for the stickArts1998 channel. Keep the language the same through one video.
- **Length:** about 60 s, which is **≈ 150 words for English or ≈ 135 for Tagalog**. Tagalog words are longer, so it reads at about 2.3 words/s.
- **Premise:** if `/kilig <premise>` gives one, write the script straight away. Otherwise post 10 ideas, **pick the strongest yourself**, and say which and why in one line. Wait for a number only on `/kilig pili` or "ako pipili".
- **Ending:** the user may ask for "masaya", "malungkot" or "twist". With no request, use a **bittersweet twist**, which performs best: it hurts, then it heals.
- **Art style:** cinematic semi-realistic **anime-style illustration** with soft rim light and film grain. The user can ask for "realistic" (photoreal, cinematic still) or "cartoon" (Pixar-like 3D). Keep one style for the whole video.
- **Credits:** check `account_get_usage` before voices and before images. If they aren't enough, stop and ask. That is the only hard stop. Offer the cheap paths: fewer scenes (10), `generations_count: 1`, or script-only mode.
- **Sends during the run:** the script, the character sheet, the scene sheet, a preview MP4, the final MP4, the thumbnails, then the publishing pack.

`/kilig <stage>` runs a single stage on the latest `kilig-*` project folder. The stages are `ideas`, `script`, `voice`, `images`, `video`, `thumbnail` and `description`.

## How to talk to the user
- Reply in **Tagalog/Taglish** with short status lines. Keep code and file names in English.
- Use AskUserQuestion only for real choices: the language, an ending the user cares about, or a credit trade-off.
- The project lives in the repo as `kilig-<slug>/`, so it sits beside the PALDO folders. Commit and push after major steps. Gitignore `work/*.wav`, `work/preview.mp4`, `out/*.wav` and `out/final_audio.wav`.

## Content rules (hard)
- **Original stories and characters only.** Never retell a specific film, teleserye, K-drama or viral post, and never use its names or lines. Tropes are fine: second chance, OFW goodbye, rich and poor, childhood promise, strangers on the same jeep. A specific plot isn't.
- **No real people.** No celebrities, influencers or love teams. Never prompt images "in the style of" a living artist or a named studio's characters.
- **Romantic leads are adults (18+)**, and the image prompts say "adult" or "young adult" (or "in their 20s"). A childhood flashback may show kids, but only as friends: never romantic, never suggestive.
- Romance stays **PG**: holding hands, a hug, a forehead touch, at most a soft kiss in silhouette. No sexual content.
- Heavy themes are allowed with care: illness, death, OFW separation, cheating. **No self-harm shown or glamourised.** If a story touches suicide, don't depict the method, and add a hotline line to the description (PH: NCMH 1553).
- The AI voices and images get disclosed in the description and through YouTube's "Altered or synthetic content" toggle.

## Stage 1: 10 premise ideas
Give exactly 10, numbered, mixing settings, eras and endings. Use Filipino settings for Tagalog videos: jeepney, sari-sari store, OFW airport goodbye, provincial fiesta, call-center night shift, rainy EDSA, a Batanes lighthouse. For each idea give:
- the **Title** (4–8 words, an emotional question or a paradox, e.g. "Bakit Siya Naghintay ng 10 Taon?")
- the **Hook**, the first line of the script
- the **Twist**, the last-line payoff
- **3 key images**
- the **ending type**: masaya, malungkot or bittersweet

See `references/story.md` for the formulas, the trope bank and the hooks that work.

## Stage 2: Script
Structure (≈ 60 s):
- **hook** (0–3 s): a question or a gut-punch line over the most striking image
- **meet** (who they are, one concrete detail)
- **bond** (one tiny ritual: the same seat, a shared umbrella, a note)
- **break** (distance, a secret, illness, a choice)
- **the big line**: one line of dialogue, which is where the music drops out
- **twist / payoff**
- **closing line**: a reflection, or "Kung ikaw siya, maghihintay ka ba?", a question that drives comments

Write it as speaker-tagged lines, which go in `work/lines.json` and are also sent in a code block:
```
NARRATOR: Tuwing umuulan, sa parehong waiting shed siya naghihintay.
HER: [softly] Babalik ka pa ba?
HIM: [voice breaking] Hindi naman ako umalis... natakot lang ako.
```
- Use 8–14 lines. **Most lines are NARRATOR**, with 3–6 short dialogue lines (≤ 12 words each). Dialogue is where the emotion lands.
- Use ElevenLabs v4 audio tags sparingly, at most one per line: `[softly]`, `[whispers]`, `[voice breaking]`, `[sighs]`, `[laughs softly]`, `[crying]`. The captions strip them out.
- Put each line's planned scene number beside it. Plan one scene per line, or two for long narrator lines.
- Send the script with the word count, the estimated length and the scene list. Save `script.txt` (plain lines) and `work/lines.json`.

**Movie/series mode (no narrator; the user's standing choice, 2026-12-05).** Use this when the user wants it "parang movie o series", and as the default for this user's KILIG videos.
- **Dialogue only:** the characters carry the whole story. Show setting and time through what they say ("Pangatlong Pasko na 'to…") and through the scene images, not through a narrator.
- **Lines:** 12–16 lines, each ≤ 14 words, with every speaker named (e.g. `DIWATA:`). An ensemble works too (1 woman + 3 men, etc.). Give each character one distinct voice.
- **Ending:** each episode ends on a **cliffhanger line**, with `"endcard": "ITUTULOY..."` in `lines.json` and a **2.8 s pause after the last line**, so the end card doesn't sit on top of dialogue.
- **Captions:** set `"cast": {"DIWATA": "pink", "BIBOY": "blue", "ROGER": "gold", "WANGBU": "orange"}` in `lines.json` to colour the captions per character.
- **Series:** title episodes "<Series> – Episode N: <title>". Keep the cast sheet, voices and `kilig-refs/characters.md` the same across episodes, and start each new episode right where the cliffhanger left off.

**User-supplied character photos (real people).**
- **Consent:** before any image generation, confirm that every person pictured agreed to appear in a public AI video.
- **Privacy:** keep the photos in `kilig-refs/`, which is gitignored and never pushed. Never commit them, and never put them in a raw GitHub URL. Upload them to the flow with `creative_create_asset_upload` → PUT → `creative_finalize_asset_upload`.
- **Respect:** describe people by appearance only, and treat everyone with respect as a real lead, never as a joke.
- **Public figures:** if a photo may be of a public figure, ask for that person's own permission. Don't identify anyone from a face.
- **Generation:** use the photos as `connect_from` references with `gemini-3-pro-image` in the realistic style, and drop logos and brand text from their clothes.

**Script-first mode:** when the user asks ("script muna"), stop here and wait. If they send one voiceover file they recorded themselves, copy it to `voice.mp3` and skip `voice_join.py`. Then get word timings with Scribe (`creative_transcribe_audio`), or make `work/segments.json` by hand with one NARRATOR segment per line, using silencedetect to place them.

## Stage 3: Voices (ElevenLabs connector, `mcp__ElevenLabs__*`, loaded via ToolSearch)
1. `account_get_usage`: one 60 s script is about 900–1,100 credits per take set.
2. Pick the voices from `creative_list_voices`. Voice IDs only ever come from that tool.
   - **NARRATOR:** warm and calm. For Tagalog, search a Filipino-accented or multilingual voice. **Nick** (`7jynqzOvnVP89nA7TB0m`, the user's PALDO voice) suits English narration.
   - **HER:** a soft young adult female voice.
   - **HIM:** a gentle young adult male voice.
   - Say which ones you picked. If the user wants something new, use `creative_design_voice`.
3. `creative_create_flow` once, then **one `creative_generate_speech` per line**: model `eleven_v4` (`eleven_multilingual_v2` if v4 mangles Tagalog), `generations_count: 1`, and `estimate_only` first for the whole set. Poll `creative_get_flow_run_status`, then download each line to `voice/l01.mp3 …`. `elevenlabsusercontent.com` must be an allowed host: if the proxy returns a 403, call `get_environment` and then `update_environment`.
4. Set `pause` per line in `lines.json`: 0.35 s normally, **0.9–1.4 s before and after the big line** (silence sells it). Then run `python3 voice_join.py` and send `voice.mp3`.
5. Never re-time or pitch the voice. Only the pauses are ours to change.

## Stage 4: AI scenes (see `references/images.md`)
1. **Character sheet first.** Write one fixed description per character: age 20s, face, hair, a signature outfit item and a colour, for example "yellow umbrella" or "red scarf". Generate HER and HIM on one sheet with `gemini-3-pro-image`, a 9:16 portrait, front and three-quarter views, on a plain background. Use `generations_count: 2`, pick the better one, pin it with `creative_add_flow_asset_node` and **send it to the user**.
2. **Scenes:** build one prompt per scene from `[style line] + [shot type] + [characters via the sheet] + [action] + [setting, time, weather] + [light/mood] + "vertical 9:16, no text, no watermark"`. Generate each with `connect_from: [sheet node]` and `gemini-3-pro-image` (best for consistency), `generations_count: 1`. Check `creative_get_model_schema` once for the aspect-ratio parameter and set **9:16**.
3. Download them to `img/s01.png …` and make `work/scenes.json`. Each scene's start is 0.1 s before its line's start in `segments.json`. Then run `python3 sheet.py` and **read the sheet**. Hard gate:
   - same faces, hair and signature item in every scene
   - no extra fingers or melted hands
   - **no text or gibberish signage**
   - no third lookalike character
   - nobody who looks under 18 in a romantic moment

   Fix a bad scene with `creative_edit_image` on that node; never regenerate everything. Then send the sheet.
4. Optional motion (costly, so ask first): `creative_generate_video` on 1–2 key scenes, for example the hug or the rain reveal, as 4–5 s image-to-video clips. If used, save the clip as `img/sNN.mp4` and tell the user that `assemble.py` currently takes stills only. Extract its frames, or keep the still. (Stills + Ken Burns is the default.)
5. **Thumbnail image:** one extra scene (`img/thumb.png`), an emotional close-up of both leads. Use the most dramatic moment, never the ending.

## Stage 5: Music, SFX, mix
Write `work/music.json`:
- `mood`: `sad` (Am–F–C–G) or `sweet` (C–G–Am–F)
- `bpm`: 60–76
- `climax`: when the strings come in, which is the start of the break or the payoff
- `silence`: `[[start, end]]` around the big line, using its segment times ±0.2 s
- `sfx` cues: `rain` (start, end), `heartbeat`, `chime` (the twist reveal), `whoosh` (flashback cuts), `door`, `phone`

Run `python3 music.py && python3 mix.py voice.mp3 out/music.wav out/sfx.wav`. Confirm it prints music **−6.0 dB** vs voice (`MUSIC_DB=-8` if dialogue feels buried) and SFX peak ≤ 0.70×.

## Stage 6: Assemble
- `python3 captions.py`. NARRATOR is white, HER pink and HIM light blue, 2–3 words at a time, at y 1480. If Scribe `work/words.json` exists, its word times are used.
- In `work/scenes.json`, per scene:
  - `move`: in, out, left, right, up, down or breathe. Alternate them, and use `in` on emotional close-ups.
  - `trans`: `dissolve` by default. `fadeblack` for time jumps ("Lumipas ang limang taon…"), `flash` for a memory or a sudden reveal, `cut` rarely.
  - `grade`: warm, gold (happy memories), cool or night (loneliness), fade (desaturated flashback).
- Run `python3 assemble.py "Title" --preview` and **send `work/preview.mp4`** (a fast 10 fps half-size check). Then run `python3 assemble.py "Title"`. It prints the QA: duration, −14 LUFS, true peak, and black gaps. It also writes `out/qa_sheet.jpg`. Read the QA strip, then send the MP4. `LETTERBOX=1` adds thin cinema bars.

## Stage 7: Thumbnail
Run `python3 thumb.py img/thumb.png "<setup line>" "<payoff/question line>"`. Line 1 is white and line 2 pink, with a heart. Keep each line ≤ 30 characters, for example "NAGHINTAY SIYA NG 10 TAON" / "PERO HINDI SIYA ANG BUMALIK". Check that no text covers a face, then send both thumbnails.

## Stage 8: Publishing pack (see `references/publish.md`)
Give copy-paste code blocks: the title, the long description (with the AI disclosure, the ElevenLabs credit and a hotline line if needed), a short caption, 20–28 tags and 12–15 hashtags. End with a comment-bait question. Upload tips: "Not made for kids", and turn on "Altered or synthetic content".

## Stage 9: Upload + schedule (only when asked)
Same as PALDO Stage 10 (`../paldo/SKILL.md`): Zapier `youtube_upload_video` with the raw GitHub URL pinned to the commit, private + `publish_at`, the 9:16 thumbnail attached, no hashtags in the title or description, and `category_id: "24"` (Entertainment) for fiction.
