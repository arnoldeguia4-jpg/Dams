# Synthesized stems for "Ampon": out/music.wav (score per scene) and out/sfx.wav, timed from work/timing.json.
import json, numpy as np, wave, os
SR = 48000
TM = json.load(open('work/timing.json')); LT = {int(k): v for k, v in TM['LT'].items()}
N = int(TM['TOTAL'] / 30 * SR) + SR
A = lambda i: LT[i][0] / 30
B = lambda i: LT[i][1] / 30
rng = np.random.default_rng(11)
t_ = lambda d: np.arange(int(d * SR)) / SR
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo: X *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
def fade(x, a=0.5, b=0.5):
    n = len(x); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    x[:ia] *= np.linspace(0, 1, ia); x[n - ib:] *= np.linspace(1, 0, ib); return x
noise = lambda d: rng.standard_normal(int(d * SR))

# ---------------- instruments ----------------
def kick():
    t = t_(0.35); ph = 2 * np.pi * np.cumsum(50 + 90 * np.exp(-t * 30)) / SR; return np.sin(ph) * env(len(t), 0.002, 0.12)
def snare():
    n = len(t_(0.22)); return filt(rng.standard_normal(n), lo=1500) * env(n, 0.001, 0.07) * 0.6 + np.sin(2 * np.pi * 190 * t_(0.22)) * env(n, 0.001, 0.05) * 0.5
def hat():
    n = len(t_(0.06)); return filt(rng.standard_normal(n), lo=7000) * env(n, 0.001, 0.015) * 0.35
def pluck(fr, d=0.35):
    t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.4 * np.sin(4 * np.pi * fr * t)) * env(len(t), 0.003, 0.14)
def piano(fr, d=1.6):
    t = t_(d); x = sum((0.6 ** k) * np.sin(2 * np.pi * fr * (k + 1) * t * (1 + 0.0004 * k)) for k in range(5))
    return x * env(len(t), 0.004, 0.5) * np.minimum(1, (d - t) / 0.05)
def pad(freqs, d, bright=1400):
    t = t_(d); x = np.zeros(len(t))
    for fr in freqs:
        for det in (-0.004, 0, 0.004):
            ph = 2 * np.pi * fr * (1 + det) * t; x += sum((1 / k) * np.sin(k * ph) for k in range(1, 6))
    return fade(filt(x, hi=bright) / (3 * len(freqs)), 0.4 * d, 0.4 * d)
def brass(freqs, d):
    t = t_(d); x = np.zeros(len(t))
    for fr in freqs:
        ph = 2 * np.pi * np.cumsum(fr * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))) / SR; x += sum((1 / k) * np.sin(k * ph) for k in range(1, 7))
    return filt(x * np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.08), hi=1800) / len(freqs)
def organ(freqs, d):
    t = t_(d); x = sum(sum(g * np.sin(2 * np.pi * fr * h * t) for h, g in ((0.5, 0.5), (1, 1), (2, 0.6), (3, 0.3), (4, 0.25))) for fr in freqs)
    return fade(x / len(freqs) / 2.6, 0.08, 0.15)
def bell(fr, d=1.6):
    t = t_(d); return (np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * fr * 2.76 * t) + 0.25 * np.sin(2 * np.pi * fr * 5.4 * t)) * env(len(t), 0.002, 0.45)
def drone(fr, d):
    t = t_(d); x = np.sin(2 * np.pi * fr * t) + 0.5 * np.sin(2 * np.pi * fr * 1.5 * t + 0.3) + 0.3 * filt(rng.standard_normal(len(t)), lo=fr, hi=fr * 4)
    return fade(x * (0.8 + 0.2 * np.sin(2 * np.pi * 0.15 * t)), 1.5, 1.5)

music = np.zeros(N); sfx = np.zeros(N)

def groove(t0, t1, bpm, prog, mel=None, drums=True, gain=1.0, kit='full'):
    beat = 60 / bpm; bar = 4 * beat; nb = int((t1 - t0) / bar) + 1
    for b in range(nb):
        s = t0 + b * bar; root, chd = prog[b % len(prog)]
        for k in range(4):
            tb = s + k * beat
            if tb >= t1 - 0.05: break
            if drums: put(music, kick(), tb, (0.85 if k % 2 == 0 else 0.45) * gain)
            if drums and kit == 'full' and k % 2: put(music, snare(), tb, 0.45 * gain)
            if drums: put(music, hat(), tb + beat / 2, 0.35 * gain)
            put(music, pluck(NOTE(root - 12 + (7 if k % 2 else 0))), tb, 0.5 * gain)
        if s + bar <= t1: put(music, brass([NOTE(m) for m in chd], bar * 0.95), s, 0.2 * gain)
        if mel and b % 8 >= 4:
            for i in range(8):
                tn = s + i * beat / 2
                if tn < t1 - 0.1: put(music, pluck(NOTE(mel[(b % 4) * 8 + i]), 0.25), tn, 0.28 * gain)

def pianoline(t0, t1, prog, beat=0.75, gain=1.0):
    t = t0; k = 0
    while t < t1 - 0.4:
        root, chd = prog[(k // 8) % len(prog)]
        arp = [root] + chd + [chd[1] + 12, chd[2], chd[0] + 12, chd[1]]
        put(music, piano(NOTE(arp[k % 8]), 1.8), t, 0.35 * gain)
        if k % 8 == 0: put(music, pad([NOTE(m) for m in chd], 8 * beat, 900), t, 0.35 * gain)
        t += beat; k += 1

def sustain(t0, t1, freqs, gain, bright=1200):
    put(music, pad([NOTE(m) for m in freqs], t1 - t0, bright), t0, gain)

warm = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]
melW = [72, 74, 76, 79, 76, 74, 72, 74, 69, 72, 76, 74, 72, 69, 67, 69, 65, 69, 72, 74, 72, 69, 65, 64, 67, 71, 74, 72, 71, 67, 62, 67]
sad = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (40, [56, 59, 64])]
plot = [(45, [57, 60, 64]), (45, [57, 60, 64]), (41, [57, 60, 65]), (40, [56, 59, 64])]
win = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]
melV = [72, 74, 76, 79, 76, 74, 72, 74, 71, 72, 74, 71, 67, 69, 71, 74, 72, 71, 69, 72, 76, 74, 72, 69, 69, 71, 72, 74, 72, 69, 65, 67]

