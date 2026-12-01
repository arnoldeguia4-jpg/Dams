# Manual word->segment map (checked against syllable nuclei), then syllable-weighted timing inside each group -> work/words.json
import re, subprocess, json
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
seg = []; t = 0
for a, b in zip(st, en + [99] * (len(st) - len(en))):
    if a > t + 0.03: seg.append((t, a))
    t = b
MAP = [((0,), "Hey,"), ((1,), "genius!"), ((2,), "You think you'd be a Roman"), ((3,), "senator?"), ((4,), "Ancient Rome."), ((5, 6), "Four kinds of people."), ((7,), "You're one of them."),
  ((8,), "Guess!"), ((9,), "Senator?"), ((10,), "Knight?"), ((11,), "Plebeian?"), ((12,), "Or…"), ((13,), "slave?"), ((14,), "Number one:"),
  ((15,), "senator! Under Augustus, you needed a million sesterces just to get in."), ((16,), "You?"), ((17,), "You've got eleven bucks"), ((18,), "and a coupon."), ((19,), "Broke-ass."),
  ((20,), "Number two:"), ((21, 22), "knights!"), ((23,), "Not horse guys anymore…"), ((24,), "rich businessmen."), ((25,), "Four hundred"), ((26,), "thousand sesterces."),
  ((27,), "You can't even run a lemonade stand."), ((28,), "Damn."), ((29,), "Number three:"), ((30, 31), "plebeians!"), ((32,), "Regular citizens."), ((33,), "Under Augustus,"),
  ((34, 35), "about two hundred thousand of them got free grain."), ((36,), "Free food?"), ((37,), "Oh, now you're listening."), ((38,), "Typical."), ((39, 40, 41), "And the worst…"),
  ((42,), "Number four:"), ((43,), "slave!"), ((44, 45), "That's you!"), ((46,), "In early Rome,"), ((47,), "even free citizens could be bound for unpaid debts…"),
  ((48,), "until a law around 326 BC banned it."), ((49,), "But"), ((50,), "plot"), ((51,), "twist…"), ((52,), "slaves could save money and buy their freedom!"),
  ((53,), "So check your debt list, you lazy"), ((54,), "bastard!"), ((55,), "What would you be?"), ((56,), "A,"), ((57,), "B,"), ((58,), "C,"), ((59,), "or D?"), ((60,), "Comment,"), ((61,), "dumbass!")]
assert ' '.join(t for _, t in MAP).split() == open('script.txt').read().split(), 'map text != script'
def syl(w):
    k = re.sub(r"[^\w']", '', w).lower()
    if k == '1600s': return 4
    if k == '326': return 6
    if k == 'bc': return 2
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
