# Word-by-word Shorts captions (Luckiest Guy, y=1490), timed from the ElevenLabs word timestamps -> work/captions.ass
import os
A = "That 0.24 is 0.64 an 0.88 ant 1.04 She 2 is 2.16 six 2.4 times 2.8 my 3.04 size 3.44 she's 4.08 about 4.36 to 4.56 bite 4.76 me 4.96 in 5.12 half 5.28 and 6.4 I'm 6.52 not 6.72 even 6.88 going 7.12 to 7.36 run 7.52 | 8.16"
B = "Okay 0.08 Pause 0.8 Hi 1.68 That's 2.24 me 2.56 down 2.96 there 3.12 What 3.92 if 4.08 you 4.24 shrank 4.4 by 4.72 half 5.04 every 5.76 single 6.32 day 6.72 Every 7.52 day 7.84 at 8.32 noon 8.56 Pop 9.2 Half 10 Day 10.96 one 11.2 I 11.92 can 12.24 almost 12.48 reach 12.96 the 13.2 cookies 13.36 I 14.32 drop 14.64 one 14.96 crumb 15.2 Remember 16.08 the 16.72 crumb 16.96 Day 17.92 three 18.24 I 19.04 live 19.28 in 19.48 a 19.56 shoe 19.68 now 20.08 Day 20.8 seven 21.12 One 21.92 centimeter 22.24 tall 22.8 Grass 23.6 is 24.04 a 24.16 forest 24.32 And 25.12 rain 25.36 rain 26.72 is 27.04 a 27.16 problem 27.28 But 28.24 here's 28.56 the 28.88 part 29.04 that's 29.2 real 29.44 Cut 30.16 yourself 30.4 in 30.72 half 30.88 every 31.28 day 31.6 and 32.08 in 32.28 thirty-four 32.48 days 33.04 you're 33.52 smaller 33.76 than 34.16 an 34.44 atom 34.76 Thirty-four 35.44 Day 36.8 ten 37.12 The 37.84 ant 38 So 38.8 now 39.28 you 39.52 know 39.64 something 39.76 she 40.16 doesn't 40.44 Look 41.2 at 41.36 my 41.52 watch 41.68 Eleven 42.48 fifty-nine 42.96 Okay 44.16 Unpause 44.8 | 45.6"
C = "And 1.28 she 1.52 never 1.76 even 2.12 wanted 2.32 me 2.72 She 3.44 wanted 3.72 the 3.92 crumb 4.08 So 5.2 what 6.08 would 6.24 you 6.4 do 6.64 with 7.12 only 7.28 half 7.6 of 7.92 today 8.2 | 8.72"
ts = lambda t: f'0:{int(t // 60):02d}:{t % 60:05.2f}'
ev = []
for txt, at in ((A, .2), (B, 8.8), (C, 64.2)):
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