AT = lambda i, f: A(i) + (B(i) - A(i)) * f
def musicbox(t0, t1, notes, step=0.42, g=0.1):
    t = t0; k = 0
    while t < t1 - 0.3: put(music, bell(NOTE(notes[k % len(notes)] + 12), 1.2), t, g); t += step; k += 1
mbox = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 84, 81, 77, 79, 76]
TT = N / SR
# Patawad: hook (2 AM, cold drone + sparse piano) -> three years (warm light groove, music box) -> the office party (bright party groove)
#   -> the parking lot (low pulse, heartbeat) -> the group chat + the fight (tension pad, sad piano) -> the little things (uneasy pad, slow piano)
#   -> the sopas (warm piano) -> the nurse station (cold drone) -> 2 AM truth (drone, heartbeat, near silence, heartbreak piano)
#   -> leaving (sad piano) -> Simbang Gabi (bells, warm pad, music-box carol) -> new beginnings (warm groove, piano finale)
lull = [72, 76, 79, 76, 74, 72, 71, 74, 72, 69, 67, 69, 72, 74, 72, 76]
def organline(t0, t1, prog, beat=2.4, gain=0.1):
    t = t0; k = 0
    while t < t1 - 0.4:
        b, ch = prog[k % len(prog)]; d = min(beat, t1 - t); put(music, organ([NOTE(m) for m in [b] + ch], d + 0.2), t, gain); t += beat; k += 1
