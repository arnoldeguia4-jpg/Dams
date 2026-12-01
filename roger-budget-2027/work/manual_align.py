# Manual word->segment map (checked against syllable nuclei), then syllable-weighted timing inside each group -> work/words.json
import re, subprocess, json
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
seg = []; t = 0
for a, b in zip(st, en + [99] * (len(st) - len(en))):
    if a > t + 0.03: seg.append((t, a))
    t = b
MAP = [((0,), "Hoy,"), ((1,), "ulol!"), ((2,), "Akala mo,"), ((3,), "wala kang pakialam sa budget ng gobyerno?"), ((4,), "Pera mo 'yan!"), ((5,), "Buwis mo 'yan!"),
  ((6,), "Pinag-uusapan ngayon sa Kongreso ang"), ((7, 8), "budget para sa 2027."), ((9,), "Hulaan mo kung magkano!"), ((10,), "Isang trilyon?"), ((11,), "Tatlong trilyon?"), ((12,), "Limang trilyon?"),
  ((13,), "O…"), ((14,), "pitong trilyon?"), ((15,), "Di mo alam,"), ((16,), "no?"), ((17,), "Sige,"), ((18,), "mabait ako ngayon."), ((19,), "Isa-isahin natin,"), ((20, 21), "hayop ka."),
  ((22,), "Number one:"), ((23,), "ang laki!"), ((24,), "Mga pitong punto dalawang trilyong piso ang panukalang budget."), ((25,), "Ikaw?"), ((26,), "Isang libo lang sa e-wallet mo,"), ((27,), "ubos agad."), ((28, 29), "Punyeta."),
  ((30,), "Number two:"), ((31,), "bumalik ang flood control!"), ((32, 33), "Pagkatapos ng isyu ng ghost projects,"), ((34, 35), "mga isandaan at pitong bilyon ang hinihingi para sa 2027."),
  ((36, 37), "Ghost project?"), ((38, 39), "Parang ikaw sa group chat."), ((40,), "Nandiyan ang pangalan,"), ((41,), "pero walang ambag."), ((42,), "Gago."),
  ((43,), "Number three:"), ((44,), "doble-doble!"), ((45, 46), "Ayon kay Senador Ping Lacson,"), ((47, 48, 49), "may mga flood control item na napondohan na noong 2024, 2025 at 2026…"), ((50,), "pero nasa 2027 budget pa rin."),
  ((51, 52), "Tatlong beses pinondohan?"), ((53, 54), "Ikaw nga,"), ((55,), "isang beses lang kita pinautang,"), ((56, 57), "hindi mo pa binayaran."), ((58,), "Inutil."), ((59, 60, 61, 62), "At ang pinakamasakit…"),
  ((63,), "Number four:"), ((64,), "utang!"), ((65,), "Noong Oktubre lang,"), ((66, 67, 68, 69), "mga tatlong daan at dalawampu't pitong bilyong piso ang inutang ng gobyerno…"), ((70,), "halos apat na beses kumpara noong isang taon."),
  ((71,), "At sino ang magbabayad niyan?"), ((72, 73), "Ikaw 'yan!"), ((74,), "Sabi ko sa'yo eh!"), ((75, 76), "Pero alam mo ang maganda?"), ((77,), "May sarili nang TV channel ang Senado."), ((78,), "Live ang mga hearing,"), ((79,), "araw-araw."),
  ((80,), "Pwede mong panoorin."), ((81,), "Pwede mong bantayan."), ((82,), "Kaya bago ka mag-scroll ng chismis…"), ((83,), "bantayan mo kung saan napupunta ang buwis mo,"), ((84,), "letse!"), ((85,), "Ikaw,"), ((86,), "alin ang pinakanakakagalit?"),
  ((87,), "A,"), ((88,), "B,"), ((89,), "C"), ((90,), "o D?"), ((91,), "I-comment mo, gago!")]
assert ' '.join(t for _, t in MAP).split() == open('script.txt').read().split(), 'map text != script'
def syl(w):
    k = re.sub(r"[^\w']", '', w).lower()
    if k == '1600s': return 4
    if k == '326': return 6
    if k in ('2024', '2025', '2026', '2027'): return 4
    if k == 'tv': return 2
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
