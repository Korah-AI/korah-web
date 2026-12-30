"""Persistent offline Guided Soft renderer. Feed one UTF-8 JSON job per line."""
import json
import os
from pathlib import Path
import random
import re
import sys
import tempfile
import traceback
import warnings

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / '.korah-voice/index25'
PRESETS = {
    'ease': (19, 3, .32, .79, 1.0),
    'quiet': (77, 3, .55, .76, 1.0),
    'light': (32, 1, .48, .83, .99),
}


def main():
    # Keep third-party progress output separate from the line protocol.
    channel = sys.stdout
    sys.stdout = sys.stderr
    sys.stdin.reconfigure(encoding='utf-8-sig')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

    def reply(**payload):
        print(json.dumps(payload), file=channel, flush=True)

    os.chdir(ENGINE)
    sys.path.insert(0, str(ENGINE))
    os.environ.update(HF_HUB_OFFLINE='1', HF_HOME=str(ENGINE/'.hf'),
                      MPLCONFIGDIR=str(ENGINE/'.mpl'), NLTK_DATA=str(ENGINE/'nltk_data'))
    import numpy as np
    import torch
    import soundfile as sf
    from scipy.signal import resample_poly
    from guided_soft import smooth_take
    from indextts.infer_v2_5 import IndexTTS2

    torch.set_num_threads(4)
    ref = (ROOT/'ap-media/voice-auditions/korah-pilot-3/original-1.wav').resolve(strict=True)
    air, ar = sf.read(ROOT/'.korah-voice/calm-lesson.wav')
    bank = [air[round(a*ar):round(b*ar)] for a,b in [(7.21,7.6),(7.44,7.84)]]
    model = IndexTTS2(use_bf16=True, device='cuda:0', use_cuda_kernel=False)
    model.low_vram = False
    # The upstream model warns and returns partial audio when it hits its limit.
    warnings.filterwarnings('error', message='WARN: generation stopped due to exceeding.*',
                            category=RuntimeWarning)
    reply(ready=True)
    for line in sys.stdin:
        key = None
        try:
            job = json.loads(line)
            key = job['id']
            text = job['text'].strip()
            text = re.sub(r'\bg/mol\b', 'grams per mole', text)
            text = re.sub(r'(?<=\d)\s*g\b', ' grams', text)
            text = re.sub(r'(?<=\d)\s*u\b', ' atomic mass units', text)
            text = text.replace('=', ' equals ').replace('%', ' percent')
            dest = (ROOT / job['output']).resolve()
            if not text or dest.suffix.lower() != '.wav' or dest.exists():
                raise ValueError('Expected spoken text and an unused WAV path')
            mode = job.get('preset') or ('quiet' if '?' in text else
                                         'light' if len(text.split()) >= 24 else 'ease')
            seed, guide, weight, temp, duration = PRESETS[mode]
            if mode != 'ease':
                text = text.replace('change shape without', 'change shape, without')
            seed = job.get('seed', seed)
            torch.manual_seed(seed)
            random.seed(seed)
            np.random.seed(seed)
            dest.parent.mkdir(exist_ok=True, parents=True)
            with tempfile.TemporaryDirectory(dir=dest.parent) as folder:
                raw = Path(folder)/'raw.wav'
                model.infer(spk_audio_prompt=str(ref), text=text, lang='EN', output_path=str(raw),
                            emo_audio_prompt=str(ROOT/f'ap-media/voice-auditions/korah-pilot-0/preview-{guide}.wav'),
                            max_text_tokens_per_segment=80,
                            emo_alpha=weight, interval_silence=280, num_beams=1, temperature=temp,
                            duration_factor=duration, text_normalization=bool(re.search(r'\d', text)))
                x, rate = sf.read(raw)
                y = smooth_take(resample_poly(x, 24000, rate), text, bank)
                seconds = len(y)/24000
                words = len(text.split())
                if not np.isfinite(y).all() or not max(.25, words*.14) <= seconds <= words*1.2+3:
                    raise ValueError(f'Implausible take: {seconds:.2f}s for {words} words')
                final = Path(folder)/'final.wav'
                sf.write(final, y, 24000, subtype='PCM_16')
                final.rename(dest)
            reply(id=key, ok=True, seconds=seconds, preset=mode)
        except Exception as exc:
            traceback.print_exc()
            torch.cuda.empty_cache()
            reply(id=key, ok=False, error=str(exc))


if __name__ == '__main__':
    main()