# Lola: hook (hit, cold drone, sad piano) -> the tindera years (gentle warm groove + music box) -> the secret gifts (warm piano + music box)
#   -> the shoes and the earrings (sad piano) -> the day he hurt her (tension pad, then lonely piano) -> enrollment (uneasy pad, clock, swell when she runs in)
#   -> the city (light groove, then sad piano on "next week") -> the call + hospital (cold drone, heartbeat, near silence) -> the tin (slow music box, piano)
#   -> a year later (warm light groove) -> ending (warm piano + music box)
# Verlyn: hook (night text, drone + sad piano) -> 2025, the FB add + Migs (gentle light groove) -> chats + calls (warm piano + music box)
#   -> courting, the porch, the yes (brighter groove) -> the families (warm piano) -> the changes + the fight (sad strings, low drone)
#   -> the text again (cold pad) -> the resto, the notebook twist (heartbeat, swell) -> the ending (warm piano + music box)
# Condring: hook (graduation, drone + sad piano) -> the river + the sitio (light groove, music box) -> Liam (warm groove)
#   -> Nice's flirting + the deleted chats (uneasy pad) -> the plaza betrayal (tension, heartbeat, sad piano) -> the party (muffled groove), the rumours (cold pad)
#   -> leaving (sad piano) -> Hunter, the karinderya, the reviews (warm piano + music box) -> the scholarship (swell)
#   -> graduation (uneasy pad, then a big warm swell on the reveal) -> karma (tension pad, sad piano) -> the wedding (organ + bells) -> the ending (warm piano + music box)
# Ulan: hook (storm at the shed, cold drone + sad piano) -> the quiet marriage (warm piano + music box) -> Nanay (gentle pad)
#   -> Darwin, the gym + resto (light groove) -> the typhoon, the refusal (tension pad, heartbeat) -> the note (warm swell + music box)
#   -> the flashback (sad piano) -> the call + the run (pulse) -> the trike ride (warm sad piano) -> Saudi (heartbreak) -> dawn (lonely piano)
#   -> a year later (warm piano + music box)
# Masaya Na Siya sa Iba: hook at the café (cold drone + sparse sad piano) -> the happy years (warm piano + music box) -> the drift + the fight (uneasy pad, sad piano, dead stop on "Edi huwag mo nang subukan")
#   -> the dark months (lonely piano) -> getting up (light groove) -> the café again (groove cut, cold pad + heartbeat) -> the memories (music box) -> the parking (sad piano)
#   -> Paolo (low pad, then warm sad piano on the apology) -> the oven (gentle warm piano + music box) -> a year later (light groove, warm piano finale)
# Walang Mararating: hook (proud, warm swell + drone) -> the broken home (cold drone, sad piano, hit on the plate) -> the airport (sad piano + music box)
#   -> Tita's house (uneasy pad, sad piano) -> the kanto nights (muffled loose groove) -> the barangay + Mama's call (cold drone, heartbeat, sad piano)
#   -> the site + Anton (hopeful light groove) -> the group (warm groove) -> leaving the barkada (sad piano) -> the turon stall (light groove, brighter when it sells out)
#   -> the karinderya (warm groove) -> the flood (storm drone, near silence) -> Anton + the bayanihan (warm swell) -> the grand opening (bright groove, brass)
#   -> Tita's apology (warm sad piano) -> Mama home (music box, piano) -> the lesson (warm piano finale)
# Pasalubong ni Nanay: hook (the polo in the sack, tender sad piano + soft drone) -> the labandera years (gentle warm piano + music box)
#   -> the weekends they leave (light walking groove, then sad piano when he is left behind) -> the night pasalubong (warm music box)
#   -> the birthday (light groove, then uneasy pad, dead stop on "Sana si Kuya na lang", lonely piano, the candle) -> years later, the salabat (warm piano)
#   -> the 4 AM call (cold drone, near silence) -> the wake (low pad) -> the truth (sad piano swelling, music box of the pasalubong theme) -> the plate for Nanay (warm piano finale)
# Binigay Ko ang Lahat: hook (the ring, the hug behind the hall: cold drone + sad piano) -> the ihawan (warm light groove)
#   -> love (music box, warm piano) -> the letter (hopeful swell, then sad piano when he stays) -> giving everything (warm-but-tired groove)
#   -> the signs (uneasy pad) -> the oath-taking (hopeful swell, dead stop on the discovery, heartbeat, low drone) -> zero (hit)
#   -> nothing left (lonely piano) -> Nanay + the garapon (warm piano + music box) -> getting up (light groove) -> the comeback (bright groove)
#   -> the message (cold pad, then calm warm piano) -> the lesson (warm piano finale + music box)
# Kwarenta: hook (tender sad piano + soft drone) -> dawn kitchen (gentle warm piano + music box) -> the joke (light groove)
#   -> the signs at night (low pad, sad piano) -> following him (light suspense pulse, palengke groove) -> the mango tree + "nasa eskwela" (sad piano swelling)
#   -> the hug + pocket (warm music box, playful) -> the baunan + note (warm swell) -> under the mango (warm groove) -> 15 years later (warm piano) -> ending (warm piano + music box)
# Maling Send EP 1: hook at midnight (cold drone + sad piano) -> D Motors by day (light warm groove) -> Bea + the wedding budget (warm piano + music box)
#   -> the voice message (dead stop, cold pad, heartbeat) -> the sleepless night + Lia (low pad, sad piano, then a warm turn on Lia's promise)
#   -> the café (uneasy pad + slow heartbeat) -> the paper (warm-but-false piano, then cold pad and a low hit on "sa araw ng kasal")
TT = N / SR
# Kaya Ko Pa, 'Nak: hook (storm night, the radio song, cold drone, dead stop on the smash) -> the fiesta 1998 (bright groove)
#   -> the father leaves (low pad) -> the labahan (gentle warm groove + Rosa's song on the music box) -> the flood (tender piano)
#   -> the birthday (soft pad under her singing) -> the shame (uneasy pad) -> the note + college (warm piano, hopeful swell)
#   -> the shouting night (tension pad, heartbeat, hit on the smash, lonely piano) -> the bus (sad piano) -> the calls (quiet pad)
#   -> the hospital (drone, monitor) -> the mended radio + the tape (music box, warm sad piano) -> the radio + the laundry hall (warm swell) -> ending
# Hiniram Ko Lang: hook (night terminal in the rain, cold drone, hit on the throw, sad piano, the bus leaves)
#   -> 2004 (bright light groove + music box) -> the talyer dream (warm groove) -> the exam (hopeful swell) -> the medical (uneasy pad, warm piano)
#   -> the list (dead stop, cold pad, heartbeat) -> the terminal again -> the years (sad piano, the faint, the monitor, warm turn on the foundation)
#   -> ten years (low light groove) -> the box (tension, heartbeat, hit) -> the letter (music box + sad piano swelling) -> the run (pulse)
#   -> the backyard (warm sad piano, music box when the halves meet) -> one year later (warm groove, piano finale)
# Nasaan Ka Noon, Kuya?: the wake in the rain (cold drone + sparse sad piano, hit on the push) -> childhood (music box + warm piano)
#   -> the night he left (sad piano) -> Tito Ramon (light groove going uneasy) -> Manila + the tin (low light groove) -> the hospital (cold pad, sad piano)
#   -> midnight, the tin (near silence, heartbeat, then music box + piano swelling with the letter) -> the terminal (storm, pulse, sad piano, warm swell on the hug)
#   -> the showdown (tension pad, heartbeat, hit on the nurse) -> graduation (warm swell + applause) -> the ending (warm piano + music box)
# Luto ni Nanay: hook at the TV finals (tense drone, heartbeat, hit on the scream) -> Nanay's kitchen (warm piano + music box, sizzle)
#   -> the December night (sad piano, murmur, trike, dead stop) -> the debt years (uneasy pad, dishes) -> the famous adobo (light busy groove)
#   -> Mika + the party (light party groove, dead stop on the shout) -> the leftover sauce (sad piano, heartbeat, Nanay's music-box theme, hit on the logo)
#   -> munisipyo (cold pad) -> the frame-up (tension, slam) -> the palengke (sad piano) -> Islaw at night (crickets, knock, heartbeat, pulse)
#   -> practice (hopeful piano) -> the finals (bright show groove, applause, gasps, heartbeat, the box opens: music box + warm swell) -> karma (gavel, cold pad)
#   -> Kusina ni Pacing (warm bright groove) -> Amanda in the queue (soft piano) -> ending (warm piano + music box)
# Himig: the hall (murmur, drone, soft guitar under her song, hit on the headphones) -> the pista + the panaderya (light groove, warm piano + music box)
#   -> the plaza song (guitar) -> four years of waiting (sad piano) -> Ate Cora (uneasy pad) -> the August night (rain, drone, heartbeat, hit on "maghiwalay")
#   -> Marga (low pad, hit on the doctor) -> the hall again (heartbeat, dead stop, hit on "Siyam na linggo") -> Himig (warm piano + music box)
#   -> the letters (tension, then music box + sad piano) -> the panaderya (light warm groove, guitar under the humming, swell on "Papa") -> the Saturdays (warm piano + guitar + music box)
def strum(t0, t1, prog, beat=1.6, g=0.02):
    t = t0; k = 0
    while t < t1 - 0.3:
        b, ch = prog[k % len(prog)]
        for j, m in enumerate([b] + ch): put(music, pluck(NOTE(m), 1.4), t + j * 0.035, g)
        t += beat; k += 1
