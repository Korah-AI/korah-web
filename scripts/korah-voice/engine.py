"""Local Korah speech. No remote requests or transcript logging."""
import hashlib
import io
import os
from pathlib import Path

import sys
import time

ROOT = Path(__file__).resolve().parents[2]
HOME = Path(os.getenv("KORAH_MODEL_DIR", ROOT / ".korah-voice")).resolve()
sys.path[:0] = [str(HOME / "gpu"), str(HOME / "pylib")]
dlls = []
if os.name == "nt":
    for folder in (HOME / "gpu/nvidia").glob("*/bin"):
        dlls.append(os.add_dll_directory(str(folder)))
        os.environ["PATH"] = str(folder) + os.pathsep + os.environ["PATH"]

import numpy as np
import onnxruntime as ort
import soundfile as sf
from scipy import signal, ndimage

RATE = 24000
VERSION = "korah-1"


def master(samples):
    # Tame low rumble, room noise and strong sibilants without cutting breaths.
    x = signal.sosfiltfilt(signal.butter(3, 78, fs=RATE, btype="highpass", output="sos"), samples)
    if not np.isfinite(x).all() or np.std(x) < .0001:
        raise ValueError("No speech")
    x *= .1 / np.std(x)
    f, _, z = signal.stft(x, RATE, nperseg=960, noverlap=840)
    power = abs(z)**2
    floor = np.minimum(np.percentile(power, 10, axis=1)[:, None], 2e-7)
    local = ndimage.gaussian_filter(power, (.7, 1.2))
    mask = local / (local + floor * 3 + 1e-11)
    db = np.interp(f, [0, 100, 180, 360, 700, 1800, 2900, 4700, 7400, 10500, 12000],
                   [-4, 0, 1.4, -.6, -.8, .8, 1.75, .6, -.25, -4, -12])
    hiss = np.sqrt(np.sum(power[f > 4800], axis=0))
    reduction = ndimage.gaussian_filter1d(np.clip((hiss - .025) * 70, 0, 2.6), 2)
    eq = db[:, None] - np.interp(f, [4000, 6000], [0, 1])[:, None] * reduction
    z *= ndimage.gaussian_filter(mask, (.6, 1)) * 10**(eq / 20)
    y = signal.istft(z, RATE, nperseg=960, noverlap=840)[1][:len(x)]
    rms = np.sqrt(np.maximum(0, ndimage.uniform_filter1d(y*y, 1200)))
    y *= ndimage.uniform_filter1d(np.interp(rms, [0, .0015, .005, .02, .12, .24],
                                           [.04, .15, .78, 1.07, .98, .8]), 700)
    voiced = np.flatnonzero(rms > .006)
    if not len(voiced):
        raise ValueError("Empty speech")
    # Shorten only unusually long gaps inside a sentence.
    for i in reversed(np.where(np.diff(voiced) > RATE * .9)[0]):
        y = np.r_[y[:voiced[i]+2400], np.zeros(8400), y[voiced[i+1]-2400:]]
    y = y[max(0, voiced[0]-1450):len(y)-max(0, len(x)-voiced[-1]-3500)]
    y[:240] *= np.linspace(0, 1, 240)
    y[-240:] *= np.linspace(1, 0, 240)
    return y * min(.105 / np.std(y), .89 / np.max(abs(y)))


def phrases(text):
    words = text.split()
    while words:
        n = min(len(words), 38)
        while n > 1 and len(" ".join(words[:n])) > 230:
            n -= 1
        if n < len(words):
            n = next((i for i in range(n, 6, -1) if words[i-1].endswith((".", "?", "!"))), n)
        yield " ".join(words[:n])
        words = words[n:]


