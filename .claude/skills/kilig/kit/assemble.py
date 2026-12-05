# python3 assemble.py "Title" [--preview]  -> out/<Title>.mp4 (1080x1920, 30 fps, H.264 CRF 17 + AAC 192k)
# Turns the AI scene images in work/scenes.json into a slow, cinematic vertical film and finishes it:
#   - Ken Burns per scene (eased): in | out | left | right | up | down | still-ish "breathe"
#   - transitions into a scene: dissolve (0.6 s) | fadeblack (0.5 s out + in) | flash (white, 0.3 s) | cut
#   - film look: warm/cool grade per scene, soft vignette, fine grain, optional letterbox bars (LETTERBOX=1)
#   - audio: out/mix.wav -> one linear gain to -14 LUFS + limiter (true peak < -1 dBFS); burns work/captions.ass
# scenes.json: {"scenes": [{"img": "img/s01.png", "start": 0.0, "move": "in", "trans": "dissolve", "grade": "warm"}, ...]}
#   each scene runs from its start to the next scene's start (the last one to the end of the voice).
# --preview renders every 3rd frame at half size to work/preview.mp4 (fast check of motion and timing, no audio finish).
import json, sys, os, subprocess, numpy as np
from PIL import Image, ImageFilter
W, H, FPS = 1080, 1920, 30
title = sys.argv[1] if len(sys.argv) > 1 else 'Kilig Short'
prev = '--preview' in sys.argv
S = json.load(open('work/scenes.json'))['scenes']
dur = json.load(open('work/segments.json'))['duration'] if os.path.exists('work/segments.json') else float(
    subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3']))
NF = int(round(dur * FPS))
for i, s in enumerate(S): s['a'] = int(round(s['start'] * FPS)); s['b'] = S[i + 1]['start'] * FPS if i + 1 < len(S) else NF
ease = lambda u: u * u * (3 - 2 * u)
GR = {'warm': (1.06, 1.0, 0.90), 'cool': (0.92, 0.98, 1.08), 'gold': (1.10, 1.02, 0.82), 'night': (0.85, 0.92, 1.12), 'none': (1, 1, 1),
      'fade': (1, 1, 1)}  # 'fade' = desaturated memory/flashback look
src = {}
def base(i):  # cover-fit at 1.25x the frame so there is room to move
    if i not in src:
        im = Image.open(S[i]['img']).convert('RGB'); k = max(W * 1.25 / im.width, H * 1.25 / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        if S[i].get('grade') == 'fade':
            g = im.convert('L').convert('RGB'); im = Image.blend(im, g, 0.55).filter(ImageFilter.GaussianBlur(0.6))
        while len(src) >= 2: src.pop(next(iter(src)))  # keep at most 2 decoded images (current + previous)
        src[i] = im
    return src[i]
def shot(i, f):
    s = S[i]; im = base(i); u = ease(min(1, max(0, (f - s['a']) / max(1, s['b'] - s['a']))))
    mv = s.get('move', 'in'); z0, z1, x0, x1, y0, y1 = 1.0, 1.0, 0.5, 0.5, 0.5, 0.5
    if mv == 'in': z0, z1 = 1.0, 1.16
    elif mv == 'out': z0, z1 = 1.16, 1.0
    elif mv == 'left': z0 = z1 = 1.08; x0, x1 = 0.62, 0.38
    elif mv == 'right': z0 = z1 = 1.08; x0, x1 = 0.38, 0.62
    elif mv == 'up': z0 = z1 = 1.08; y0, y1 = 0.62, 0.38
    elif mv == 'down': z0 = z1 = 1.08; y0, y1 = 0.38, 0.62
    else: z0, z1 = 1.0, 1.05  # breathe
    z = z0 + (z1 - z0) * u; cw, ch = im.width / 1.25 / z, im.height / 1.25 / z
    cx = cw / 2 + (im.width - cw) * (x0 + (x1 - x0) * u); cy = ch / 2 + (im.height - ch) * (y0 + (y1 - y0) * u)
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    out = (W // 2, H // 2) if prev else (W, H)
    fr = np.asarray(im.resize(out, Image.BICUBIC, box=box), np.float32)
    return fr * np.array(GR.get(s.get('grade', 'warm'), GR['warm']), np.float32)
ow, oh = (W // 2, H // 2) if prev else (W, H)
yy, xx = np.mgrid[0:oh, 0:ow]; r = np.hypot((xx - ow / 2) / (ow / 2), (yy - oh / 2) / (oh / 2))
VIG = (1 - 0.38 * np.clip(r - 0.55, 0, 1) ** 1.6)[..., None].astype(np.float32)
rng = np.random.default_rng(1); GRAIN = [rng.normal(0, 5.0, (oh, ow, 1)).astype(np.float32) for _ in range(6)]
LB = int(os.environ.get('LETTERBOX', '0')) and int(oh * 0.06)
def frame(f):
    i = max(k for k, s in enumerate(S) if s['a'] <= f) if f >= S[0]['a'] else 0
    s = S[i]; x = shot(i, f); tr = s.get('trans', 'dissolve'); d = f - s['a']
    if i > 0 and tr == 'dissolve' and d < 18:
        prv = shot(i - 1, f); a = ease(d / 18); x = prv * (1 - a) + x * a
    elif i > 0 and tr == 'fadeblack' and d < 15: x = x * ease(d / 15)
    elif tr == 'flash' and d < 9: x = x + (255 - x) * (1 - d / 9) ** 2
    if i + 1 < len(S) and S[i + 1].get('trans') == 'fadeblack' and s['b'] - f <= 15: x = x * ease(max(0, s['b'] - f) / 15)
    if f < 12 and i == 0: x = x * ease(f / 12)  # fade up from black
    if f > NF - 24: x = x * ease(max(0, NF - f) / 24)  # fade to black at the end
    x = x * VIG + GRAIN[f % 6]
    if LB: x[:LB] = 0; x[-LB:] = 0
    return np.clip(x, 0, 255).astype(np.uint8)
os.makedirs('out', exist_ok=True)
if prev:
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', '10', '-i', '-',
                          '-i', 'voice.mp3', '-shortest', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', 'work/preview.mp4'], stdin=subprocess.PIPE)
    for f in range(0, NF, 3): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('preview -> work/preview.mp4'); sys.exit()
# ---- audio finish (same chain as PALDO finish.sh) ----
I = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'out/mix.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float([l for l in I.splitlines() if l.strip().startswith('I:')][-1].split()[1]); G = -14 - I
print(f'mix loudness {I} LUFS -> gain {G:+.1f} dB')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'out/mix.wav', '-af', f'volume={G}dB,alimiter=limit=0.708:level=false:attack=2:release=60,'
                'aresample=192000,alimiter=limit=0.75:level=false:attack=1,aresample=48000', '-ar', '48000', 'out/final_audio.wav'], check=True)
vf = ['-vf', 'ass=work/captions.ass'] if os.path.exists('work/captions.ass') and os.environ.get('CAPTIONS', '1') == '1' else []
name = ''.join(c if c.isalnum() or c in ' -' else '' for c in title).strip().replace(' ', '_') or 'kilig'
out = f'out/{name}.mp4'
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-i', 'out/final_audio.wav', *vf, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest',
                      '-metadata', f'title={title}', out], stdin=subprocess.PIPE)
for f in range(NF):
    p.stdin.write(frame(f).tobytes())
    if f % 300 == 0: print(f'frame {f}/{NF}', flush=True)
p.stdin.close(); p.wait()
# ---- QA ----
q = subprocess.run(['ffmpeg', '-hide_banner', '-i', out, '-vf', 'blackdetect=d=0.6:pix_th=0.06', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
blk = [l.split('black_start:')[1].split()[0] for l in q.splitlines() if 'black_start' in l]
lu = [l.strip() for l in q.splitlines() if l.strip().startswith(('I:', 'Peak:'))][-2:]
d = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).decode().strip()
print(f'QA {out}: {float(d):.2f} s | {" | ".join(lu)} | black >0.6 s at: {blk or "none (except planned fadeblack)"}')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out, '-vf', f'fps={8 / max(1, float(d))},scale=270:480,tile=8x1', '-frames:v', '1',
                'out/qa_sheet.jpg'])
print('QA strip -> out/qa_sheet.jpg')