# Ampon: hook, the kitchen fight (cold drone, heartbeat, hit on "Ampon ka lang!") -> the office now (cold pad, the knock) -> the title (swell)
#   -> Papa leaves (warm piano + music box) -> the chores (light groove) -> Joy + Tita (uneasy pad) -> the lamp post (music box, crickets)
#   -> the puto order (uneasy pad, sad piano) -> the exam (clock, pulse) -> the run -> the fight (tension, heartbeat, hit on the replay) -> the call + leaving (sad piano, rain)
#   -> the tapsilugan at dawn (rain, lonely piano, warm turn on Eli) -> the work (light groove) -> the offer (warm piano + music box) -> four years (warm groove)
#   -> the motor (sad piano) -> love (music box + warm pad) -> graduation (murmur, applause, cheer, swell) -> the wedding (organ + bells) -> success (bright groove)
#   -> the question (sad piano) -> Tita at the office (cold pad, heartbeat) -> the hospital (drone, monitor, sad piano, music box on the bracelet) -> the confession (low pad)
#   -> the house redeemed + Sunday lunch (warm piano, music box, light groove, warm finale)
def whoosh(d=0.45):
    n = int(d * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    lo = filt(x, lo=400, hi=3500); return lo * np.sin(np.pi * t) ** 2
def buzz(d=0.9):
    t = t_(d); x = np.sign(np.sin(2 * np.pi * 160 * t)) * 0.4 + np.sin(2 * np.pi * 320 * t) * 0.3
    gate = ((t % 0.45) < 0.3).astype(float); return filt(x * gate, hi=2500) * 0.6
def ding():
    return bell(NOTE(88), 0.8) * 0.6 + bell(NOTE(93), 0.8) * 0.4
def click():
    n = int(0.03 * SR); return filt(rng.standard_normal(n), lo=2000) * env(n, 0.0005, 0.004)
def heartbeat(t0, t1, period=0.85, g=1.0):
    t = t0
    while t < t1: put(sfx, kick(), t, 0.9 * g); put(sfx, kick(), t + 0.22, 0.6 * g); t += period
def rain(d):
    x = filt(noise(d), lo=800, hi=7000) * 0.25
    drops = np.zeros(len(x)); idx = rng.integers(0, len(x) - 400, int(d * 60))
    for i in idx: drops[i:i + 400] += rng.uniform(0.2, 0.6) * np.exp(-np.arange(400) / 60) * rng.standard_normal(400)
    return fade(x + filt(drops, lo=1500), 1.5, 1.5)
def murmur(d, g=0.25):
    x = filt(noise(d), lo=200, hi=1200); m = 0.6 + 0.4 * np.abs(filt(noise(d), hi=4))
    m /= np.abs(m).max(); return fade(x * m * g, 1.0, 1.0)
def door(open_=True):
    d = 0.9; t = t_(d); creak = np.sin(2 * np.pi * np.cumsum(300 + 120 * np.sin(2 * np.pi * 3 * t)) / SR) * 0.15 * np.exp(-t * 2)
    thud = kick() * 0.8; x = creak.copy(); put_i = int(0.6 * SR); x[put_i:put_i + len(thud)] += thud[:len(x) - put_i]; return x
def slam():
    x = kick() * 1.2; n = int(0.4 * SR); y = np.zeros(n); y[:len(x)] += x[:n]; return y + filt(rng.standard_normal(n), hi=600) * env(n, 0.001, 0.08)
def gasp(nv=14, d=1.0):
    out = np.zeros(int(d * SR) + SR)
    for _ in range(nv):
        f = rng.uniform(700, 1600); n = int(rng.uniform(0.35, 0.7) * SR); x = filt(rng.standard_normal(n), lo=f * 0.6, hi=f * 2)
        e = np.minimum(1, np.arange(n) / (0.06 * SR)) * np.exp(-np.arange(n) / (0.2 * SR)); put(out, x * e * 0.5, rng.uniform(0, 0.15))
    return out
def laugh(d, voices=18):
    out = np.zeros(int(d * SR) + SR)
    for _ in range(voices):
        t = rng.uniform(0, d * 0.3); rate = rng.uniform(4.5, 6.5); f0 = rng.uniform(140, 320); stop = rng.uniform(d * 0.5, d)
        while t < stop:
            n = int(0.11 * SR); tt = np.arange(n) / SR
            v = np.sin(2 * np.pi * f0 * tt) + 0.6 * np.sin(4 * np.pi * f0 * tt) + 0.4 * filt(rng.standard_normal(n), lo=900, hi=3000)
            put(out, v * np.sin(np.pi * tt / tt[-1]) * 0.12, t); t += 1 / rate + rng.uniform(-0.02, 0.03); f0 *= 0.995
    return fade(out, 0.1, 0.6)
def applause(d, rate=320):
    out = np.zeros(int(d * SR) + SR); k = int(d * rate)
    for at in rng.uniform(0, d, k):
        n = 500; put(out, filt(rng.standard_normal(n), lo=900, hi=6000) * np.exp(-np.arange(n) / 80) * rng.uniform(0.2, 0.5), at)
    return fade(out, 0.3, 1.2)
def cheer(d):
    x = filt(noise(d), lo=500, hi=3000); t = t_(d); x *= 0.5 + 0.5 * np.sin(2 * np.pi * 1.7 * t + rng.uniform(0, 6)) ** 2
    return fade(x * 0.35, 0.15, 1.0)
def pop():
    x = slam() * 0.6; x[:int(0.3*SR)] += filt(noise(0.3), lo=3000) * env(int(0.3 * SR), 0.001, 0.05) * 0.8; return x
def sparkle(d=1.5):
    out = np.zeros(int(d * SR) + SR)
    for j in range(14): put(out, bell(NOTE(rng.integers(84, 100)), 0.5) * 0.2, j * d / 14)
    return out
def pen():
    n = int(0.6 * SR); return filt(rng.standard_normal(n), lo=2500, hi=7000) * (np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 9)) ** 4) * 0.4