class Korah:
    def __init__(self, *, match_reference=None, delivery_reference=None):
        from tokenizers import Tokenizer
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 4
        opts.log_severity_level = 3
        opts.add_session_config_entry("session.intra_op.allow_spinning", "0")
        use_gpu = "CUDAExecutionProvider" in ort.get_available_providers() and os.getenv("KORAH_DEVICE") != "cpu"

        def load(name, gpu=False):
            providers = ["CPUExecutionProvider"]
            if gpu:
                providers.insert(0, "CUDAExecutionProvider")
            return ort.InferenceSession(str(HOME / (name + ".onnx")), opts, providers=providers)

        self.tokenizer = Tokenizer.from_file(str(HOME / "tokenizer.json"))
        profiles = (HOME / "calm-lesson.wav", HOME / "korah-designed.wav", HOME / "ref.wav")
        default = next((profile for profile in profiles if profile.is_file()), profiles[-1])
        ref = Path(match_reference or os.getenv("KORAH_REFERENCE", default))
        x, rate = sf.read(ref, dtype="float32")
        if rate != RATE or x.ndim != 1 or not 5*RATE <= len(x) <= 20*RATE:
            raise ValueError("Provide a 5–20 second mono 24 kHz reference")
        encoder = load("speech_encoder")
        self.cond, self.prompt, self.spk, self.features = encoder.run(None, {"audio_values": x[None]})
        del encoder
        self.embed = load("embed_tokens_quantized")
        self.lm = load("language_model_fp16" if use_gpu else "language_model_quantized", use_gpu)
        self.cuda = "CUDAExecutionProvider" in self.lm.get_providers()
        if use_gpu and not self.cuda:
            self.lm = load("language_model_quantized")
        self.decoder = load("conditional_decoder", self.cuda)
        self.version = VERSION + "-" + hashlib.sha256(x.tobytes()).hexdigest()[:12]
        self.target = None
        if match_reference is not None:
            from voice_match import profile
            guide, rate = sf.read(delivery_reference,dtype="float32") if delivery_reference else (x,RATE)
            if rate != RATE:
                raise ValueError("Expected a 24 kHz delivery reference")
            self.target = profile(guide)
            self.version += "-match2-" + hashlib.sha256(guide.tobytes()).hexdigest()[:12]
        print("Korah ready", self.lm.get_providers(), flush=True)

    def synthesize(self, text, *, sampler=None, processor=master):
        ids = np.array([self.tokenizer.encode(text).ids], dtype=np.int64)
        def embed(values):
            return self.embed.run(None, {"input_ids": values})[0]
        x = np.concatenate([self.cond, embed(ids)], axis=1)
        past = {i.name: np.zeros((1, 16, 0, 64), np.float16 if i.type == 'tensor(float16)' else np.float32)
                for i in self.lm.get_inputs() if i.name.startswith("past_key_values")}
        pos = np.arange(x.shape[1], dtype=np.int64)[None]
        tokens = [6561]
        outputs = self.lm.get_outputs()
        for step in range(750):
            if os.getenv("KORAH_TIMING") and step % 20 == 0:
                print("token",step,time.perf_counter(),flush=True)
            feed = dict(inputs_embeds=x, attention_mask=np.ones((1, int(pos.max())+1), np.int64),
                        position_ids=pos)
            if self.cuda:
                # Leave the growing key/value history on the GPU between steps.
                binding = self.lm.io_binding()
                for name, value in {**feed, **past}.items():
                    if isinstance(value, np.ndarray):
                        binding.bind_cpu_input(name, value)
                    else:
                        binding.bind_ortvalue_input(name, value)
                binding.bind_output(outputs[0].name)
                for output in outputs[1:]:
                    binding.bind_output(output.name, "cuda")
                self.lm.run_with_iobinding(binding)
                result, *kv = binding.get_outputs()
                logits = result.numpy()
            else:
                logits, *kv = self.lm.run(None, {**feed, **past})
            scores = logits[0, -1]
            scores[tokens] = np.where(scores[tokens] < 0, scores[tokens]*1.2, scores[tokens]/1.2)
            token = int(np.argmax(scores) if sampler is None else sampler(scores, tokens))
            if token == 6562:
                break
            tokens.append(token)
            past = dict(zip(past, kv))
            pos = pos[:, -1:] + 1
            x = embed(np.array([[token]], dtype=np.int64))
        else:
            raise ValueError("Speech exceeded model limit")
        speech = np.concatenate([self.prompt, np.array([tokens[1:] + [4299]*3], dtype=np.int64)], axis=1)
        if os.getenv("KORAH_TIMING"): print("decode", time.perf_counter(), flush=True)
        samples = self.decoder.run(None, dict(speech_tokens=speech, speaker_embeddings=self.spk,
                                              speaker_features=self.features))[0].flatten()
        if os.getenv("KORAH_TIMING"): print("done",time.perf_counter(), flush=True)
        return processor(samples)

    def render_phrase(self, phrase):
        # Repetitive transcripts can loop, particularly strings of decimals.
        # Split at a nearby sentence boundary before retrying smaller clauses.
        words = phrase.split()
        try:
            y = self.synthesize(phrase)
            if len(y) > RATE * (3 + .77 * len(words)) and len(words) > 5:
                raise ValueError("Excessive duration")
            return y
        except ValueError:
            if len(words) < 6:
                raise
            mid = len(words) // 2
            choices = [i for i in range(3, len(words)-2) if words[i-1].endswith(('.', '?', '!', ','))]
            cut = min(choices, key=lambda i: abs(i-mid), default=mid)
            return np.concatenate([self.render_phrase(" ".join(words[:cut])),
                                   np.zeros(3600), self.render_phrase(" ".join(words[cut:]))])

    def audition(self, text):
        """Offline matched delivery. Retain the normal engine path unless opted in."""
        import re
        from voice_match import match_voice
        if self.target is None:
            raise ValueError("Supply match_reference for a calibrated audition")
        takes = []
        for sentence in re.split(r'(?<=[.?!])\s+(?=[A-Z])',text.strip()):
            for phrase in phrases(sentence):
                if takes:
                    takes.append(np.zeros(10800))
                takes.append(self.render_phrase(phrase))
        return match_voice(np.concatenate(takes),self.target)

    def wav(self, text):
        if self.target is not None:
            buf = io.BytesIO()
            sf.write(buf, self.audition(text), RATE, format="WAV", subtype="PCM_16")
            return buf.getvalue()
        pieces = []
        for phrase in phrases(text):
            if pieces:
                pieces.append(np.zeros(4800))
            pieces.append(self.render_phrase(phrase))
        buf = io.BytesIO()
        sf.write(buf, np.concatenate(pieces), RATE, format="WAV", subtype="PCM_16")
        return buf.getvalue()


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Render one offline Korah audition")
    parser.add_argument("output",type=Path)
    parser.add_argument("text")
    parser.add_argument("--match-reference",type=Path,help="5–20 second speaker sample")
    parser.add_argument("--delivery-reference",type=Path,help="Optional 24 kHz mono pacing and tone guide")
    args=parser.parse_args()
    if args.delivery_reference and not args.match_reference:
        parser.error("--delivery-reference requires --match-reference")
    model=Korah(match_reference=args.match_reference,delivery_reference=args.delivery_reference)
    args.output.write_bytes(model.wav(args.text))


