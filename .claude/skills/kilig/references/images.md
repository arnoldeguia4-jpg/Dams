# KILIG scene images (ElevenLabs creative tools)

## Style lines (pick one per video, paste at the start of every prompt)
- **anime (default):** "cinematic anime-style illustration, soft painterly lighting, gentle rim light, shallow depth of field, subtle film grain, emotional atmosphere"
- **realistic:** "cinematic film still, 35mm, natural skin texture, soft window light, shallow depth of field, muted colour grade"
- **cartoon:** "stylised 3D animated film look, soft subsurface skin, expressive eyes, warm global illumination"

Always end with: "vertical 9:16 composition, no text, no letters, no watermark, no logos".

## Character sheet prompt (template)
"[style line]. Character reference sheet on a plain light background, two adult characters in their mid-20s, front view and three-quarter view each, full body and face close-up.
HER: Filipina woman, 25, shoulder-length wavy black hair with a small clip, round warm brown eyes, light freckles, yellow raincoat over a white blouse, carries a yellow umbrella.
HIM: Filipino man, 27, short messy black hair, thick eyebrows, small scar on left eyebrow, navy blue hoodie, silver wristwatch.
[ending line]"
Keep the exact HER/HIM text and reuse it word for word in every scene prompt.

## Scene prompt (template)
"[style line]. [shot: wide / medium / close-up / over-the-shoulder / low angle]. [HER text] [action]. [HIM text, if present] [action]. Setting: [place, time of day, weather]. Mood: [light + colour, e.g. 'blue rainy dusk, warm streetlight reflections on wet road']. Same characters as the reference sheet. [ending line]"

## Shot plan for 60 s (12 scenes)
1 hook: strongest image (wide, weather, lone figure) · 2–3 meet (medium, close-up) · 4–5 bond ritual (two-shot, detail of the object) · 6 time-jump card image (empty place) · 7–8 break (distance, back views, over-the-shoulder) · 9 big line (tight close-up, tears catch light) · 10 twist reveal (wide reveal of the other person / object) · 11 payoff (two-shot or the object alone) · 12 closing (wide, empty or reunited, golden light).

## Consistency checklist (read the sheet)
same face shape, hair, signature item and colour · same age · hands: 5 fingers · no text or fake letters on signs, shirts, screens · no extra people resembling the leads · eyes not mirrored oddly · nobody looks under 18 in a romantic shot.
Fix with creative_edit_image (connect_from = that scene's node, prompt = only the change, e.g. "remove the text on the sign, keep everything else").

## Costs
Check estimate_only before the batch. Default: 1 sheet (2 variations) + 12 scenes + 1 thumbnail at generations_count 1. If credits are low: 8–10 scenes, reuse a scene with a different move/crop (left vs in) — Ken Burns makes reuse feel like a new shot.
