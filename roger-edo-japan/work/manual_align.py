# Manual word->segment map (checked against syllable nuclei), then syllable-weighted timing inside each group -> work/words.json
import re, subprocess, json
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
seg = []; t = 0
for a, b in zip(st, en + [99] * (len(st) - len(en))):
    if a > t + 0.03: seg.append((t, a))
    t = b
MAP = [((0,), "Hey,"), ((1,), "dumbass!"), ((2,), "You think you'd be a samurai"), ((3,), "in old Japan?"), ((4,), "Edo Japan,"), ((5,), "the 1600s."), ((6,), "Four classes."),
  ((7,), "You're one of them."), ((8,), "Guess!"), ((9,), "Samurai?"), ((10,), "Farmer?"), ((11,), "Artisan?"), ((12,), "Or… merchant?"), ((13,), "Number one:"), ((14,), "samurai!"),
  ((15,), "Two swords,"), ((16,), "paid in rice,"), ((17,), "less than one in ten people."), ((18,), "You?"), ((19,), "You can't even cut"), ((20,), "an onion."), ((21,), "Idiot."),
  ((22,), "Number two:"), ((23,), "farmers!"), ((24,), "Ranked high because they grew the rice…"), ((25,), "then handed up to half of it to their"), ((26, 27), "lord as tax."), ((28,), "Damn."),
  ((29,), "Number three:"), ((30, 31), "artisans!"), ((32,), "Swordsmiths,"), ((33,), "carpenters,"), ((34,), "potters."), ((35,), "You built one shelf and it fell."), ((36,), "Useless."),
  ((37, 38, 39), "And the worst…"), ((40,), "Number four:"), ((41,), "merchant!"), ((42,), "That's you!"), ((43,), "You sell stuff online!"), ((44,), "Confucian scholars said merchants make nothing…"),
  ((45,), "so on paper,"), ((46,), "they sat at the bottom."), ((47,), "But"), ((48,), "plot"), ((49,), "twist…"), ((50,), "merchants got rich,"), ((51,), "and samurai borrowed money from them!"),
  ((52,), "The bottom held the debt list."), ((53,), "Holy shit!"), ((54,), "So,"), ((55,), "what would you be?"), ((56,), "A,"), ((57,), "B,"), ((58,), "C,"), ((59,), "or D?"), ((60,), "Comment, you lazy"), ((61,), "bastard!")]
assert ' '.join(t for _, t in MAP).split() == open('script.txt').read().split(), 'map text != script'
def syl(w):
    k = re.sub(r"[^\w']", '', w).lower()
    if k == '1600s': return 4
    n = len(re.findall(r'[aeiouy]+', k)); n -= 1 if k.endswith('e') and not k.endswith(('le', 'ee')) and n > 1 else 0
    return max(1, n)
W = []
for ids, txt in MAP:
    vs = [seg[i] for i in ids]; V = sum(b - a for a, b in vs); ws = txt.split(); S = sum(syl(w) for w in ws); acc = 0
    def v2t(v):
        for a, b in vs:
            if v <= b - a: return a + v
            v -= b - a
        return vs[-1][1]
    for w in ws:
        s = v2t(acc / S * V); acc += syl(w); W.append({'word': w, 'start': round(s, 3), 'end': round(v2t(acc / S * V), 3)})
json.dump(W, open('work/words.json', 'w'), ensure_ascii=False, indent=0); print(len(W), 'words; last ends', W[-1]['end'])
