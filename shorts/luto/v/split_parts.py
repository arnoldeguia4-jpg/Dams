"""python3 split_parts.py out/Luto_ni_Nanay.mp4
Splits the finished video into Part 1 (ends on a cliffhanger end card) and Part 2 (opens with the hook as a teaser).
Part 1: frames 0..CUT-1, then a 4.5 s end card (slow push-in on the last frame, darkened, text, stinger).
Part 2: hook frames 0..HOOK-1 with a "PART 2" badge, then frames CUT..end.
Needs x/cliff/f<CUT-1>.jpg (render.mjs, no watermark) for the end card."""
import os, subprocess, sys, numpy as np, wave
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = sys.argv[1]
FPS, CUT, HOOK = 30, int(os.environ.get('CUT', 7390)), int(os.environ.get('HOOK', 572))
P2 = int(os.environ.get('P2', 7400))   # Part 2 resumes inside the iris (black) after line 45
CARD = 4.5
W, H = 1080, 1920
FONT = 'fonts/LuckiestGuy-Regular.ttf'
SR = 48000
os.makedirs('work/parts', exist_ok=True)

def run(*a):
    subprocess.run(a, check=True)

def fit(draw, text, size, maxw):
    while True:
        f = ImageFont.truetype(FONT, size)
        l, t, r, b = draw.textbbox((0, 0), text, font=f)
        if r - l <= maxw or size < 20: return f, (l, t, r, b)
        size -= 2

