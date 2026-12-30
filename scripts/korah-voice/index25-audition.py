"""Offline IndexTTS-2.5 audition only. Run with .korah-voice/index25/.venv/Scripts/python.exe."""
import argparse
import os
from pathlib import Path
import random
import sys

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / '.korah-voice/index25'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('script', type=Path, help='UTF-8 spoken English, numbers written out')
    parser.add_argument('output', type=Path)
    parser.add_argument('--reference', type=Path, default=ROOT/'ap-media/voice-auditions/korah-pilot-3/original-1.wav')
    parser.add_argument('--expression', type=Path)
    parser.add_argument('--weight', type=float)
    parser.add_argument('--duration-factor', type=float)
    parser.add_argument('--soft', action='store_true', help='Guided delivery with quieter follow-ups')
    parser.add_argument('--seed', type=int)
    parser.add_argument('--preset',choices=['ease','quiet','light'],help='Select a soft delivery preset')
    args = parser.parse_args()
    args.soft = args.soft or bool(args.preset)
    seed,ref_no,weight,temp,duration = {
        'ease':(19,3,.32,.79,1.0),
        'quiet':(77,3,.55,.76,1.0),
        'light':(32,1,.48,.83,.99),
    }[args.preset or 'ease']
    if args.seed is None: args.seed=seed
    if args.weight is None: args.weight=weight
    if args.duration_factor is None:
        args.duration_factor=duration if args.soft else .94
    if args.soft and not args.expression:
        args.expression=ROOT/f'ap-media/voice-auditions/korah-pilot-0/preview-{ref_no}.wav'
    dest = args.output.resolve()
    ref = args.reference.resolve(strict=True)
    expression = str(args.expression.resolve(strict=True)) if args.expression else None
    text = args.script.read_text(encoding='utf-8-sig').strip()
    if dest.exists() or dest.suffix.lower() != '.wav':
        parser.error('Choose an unused WAV filename')
    if not text or not 0 <= args.weight <= 1 or not .8 <= args.duration_factor <= 1.2:
        parser.error('Check the script, expression weight, or duration factor')
    os.chdir(ENGINE)
    sys.path.insert(0, str(ENGINE))
    os.environ.update(HF_HUB_OFFLINE='1', HF_HOME=str(ENGINE/'.hf'),
                      MPLCONFIGDIR=str(ENGINE/'.mpl'), NLTK_DATA=str(ENGINE/'nltk_data'))
    import torch
    import numpy as np
    from indextts.infer_v2_5 import IndexTTS2
    torch.set_num_threads(4)
    model = IndexTTS2(use_bf16=True, device='cuda:0', use_cuda_kernel=False)
    # Keep punctuation together for short passages, retain token splitting.
    model.low_vram = False
    torch.manual_seed(args.seed)
    random.seed(args.seed)
    np.random.seed(args.seed)
    dest.parent.mkdir(exist_ok=True, parents=True)
    import tempfile
    with tempfile.TemporaryDirectory() as folder:
        raw = Path(folder)/'take.wav' if args.soft else dest
        model.infer(spk_audio_prompt=str(ref), text=text, lang='EN', output_path=str(raw),
                    emo_audio_prompt=expression, emo_alpha=args.weight if expression else 1.,
                    interval_silence=280 if args.soft else 190, num_beams=1, temperature=temp,
                    duration_factor=args.duration_factor, text_normalization=False)
        if args.soft:
            import soundfile as sf
            from scipy.signal import resample_poly
            from guided_soft import smooth_take
            x,rate=sf.read(raw)
            air,ar=sf.read(ROOT/'.korah-voice/calm-lesson.wav')
            bank=[air[round(a*ar):round(b*ar)] for a,b in [(7.21,7.6),(7.44,7.84)]]
            y=smooth_take(resample_poly(x,24000,rate),text,bank)
            sf.write(dest,y,24000)


if __name__ == '__main__':
    main()