def paper():
    n = int(0.5 * SR); return filt(rng.standard_normal(n), lo=1500, hi=8000) * env(n, 0.02, 0.15) * 0.5
def birds(d):
    out = np.zeros(int(d * SR) + SR)
    for at in rng.uniform(0, d - 1, int(d * 0.8)):
        n = int(0.12 * SR); tt = np.arange(n) / SR; f = rng.uniform(2800, 4200)
        put(out, np.sin(2 * np.pi * np.cumsum(f + 1200 * np.sin(2 * np.pi * 14 * tt)) / SR) * np.sin(np.pi * tt / tt[-1]) * 0.1, at)
    return out
def impact():
    t = t_(1.4); ph = 2 * np.pi * np.cumsum(40 + 60 * np.exp(-t * 6)) / SR
    return np.sin(ph) * env(len(t), 0.002, 0.5) + filt(rng.standard_normal(len(t)), hi=900) * env(len(t), 0.001, 0.12) * 0.6

def steps(t0, t1, per=0.5, g=0.12):
    t = t0
    while t < t1: n = int(0.06 * SR); put(sfx, filt(rng.standard_normal(n), lo=300, hi=2500) * env(n, 0.001, 0.02), t, g); t += per * rng.uniform(0.9, 1.1)
def swish(d=0.8):
    n = int(d * SR); tt = np.arange(n) / n; return filt(rng.standard_normal(n), lo=600, hi=4000) * np.sin(np.pi * tt) ** 2 * 0.4
def splash():
    n = int(0.7 * SR); return filt(rng.standard_normal(n), lo=400, hi=5000) * env(n, 0.003, 0.15) * 0.7
def crickets(d):
    out = np.zeros(int(d * SR) + SR); t = 0
    while t < d - 0.5:
        n = int(0.25 * SR); tt = np.arange(n) / SR; put(out, np.sin(2 * np.pi * 4300 * tt) * ((tt * 30) % 1 < 0.5) * 0.06, t); t += rng.uniform(0.6, 1.2)
    return out
def motor(d, idle=False):
    t = t_(d); f = (38 if idle else 55) + (0 if idle else 8 * np.sin(2 * np.pi * 0.3 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.3
    return fade(filt(x, lo=40, hi=900) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t)), 0.6, 0.8)
def sputter():
    out = np.zeros(int(2.2 * SR))
    for k, at in enumerate([0, 0.35, 0.6, 0.95, 1.4]): put(out, motor(0.25, True) * (1 - k * 0.15), at)
    return out
def knock():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 900 * tt) * 0.5 + filt(rng.standard_normal(n), lo=1200, hi=6000)) * np.exp(-tt * 45)
def meow(f0=620, d=0.55):
    t = t_(d); fr = f0 * (1 + 0.35 * np.sin(np.pi * t / d)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph); return filt(x * np.sin(np.pi * t / d) ** 1.5, lo=300, hi=4000) * 0.3
def thunder():
    d = 3.0; x = filt(noise(d), hi=300) * np.exp(-t_(d) * 1.2); x[:int(0.25 * SR)] += filt(noise(0.25), lo=500, hi=4000) * 0.6
    return fade(x, 0.02, 1.0)
def sorbetes(at, n=8, g=0.12):                                           # the cart's hand bell
    for k in range(n): put(sfx, bell(NOTE(93), 0.4) * 0.6 + bell(NOTE(100), 0.4) * 0.3, at + k * 0.13, g)
def coins(at, n=6, g=0.1):
    for k in range(n): put(sfx, bell(NOTE(int(rng.integers(96, 104))), 0.25), at + k * rng.uniform(0.07, 0.16), g)
def beeps(t0, t1, g=0.06):
    t = t0
    while t < t1: put(sfx, np.sin(2 * np.pi * 1000 * t_(0.12)) * env(int(0.12 * SR), 0.005, 0.2), t, g); t += 1.0
def lid(at, g=0.12):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    put(sfx, (np.sin(2 * np.pi * 620 * tt) + 0.6 * np.sin(2 * np.pi * 1530 * tt)) * np.exp(-tt * 14) * 0.5 + filt(rng.standard_normal(n), lo=1500, hi=6000) * np.exp(-tt * 40) * 0.4, at, g)
def rooster(at, g=0.08):
    d = 1.4; t = t_(d); fr = 520 + 380 * np.sin(np.pi * np.minimum(1, t / 1.1)) ** 0.6 - 200 * (t > 1.0)
    ph = 2 * np.pi * np.cumsum(fr) / SR; x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2)
    put(sfx, filt(x, lo=300, hi=3500) * 0.35, at, g)
def taps(t0, t1, g=0.05):
    t = t0
    while t < t1: put(sfx, click(), t, g); t += rng.uniform(0.09, 0.2)
def ring(t0, t1, g=0.06):                                                   # phone ringing
    t = t0
    while t < t1 - 0.6:
        n = int(0.9 * SR); tt = np.arange(n) / SR; x = (np.sin(2 * np.pi * 880 * tt) + np.sin(2 * np.pi * 1320 * tt)) * ((tt * 12) % 1 < 0.5) * env(n, 0.01, 0.1) * 0.4
        put(sfx, x, t, g); t += 2.0
