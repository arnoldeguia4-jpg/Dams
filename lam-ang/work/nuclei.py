import numpy as np, subprocess, json, sys
x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', 'voice.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']), np.int16).astype(float) / 32768
# band 300-3000 Hz energy envelope at 100 Hz
from numpy.fft import rfft, irfft
X = rfft(x); f = np.fft.rfftfreq(len(x), 1 / 16000); X[(f < 300) | (f > 3000)] = 0; y = irfft(X, len(x))
hop = 160; e = np.array([np.sqrt(np.mean(y[i:i + 320] ** 2)) for i in range(0, len(y) - 320, hop)])
k = np.hanning(9); k /= k.sum(); es = np.convolve(e, k, 'same')
db = 20 * np.log10(es + 1e-6)
peaks = [i for i in range(4, len(es) - 5) if es[i] == max(es[i - 4:i + 5]) and db[i] > db.max() - 32]
# keep peaks with a dip of >=2.5 dB from the previous kept peak
kept = []
for p in peaks:
    if kept and min(db[kept[-1]:p + 1]) > min(db[kept[-1]], db[p]) - 2.5:
        if db[p] > db[kept[-1]]: kept[-1] = p
        continue
    kept.append(p)
json.dump([p / 100 for p in kept], open('work/nuclei.json', 'w'))
a, b = float(sys.argv[1]), float(sys.argv[2])
print([round(p / 100 * 30) for p in kept if a <= p / 100 * 30 <= b])
