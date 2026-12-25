# Word-by-word Shorts captions (Luckiest Guy, y=1490), timed from the ElevenLabs word timestamps -> work/captions.ass
import os
A = "Four .16 hundred .48 tons .96 of 1.32 stone 1.52 are 2 about 2.16 to 2.48 land 2.64 on 2.96 my 3.16 head 3.48 And 4.4 I'm 4.52 not 4.8 even 5 taking 5.28 my 5.56 hands 5.84 out 6.04 of 6.12 my 6.24 pockets 6.44 | 7.28"
B = "Okay 0 pause .64 Hi 1.52 That's 2.16 me 2.48 down 2.88 there 3.04 What 3.92 if 4.08 you 4.24 got 4.44 one 4.8 percent 5.04 stronger 5.52 every 6.4 single 6.72 day 7.12 for 7.6 one 7.92 thousand 8.32 days 8.8 Day 10.16 one 10.56 This 11.2 rock 11.6 almost 12 won 12.4 Day 13.12 one 13.36 hundred 13.52 Not 14.48 even 14.8 three 15.12 times 15.52 stronger 15.92 Everybody 17.04 laughed 17.28 But 18.08 here's 18.32 the 18.56 part 18.8 that's 18.96 real 19.44 One 20 percent 20.56 every 21.12 day 21.52 is 21.84 almost 22.24 thirty-eight 22.48 times 23.44 in 23.52 a 23.68 year 24 Day 24.72 three 25.04 sixty-five 25.28 a 26.24 car 26.64 Day 27.2 seven 27.52 hundred 27.76 a 28.4 bus 29.04 Day 29.6 one 29.76 thousand 30 Twenty 31.12 thousand 31.44 times 32.16 stronger 32.64 I 33.36 waved 33.44 at 33.76 a 33.81 tree 34.24 So 34.88 now 35.2 you 35.6 know 35.76 something 36.16 he 36.4 doesn't 36.64 My 37.36 hands 37.6 aren't 37.76 in 37.92 my 38.08 pockets 38.36 to 38.64 look 38.88 cool 39.28 They're 39.76 in 39.92 there 40.16 to 40.32 keep 40.56 everybody 40.96 safe 41.68 Okay 42.48 Unpause 42.96 | 43.5"
C = "And 0 the .2 rock .32 from .64 day .8 one 1.04 Still 1.84 got 2.24 it 2.6 So 3.28 what 4 would 4.16 you 4.32 do 4.6 one 5.2 percent 5.44 at 5.8 a 5.92 time 6 | 6.7"
ts = lambda t: f'0:{int(t // 60):02d}:{t % 60:05.2f}'
ev = []
for txt, at in ((A, .3), (B, 8.0), (C, 63.0)):
    k = txt.split(); w = [(k[i], float(k[i + 1]) + at) for i in range(0, len(k), 2)]
    ev += [(a, b, t) for (t, a), (_, b) in zip(w, w[1:])]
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
