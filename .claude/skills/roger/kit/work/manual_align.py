# Manual word->segment map (checked against syllable nuclei), then syllable-weighted timing inside each group -> work/words.json
import re, subprocess, json
out = subprocess.run(['ffmpeg', '-i', 'voice.mp3', '-af', 'silencedetect=n=-36dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
seg = []; t = 0
for a, b in zip(st, en + [99] * (len(st) - len(en))):
    if a > t + 0.03: seg.append((t, a))
    t = b
MAP = [((0,), "Hoy,"), ((1,), "ulol!"), ((2,), "Akala mo,"), ((3,), "sa galing ka mapo-promote?"), ((4,), "Hindi!"), ((5,), "Sa sipsip!"), ((6,), "Sa bawat opisina,"), ((7, 8), "may apat na uri ng sipsip."),
  ((9,), "Isa ka doon."), ((10,), "Hulaan mo!"), ((11,), "Yes-man?"), ((12,), "Taga-kape?"), ((13,), "Sumbungero?"), ((14,), "O…"), ((15,), "overtime hero?"), ((16,), "Di mo alam,"), ((17,), "no?"), ((18,), "Sige,"),
  ((19,), "mabait ako ngayon."), ((20,), "Isa-isahin natin, hayop"), ((21,), "ka."), ((22,), "Number one:"), ((23,), "ang yes-man!"), ((24,), "Lahat ng sabihin ng boss:"), ((25,), '"Tama po, sir!'), ((26,), 'Ang galing n\'yo po!"'),
  ((27,), "At gumagana 'yan!"), ((28,), "Sa isang pag-aaral sa Amerika,"), ((29, 30), "ang pambobola ang pinakamalakas na predictor"), ((31,), "kung sino ang napipili sa board ng mga kumpanya."), ((32,), "Ikaw?"),
  ((33,), "Hindi ka nga makabati ng good morning."), ((34,), "Punyeta."), ((35, 36), "Number two:"), ((37,), "ang taga-kape!"), ((38,), "Kape ni boss,"), ((39,), "payong ni boss,"), ((40, 41), "pati aso ni boss, siya ang naglalakad."),
  ((42,), "Ikaw,"), ((43,), "sarili mong kape, hindi mo pa matimpla."), ((44,), "Inutil."), ((45,), "Number three:"), ((46,), "ang sumbungero!"), ((47, 48), "Late ka ng isang minuto,"), ((49,), "alam na agad ni boss."),
  ((50,), "May CCTV siya sa mata."), ((51,), "Kaya ingat ka sa group chat, gago!"), ((52, 53, 54, 55, 56), "At ang pinakamasakit…"), ((57,), "Number four:"), ((58, 59), "ang overtime hero!"), ((60, 61), "Unang dumating, huling umuwi."),
  ((62,), "Weekend?"), ((63,), "Trabaho."), ((64,), "Lagnat?"), ((65,), "Trabaho."), ((66,), "Ikaw 'yan!"), ((67,), "Sabi ko sa'yo eh!"), ((68,), "Pero heto ang harsh truth:"), ((69,), "ayon sa WHO"), ((70,), "at ILO, ang limampu't limang"),
  ((71,), "oras o higit na trabaho kada linggo ay may"), ((72,), "tatlumpu't limang porsyentong mas mataas na tsansa ng stroke."), ((73, 74), "Noong 2016, mga pitong daan at apatnapu't limang libo"), ((75,), "ang namatay dahil sa sobrang habang oras ng trabaho."),
  ((76,), "At kapag na-promote ka pa?"), ((77, 78, 79, 80), "Ayon sa isang pag-aaral, madalas, ang pinakamagaling na salesperson…"), ((81, 82), "nagiging mas pangit na manager."), ((83,), "Kaya umuwi ka sa oras."), ((84,), "Matulog ka."),
  ((85,), "Walang promotion sa sementeryo, letse!"), ((86, 87, 88), "Ikaw, anong klaseng sipsip ka?"), ((89,), "A,"), ((90,), "B,"), ((91,), "C"), ((92,), "o D?"), ((93,), "I-comment mo, gago!")]
assert ' '.join(t for _, t in MAP).split() == open('script.txt').read().split(), 'map text != script'
def syl(w):
    k = re.sub(r"[^\w']", '', w).lower()
    if k == '1600s': return 4
    if k == '326': return 6
    if k in ('2024', '2025', '2026', '2027', '2016'): return 4
    if k == 'who': return 4
    if k == 'ilo': return 3
    if k == 'cctv': return 5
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