def text_png(lines, out, badge=False):
    """lines: [(text, size, rgb, y_centre)] -> transparent 1080x1920 PNG with soft shadow + outline, auto-fit to 88% width."""
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    for text, size, rgb, yc in lines:
        f, (l, t, r, b) = fit(d, text, size, int(W * 0.88))
        x = (W - (r - l)) // 2 - l; y = yc - (b - t) // 2 - t
        if badge:
            pad = 26
            ds.rounded_rectangle((x + l - pad, y + t - pad // 2, x + r + pad, y + b + pad // 2), 22, fill=(0, 0, 0, 150))
        ds.text((x + 4, y + 6), text, font=f, fill=(0, 0, 0, 200))
        d.text((x, y), text, font=f, fill=rgb + (255,), stroke_width=max(3, size // 18), stroke_fill=(20, 10, 5, 255))
    out_img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out_img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    out_img.alpha_composite(img)
    out_img.save(out)

# ---------- end card picture ----------
text_png([('ITUTULOY...', 130, (255, 214, 64), int(os.environ.get('CARD_Y', 1220))),
          ('Mababawi kaya ni Celia', 68, (255, 255, 255), int(os.environ.get('CARD_Y', 1220)) + 150),
          ('ang kuwaderno ni Nanay?', 68, (255, 255, 255), int(os.environ.get('CARD_Y', 1220)) + 230),
          ('ABANGAN ANG PART 2!', 88, (255, 120, 80), int(os.environ.get('CARD_Y', 1220)) + 380)], 'work/parts/card_text.png')
text_png([('PART 2', 120, (255, 214, 64), 260)], 'work/parts/badge.png', badge=True)

last = f'x/cliff/f{CUT - 1:04d}.jpg'
n = int(CARD * FPS)
# slow push-in 1.00 -> 1.07 (camera moves forward, no shake), darken, watermark, text fades in at 0.4 s
run('ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', str(FPS), '-i', last,
    '-i', 'out/watermark.png', '-loop', '1', '-framerate', str(FPS), '-i', 'work/parts/card_text.png',
    '-filter_complex',
    f"[0:v]scale=2160:3840,zoompan=z='1+0.07*on/{n}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s={W}x{H}:fps={FPS},"
    f"eq=brightness=-0.16:saturation=0.75,boxblur=2:1[bg];"
    f"[bg][1:v]overlay=0:0[wm];[2:v]format=rgba,fade=in:st=0.35:d=0.45:alpha=1[tx];[wm][tx]overlay=0:0:shortest=1,format=yuv420p",
    '-frames:v', str(n), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-r', str(FPS), 'work/parts/card.mp4')

# ---------- audio ----------
def readwav(p):
    run('ffmpeg', '-y', '-v', 'error', '-i', p, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', 'work/parts/a.raw')
    return np.fromfile('work/parts/a.raw', np.float32).reshape(-1, 2)

def writewav(p, x):
    x = np.clip(x, -1, 1); x16 = (x * 32767).astype('<i2')
    with wave.open(p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x16.tobytes())

def fade(x, a, b):
    """fade in over a seconds, out over b seconds"""
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x

def stinger(dur):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    rng = np.random.default_rng(7)
    def boom(at, g):
        tt = t - at; m = tt >= 0; f = 55 * np.exp(-tt[m] * 1.2) + 30
        ph = 2 * np.pi * np.cumsum(f) / SR
        y[m] += g * np.sin(ph) * np.exp(-tt[m] * 2.2) + g * 0.25 * rng.standard_normal(m.sum()) * np.exp(-tt[m] * 18)
    def beat(at, g):
        for o, gg in ((0, 1), (0.16, 0.7)):
            tt = t - at - o; m = tt >= 0
            y[m] += g * gg * np.sin(2 * np.pi * 48 * tt[m]) * np.exp(-tt[m] * 14)
    boom(0.02, 0.55)
    beat(0.95, 0.5); beat(1.75, 0.55); beat(2.5, 0.6)
    # rising low string pad
    env = np.clip(t / 3.0, 0, 1) ** 1.5 * np.clip((dur - t) / 0.6, 0, 1)
    pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((110, 116.5, 164.8, 220)))
    y += 0.05 * env * pad / 4 * (1 + 0.3 * np.sin(2 * np.pi * 5 * t))
    boom(3.2, 0.6)                                   # hit on "ABANGAN ANG PART 2!"
    y = y * np.clip((dur - t) / 0.5, 0, 1)
    return np.stack([y, y], 1)

A = readwav(SRC)
c = int(CUT / FPS * SR)
p1 = np.concatenate([fade(A[:c], 0, 0.35), stinger(CARD)])
writewav('work/parts/p1.wav', p1)
hk = int(HOOK / FPS * SR)
p2 = np.concatenate([fade(A[:hk], 0, 0.3), fade(A[int(P2 / FPS * SR):], 0.25, 0)])
writewav('work/parts/p2.wav', p2)

# ---------- video ----------
t_cut, t_hook = CUT / FPS, HOOK / FPS
run('ffmpeg', '-y', '-v', 'error', '-i', SRC, '-i', 'work/parts/card.mp4', '-i', 'work/parts/p1.wav', '-filter_complex',
    f"[0:v]trim=end_frame={CUT},setpts=PTS-STARTPTS[a];[a][1:v]concat=n=2:v=1:a=0[v]",
    '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-metadata', 'title=Luto ni Nanay - Part 1', '-movflags', '+faststart',
    'out/Luto_ni_Nanay_Part1.mp4')
run('ffmpeg', '-y', '-v', 'error', '-t', f'{t_hook:.4f}', '-i', SRC, '-loop', '1', '-framerate', str(FPS), '-i', 'work/parts/badge.png',
    '-i', 'work/parts/p2.wav', '-ss', f'{P2 / FPS:.4f}', '-i', SRC, '-filter_complex',
    f"[1:v]format=rgba,fade=in:st=0.2:d=0.4:alpha=1,fade=out:st=3.4:d=0.5:alpha=1,trim=end=4[bd];"
    f"[0:v]trim=end_frame={HOOK},setpts=PTS-STARTPTS[h];[h][bd]overlay=0:0:eof_action=pass[hb];"
    f"[3:v]setpts=PTS-STARTPTS[r];[hb][r]concat=n=2:v=1:a=0[v]",
    '-map', '[v]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-metadata', 'title=Luto ni Nanay - Part 2', '-movflags', '+faststart',
    'out/Luto_ni_Nanay_Part2.mp4')
for p in ('out/Luto_ni_Nanay_Part1.mp4', 'out/Luto_ni_Nanay_Part2.mp4'):
    print(p, subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                            capture_output=True, text=True).stdout.strip(), 's')
