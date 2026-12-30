"""Renders every sentence in audio/corpus.json to a small mp3 with the Kokoro neural voices (Apache-2.0 model).
usage: python tools/make_audio.py audio/corpus.json models audio-out"""
import json, os, subprocess, sys, time
import numpy as np
from kokoro_onnx import Kokoro

corpus, models, outdir = sys.argv[1:4]
VOICES = {0: 'af_heart', 1: 'am_michael'}   # 0 = woman (the other person / narrator), 1 = man (you)
SPEED = 0.92                                 # matches the app's default speaking rate

def trim(x, sr):
    peak = float(np.max(np.abs(x))) or 1.0
    idx = np.where(np.abs(x) > 0.02 * peak)[0]
    if len(idx) == 0: return x
    a = max(0, idx[0] - int(0.06 * sr)); b = min(len(x), idx[-1] + int(0.14 * sr))
    return x[a:b]

def encode(x, sr, path):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0',
                    '-af', 'loudnorm=I=-17:TP=-1.5:LRA=7', '-c:a', 'libmp3lame', '-b:a', '40k', '-ar', '24000', path],
                   input=x.astype(np.float32).tobytes(), check=True)

k = Kokoro(f'{models}/kokoro-v1.0.onnx', f'{models}/voices-v1.0.bin')
items = json.load(open(corpus)); os.makedirs(outdir, exist_ok=True)
ok, bad, t0 = [], [], time.time()
for i, it in enumerate(items):
    try:
        x, sr = k.create(it['text'], voice=VOICES[it['voice']], speed=SPEED, lang='en-us')
        encode(trim(np.asarray(x), sr), sr, f"{outdir}/{it['id']}.mp3"); ok.append(it['id'])
    except Exception as e:
        bad.append((it['id'], it['text'][:70], repr(e)[:160]))
    if i % 20 == 0: print(f'{i}/{len(items)} {time.time()-t0:.0f}s', flush=True)
json.dump(ok, open(f'{outdir}/manifest.json', 'w'))
total = sum(os.path.getsize(f'{outdir}/{n}') for n in os.listdir(outdir))
print('ok', len(ok), 'bad', len(bad), 'MB', round(total / 1e6, 1))
for b in bad[:20]: print('BAD', b)
sys.exit(0 if len(ok) >= 0.95 * len(items) else 1)
