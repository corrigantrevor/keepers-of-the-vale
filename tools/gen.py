"""Record every spoken line with Kokoro (Apache-2.0) and pack the clips per land for the game.

Text is turned into phonemes with misaki, the G2P Kokoro was trained on (American for af_/am_
voices, British for bf_/bm_ voices), plus the fixes in lexicon.py. Only Kokoro's better-rated
voices are used, some of them blended ("a*0.6+b*0.4") so every character still sounds different.

usage: python tools/gen.py lines.jsonl public/voice cache_dir kokoro-v1.0.onnx voices-v1.0.bin
needs: pip install kokoro-onnx soundfile misaki spacy phonemizer-fork espeakng-loader; pip install --no-deps num2words
       ffmpeg on the PATH. Kokoro's model files come from the kokoro-onnx GitHub release (model-files-v1.0).
lines.jsonl holds one [speaker, text, is_option, land] per line, gathered by playing every level in tests.
"""
import json, os, re, subprocess, sys, hashlib
import numpy as np, soundfile as sf
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lexicon import LEX

LINES, OUT, CACHE, MODEL, VOICES = (sys.argv[1:6] + [None] * 5)[:5]

# character: (voice or blend, speed). Calm, natural reading speeds.
VOICE = {
    'quiz': ('af_heart', 0.97), 'flick': ('af_heart*0.5+af_bella*0.5', 1.0),
    'oona': ('bf_emma', 0.96), 'rowan': ('bm_george*0.6+bm_fable*0.4', 0.94),
    'tull': ('am_michael', 0.96), 'ziva': ('af_kore*0.6+af_heart*0.4', 0.98),
    'brann': ('am_fenrir*0.6+am_michael*0.4', 0.95), 'wren': ('bf_emma*0.5+bf_isabella*0.5', 0.97),
    'tock': ('bm_fable*0.6+bm_george*0.4', 0.94),
    'pip': ('am_puck*0.5+am_michael*0.5', 1.0), 'bram': ('am_michael*0.7+am_fenrir*0.3', 0.97),
    'juno': ('af_aoede*0.6+af_heart*0.4', 1.0), 'gus': ('am_michael*0.55+bm_george*0.45', 0.95),
    'ash': ('am_puck*0.6+am_michael*0.4', 1.0), 'ferd': ('bm_george*0.7+bm_fable*0.3', 0.92),
    'lumi': ('af_sarah*0.6+af_heart*0.4', 0.99),
    'murk': ('am_fenrir*0.6+am_onyx*0.4', 0.95), 'boss': ('am_onyx*0.5+am_fenrir*0.5', 0.9),
}
LETTERS = dict(A='ay', B='bee', C='see', D='dee', E='ee', F='eff', G='gee', H='aitch', I='eye', J='jay', K='kay', L='el', M='em',
               N='en', O='oh', P='pee', Q='cue', R='ar', S='ess', T='tee', U='you', V='vee', W='double you', X='ex', Y='why', Z='zee')

def speakable(t):
    """Spell out lone capital letters that sit next to other letters or numbers (H H O, C 2)."""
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

_g2p = {}
def g2p(british):
    if british not in _g2p:
        import espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        from misaki import en, espeak
        g = en.G2P(trf=False, british=british, fallback=espeak.EspeakFallback(british=british))
        for w, (us, gb) in LEX.items():
            g.lexicon.golds[w] = g.lexicon.golds[w.capitalize()] = gb if british else us
        _g2p[british] = g
    return _g2p[british]

def parse_voice(spec):
    parts = [(p.split('*')[0], float(p.split('*')[1]) if '*' in p else 1.0) for p in spec.split('+')]
    return parts, max(parts, key=lambda p: p[1])[0].startswith('b')

def phonemes(text, spec):
    return g2p(parse_voice(spec)[1])(speakable(text))[0]

_k = None
def clip(job):
    global _k
    i, t = job
    spec, sp = VOICE.get(i, VOICE['quiz'])
    ph = phonemes(t, spec)
    h = hashlib.sha1(f'{spec}|{sp}|{ph}'.encode()).hexdigest()[:16]
    mp3 = os.path.join(CACHE, h + '.mp3')
    if not os.path.exists(mp3):
        if _k is None:
            from kokoro_onnx import Kokoro
            _k = Kokoro(MODEL, VOICES)
        parts, _ = parse_voice(spec)
        style = sum(_k.get_voice_style(n) * w for n, w in parts) / sum(w for _, w in parts)
        a, sr = _k.create(ph, voice=style.astype(np.float32), speed=sp, is_phonemes=True)
        a = np.asarray(a, dtype=np.float32)
        thr = 0.012 * max(1e-6, np.abs(a).max())
        nz = np.where(np.abs(a) > thr)[0]
        if len(nz): a = a[max(0, nz[0] - int(.03 * sr)): nz[-1] + int(.06 * sr)]
        a = a / max(1e-6, np.abs(a).max()) * 0.89
        wav = mp3[:-4] + f'.{os.getpid()}.wav'; sf.write(wav, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '40k', mp3 + '.tmp.mp3'], check=True)
        os.replace(mp3 + '.tmp.mp3', mp3); os.remove(wav)
    return mp3

if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    lines = {}
    for l in open(LINES):
        l = l.strip()
        if not l: continue
        i, t, o, z = json.loads(l)
        k = key(i, t)
        if k not in lines: lines[k] = (i, t, o, z)
    print(len(lines), 'unique lines', flush=True)
    keys = list(lines)
    with ProcessPoolExecutor(int(os.environ.get('JOBS', '4'))) as ex:
        files = list(ex.map(clip, [(lines[k][0], lines[k][1]) for k in keys], chunksize=8))
    packs = {}; idx = {}
    for k, f in zip(keys, files):
        z = lines[k][3]; b = open(f, 'rb').read()
        pk = packs.setdefault(z, bytearray())
        idx[k] = [z, len(pk), len(b)]
        pk += b
    names = sorted(packs)
    fn = lambda z: z.replace(':', '-')
    for z in names:
        open(os.path.join(OUT, fn(z) + '.mp3'), 'wb').write(packs[z])
    index = {'v': 2, 'p': [fn(z) for z in names], 'c': {k: [names.index(v[0]), v[1], v[2]] for k, v in idx.items()},
             'z': {z: [fn(z)] for z in names}}
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
    print({z: len(packs[z]) for z in names}, 'total', sum(len(p) for p in packs.values()))