TT = N / SR
def hiss(d, g=1.0): return fade(filt(rng.standard_normal(int(d * SR)), lo=2500, hi=9000) * 0.25 * g, 0.2, 0.3)
def bellring(at, g=0.07):                                                   # an old phone bell: two short bursts
    for k in range(2):
        n = int(0.42 * SR); tt = np.arange(n) / SR; x = (np.sin(2 * np.pi * 1180 * tt) + 0.6 * np.sin(2 * np.pi * 1760 * tt)) * (np.sin(2 * np.pi * 22 * tt) > 0) * env(n, 0.005, 0.08) * 0.5
        put(sfx, x, at + k * 0.5, g)
def clunk(at, g=0.05): put(sfx, impact() * 0.4, at, g); put(sfx, click(), at + 0.02, g)
def gavel(at, g=0.07):
    for k in range(2): put(sfx, knock(), at + k * 0.32, g); put(sfx, impact() * 0.2, at + k * 0.32, g * 0.5)
def diesel(d, rev=0.0):
    t = t_(d); f = 34 + rev * 20 * np.clip(t / max(d, 0.1) * 2, 0, 1) + 3 * np.sin(2 * np.pi * 0.4 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sign(np.sin(ph)) * 0.35 + np.sin(2 * ph) * 0.25 + 0.15 * filt(rng.standard_normal(len(t)), lo=60, hi=400)
    return fade(filt(x, lo=30, hi=700), 0.5, 0.8)
def spin(d):                                                                 # a wheel spinning in mud: high whine + wet slaps
    t = t_(d); f = 70 + 25 * np.sin(2 * np.pi * 0.7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = filt(np.sign(np.sin(ph)), lo=80, hi=1500) * 0.3 + filt(rng.standard_normal(len(t)), lo=200, hi=1800) * (np.sin(2 * np.pi * 6 * t) > 0.4) * 0.35
    return fade(x, 0.3, 0.6)
def river(d): return fade(filt(rng.standard_normal(int(d * SR)), lo=300, hi=2600) * 0.3, 0.8, 1.0)
def whine(d):
    t = t_(d); f = 380 + 140 * np.clip(t / d, 0, 1); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + filt(rng.standard_normal(len(t)), lo=1500, hi=4000) * 0.05, 0.2, 0.4)
def waves(d): t = t_(d); return fade(filt(rng.standard_normal(len(t)), lo=200, hi=1800) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.12 * t) ** 2) * 0.4, 1.0, 1.0)
def horn(d=2.6): t = t_(d); return fade(filt(np.sign(np.sin(2 * np.pi * 98 * t)) * 0.3 + np.sin(2 * np.pi * 196 * t) * 0.3, hi=900), 0.15, 0.5)
def tick(t0, t1, g=0.03):
    t = t0
    while t < t1: put(sfx, click(), t, g); t += 1.0
def sizzle(d): t = t_(d); return fade(filt(rng.standard_normal(len(t)), lo=2500, hi=9000) * (0.6 + 0.4 * (rng.random(len(t)) > 0.997)) * 0.3, 0.3, 0.5)
def shutter(): return np.concatenate([click() * 1.2, np.zeros(int(0.05 * SR)), click()])
def clink(at, g=0.03): put(sfx, bell(NOTE(103), 0.35) * 0.5, at, g); put(sfx, bell(NOTE(106), 0.3) * 0.4, at + 0.04, g)
def cough(at, g=0.03):
    for k in range(3): n = int(0.2 * SR); put(sfx, filt(rng.standard_normal(n), lo=250, hi=2500) * env(n, 0.005, 0.07), at + k * 0.32, g)
def flat(at, d, g=0.03): put(sfx, fade(np.sin(2 * np.pi * 1000 * t_(d)) * 0.4, 0.02, 0.4), at, g)
F = lambda f: f / 30
def schoolbell(at, d=2.0, g=0.03):
    n = int(d * SR); tt = np.arange(n) / SR; put(sfx, (np.sin(2 * np.pi * 1250 * tt) + 0.5 * np.sin(2 * np.pi * 2500 * tt)) * (np.sin(2 * np.pi * 18 * tt) > 0) * env(n, 0.01, 0.1) * 0.4, at, g)
def creak(at, g=0.03):
    d = 1.1; t = t_(d); fr = 240 + 160 * np.sin(np.pi * t / d) + 40 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(fr) / SR
    put(sfx, filt((np.sign(np.sin(ph)) * 0.3 + np.sin(ph) * 0.3) * np.sin(np.pi * t / d), lo=200, hi=2500) * 0.4, at, g)
def scrub(t0, t1, g=0.02):
    t = t0
    while t < t1: n = int(0.35 * SR); put(sfx, filt(rng.standard_normal(n), lo=500, hi=3000) * np.sin(np.pi * np.arange(n) / n) * 0.4, t, g); t += 0.66
def gulls(d):
    out = np.zeros(int(d * SR) + SR)
    for at in rng.uniform(0, max(0.1, d - 1.2), int(d * 0.25)):
        n = int(0.5 * SR); tt = np.arange(n) / SR; fr = 1500 + 700 * np.sin(np.pi * tt / tt[-1]); ph = 2 * np.pi * np.cumsum(fr) / SR
        put(out, filt(np.sin(ph) + 0.4 * np.sin(2 * ph), lo=600, hi=4000) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.15, at)
    return out
def chop(t0, t1, g=0.03):
    t = t0
    while t < t1: put(sfx, knock() * 0.7, t, g); t += rng.uniform(0.22, 0.3)
