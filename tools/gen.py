"""Record every spoken line with Kokoro (Apache-2.0) and pack the clips per land for the game."""
import json, os, re, subprocess, sys, hashlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'voice')
CACHE = os.path.join(HERE, 'cache'); os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

VOICE = {  # character: (kokoro voice, language, speed)
    'quiz': ('af_heart', 'en-us', 1.0), 'flick': ('af_bella', 'en-us', 1.06),
    'oona': ('bf_emma', 'en-gb', 0.98), 'rowan': ('bm_george', 'en-gb', 0.95),
    'tull': ('am_michael', 'en-us', 0.97), 'ziva': ('af_kore', 'en-us', 1.02),
    'brann': ('am_fenrir', 'en-us', 0.95), 'wren': ('bf_isabella', 'en-gb', 0.98),
    'tock': ('bm_fable', 'en-gb', 0.94),
    'pip': ('am_puck', 'en-us', 1.04), 'bram': ('am_echo', 'en-us', 0.97), 'juno': ('af_aoede', 'en-us', 1.05),
    'gus': ('am_eric', 'en-us', 0.97), 'ash': ('am_liam', 'en-us', 1.03), 'ferd': ('bm_lewis', 'en-gb', 0.9),
    'lumi': ('af_sarah', 'en-us', 1.0),
    'murk': ('am_echo', 'en-us', 1.0), 'boss': ('am_onyx', 'en-us', 0.92),
}
LETTERS = dict(A='ay', B='bee', C='see', D='dee', E='ee', F='eff', G='gee', H='aitch', I='eye', J='jay', K='kay', L='el', M='em',
               N='en', O='oh', P='pee', Q='cue', R='ar', S='ess', T='tee', U='you', V='vee', W='double you', X='ex', Y='why', Z='zee')

def speakable(t):
    toks = t.split(' ')
    core = [re.sub(r'^[(“"]+|[)”".,!?:;…]+$', '', w) for w in toks]
    isL = [len(c) == 1 and c.isupper() for c in core]
    isN = [bool(re.fullmatch(r'\d+', c)) or c in ('plus', 'minus') for c in core]
    out = []
    for k, w in enumerate(toks):
        if isL[k] and ((k > 0 and (isL[k-1] or isN[k-1])) or (k + 1 < len(toks) and (isL[k+1] or isN[k+1]))):
            w = w.replace(core[k], LETTERS[core[k]], 1)
        out.append(w)
    return ' '.join(out).replace('…', '...')

def key(i, t):
    return i + '|' + re.sub(r'\s+', ' ', t.lower().replace('’', "'")).strip()

lines = {}
for l in open(os.path.join(HERE, 'lines.jsonl')):
    l = l.strip()
    if not l: continue
    i, t, o, z = json.loads(l)
    k = key(i, t)
    if k not in lines: lines[k] = (i, t, o, z)
print(len(lines), 'unique lines', flush=True)

kk = Kokoro(os.path.join(HERE, 'models/kokoro-v1.0.onnx'), os.path.join(HERE, 'models/voices-v1.0.bin'))

def clip(i, t):
    v, lang, sp = VOICE.get(i, VOICE['quiz'])
    say = speakable(t)
    h = hashlib.sha1(f'{v}|{lang}|{sp}|{say}'.encode()).hexdigest()[:16]
    mp3 = os.path.join(CACHE, h + '.mp3')
    if not os.path.exists(mp3):
        a, sr = kk.create(say, voice=v, speed=sp, lang=lang)
        a = np.asarray(a, dtype=np.float32)
        thr = 0.012 * max(1e-6, np.abs(a).max())
        nz = np.where(np.abs(a) > thr)[0]
        if len(nz): a = a[max(0, nz[0] - int(.03 * sr)): nz[-1] + int(.06 * sr)]
        a = a / max(1e-6, np.abs(a).max()) * 0.89
        wav = mp3[:-4] + '.wav'; sf.write(wav, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '40k', mp3], check=True)
        os.remove(wav)
    return open(mp3, 'rb').read()

packs = {}; idx = {}
n = 0
for k, (i, t, o, z) in lines.items():
    b = clip(i, t)
    pk = packs.setdefault(z, bytearray())
    idx[k] = [z, len(pk), len(b)]
    pk += b
    n += 1
    if n % 50 == 0: print(n, flush=True)
names = sorted(packs)
fn = lambda z: z.replace(':', '-')
for z in names:
    open(os.path.join(OUT, fn(z) + '.mp3'), 'wb').write(packs[z])
index = {'v': 1, 'p': [fn(z) for z in names], 'c': {k: [names.index(v[0]), v[1], v[2]] for k, v in idx.items()},
         'z': {z: [fn(z)] for z in names}}
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
print({z: len(packs[z]) for z in names}, 'total', sum(len(p) for p in packs.values()))
