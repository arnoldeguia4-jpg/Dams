# python3 unwatermark.py in.mp4 out.mp4: removes the baked-in watermark (out/watermark.png, alpha-composited) by inverting
# the blend on its band only: orig = (frame - c*a) / (1 - a). Video re-encoded (CRF 17), audio copied.
import sys, subprocess, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; W, H = 1080, 1920
wm = np.array(Image.open('out/watermark.png')).astype(np.float32)
ys, xs = np.nonzero(wm[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
a = wm[y0:y1, x0:x1, 3:4] / 255.0; c = wm[y0:y1, x0:x1, :3]
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', src,
  '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
n = 0
while True:
    b = dec.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).copy()
    band = f[y0:y1, x0:x1].astype(np.float32)
    f[y0:y1, x0:x1] = np.clip((band - c * a) / (1 - a), 0, 255).round().astype(np.uint8)
    enc.stdin.write(f.tobytes()); n += 1
enc.stdin.close(); enc.wait(); print('frames', n)