def trike(d): return motor(d) * 0.8
HIT1 = AT(1, 0.88); HIT2 = AT(100, 0.88); HIT3 = AT(5, 0.9)
put(music, drone(NOTE(40), A(3)), 0.0, 0.012); sustain(0.0, A(3) - 0.3, [40, 46, 52, 55], 0.03, 500); heartbeat(0.3, HIT1 - 0.2, 0.8, 0.007)
sustain(HIT1 + 0.4, A(3) - 0.2, [38, 44, 50, 53], 0.026, 450); pianoline(A(2), A(3) - 0.3, sad, 2.8, 0.03)
sustain(A(3), HIT3 - 0.1, [40, 47, 52, 55], 0.028, 600); pianoline(A(4), HIT3 - 0.2, sad, 2.6, 0.03)
sustain(HIT3, A(6) - 0.3, [48, 55, 60, 64, 67], 0.036, 1300)
sustain(A(6), A(8) - 0.3, [48, 55, 60, 64], 0.026, 1000); pianoline(A(6), A(8) - 0.3, warm, 2.4, 0.035); musicbox(A(6) + 0.5, A(8) - 0.5, lull, 0.46, 0.007)
groove(A(8), A(9) - 0.2, 104, warm, melW, drums=True, gain=0.011, kit='light')
sustain(A(9), A(11) - 0.3, [45, 52, 57, 60], 0.026, 700); pianoline(A(9), A(11) - 0.3, plot, 2.2, 0.026)
sustain(A(11), A(13) - 0.4, [48, 55, 60, 64], 0.024, 900); musicbox(A(11) + 0.3, A(13) - 0.6, lull, 0.5, 0.007); pianoline(A(12), A(13) - 0.4, warm, 2.6, 0.03)
sustain(A(13) - 0.3, A(17) - 0.3, [45, 52, 57, 60], 0.028, 700); pianoline(A(14), A(17) - 0.3, sad, 2.8, 0.03)
sustain(A(17), A(19) - 0.3, [40, 47, 52, 55], 0.028, 650); heartbeat(A(17), A(19) - 0.4, 0.55, 0.006)
sustain(A(19) - 0.3, A(23) - 0.2, [38, 44, 50, 53], 0.032, 500); put(music, drone(NOTE(38), A(23) - A(19)), A(19), 0.012)
sustain(A(23), A(27) - 0.4, [45, 52, 57, 60], 0.03, 650); pianoline(A(23), A(27) - 0.4, sad, 3.0, 0.035)
sustain(A(27), A(30) - 0.2, [40, 47, 52, 55], 0.026, 600); pianoline(A(27), A(30) - 0.2, sad, 3.0, 0.028)
sustain(A(30), A(32) - 0.3, [48, 55, 60, 64], 0.026, 900); pianoline(A(30), A(32) - 0.3, warm, 2.6, 0.03)
groove(A(32), A(33) - 0.3, 110, warm, melV, drums=True, gain=0.011, kit='light')
sustain(A(33), A(34), [45, 52, 57, 60], 0.024, 700); musicbox(A(33), A(34) - 0.2, lull, 0.6, 0.006)
sustain(A(34), A(39) - 0.4, [48, 55, 60, 64], 0.028, 1000); pianoline(A(35), A(39) - 0.4, warm, 2.4, 0.035); musicbox(A(38), A(39) - 0.5, lull, 0.46, 0.007)
groove(A(39) - 0.2, A(40) - 0.2, 104, win, melW, drums=True, gain=0.011, kit='light')
sustain(A(40), A(43) - 0.3, [45, 52, 57, 60], 0.028, 700); pianoline(A(40), A(43) - 0.3, sad, 2.6, 0.032)
sustain(A(43), A(46) - 0.4, [48, 55, 60, 64, 67], 0.03, 1100); musicbox(A(43) + 0.3, A(46) - 0.6, lull, 0.46, 0.008); pianoline(A(44), A(46) - 0.4, warm, 2.4, 0.03)
sustain(A(46), A(49) - 0.2, [48, 55, 60, 64, 67], 0.034, 1300); strum(AT(46, 0.8), A(49) - 0.3, win, 1.6, 0.014)
organline(AT(49, 0.35), A(50) - 0.4, warm, 2.4, 0.08)
groove(A(50) - 0.2, A(51) - 0.2, 112, win, melV, drums=True, gain=0.012, kit='light')
sustain(A(51), A(54) - 0.3, [45, 52, 57, 60], 0.028, 700); pianoline(A(51), A(54) - 0.3, sad, 2.8, 0.032)
sustain(A(54), A(58), [40, 47, 52, 55], 0.028, 600); pianoline(A(56), A(58), sad, 2.8, 0.028)
put(music, drone(NOTE(38), A(63) - A(58)), A(58), 0.012); sustain(A(58), A(63) - 0.4, [38, 44, 50, 53], 0.03, 500); heartbeat(A(58), A(63) - 0.6, 0.9, 0.005)
sustain(A(63), A(67) - 0.2, [40, 47, 52, 55], 0.028, 600); pianoline(A(63), A(67) - 0.2, sad, 2.8, 0.032)
sustain(A(67), A(70) - 0.2, [45, 52, 57, 60], 0.028, 800); musicbox(A(67) + 0.2, A(70) - 0.5, lull, 0.55, 0.008); pianoline(A(68), A(70) - 0.3, sad, 2.6, 0.034)
sustain(A(70), A(73) - 0.4, [38, 44, 50, 53], 0.03, 500); pianoline(A(71), A(73) - 0.4, sad, 3.0, 0.03)
sustain(A(73), A(76) - 0.3, [48, 55, 60, 64], 0.028, 1000); pianoline(A(73), A(76) - 0.3, warm, 2.4, 0.035); musicbox(A(75), A(76) - 0.5, lull, 0.46, 0.007)
groove(A(76) - 0.2, A(78) - 0.2, 100, warm, melW, drums=True, gain=0.011, kit='light')
sustain(A(78) - 0.2, TT - 0.6, [48, 55, 60, 64], 0.032, 1200); pianoline(A(78), TT - 0.8, warm, 2.2, 0.035); strum(A(79), TT - 1.0, warm, 1.8, 0.012); musicbox(A(80), TT - 1.0, lull, 0.45, 0.008)
for i in (3, 6, 11, 13, 17, 19, 27, 32, 39, 46, 50, 63, 73, 76): put(sfx, whoosh(), A(i) - 0.6, 0.012)
put(sfx, crickets(A(3)), 0.0, 0.002); put(sfx, impact(), HIT1, 0.02); put(sfx, gasp(1, 0.4), HIT1 + 0.1, 0.003)
[put(sfx, knock(), AT(3, 0.12) + k * 0.28, 0.02) for k in range(3)]; put(sfx, paper(), AT(3, 0.75), 0.006); put(sfx, impact() * 0.8, HIT3, 0.016); put(sfx, sparkle(1.4), HIT3 + 0.3, 0.003)
put(sfx, birds(A(11) - A(6)), A(6), 0.0015); steps(AT(7, 0.88), B(7) + 1.5, 0.5, 0.004); put(sfx, door(False), B(7) + 1.2, 0.005)
put(sfx, sizzle(AT(8, 0.55) - A(8)), A(8), 0.004); put(sfx, murmur(B(8) - AT(8, 0.55), 0.2), AT(8, 0.55), 0.003)
put(sfx, crickets(A(13) - A(11)), A(11), 0.002); put(sfx, paper(), AT(11, 0.5), 0.005); put(sfx, crickets(A(17) - A(13)), A(13), 0.0015)
tick(A(17), A(18), 0.02); pen_t = A(17) + 0.5
while pen_t < AT(17, 0.8): put(sfx, pen(), pen_t, 0.003); pen_t += 1.3
schoolbell(AT(17, 0.82), 1.6, 0.02); steps(A(18) - 0.2, B(18) + 0.2, 0.28, 0.006)
put(sfx, door(), A(19) - 0.5, 0.006); put(sfx, crickets(A(25) - A(19)), A(19), 0.0015); heartbeat(A(20), A(23), 0.85, 0.005); put(sfx, impact(), HIT2, 0.02)
ring(A(25) + 0.3, AT(25, 0.9), 0.02); put(sfx, paper(), AT(26, 0.2), 0.005); put(sfx, door(False), AT(26, 0.55) - 0.2, 0.005); put(sfx, rain(A(27) - AT(26, 0.55) + 1.0), AT(26, 0.55), 0.006)
put(sfx, rain(A(32) - A(27)), A(27), 0.007); steps(A(27), AT(27, 0.6), 0.55, 0.004); lid(AT(28, 0.3), 0.06)
put(sfx, murmur(A(33) - A(32), 0.25), A(32), 0.004); put(sfx, sizzle(A(33) - A(32)), A(32), 0.003); [clink(AT(32, t), 0.02) for t in (0.3, 0.55, 0.8)]
put(sfx, crickets(A(39) - A(33)), A(33), 0.0015); put(sfx, paper(), AT(34, 0.2), 0.005)
put(sfx, murmur(A(40) - A(39), 0.2), A(39), 0.003); put(sfx, sizzle(A(40) - A(39)), A(39), 0.002); coins(AT(39, 0.7), 6, 0.05)
put(sfx, motor(2.5), A(40) + 0.2, 0.004); put(sfx, gasp(1, 0.4), AT(40, 0.55), 0.003); put(sfx, crickets(A(46) - A(43)), A(43), 0.0015); scrub(A(43), AT(43, 0.7), 0.004)
put(sfx, murmur(A(49) - A(46) + 1, 0.3), A(46) - 1.0, 0.005); put(sfx, applause(4.0), AT(46, 0.85), 0.01); put(sfx, cheer(2.0), A(48), 0.006); put(sfx, laugh(2.0, 10), AT(48, 0.5), 0.004); put(sfx, applause(3.0), AT(48, 0.6), 0.007)
[put(sfx, bell(NOTE(76), 1.8) * 0.5, AT(49, 0.5) + k * 0.9, 0.02) for k in range(4)]; put(sfx, applause(3.0), AT(49, 0.8), 0.006)
put(sfx, murmur(A(54) - A(50), 0.12), A(50), 0.002); taps(A(50), AT(50, 0.6), 0.02); [put(sfx, knock(), A(54) - 0.9 + k * 0.28, 0.018) for k in range(2)]; put(sfx, door(), AT(54, 0.9), 0.005)
steps(A(55), AT(55, 0.8), 0.6, 0.003); put(sfx, paper(), AT(57, 0.5), 0.005); put(sfx, gasp(1, 0.4), A(61) + 0.1, 0.002)
beeps(A(63), A(73) - 0.5, 0.004); steps(A(63) - 0.6, AT(63, 0.7), 0.55, 0.003); put(sfx, gasp(1, 0.4), AT(67, 0.35), 0.003); put(sfx, paper(), AT(67, 0.3), 0.004)
put(sfx, birds(A(76) - A(73)), A(73), 0.0015); put(sfx, murmur(TT - A(76), 0.15), A(76), 0.002); [clink(AT(76, t), 0.02) for t in (0.2, 0.5, 0.8)]; put(sfx, laugh(2.0, 8), AT(79, 0.8), 0.004); put(sfx, laugh(2.5, 8), AT(80, 0.6), 0.004)
put(sfx, birds(TT - A(76)), A(76), 0.002); put(sfx, sparkle(1.4), B(80) + 0.3, 0.003)
os.makedirs('out', exist_ok=True)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.9
    with wave.open(f'out/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('wrote out/music.wav out/sfx.wav', round(N / SR, 1), 's')
