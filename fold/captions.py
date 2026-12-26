# Word-by-word Shorts captions (Luckiest Guy, y=1490), timed from the ElevenLabs word timestamps -> work/captions.ass
import os
import json, re
W = json.load(open('voice/words.json'))
ts = lambda t: f'0:{int(t // 60):02d}:{t % 60:05.2f}'
ev = []
for n, at in (('a', .2), ('b', 8.3), ('c', 63.0)):
    w = [(re.sub(r"[^\w'-]", '', t), a + at, e + at) for t, a, e in W[n]]
    ev += [(a, w[i + 1][1] if i + 1 < len(w) else e + .3, t) for i, (t, a, e) in enumerate(w)]
os.makedirs('work', exist_ok=True)
with open('work/captions.ass', 'w') as f:
    f.write("""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Luckiest Guy,118,&H00FFFFFF,&H00FFFFFF,&H00261A1E,&H28261A1E,0,0,0,0,100,100,2,0,1,3,7,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""")
    for a, b, t in ev: f.write(f'Dialogue: 0,{ts(a)},{ts(min(b, a + 1.1))},Cap,,0,0,0,,{{\\pos(540,1490)}}{t.upper()}\n')
print(len(ev), 'words')
